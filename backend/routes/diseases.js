const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add new disease
router.post('/addNew', async (req, res) => {
  try {
    const { name, type, transmission, symptom } = req.body;
    const finalSymptom = symptom || null;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Disease name is required' });
    }

    console.log('[DEBUG] Adding disease with data:', { name, type, transmission, finalSymptom });
    const query = 'INSERT INTO disease (name, type, transmission, symptom) VALUES (?, ?, ?, ?)';
    const [result] = await pool.query(query, [name, type || null, transmission || null, finalSymptom]);

    res.status(201).json({
      success: true,
      message: 'Disease added',
      data: {
        diseaseid: result.insertId,
        name
      }
    });
  } catch (error) {
    console.error('Error adding disease:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all diseases
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM disease';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching diseases:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
