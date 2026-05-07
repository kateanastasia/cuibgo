const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const supabase = require('../config/supabase');
const { protect } = require('../middleware/auth');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d',
  });
};

// @route   POST /api/auth/lecturer/signup
// @desc    Register a new lecturer
router.post('/signup', async (req, res) => {
  try {
    const { email, username, password, gender, faculty } = req.body;

    if (!email || !username || !password || !gender || !faculty) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email format' });
    }

    // Check if user exists with this email
    const { data: existingUserEmail, error: existingError } = await supabase.from('users').select('id').eq('email', email).maybeSingle();
    if (existingError) throw new Error(existingError.message);
    if (existingUserEmail) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate dummy matricule for lecturer since table requires it
    const matricule = `LEC-${Date.now().toString().slice(-6)}`;

    // Create user
    const { data: user, error } = await supabase.from('users').insert([{
      email,
      username,
      password: hashedPassword,
      faculty,
      gender,
      role: 'lecturer',
      matricule
    }]).select().single();

    if (error) {
      throw new Error(error.message);
    }

    // Join Faculty Group
    let { data: chat } = await supabase.from('chats').select('id').eq('name', `${faculty} Faculty`).eq('group_type', 'faculty').maybeSingle();
    if (!chat) {
      const { data: newChat } = await supabase.from('chats').insert([{ type: 'group', group_type: 'faculty', name: `${faculty} Faculty` }]).select().single();
      chat = newChat;
    }
    if (chat) {
      await supabase.from('chat_participants').insert([{ chat_id: chat.id, user_id: user.id }]);
    }

    res.status(201).json({
      success: true,
      token: generateToken(user.id),
      user: {
        _id: user.id,
        email: user.email,
        username: user.username,
        faculty: user.faculty,
        gender: user.gender,
        role: user.role
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/lecturer/login
// @desc    Authenticate lecturer & get token
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const { data: user, error } = await supabase.from('users').select('*').eq('email', email).eq('role', 'lecturer').maybeSingle();
    
    if (error || !user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials or not a lecturer account' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.status(200).json({
      success: true,
      token: generateToken(user.id),
      user: {
        _id: user.id,
        email: user.email,
        username: user.username,
        faculty: user.faculty,
        gender: user.gender,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
