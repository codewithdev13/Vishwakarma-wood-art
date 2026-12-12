const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const { adminAuth } = require('../middleware/authMiddleware');

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'vishwakarma_wood_art_secure_jwt_token_2026';

const escapeRegex = (val) => val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @route   POST /api/auth/login
// @desc    Authenticate admin & get token
// @access  Public
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const cleanUsername = username ? String(username).trim().toLowerCase() : '';
    const cleanPassword = password ? String(password).trim() : '';

    if (!cleanUsername || !cleanPassword) {
      return res.status(400).json({ message: 'Please provide both username and password' });
    }

    const admin = await Admin.findOne({ 
      username: { $regex: new RegExp(`^${escapeRegex(cleanUsername)}$`, 'i') } 
    });

    if (admin && (await admin.matchPassword(cleanPassword))) {
      const token = jwt.sign(
        { id: admin._id, username: admin.username },
        getJwtSecret(),
        { expiresIn: '30d' }
      );

      return res.json({
        _id: admin._id,
        username: admin.username,
        token,
      });
    } else {
      return res.status(401).json({ message: 'Invalid username or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: error.message || 'Server Error' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current authenticated admin profile
// @access  Private (Admin)
router.get('/me', adminAuth, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select('-password');
    if (!admin) {
      return res.status(404).json({ message: 'Admin account not found' });
    }
    return res.json({ _id: admin._id, username: admin.username });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return res.status(500).json({ message: 'Server Error' });
  }
});

// @route   PUT /api/auth/credentials
// @desc    Update admin username and/or password
// @access  Private (Admin)
router.put('/credentials', adminAuth, async (req, res) => {
  try {
    const { currentPassword, newUsername, newPassword } = req.body;
    const cleanCurrentPassword = currentPassword ? String(currentPassword).trim() : '';
    const cleanNewUsername = newUsername ? String(newUsername).trim() : '';
    const cleanNewPassword = newPassword ? String(newPassword).trim() : '';

    if (!cleanCurrentPassword) {
      return res.status(400).json({ message: 'Current password is required to save changes' });
    }

    if (!cleanNewUsername && !cleanNewPassword) {
      return res.status(400).json({ message: 'Please enter a new username or new password' });
    }

    if (cleanNewUsername && cleanNewUsername.length < 3) {
      return res.status(400).json({ message: 'Username must be at least 3 characters long' });
    }

    if (cleanNewPassword && cleanNewPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters long' });
    }

    const admin = await Admin.findById(req.admin.id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin account not found' });
    }

    const isMatch = await admin.matchPassword(cleanCurrentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    if (cleanNewUsername && cleanNewUsername.toLowerCase() !== admin.username.toLowerCase()) {
      const existing = await Admin.findOne({
        username: { $regex: new RegExp(`^${escapeRegex(cleanNewUsername)}$`, 'i') },
        _id: { $ne: admin._id }
      });
      if (existing) {
        return res.status(400).json({ message: 'That username is already taken' });
      }
      admin.username = cleanNewUsername;
    } else if (cleanNewUsername) {
      admin.username = cleanNewUsername;
    }

    if (cleanNewPassword) {
      admin.password = cleanNewPassword;
    }

    await admin.save();

    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      getJwtSecret(),
      { expiresIn: '30d' }
    );

    return res.json({
      _id: admin._id,
      username: admin.username,
      token,
      message: 'Account credentials updated successfully'
    });
  } catch (error) {
    console.error('Credential update error:', error);
    return res.status(500).json({ message: error.message || 'Server Error' });
  }
});

module.exports = router;
