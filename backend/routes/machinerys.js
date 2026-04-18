const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add new machinery
router.post('/addNew', async (req, res) => {
  try {
    const { name, type, cost, envir_impact, safely } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Machinery name is required' });
    }

    const query = 'INSERT INTO machinery (name, type, cost, envir_impact, safely) VALUES (?, ?, ?, ?, ?)';
    const [result] = await pool.query(query, [name, type || null, cost || null, envir_impact || null, safely || null]);

    res.status(201).json({
      success: true,
      message: 'Machinery added',
      data: {
        machineid: result.insertId,
        name
      }
    });
  } catch (error) {
    console.error('Error adding machinery:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all machineries
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM machinery';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching machineries:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
