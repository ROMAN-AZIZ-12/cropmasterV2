const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add chemical usage record
router.post('/addNew', async (req, res) => {
  try {
    const { nic, farmlandid, chemicalid, chemical_name, date } = req.body;

    if (!nic || !farmlandid || !chemicalid) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const query = 'INSERT INTO chemicalusage (chemicalid, chemical_name, date, farmlandid, nic) VALUES (?, ?, ?, ?, ?)';
    const [result] = await pool.query(query, [chemicalid, chemical_name || null, date || new Date().toISOString().split('T')[0], farmlandid, nic]);

    res.status(201).json({
      success: true,
      message: 'Chemical usage recorded',
      data: {
        chemicalusageid: result.insertId
      }
    });
  } catch (error) {
    console.error('Error recording chemical usage:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all chemical usages
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM chemicalusage';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching chemical usages:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get chemical usages for farmland
router.get('/:farmlandID', async (req, res) => {
  try {
    const { farmlandID } = req.params;
    const query = 'SELECT * FROM chemicalusage WHERE farmlandid = ?';
    const [rows] = await pool.query(query, [farmlandID]);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching farmland chemical usages:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
