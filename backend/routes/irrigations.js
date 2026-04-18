const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add irrigation method
router.post('/addNew', async (req, res) => {
  try {
    const { delivery, source, method, maintainernic } = req.body;

    if (!method) {
      return res.status(400).json({ success: false, message: 'Irrigation method is required' });
    }

    const query = 'INSERT INTO irrigation (delivery, source, method, maintainernic) VALUES (?, ?, ?, ?)';
    const [result] = await pool.query(query, [delivery || null, source || null, method, maintainernic || null]);

    res.status(201).json({
      success: true,
      message: 'Irrigation method added',
      data: {
        systemid: result.insertId,
        method
      }
    });
  } catch (error) {
    console.error('Error adding irrigation:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all irrigation methods
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM irrigation';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching irrigation methods:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
