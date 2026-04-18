const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add weather data
router.post('/addNew', async (req, res) => {
  try {
    const { farmlandid, temperature, rainfall, humidity, windspeed, radiation } = req.body;

    if (!farmlandid) {
      return res.status(400).json({ success: false, message: 'Farmland ID is required' });
    }

    // Use UPSERT to update if exists, insert if not
    const query = `INSERT INTO weather 
    (farmlandid, temperature, rainfall, humidity, windspeed, radiation)
    VALUES (?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
    temperature = VALUES(temperature),
    rainfall = VALUES(rainfall),
    humidity = VALUES(humidity),
    windspeed = VALUES(windspeed),
    radiation = VALUES(radiation)`;
    
    await pool.query(query, [farmlandid, temperature || null, rainfall || null, humidity || null, windspeed || null, radiation || null]);

    res.status(201).json({
      success: true,
      message: 'Weather data recorded'
    });
  } catch (error) {
    console.error('Error recording weather data:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get weather data for farmland
router.get('/:farmlandid', async (req, res) => {
  try {
    const { farmlandid } = req.params;
    const query = 'SELECT * FROM weather WHERE farmlandid = ?';
    const [rows] = await pool.query(query, [farmlandid]);

    if (rows.length === 0) {
      return res.status(200).json({ success: true, data: null });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Error fetching weather data:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
