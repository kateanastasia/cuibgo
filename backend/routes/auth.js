const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const supabase = require('../config/supabase');
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/auth');

// Configure multer for local file storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d',
  });
};

// @route   POST /api/auth/signup
// @desc    Register a new user (student)
router.post('/signup', async (req, res) => {
  try {
    const { matricule, username, password, gender, level, faculty, department } = req.body;

    if (!username || username.trim() === '') {
      return res.status(400).json({ success: false, message: 'Username is required' });
    }
    
    if (!gender || !level || !faculty || !department) {
      return res.status(400).json({ success: false, message: 'Gender, level, faculty, and department are required' });
    }

    // Validate matricule format (e.g., 22IN-001234)
    const match = matricule ? matricule.match(/^\d{2}([A-Z]+)-00\d{4}$/) : null;
    if (!match) {
      return res.status(400).json({ success: false, message: 'Invalid matricule format. Expected format: e.g., 22IN-001234' });
    }

    // Check if user exists with this matricule
    const { data: existingUserMatricule, error: existingError } = await supabase.from('users').select('id').eq('matricule', matricule).maybeSingle();
    if (existingError) throw new Error(existingError.message);
    if (existingUserMatricule) {
      return res.status(400).json({ success: false, message: 'User with this matricule already exists' });
    }

    // Check if username is already taken
    const { data: existingUserUsername, error: usernameError } = await supabase.from('users').select('id').ilike('username', username).maybeSingle();
    if (usernameError) throw new Error(usernameError.message);
    if (existingUserUsername) {
      return res.status(400).json({ success: false, message: 'Username is already taken' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const { data: user, error } = await supabase.from('users').insert([{
      matricule,
      username,
      password: hashedPassword,
      faculty,
      department,
      level,
      gender,
      role: 'student'
    }]).select().single();

    if (error) {
      throw new Error(error.message);
    }

    // --- AUTO GROUPING LOGIC ---
    const joinOrCreateGroup = async (groupName, groupType) => {
      let { data: chat } = await supabase.from('chats').select('id').eq('name', groupName).eq('group_type', groupType).maybeSingle();
      if (!chat) {
        const { data: newChat } = await supabase.from('chats').insert([{ type: 'group', group_type: groupType, name: groupName }]).select().single();
        chat = newChat;
      }
      if (chat) {
        const { error: partError } = await supabase.from('chat_participants').insert([{ chat: chat.id, user: user.id }]);
        if (partError) console.error("Error adding to chat_participants:", partError);
      }
    };

    // 1. Join Faculty Group
    await joinOrCreateGroup(`${faculty} Faculty`, 'faculty');
    
    // 2. Join Subgroup
    await joinOrCreateGroup(`${faculty} - ${department} - Level ${level}`, 'subgroup');

    res.status(201).json({
      success: true,
      token: generateToken(user.id),
      user: {
        _id: user.id, // For backward compatibility
        matricule: user.matricule,
        username: user.username,
        faculty: user.faculty,
        department: user.department,
        level: user.level,
        gender: user.gender,
        role: user.role,
        profile_picture: user.profile_picture,
        theme_preference: user.theme_preference
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
router.post('/login', async (req, res) => {
  try {
    const { matricule, password } = req.body;

    if (!matricule || !password) {
      return res.status(400).json({ success: false, message: 'Matricule and password are required' });
    }

    // Check for user using matricule or username
    const { data: user, error } = await supabase.from('users').select('*').or(`matricule.eq.${matricule},username.ilike.${matricule}`).maybeSingle();
    
    if (error || !user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.status(200).json({
      success: true,
      token: generateToken(user.id),
      user: {
        _id: user.id, // For backward compatibility
        matricule: user.matricule,
        username: user.username,
        faculty: user.faculty,
        department: user.department,
        level: user.level,
        gender: user.gender,
        role: user.role,
        profile_picture: user.profile_picture,
        theme_preference: user.theme_preference
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current logged in user info
router.get('/me', protect, async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      _id: req.user.id,
      matricule: req.user.matricule,
      username: req.user.username,
      faculty: req.user.faculty,
      department: req.user.department,
      level: req.user.level,
      gender: req.user.gender,
      role: req.user.role,
      profile_picture: req.user.profile_picture,
      theme_preference: req.user.theme_preference
    }
  });
});

// @route   PUT /api/auth/profile
// @desc    Update user profile (username, password, theme)
router.put('/profile', protect, async (req, res) => {
  try {
    const { username, currentPassword, newPassword, theme_preference } = req.body;
    let updates = {};

    if (username && username !== req.user.username) {
      // Check if new username is taken
      const { data: existing } = await supabase.from('users').select('id').ilike('username', username).maybeSingle();
      if (existing) return res.status(400).json({ success: false, message: 'Username is already taken' });
      updates.username = username;
    }

    if (theme_preference) {
      updates.theme_preference = theme_preference;
    }

    if (newPassword && currentPassword) {
      const isMatch = await bcrypt.compare(currentPassword, req.user.password);
      if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect' });
      
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(newPassword, salt);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid updates provided' });
    }

    const { data: updatedUser, error } = await supabase.from('users').update(updates).eq('id', req.user.id).select().single();
    if (error) throw new Error(error.message);

    res.status(200).json({
      success: true,
      user: {
        _id: updatedUser.id,
        matricule: updatedUser.matricule,
        username: updatedUser.username,
        faculty: updatedUser.faculty,
        department: updatedUser.department,
        level: updatedUser.level,
        gender: updatedUser.gender,
        role: updatedUser.role,
        profile_picture: updatedUser.profile_picture,
        theme_preference: updatedUser.theme_preference
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/profile-picture
// @desc    Upload profile picture
router.post('/profile-picture', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image file' });
    }

    const profile_picture = `/uploads/${req.file.filename}`;

    const { data: updatedUser, error } = await supabase.from('users').update({ profile_picture }).eq('id', req.user.id).select().single();
    if (error) throw new Error(error.message);

    res.status(200).json({
      success: true,
      user: {
        _id: updatedUser.id,
        matricule: updatedUser.matricule,
        username: updatedUser.username,
        faculty: updatedUser.faculty,
        department: updatedUser.department,
        level: updatedUser.level,
        gender: updatedUser.gender,
        role: updatedUser.role,
        profile_picture: updatedUser.profile_picture,
        theme_preference: updatedUser.theme_preference
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
