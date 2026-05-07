const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect } = require('../middleware/auth');

// @route   POST /api/tests
// @desc    Create a new test
router.post('/', protect, async (req, res) => {
  try {
    const { class_id, title, time_limit_mins } = req.body;
    
    if (req.user.role !== 'lecturer') {
      return res.status(403).json({ success: false, message: 'Only lecturers can create tests' });
    }

    if (!class_id || !title) {
      return res.status(400).json({ success: false, message: 'Class ID and title are required' });
    }

    const { data: newTest, error } = await supabase.from('tests').insert([{
      lecturer_id: req.user.id,
      class_id,
      title,
      time_limit_mins: time_limit_mins || 60,
      is_released: false
    }]).select().single();

    if (error) throw error;

    res.status(201).json({ success: true, data: newTest });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   GET /api/tests
// @desc    Get all tests created by the lecturer
router.get('/', protect, async (req, res) => {
  try {
    const { data: tests, error } = await supabase.from('tests')
      .select('*, class:classes(course_name)')
      .eq('lecturer_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.status(200).json({ success: true, data: tests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   POST /api/tests/:id/scores
// @desc    Input score for a student
router.post('/:id/scores', protect, async (req, res) => {
  try {
    const { student_id, score } = req.body;

    // Verify ownership
    const { data: test, error: fetchError } = await supabase.from('tests')
      .select('*').eq('id', req.params.id).eq('lecturer_id', req.user.id).single();

    if (fetchError || !test) return res.status(404).json({ success: false, message: 'Test not found or unauthorized' });

    // Upsert test result
    const { data: result, error } = await supabase.from('test_results')
      .upsert([{
        test_id: req.params.id,
        student_id,
        score
      }], { onConflict: 'test_id, student_id' })
      .select().single();

    if (error) throw error;

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route   PUT /api/tests/:id/release
// @desc    Release test results to students
router.put('/:id/release', protect, async (req, res) => {
  try {
    const { data: test, error: fetchError } = await supabase.from('tests')
      .select('*').eq('id', req.params.id).eq('lecturer_id', req.user.id).single();

    if (fetchError || !test) return res.status(404).json({ success: false, message: 'Test not found or unauthorized' });

    const { data: updatedTest, error: updateError } = await supabase.from('tests')
      .update({ is_released: true })
      .eq('id', req.params.id)
      .select().single();

    if (updateError) throw updateError;

    res.status(200).json({ success: true, data: updatedTest });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
