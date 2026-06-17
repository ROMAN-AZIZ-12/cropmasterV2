const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add market listing
router.post('/addNew', async (req, res) => {
  try {
    const { farmlandid, cropid, crop_name, farmernic, quantity, price_per_unit, listing_date, status } = req.body;

    if (!farmlandid || !cropid || !farmernic || !quantity || !price_per_unit) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const query = 'INSERT INTO marketlisting (farmlandid, cropid, crop_name, farmernic, quantity, price_per_unit, status, listing_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    const [result] = await pool.query(query, [farmlandid, cropid, crop_name || null, farmernic, quantity, price_per_unit, status || 'Available', listing_date || new Date().toISOString().split('T')[0]]);

    res.status(201).json({
      success: true,
      message: 'Crop listed successfully',
      data: {
        listingid: result.insertId
      }
    });
  } catch (error) {
    console.error('Error adding market listing:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get available market listings
router.get('/available', async (req, res) => {
  try {
    const query = "SELECT * FROM marketlisting WHERE status = 'Available'";
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching available listings:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get farmer's market listings
router.get('/farmer/:nic', async (req, res) => {
  try {
    const { nic } = req.params;
    const query = 'SELECT * FROM marketlisting WHERE farmernic = ?';
    const [rows] = await pool.query(query, [nic]);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching farmer listings:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all market listings
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM marketlisting';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching market listings:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT - Update listing status
router.put('/updateStatus/:listingID/:status', async (req, res) => {
  try {
    const { listingID, status } = req.params;

    const query = 'UPDATE marketlisting SET status = ? WHERE listingid = ?';
    await pool.query(query, [status, listingID]);

    res.status(200).json({
      success: true,
      message: 'Listing status updated'
    });
  } catch (error) {
    console.error('Error updating listing status:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
