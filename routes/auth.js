const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;
    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ phoneNumber });
    if (existingUser) {
      return res.status(400).json({ error: 'Phone number already registered' });
    }

    // Create new user
    const user = new User({ 
      phoneNumber, 
      password: password || '',
      settings: { themeMode: 'system' }
    });
    await user.save();

    res.json({ 
      success: true, 
      userId: user._id,
      phoneNumber: user.phoneNumber,
      settings: user.settings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login with phone number and password
router.post('/login', async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;
    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    // Find user
    const user = await User.findOne({ phoneNumber });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid phone number or password' });
    }

    // Check password (simple comparison, no hashing for now as per requirement)
    if (user.password && user.password !== (password || '')) {
      return res.status(401).json({ error: 'Invalid phone number or password' });
    }

    // If user has no password, allow login (for backward compatibility)
    // If user has password, require it
    if (user.password && !password) {
      return res.status(401).json({ error: 'Password is required' });
    }

    res.json({ 
      success: true, 
      userId: user._id,
      phoneNumber: user.phoneNumber,
      settings: user.settings || { themeMode: 'system' }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Logout (optional - mainly for clearing client-side state)
router.post('/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;

