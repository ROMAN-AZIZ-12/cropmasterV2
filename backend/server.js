const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/farmer', require('./routes/farmers'));
app.use('/owner', require('./routes/owners'));
app.use('/buyer', require('./routes/buyers'));
app.use('/farmland', require('./routes/farmlands'));
app.use('/crop', require('./routes/crops'));
app.use('/disease', require('./routes/diseases'));
app.use('/hostcrop', require('./routes/hostcrops'));
app.use('/chemical', require('./routes/chemicals'));
app.use('/chemicalusage', require('./routes/chemicalusages'));
app.use('/machinery', require('./routes/machinerys'));
app.use('/machineryusage', require('./routes/machineryusages'));
app.use('/irrigation', require('./routes/irrigations'));
app.use('/harvest', require('./routes/harvests'));
app.use('/storage', require('./routes/storages'));
app.use('/weather', require('./routes/weather'));
app.use('/soil', require('./routes/soils'));
app.use('/market', require('./routes/marketlistings'));
app.use('/transaction', require('./routes/transactions'));
app.use('/person', require('./routes/persons'));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({ success: false, message: err.message });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log('📍 Base URL: http://localhost:5000\n');
});
