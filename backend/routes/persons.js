const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const router = express.Router();

// POST - Add person directly (manual route — rarely used since
//        signup via farmers/owners/buyers routes now auto-inserts into person)
router.post('/add', async (req, res) => {
  try {
    const { nic, password, name, age, mobile, personType } = req.body;

    if (!nic || !password || !name || !personType) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    // Check if NIC already exists in person table
    const [existing] = await pool.query('SELECT nic FROM person WHERE nic = ?', [nic]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Person with this NIC already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // FIX: DB column is "person_type" (with underscore), not "personType"
    const query = 'INSERT INTO person (nic, password, name, age, mobile, person_type) VALUES (?, ?, ?, ?, ?, ?)';
    const [result] = await pool.query(query, [
      nic, hashedPassword, name, age || null, mobile || null, personType
    ]);

    res.status(201).json({
      success: true,
      message: 'Person added successfully',
      data: {
        personID: result.insertId,
        nic,
        personType
      }
    });
  } catch (error) {
    console.error('Error adding person:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all persons
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT personid, nic, name, age, mobile, person_type FROM person';
    const [rows] = await pool.query(query);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching persons:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get person by NIC
router.get('/:nic', async (req, res) => {
  try {
    const { nic } = req.params;
    const query = 'SELECT personid, nic, name, age, mobile, person_type FROM person WHERE nic = ?';
    const [rows] = await pool.query(query, [nic]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Person not found' });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Error fetching person:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;