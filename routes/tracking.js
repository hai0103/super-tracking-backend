const express = require('express');
const router = express.Router();
const trackingService = require('../services/trackingService');

// Detect carrier from tracking number
router.post('/detect', async (req, res) => {
  try {
    const { trackingNumber } = req.body;
    if (!trackingNumber) {
      return res.status(400).json({ error: 'Tracking number is required' });
    }

    const carrier = trackingService.detectCarrier(trackingNumber);
    res.json({ carrier, trackingNumber });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Track package
router.post('/track', async (req, res) => {
  try {
    const { trackingNumber, carrier } = req.body;
    if (!trackingNumber) {
      return res.status(400).json({ error: 'Tracking number is required' });
    }

    const result = await trackingService.trackPackage(trackingNumber, carrier);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

