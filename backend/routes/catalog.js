const router = require('express').Router();
const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
router.get('/doctors', asyncHandler(async (req,res) => {
  const [doctors] = await db.query('SELECT id,name,specialization,experience_years,fee,bio,avatar_url FROM doctors WHERE active=1 ORDER BY name');
  res.json({doctors});
}));
router.get('/services', asyncHandler(async (req,res) => {
  const [services] = await db.query('SELECT id,name,description,duration_minutes,price FROM services WHERE active=1 ORDER BY name');
  res.json({services});
}));
module.exports = router;
