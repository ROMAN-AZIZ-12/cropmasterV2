const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add storage facility
router.post('/addNew', async (req, res) => {
  try {
    const { name, location, capacity, humidity, temperature } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Storage name is required' });
    }

    const query = 'INSERT INTO storage (name, location, capacity, humidity, temperature) VALUES (?, ?, ?, ?, ?)';
    const [result] = await pool.query(query, [name, location || null, capacity || null, humidity || null, temperature || null]);

    res.status(201).json({
      success: true,
      message: 'Storage added',
      data: {
        storageid: result.insertId,
        name
      }
    });
  } catch (error) {
    console.error('Error adding storage:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all storage facilities
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM storage';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching storage facilities:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
