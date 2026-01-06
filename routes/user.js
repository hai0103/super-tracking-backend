const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { trackPackage } = require('../services/trackingService');

// Get user data
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tracking history
router.get('/:userId/history', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user.trackingHistory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add to tracking history
router.post('/:userId/history', async (req, res) => {
  try {
    const { trackingNumber, carrier, trackingData } = req.body;
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Add or update history entry
    const existingIndex = user.trackingHistory.findIndex(
      h => h.trackingNumber === trackingNumber
    );

    const historyEntry = {
      trackingNumber,
      carrier,
      trackingData,
      searchedAt: new Date()
    };

    if (existingIndex >= 0) {
      user.trackingHistory[existingIndex] = historyEntry;
    } else {
      user.trackingHistory.push(historyEntry);
    }

    await user.save();
    res.json({ success: true, history: user.trackingHistory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete from tracking history
router.delete('/:userId/history/:trackingNumber', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.trackingHistory = user.trackingHistory.filter(
      h => h.trackingNumber !== req.params.trackingNumber
    );

    await user.save();
    res.json({ success: true, history: user.trackingHistory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get watched packages
router.get('/:userId/watched', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Fetch fresh data for each watched package sequentially with delay
    const watchedPackages = user.watchedPackages;
    const freshWatchedPackages = [];

    for (let i = 0; i < watchedPackages.length; i++) {
      const pkg = watchedPackages[i];
      try {
        const freshData = await trackPackage(pkg.trackingNumber, pkg.carrier);
        freshWatchedPackages.push({
          trackingNumber: pkg.trackingNumber,
          carrier: pkg.carrier,
          trackingData: freshData, // Attach fresh data here
          addedAt: pkg.addedAt,
          _id: pkg._id // Preserve Mongo ID
        });
      } catch (error) {
        console.error(`Failed to refresh info for ${pkg.trackingNumber}: ${error.message}`);
        freshWatchedPackages.push({
          trackingNumber: pkg.trackingNumber,
          carrier: pkg.carrier,
          trackingData: null, // Indieate fetch failure
          addedAt: pkg.addedAt,
          _id: pkg._id
        });
      }

      // Add delay between calls (except for the last one)
      if (i < watchedPackages.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 300)); // 300ms delay
      }
    }

    res.json(freshWatchedPackages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Check if package is watched
router.get('/:userId/watched/:trackingNumber/check', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isWatched = user.watchedPackages.some(
      w => w.trackingNumber === req.params.trackingNumber
    );

    res.json({ isWatched });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add to watched packages
router.post('/:userId/watched', async (req, res) => {
  try {
    const { trackingNumber, carrier, trackingData } = req.body;
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already watched
    const existing = user.watchedPackages.find(
      w => w.trackingNumber === trackingNumber
    );

    if (!existing) {
      user.watchedPackages.push({
        trackingNumber,
        carrier,
        trackingData: null, // Do not store detailed data
        addedAt: new Date()
      });
      await user.save();
    }

    // Return the list. Note: this returns the DEHYDRATED list (without fresh data)
    // The frontend should probably re-fetch the list (GET) if it wants fresh data, 
    // OR we could return the newly added item with the passed trackingData (for immediate feedback)
    // but for consitency with "DB only stores keys", we return what is saved.
    // The frontend usually calls _loadWatchedPackages() (GET) after adding?
    // Let's look at frontend: _toggleWatch calls addToWatched, then sets state. It doesn't seem to refresh list immediately in toggleWatch logic in result screen?
    // Actually in WatchedListScreen it re-fetches.
    // In TrackingResultScreen, it just toggles UI state based on success.

    res.json({ success: true, watched: user.watchedPackages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete from watched packages
router.delete('/:userId/watched/:trackingNumber', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.watchedPackages = user.watchedPackages.filter(
      w => w.trackingNumber !== req.params.trackingNumber
    );

    await user.save();
    res.json({ success: true, watched: user.watchedPackages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user settings
router.put('/:userId/settings', async (req, res) => {
  try {
    const { themeMode } = req.body;
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.settings) {
      user.settings = {};
    }

    if (themeMode) {
      user.settings.themeMode = themeMode;
    }

    await user.save();
    res.json({ success: true, settings: user.settings });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user settings
router.get('/:userId/settings', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user.settings || { themeMode: 'system' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
