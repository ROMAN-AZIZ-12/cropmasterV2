const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add new chemical
router.post('/addNew', async (req, res) => {
  try {
    const { name, handling, usageInfo, manufacturer, safety, envir_impact } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Chemical name is required' });
    }

    const query = 'INSERT INTO chemical (name, handling, usage_info, manufacturer, safety, envir_impact) VALUES (?, ?, ?, ?, ?, ?)';
    const [result] = await pool.query(query, [name, handling || null, usageInfo || null, manufacturer || null, safety || null, envir_impact || null]);

    res.status(201).json({
      success: true,
      message: 'Chemical added',
      data: {
        chemicalid: result.insertId,
        name
      }
    });
  } catch (error) {
    console.error('Error adding chemical:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all chemicals
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM chemical';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching chemicals:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
