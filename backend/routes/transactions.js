const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add transaction
router.post('/addNew', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { listingid, buyernic, crop_name, quantity, total_amount, txn_date } = req.body;

    if (!listingid || !buyernic || !quantity || !total_amount) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    // Start transaction
    await connection.beginTransaction();

    // Create transaction record
    const txnQuery = 'INSERT INTO transaction (listingid, buyernic, crop_name, quantity, total_amount, txn_date) VALUES (?, ?, ?, ?, ?, ?)';
    const [txnResult] = await connection.query(txnQuery, [listingid, buyernic, crop_name || null, quantity, total_amount, txn_date || new Date().toISOString().split('T')[0]]);

    // Update listing status to 'Sold'
    const updateQuery = "UPDATE marketlisting SET status = 'Sold' WHERE listingid = ?";
    await connection.query(updateQuery, [listingid]);

    // Commit transaction
    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Purchase completed successfully',
      data: {
        txn_id: txnResult.insertId
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error creating transaction:', error.message);
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

// GET - Get all transactions
router.get('/getAll', async (req, res) => {
  try {
    const query = 'SELECT * FROM transaction';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching transactions:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get buyer's transactions
router.get('/buyer/:nic', async (req, res) => {
  try {
    const { nic } = req.params;
    const query = 'SELECT * FROM transaction WHERE buyernic = ? ORDER BY txn_date DESC';
    const [rows] = await pool.query(query, [nic]);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching buyer transactions:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
