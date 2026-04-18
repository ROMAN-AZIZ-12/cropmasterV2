const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const router = express.Router();

// POST - Login buyer
router.post('/login', async (req, res) => {
  try {
    const { nic, password } = req.body;

    if (!nic || !password) {
      return res.status(400).json({ success: false, message: 'NIC and password are required' });
    }

    const query = 'SELECT * FROM buyer WHERE nic = ?';
    const [rows] = await pool.query(query, [nic]);

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid NIC or password' });
    }

    const buyer = rows[0];
    const validPassword = await bcrypt.compare(password, buyer.password);

    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Invalid NIC or password' });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      buyer: {
        buyerid: buyer.buyerid,
        nic: buyer.nic,
        name: buyer.name,
        age: buyer.age,
        mobile: buyer.mobile,
        company_name: buyer.company_name
      }
    });
  } catch (error) {
    console.error('Error in buyer login:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST - Register new buyer
router.post('/addNew', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { nic, password, name, age, mobile, companyName } = req.body;

    if (!nic || !password || !name) {
      return res.status(400).json({ success: false, message: 'NIC, password, and name are required' });
    }

    await connection.beginTransaction();

    // Check if NIC already exists in buyer table
    const [existingBuyer] = await connection.query('SELECT nic FROM buyer WHERE nic = ?', [nic]);
    if (existingBuyer.length > 0) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: 'Buyer with this NIC already exists' });
    }

    // Hash password once — used for both buyer and person tables
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert into buyer table (subclass)
    // NOTE: DB column is "company_name" (with underscore), frontend sends "companyName"
    const buyerQuery = 'INSERT INTO buyer (nic, password, name, age, mobile, company_name) VALUES (?, ?, ?, ?, ?, ?)';
    const [buyerResult] = await connection.query(buyerQuery, [
      nic, hashedPassword, name, age || null, mobile || null, companyName || null
    ]);

    // Insert into person table (superclass) — only if NIC does not already exist there
    const [existingPerson] = await connection.query('SELECT nic FROM person WHERE nic = ?', [nic]);
    if (existingPerson.length === 0) {
      const personQuery = 'INSERT INTO person (nic, password, name, age, mobile, person_type) VALUES (?, ?, ?, ?, ?, ?)';
      await connection.query(personQuery, [
        nic, hashedPassword, name, age || null, mobile || null, 'buyer'
      ]);
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Buyer registered successfully',
      data: {
        buyerid: buyerResult.insertId,
        nic,
        name
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error in buyer registration:', error.message);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// GET - Get buyer by NIC
router.get('/:nic', async (req, res) => {
  try {
    const { nic } = req.params;
    const query = 'SELECT buyerID, nic, name, age, mobile, company_name FROM buyer WHERE nic = ?';
    const [rows] = await pool.query(query, [nic]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Buyer not found' });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Error fetching buyer:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all buyers
router.get('/getAll', async (req, res) => {
  try {
    // NOTE: DB column is "company_name" (not "companyName")
    const query = 'SELECT buyerID, nic, name, age, mobile, company_name FROM buyer';
    const [rows] = await pool.query(query);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching buyers:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;