const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// POST - Add new farmland
router.post('/addNew', async (req, res) => {
  try {
    const { name, size, location, farmerNIC, cropID, ownerNIC } = req.body;

    if (!name || !size || !location) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    console.log('[DEBUG] Adding farmland:', { name, size, location, ownerNIC, farmerNIC });
    const query = 'INSERT INTO farmland (name, size, location, farmernic, cropid, ownernic) VALUES (?, ?, ?, ?, ?, ?)';
    const [result] = await pool.query(query, [name, size, location, farmerNIC || null, cropID || 0, ownerNIC || null]);

    res.status(201).json({
      success: true,
      message: 'Farmland added successfully',
      data: {
        farmlandid: result.insertId,
        name,
        location
      }
    });
  } catch (error) {
    console.error('Error adding farmland:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all farmlands
router.get('/getAll', async (req, res) => {
  try {
    const query = `SELECT f.*,
                   (SELECT name FROM crop WHERE cropID = f.cropID) as cropName,
                   (SELECT name FROM farmer WHERE nic = f.farmernic) as farmerName,
                   (SELECT name FROM storage WHERE storageid = f.storageid) AS storageName,
                   (SELECT method FROM harvest WHERE methodid = f.harvestid) AS harvestMethod,
                   (SELECT method FROM irrigation WHERE systemid = f.irrigationid) AS irrigationMethod
                   FROM farmland f`;
    const [rows] = await pool.query(query);

    console.log('[DEBUG] First farmland row keys:', rows.length > 0 ? Object.keys(rows[0]) : 'empty');
    console.log('[DEBUG] First farmland storageid:', rows.length > 0 ? rows[0].storageid : 'none');
    console.log('[DEBUG] First farmland storageName:', rows.length > 0 ? rows[0].storageName : 'none');
    console.log('[DEBUG] First farmland harvestid:', rows.length > 0 ? rows[0].harvestid : 'none');
    console.log('[DEBUG] First farmland harvestMethod:', rows.length > 0 ? rows[0].harvestMethod : 'none');

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching farmlands:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get farmlands by owner NIC
router.get('/owner/:ownerNic', async (req, res) => {
  try {
    const { ownerNic } = req.params;
    console.log('[DEBUG] Fetching farmlands for owner:', ownerNic);
    const query = `SELECT f.*,
                   (SELECT name FROM crop WHERE cropid = f.cropid) as cropName,
                   (SELECT name FROM farmer WHERE nic = f.farmernic) as farmerName,
                   (SELECT name FROM storage WHERE storageid = f.storageid) AS storageName,
                   (SELECT method FROM harvest WHERE methodid = f.harvestid) AS harvestMethod,
                   (SELECT method FROM irrigation WHERE systemid = f.irrigationid) AS irrigationMethod
                   FROM farmland f
                   WHERE f.ownernic = ?`;
    const [rows] = await pool.query(query, [ownerNic]);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching owner farmlands:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get all farmlands by farmer NIC
router.get('/getAll/:nic', async (req, res) => {
  try {
    const { nic } = req.params;
    const query = `SELECT f.*,
                   (SELECT name FROM crop WHERE cropid = f.cropid) as cropName,
                   (SELECT name FROM storage WHERE storageid = f.storageid) AS storageName,
                   (SELECT method FROM harvest WHERE methodid = f.harvestid) AS harvestMethod,
                   (SELECT method FROM irrigation WHERE systemid = f.irrigationid) AS irrigationMethod
                   FROM farmland f
                   WHERE f.farmernic = ?`;
    const [rows] = await pool.query(query, [nic]);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching farmlands:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get cropped farmlands by farmer NIC
router.get('/croped/:nic', async (req, res) => {
  try {
    const { nic } = req.params;
    const query = `SELECT f.*,
                   (SELECT name FROM crop WHERE cropid = f.cropid) as cropName
                   FROM farmland f
                   WHERE f.farmernic = ? AND f.cropid != 0 AND f.cropid IS NOT NULL`;
    const [rows] = await pool.query(query, [nic]);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching cropped farmlands:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get uncropped farmlands by farmer NIC
router.get('/uncroped/:nic', async (req, res) => {
  try {
    const { nic } = req.params;
    const query = `SELECT f.* FROM farmland f
                   WHERE f.farmernic = ? AND (f.cropid = 0 OR f.cropid IS NULL)`;
    const [rows] = await pool.query(query, [nic]);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching uncropped farmlands:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get farmlands without farmer assignment
router.get('/noNic', async (req, res) => {
  try {
    const query = 'SELECT * FROM farmland WHERE farmernic IS NULL';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching unassigned farmlands:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Get farmlands with farmer assignment
router.get('/nic', async (req, res) => {
  try {
    const query = 'SELECT * FROM farmland WHERE farmernic IS NOT NULL';
    const [rows] = await pool.query(query);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching assigned farmlands:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET - Dashboard stats
router.get('/stats/dashboard', async (req, res) => {
  try {
    const totalFarmlandsQuery = 'SELECT COUNT(*) as total FROM farmland';
    const cultivatedQuery = 'SELECT COUNT(*) as total FROM farmland WHERE cropid IS NOT NULL AND cropid != 0';
    const uncultivatedQuery = 'SELECT COUNT(*) as total FROM farmland WHERE cropid IS NULL OR cropid = 0';
    const totalFarmersQuery = 'SELECT COUNT(*) as total FROM farmer';
    const experiencedQuery = 'SELECT COUNT(*) as total FROM farmer WHERE experince IS NOT NULL AND experince != \'\'';
    const inexperiencedQuery = 'SELECT COUNT(*) as total FROM farmer WHERE experince IS NULL OR experince = \'\'';

    const [[totalFarmlands]] = await pool.query(totalFarmlandsQuery);
    const [[cultivated]] = await pool.query(cultivatedQuery);
    const [[uncultivated]] = await pool.query(uncultivatedQuery);
    const [[totalFarmers]] = await pool.query(totalFarmersQuery);
    const [[experienced]] = await pool.query(experiencedQuery);
    const [[inexperienced]] = await pool.query(inexperiencedQuery);

    res.status(200).json({
      success: true,
      data: {
        totalFarmlands: totalFarmlands.total,
        cultivatedFarmlands: cultivated.total,
        uncultivatedFarmlands: uncultivated.total,
        totalFarmers: totalFarmers.total,
        experiencedFarmers: experienced.total,
        inexperiencedFarmers: inexperienced.total
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT - Update crop for farmland (CRITICAL BUSINESS RULE: ONE CROP PER FARMLAND)
router.put('/updateCrop/:farmlandId/:cropId', async (req, res) => {
  try {
    const { farmlandId, cropId } = req.params;

    // Check if farmland already has a crop
    const checkQuery = 'SELECT cropid FROM farmland WHERE farmlandid = ?';
    const [checkRows] = await pool.query(checkQuery, [farmlandId]);

    if (checkRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Farmland not found' });
    }

    if (checkRows[0].cropid !== null && checkRows[0].cropid !== 0) {
      console.log('[VALIDATION] Crop already assigned to farmland:', farmlandId);
      return res.status(400).json({ success: false, message: 'This farmland already has a crop assigned. Each farmland can only have one crop.' });
    }

    // Update the crop
    const updateQuery = 'UPDATE farmland SET cropid = ? WHERE farmlandid = ?';
    await pool.query(updateQuery, [cropId, farmlandId]);

    // Fetch updated farmland
    const fetchQuery = `SELECT f.*, (SELECT name FROM crop WHERE cropid = f.cropid) as cropName FROM farmland f WHERE f.farmlandid = ?`;
    const [updatedRows] = await pool.query(fetchQuery, [farmlandId]);

    res.status(200).json({
      success: true,
      message: 'Crop assigned successfully',
      data: updatedRows[0]
    });
  } catch (error) {
    console.error('Error updating crop:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT - Update farmer for farmland
router.put('/updateFarmer/:farmlandId/:farmerNic', async (req, res) => {
  try {
    const { farmlandId, farmerNic } = req.params;

    // Check if this farmland exists
    const [farmlandRows] = await pool.query(
      'SELECT * FROM farmland WHERE farmlandid = ?',
      [farmlandId]
    );
    if (farmlandRows.length === 0) {
      console.log('[VALIDATION] Farmland not found:', farmlandId);
      return res.status(404).json({ 
        success: false, 
        message: 'Farmland not found' 
      });
    }

    // CRITICAL CHECK: Is this farmer already assigned to any farmland?
    const [existingAssignment] = await pool.query(
      'SELECT farmlandid, name FROM farmland WHERE farmernic = ?',
      [farmerNic]
    );

    // If farmer is assigned to a DIFFERENT farmland, block it
    if (existingAssignment.length > 0 && 
        existingAssignment[0].farmlandid !== parseInt(farmlandId)) {
      console.log('[VALIDATION] Farmer already assigned to another farmland:', { farmerNic, existingFarmland: existingAssignment[0].farmlandid });
      return res.status(400).json({
        success: false,
        message: `This farmer is already assigned to farmland: "${existingAssignment[0].name}". A farmer can only manage one farmland at a time.`
      });
    }

    console.log('[DEBUG] Assigning farmer to farmland:', { farmlandId, farmerNic });
    // Safe to assign — update the farmer
    await pool.query(
      'UPDATE farmland SET farmernic = ? WHERE farmlandid = ?',
      [farmerNic, farmlandId]
    );

    const [updatedRows] = await pool.query(
      `SELECT f.*, 
       (SELECT name FROM farmer WHERE nic = f.farmernic) as farmerName
       FROM farmland f WHERE f.farmlandid = ?`,
      [farmlandId]
    );

    res.status(200).json({
      success: true,
      message: 'Farmer assigned successfully',
      data: updatedRows[0]
    });
  } catch (error) {
    console.error('Error updating farmer:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT - Update irrigation
router.put('/updateIrrigation/:farmlandId/:irrigationId', async (req, res) => {
  try {
    const { farmlandId, irrigationId } = req.params;

    const query = 'UPDATE farmland SET irrigationid = ? WHERE farmlandid = ?';
    await pool.query(query, [irrigationId, farmlandId]);

    // Fetch updated farmland
    const fetchQuery = 'SELECT * FROM farmland WHERE farmlandid = ?';
    const [updatedRows] = await pool.query(fetchQuery, [farmlandId]);

    res.status(200).json({
      success: true,
      message: 'Irrigation assigned successfully',
      data: updatedRows[0]
    });
  } catch (error) {
    console.error('Error updating irrigation:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT - Update harvest
router.put('/updateHarvest/:farmlandId/:harvestId', async (req, res) => {
  try {
    const { farmlandId, harvestId } = req.params;

    const query = 'UPDATE farmland SET harvestid = ? WHERE farmlandid = ?';
    await pool.query(query, [harvestId, farmlandId]);

    // Fetch updated farmland
    const fetchQuery = 'SELECT * FROM farmland WHERE farmlandid = ?';
    const [updatedRows] = await pool.query(fetchQuery, [farmlandId]);

    res.status(200).json({
      success: true,
      message: 'Harvest assigned successfully',
      data: updatedRows[0]
    });
  } catch (error) {
    console.error('Error updating harvest:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT - Update storage
router.put('/updateStorage/:farmlandId/:storageId', async (req, res) => {
  try {
    const { farmlandId, storageId } = req.params;

    const query = 'UPDATE farmland SET storageid = ? WHERE farmlandid = ?';
    await pool.query(query, [storageId, farmlandId]);

    // Fetch updated farmland
    const fetchQuery = 'SELECT * FROM farmland WHERE farmlandid = ?';
    const [updatedRows] = await pool.query(fetchQuery, [farmlandId]);

    res.status(200).json({
      success: true,
      message: 'Storage assigned successfully',
      data: updatedRows[0]
    });
  } catch (error) {
    console.error('Error updating storage:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
