const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add new crop
router.post('/addNew', async (req, res) => {
  try {
    const { name, variety } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Crop name is required' });
    }

    const query = 'INSERT INTO crop (name, variety) VALUES (?, ?)';
    const [result] = await pool.query(query, [name, variety || null]);

    res.status(201).json({
      success: true,
      message: 'New Crop added successfully',
      data: {
        cropID: result.insertId,
        name,
        variety
      }
    });
  } catch (error) {
    console.error('Error adding crop:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all crops
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM crop';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching crops:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get crop by ID
router.get('/:cropID', async (req, res) => {
  try {
    const { cropID } = req.params;
    const query = 'SELECT * FROM crop WHERE cropID = ?';
    const [rows] = await pool.query(query, [cropID]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Error fetching crop:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
