const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const router = express.Router();

// POST - Login farmer
router.post('/login', async (req, res) => {
  try {
    const { nic, password } = req.body;

    if (!nic || !password) {
      return res.status(400).json({ success: false, message: 'NIC and password are required' });
    }

    const query = 'SELECT * FROM farmer WHERE nic = ?';
    const [rows] = await pool.query(query, [nic]);

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid NIC or password' });
    }

    const farmer = rows[0];
    const validPassword = await bcrypt.compare(password, farmer.password);

    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Invalid NIC or password' });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      farmer: {
        farmerid: farmer.farmerid,
        nic: farmer.nic,
        name: farmer.name,
        age: farmer.age,
        mobile: farmer.mobile,
        experince: farmer.experince
      }
    });
  } catch (error) {
    console.error('Error in farmer login:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST - Register new farmer
router.post('/addNew', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { nic, password, name, age, mobile, experience } = req.body;

    if (!nic || !password || !name) {
      return res.status(400).json({ success: false, message: 'NIC, password, and name are required' });
    }

    await connection.beginTransaction();

    // Check if NIC already exists in farmer table
    const [existingFarmer] = await connection.query('SELECT nic FROM farmer WHERE nic = ?', [nic]);
    if (existingFarmer.length > 0) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: 'Farmer with this NIC already exists' });
    }

    // Hash password once — used for both farmer and person tables
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert into farmer table (subclass)
    const farmerQuery = 'INSERT INTO farmer (nic, password, name, age, mobile, experince) VALUES (?, ?, ?, ?, ?, ?)';
    const [farmerResult] = await connection.query(farmerQuery, [
      nic, hashedPassword, name, age || null, mobile || null, experience || null
    ]);

    // Insert into person table (superclass) — only if NIC does not already exist there
    const [existingPerson] = await connection.query('SELECT nic FROM person WHERE nic = ?', [nic]);
    if (existingPerson.length === 0) {
      const personQuery = 'INSERT INTO person (nic, password, name, age, mobile, person_type) VALUES (?, ?, ?, ?, ?, ?)';
      await connection.query(personQuery, [
        nic, hashedPassword, name, age || null, mobile || null, 'farmer'
      ]);
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Farmer registered successfully',
      data: {
        farmerid: farmerResult.insertId,
        nic,
        name
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error in farmer registration:', error.message);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// GET - Get all farmers (MUST be before /:nic route)
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT farmerid, nic, name, age, mobile, experince FROM farmer';
    const [rows] = await pool.query(query);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching farmers:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get unassigned farmers (farmers NOT assigned to any farmland)
router.get('/unassigned', async (req, res) => {
  try {
    console.log('[DEBUG] Fetching unassigned farmers');
    const query = `
      SELECT farmerid, nic, name, age, mobile, experince 
      FROM farmer 
      WHERE nic NOT IN (
        SELECT farmernic FROM farmland 
        WHERE farmernic IS NOT NULL AND farmernic != ''
      )
    `;
    const [rows] = await pool.query(query);
    console.log('[DEBUG] Found unassigned farmers:', rows.length);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching unassigned farmers:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get farmer by NIC
router.get('/:nic', async (req, res) => {
  try {
    const { nic } = req.params;
    const query = 'SELECT farmerid, nic, name, age, mobile, experince FROM farmer WHERE nic = ?';
    const [rows] = await pool.query(query, [nic]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Farmer not found' });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Error fetching farmer:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;