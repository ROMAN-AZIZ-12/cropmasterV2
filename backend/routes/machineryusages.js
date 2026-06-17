const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add machinery usage record
router.post('/addNew', async (req, res) => {
  try {
    const { nic, farmlandid, machineryid, machinery_name, date } = req.body;

    if (!nic || !farmlandid || !machineryid) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const query = 'INSERT INTO machineryusage (machineryid, machinery_name, date, farmlandid, nic) VALUES (?, ?, ?, ?, ?)';
    const [result] = await pool.query(query, [machineryid, machinery_name || null, date || new Date().toISOString().split('T')[0], farmlandid, nic]);

    res.status(201).json({
      success: true,
      message: 'Machinery usage recorded',
      data: {
        machineryusageid: result.insertId
      }
    });
  } catch (error) {
    console.error('Error recording machinery usage:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all machinery usages
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM machineryusage';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching machinery usages:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get machinery usages for farmland
router.get('/:farmlandID', async (req, res) => {
  try {
    const { farmlandID } = req.params;
    const query = 'SELECT * FROM machineryusage WHERE farmlandid = ?';
    const [rows] = await pool.query(query, [farmlandID]);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching farmland machinery usages:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
