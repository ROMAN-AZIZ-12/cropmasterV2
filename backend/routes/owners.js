const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const router = express.Router();

// POST - Login owner
router.post('/login', async (req, res) => {
  try {
    const { nic, password } = req.body;

    if (!nic || !password) {
      return res.status(400).json({ success: false, message: 'NIC and password are required' });
    }

    const query = 'SELECT * FROM owner WHERE nic = ?';
    const [rows] = await pool.query(query, [nic]);

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid NIC or password' });
    }

    const owner = rows[0];
    const validPassword = await bcrypt.compare(password, owner.password);

    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Invalid NIC or password' });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      owner: {
        ownerid: owner.ownerid,
        nic: owner.nic,
        name: owner.name,
        age: owner.age,
        mobile: owner.mobile
      }
    });
  } catch (error) {
    console.error('Error in owner login:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST - Register new owner
router.post('/addNew', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { nic, password, name, age, mobile } = req.body;

    if (!nic || !password || !name) {
      return res.status(400).json({ success: false, message: 'NIC, password, and name are required' });
    }

    await connection.beginTransaction();

    // Check if NIC already exists in owner table
    const [existingOwner] = await connection.query('SELECT nic FROM owner WHERE nic = ?', [nic]);
    if (existingOwner.length > 0) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: 'Owner with this NIC already exists' });
    }

    // Hash password once — used for both owner and person tables
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert into owner table (subclass)
    const ownerQuery = 'INSERT INTO owner (nic, password, name, age, mobile) VALUES (?, ?, ?, ?, ?)';
    const [ownerResult] = await connection.query(ownerQuery, [
      nic, hashedPassword, name, age || null, mobile || null
    ]);

    // Insert into person table (superclass) — only if NIC does not already exist there
    const [existingPerson] = await connection.query('SELECT nic FROM person WHERE nic = ?', [nic]);
    if (existingPerson.length === 0) {
      const personQuery = 'INSERT INTO person (nic, password, name, age, mobile, person_type) VALUES (?, ?, ?, ?, ?, ?)';
      await connection.query(personQuery, [
        nic, hashedPassword, name, age || null, mobile || null, 'owner'
      ]);
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Owner registered successfully',
      data: {
        ownerid: ownerResult.insertId,
        nic,
        name
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error in owner registration:', error.message);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// GET - Get owner by NIC
router.get('/:nic', async (req, res) => {
  try {
    const { nic } = req.params;
    const query = 'SELECT ownerID, nic, name, age, mobile FROM owner WHERE nic = ?';
    const [rows] = await pool.query(query, [nic]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Owner not found' });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Error fetching owner:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all owners
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT ownerID, nic, name, age, mobile FROM owner';
    const [rows] = await pool.query(query);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching owners:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;