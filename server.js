require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const db = require('./config/db');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (req,res) => {
  try { await db.query('SELECT 1'); res.json({status:'ok',database:'connected'}); }
  catch { res.status(500).json({status:'error',database:'disconnected'}); }
});
app.use('/api/auth', require('./routes/auth'));
app.use('/api/pets', require('./routes/pets'));
app.use('/api', require('./routes/catalog'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/doctor', require('./routes/doctor'));
app.use('/api/marketplace', require('./routes/marketplace'));

app.use((req,res) => res.status(404).json({message:'Route not found.'}));
app.use((err,req,res,next) => {
  console.error(err);
  res.status(500).json({message:'Something went wrong on the server.'});
});
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`PetCare API running on http://localhost:${port}`));
