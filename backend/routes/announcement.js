const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/announcements
// @desc    Get all announcements
router.get('/', protect, async (req, res) => {
  try {
    const { data: announcements, error } = await supabase
      .from('announcements')
      .select(`
        *,
        author:users ( id, matricule, role )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Map `id` to `_id` for frontend backward compatibility
    const formattedData = announcements.map(a => ({
      ...a,
      _id: a.id,
      createdAt: a.created_at,
      author: { ...a.author, _id: a.author.id }
    }));

    res.status(200).json({ success: true, data: formattedData });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/announcements
// @desc    Create an announcement (Admin/Teacher only)
router.post('/', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const { title, content, category } = req.body;
    
    const { data: announcement, error } = await supabase
      .from('announcements')
      .insert([{
        title,
        content,
        category,
        author_id: req.user.id
      }])
      .select()
      .single();

    if (error) throw error;

    announcement._id = announcement.id;
    announcement.createdAt = announcement.created_at;

    res.status(201).json({ success: true, data: announcement });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   GET /api/announcements/:id/comments
// @desc    Get comments for an announcement
router.get('/:id/comments', protect, async (req, res) => {
  try {
    const { data: comments, error } = await supabase
      .from('comments')
      .select(`
        *,
        author:users ( id, matricule, role )
      `)
      .eq('announcement_id', req.params.id)
      .order('created_at', { ascending: true });

    if (error) throw error;

    const formattedData = comments.map(c => ({
      ...c,
      _id: c.id,
      createdAt: c.created_at,
      author: { ...c.author, _id: c.author.id }
    }));

    res.status(200).json({ success: true, data: formattedData });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/announcements/:id/comments
// @desc    Add comment to an announcement
router.post('/:id/comments', protect, async (req, res) => {
  try {
    // Insert comment
    const { data: comment, error: insertError } = await supabase
      .from('comments')
      .insert([{
        announcement_id: req.params.id,
        author_id: req.user.id,
        content: req.body.content
      }])
      .select()
      .single();

    if (insertError) throw insertError;

    // Fetch author details to populate
    const { data: author } = await supabase
      .from('users')
      .select('id, matricule, role')
      .eq('id', req.user.id)
      .single();

    const formattedComment = {
      ...comment,
      _id: comment.id,
      createdAt: comment.created_at,
      author: { ...author, _id: author.id }
    };

    res.status(201).json({ success: true, data: formattedComment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
