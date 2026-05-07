const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect } = require('../middleware/auth');

// @route   POST /api/classes
// @desc    Schedule a new class
router.post('/', protect, async (req, res) => {
  try {
    const { course_name, scheduled_for } = req.body;
    
    if (req.user.role !== 'lecturer') {
      return res.status(403).json({ success: false, message: 'Only lecturers can schedule classes' });
    }

    if (!course_name || !scheduled_for) {
      return res.status(400).json({ success: false, message: 'Course name and scheduled time are required' });
    }

    const { data: newClass, error } = await supabase.from('classes').insert([{
      lecturer_id: req.user.id,
      course_name,
      scheduled_for,
      is_live: false
    }]).select().single();

    if (error) throw error;

    res.status(201).json({ success: true, data: newClass });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/classes
// @desc    Get all classes for logged in lecturer
router.get('/', protect, async (req, res) => {
  try {
    const { data: classes, error } = await supabase.from('classes')
      .select('*')
      .eq('lecturer_id', req.user.id)
      .order('scheduled_for', { ascending: true });

    if (error) throw error;
    res.status(200).json({ success: true, data: classes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PUT /api/classes/:id/start
// @desc    Start a live class session
router.put('/:id/start', protect, async (req, res) => {
  try {
    const { data: classData, error: fetchError } = await supabase.from('classes')
      .select('*').eq('id', req.params.id).eq('lecturer_id', req.user.id).single();

    if (fetchError || !classData) {
      return res.status(404).json({ success: false, message: 'Class not found or unauthorized' });
    }

    const { data: updatedClass, error: updateError } = await supabase.from('classes')
      .update({ is_live: true })
      .eq('id', req.params.id)
      .select().single();

    if (updateError) throw updateError;

    res.status(200).json({ success: true, data: updatedClass });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PUT /api/classes/:id/end
// @desc    End a live class session
router.put('/:id/end', protect, async (req, res) => {
  try {
    const { data: classData, error: fetchError } = await supabase.from('classes')
      .select('*').eq('id', req.params.id).eq('lecturer_id', req.user.id).single();

    if (fetchError || !classData) {
      return res.status(404).json({ success: false, message: 'Class not found or unauthorized' });
    }

    const { data: updatedClass, error: updateError } = await supabase.from('classes')
      .update({ is_live: false })
      .eq('id', req.params.id)
      .select().single();

    if (updateError) throw updateError;

    res.status(200).json({ success: true, data: updatedClass });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/classes/:id/attendance
// @desc    Get attendance for a specific class
router.get('/:id/attendance', protect, async (req, res) => {
  try {
    // Check if user owns class
    const { data: classData, error: fetchError } = await supabase.from('classes')
      .select('*').eq('id', req.params.id).eq('lecturer_id', req.user.id).single();

    if (fetchError || !classData) return res.status(404).json({ success: false, message: 'Class not found' });

    const { data: attendance, error } = await supabase.from('class_attendance')
      .select('*, student:users(username, email, matricule)')
      .eq('class_id', req.params.id);

    if (error) throw error;

    res.status(200).json({ success: true, data: attendance });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
