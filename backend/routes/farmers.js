const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const router = express.Router();

// Shared validation function for signup inputs
function validateSignupInput({ nic, password, name, age, mobile }) {
  // NIC format validation
  const nicRegex = /^\d{13}$|^\d{5}-\d{7}-\d{1}$/;
  if (!nic || !nicRegex.test(nic)) {
    return { valid: false, message: 'NIC must be 13 digits (e.g., 3520112345671 or 35201-1234567-1)' };
  }

  // Password minimum length
  if (!password || password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long' };
  }

  // Name validation: letters, spaces, hyphens, apostrophes, dots. Length 2-100.
  const nameRegex = /^[a-zA-Z\s\-'\.]{2,100}$/;
  if (!name || !nameRegex.test(name)) {
    return { valid: false, message: 'Name must be 2-100 characters and contain only letters' };
  }

  // Age validation (optional field, but if provided must be 1-100)
  if (age !== undefined && age !== null && age !== '') {
    const ageNum = Number(age);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 100) {
      return { valid: false, message: 'Age must be between 1 and 100' };
    }
  }

  // Mobile format validation (optional field, but if provided must match Pakistani format)
  if (mobile !== undefined && mobile !== null && mobile !== '') {
    const mobileRegex = /^(03\d{9}|\+923\d{9})$/;
    if (!mobileRegex.test(mobile)) {
      return { valid: false, message: 'Mobile number must be in format 03XXXXXXXXX or +923XXXXXXXXX' };
    }
  }

  return { valid: true };
}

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

    // Step 1: Validate all inputs
    const validation = validateSignupInput({ nic, password, name, age, mobile });
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }

    await connection.beginTransaction();

    // Step 3: Check person table for NIC - reject if exists under different role
    const [existingPerson] = await connection.query('SELECT nic, person_type FROM person WHERE nic = ?', [nic]);
    if (existingPerson.length > 0 && existingPerson[0].person_type !== 'farmer') {
      await connection.rollback();
      const existingType = existingPerson[0].person_type;
      return res.status(409).json({
        success: false,
        message: `This NIC is already registered as a ${existingType}. Each NIC can only be used for one account.`
      });
    }

    // Step 4: Check farmer table - reject if already exists
    const [existingFarmer] = await connection.query('SELECT nic FROM farmer WHERE nic = ?', [nic]);
    if (existingFarmer.length > 0) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: 'Farmer with this NIC already exists' });
    }

    // Step 5: Hash password with bcrypt salt rounds 10
    const hashedPassword = await bcrypt.hash(password, 10);

    // Step 6: Insert into farmer table (subclass)
    const farmerQuery = 'INSERT INTO farmer (nic, password, name, age, mobile, experince) VALUES (?, ?, ?, ?, ?, ?)';
    const [farmerResult] = await connection.query(farmerQuery, [
      nic, hashedPassword, name, age || null, mobile || null, experience || null
    ]);

    // Step 7: Insert into person table (superclass) - only if NIC does not already exist there
    if (existingPerson.length === 0) {
      const personQuery = 'INSERT INTO person (nic, password, name, age, mobile, person_type) VALUES (?, ?, ?, ?, ?, ?)';
      await connection.query(personQuery, [
        nic, hashedPassword, name, age || null, mobile || null, 'farmer'
      ]);
    }

    // Step 8: Commit transaction
    await connection.commit();

    // Step 9: Return 201 success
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
