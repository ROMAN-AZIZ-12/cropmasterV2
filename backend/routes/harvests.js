const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add harvest method
router.post('/addNew', async (req, res) => {
  try {
    const { method, time, cost } = req.body;

    if (!method) {
      return res.status(400).json({ success: false, message: 'Harvest method is required' });
    }

    const query = 'INSERT INTO harvest (method, time, cost) VALUES (?, ?, ?)';
    const [result] = await pool.query(query, [method, time || null, cost || null]);

    res.status(201).json({
      success: true,
      message: 'Harvest method added',
      data: {
        methodid: result.insertId,
        method
      }
    });
  } catch (error) {
    console.error('Error adding harvest:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all harvest methods
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM harvest';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching harvest methods:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
