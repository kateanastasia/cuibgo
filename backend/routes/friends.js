const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const { protect } = require('../middleware/auth');

// @route   GET /api/friends/search
// @desc    Search users by username or matricule
router.get('/search', protect, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(200).json({ success: true, data: [] });

    // Search users where matricule or username matches the query, exclude current user
    const { data, error } = await supabase
      .from('users')
      .select('id, username, matricule, faculty, department, level, profile_picture')
      .neq('id', req.user.id)
      .or(`username.ilike.%${q}%,matricule.ilike.%${q}%`)
      .limit(10);

    if (error) throw error;
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/friends/request
// @desc    Send a friend request
router.post('/request', protect, async (req, res) => {
  try {
    const { userId } = req.body; // The person we want to add

    if (!userId) return res.status(400).json({ success: false, message: 'User ID is required' });
    if (userId === req.user.id) return res.status(400).json({ success: false, message: 'Cannot add yourself' });

    // Check if request already exists
    const { data: existing, error: existingError } = await supabase
      .from('friendships')
      .select('id, status')
      .or(`and(requester_id.eq.${req.user.id},recipient_id.eq.${userId}),and(requester_id.eq.${userId},recipient_id.eq.${req.user.id})`)
      .maybeSingle();

    if (existingError) throw existingError;
    if (existing) {
      return res.status(400).json({ success: false, message: `Friendship is already ${existing.status}` });
    }

    const { data, error } = await supabase
      .from('friendships')
      .insert([{ requester_id: req.user.id, recipient_id: userId, status: 'pending' }])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/friends/accept
// @desc    Accept or reject a friend request
router.put('/accept', protect, async (req, res) => {
  try {
    const { requestId, action } = req.body; // action: 'accepted' or 'rejected'
    if (!['accepted', 'rejected'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    // Verify the request exists and is directed to the current user
    const { data: friendship, error: getError } = await supabase
      .from('friendships')
      .select('*')
      .eq('id', requestId)
      .eq('recipient_id', req.user.id)
      .eq('status', 'pending')
      .maybeSingle();

    if (getError) throw getError;
    if (!friendship) return res.status(404).json({ success: false, message: 'Pending friend request not found' });

    if (action === 'rejected') {
      await supabase.from('friendships').delete().eq('id', requestId);
      return res.status(200).json({ success: true, message: 'Request rejected' });
    } else {
      const { data, error } = await supabase
        .from('friendships')
        .update({ status: 'accepted' })
        .eq('id', requestId)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json({ success: true, data });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/friends
// @desc    Get all friends (accepted) and pending requests
router.get('/', protect, async (req, res) => {
  try {
    // We get relationships where user is either requester or recipient
    const { data: friendships, error } = await supabase
      .from('friendships')
      .select(`
        id,
        status,
        requester:requester_id(id, username, matricule, profile_picture, is_online, last_seen),
        recipient:recipient_id(id, username, matricule, profile_picture, is_online, last_seen)
      `)
      .or(`requester_id.eq.${req.user.id},recipient_id.eq.${req.user.id}`);

    if (error) throw error;

    const friends = [];
    const pendingRequests = []; // requests sent TO me
    const sentRequests = []; // requests I sent

    friendships.forEach(f => {
      if (f.status === 'accepted') {
        const friendUser = f.requester.id === req.user.id ? f.recipient : f.requester;
        friends.push(friendUser);
      } else if (f.status === 'pending') {
        if (f.recipient.id === req.user.id) {
          pendingRequests.push({ id: f.id, user: f.requester });
        } else {
          sentRequests.push({ id: f.id, user: f.recipient });
        }
      }
    });

    res.status(200).json({ success: true, data: { friends, pendingRequests, sentRequests } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
