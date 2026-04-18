const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add disease report
router.post('/addNew', async (req, res) => {
  try {
    const { farmlandid, diseaseid, disease_name, nic, date } = req.body;

    if (!farmlandid || !diseaseid || !nic) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const query = 'INSERT INTO host_crop (farmlandid, diseaseid, disease_name, nic, date) VALUES (?, ?, ?, ?, ?)';
    const [result] = await pool.query(query, [farmlandid, diseaseid, disease_name || null, nic, date || new Date().toISOString().split('T')[0]]);

    res.status(201).json({
      success: true,
      message: 'Disease reported',
      data: {
        hostcropid: result.insertId
      }
    });
  } catch (error) {
    console.error('Error reporting disease:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all disease reports
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM host_crop';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching disease reports:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get diseases for farmland
router.get('/:farmlandid', async (req, res) => {
  try {
    const { farmlandid } = req.params;
    const query = 'SELECT * FROM host_crop WHERE farmlandid = ?';
    const [rows] = await pool.query(query, [farmlandid]);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching farmland diseases:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
