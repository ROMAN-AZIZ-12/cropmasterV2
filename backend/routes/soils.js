const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add soil data
router.post('/addNew', async (req, res) => {
  try {
    const { farmlandid, temperature, ph, structure, nutrition, waterholding } = req.body;

    if (!farmlandid) {
      return res.status(400).json({ success: false, message: 'Farmland ID is required' });
    }

    // Use UPSERT to update if exists, insert if not
    const query = `INSERT INTO soil
    (farmlandid, temperature, ph, structure, nutrition, waterholding)
    VALUES (?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
    temperature = VALUES(temperature),
    ph = VALUES(ph),
    structure = VALUES(structure),
    nutrition = VALUES(nutrition),
    waterholding = VALUES(waterholding)`;
    
    await pool.query(query, [farmlandid, temperature || null, ph || null, structure || null, nutrition || null, waterholding || null]);

    res.status(201).json({
      success: true,
      message: 'Soil data recorded'
    });
  } catch (error) {
    console.error('Error recording soil data:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get soil data for farmland
router.get('/:farmlandid', async (req, res) => {
  try {
    const { farmlandid } = req.params;
    const query = 'SELECT * FROM soil WHERE farmlandid = ?';
    const [rows] = await pool.query(query, [farmlandid]);

    if (rows.length === 0) {
      return res.status(200).json({ success: true, data: null });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Error fetching soil data:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
