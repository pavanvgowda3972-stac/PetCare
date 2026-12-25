const router = require('express').Router();
const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { authenticate, adminOnly } = require('../middleware/auth');
router.use(authenticate, adminOnly);
router.get('/appointments', asyncHandler(async (req,res) => {
  const [appointments] = await db.query(`
    SELECT a.id,a.appointment_date,a.appointment_time,a.status,u.name AS customer_name,
    p.name AS pet_name,d.name AS doctor_name,s.name AS service_name
    FROM appointments a JOIN users u ON u.id=a.user_id JOIN pets p ON p.id=a.pet_id
    JOIN doctors d ON d.id=a.doctor_id JOIN services s ON s.id=a.service_id
    ORDER BY a.appointment_date DESC,a.appointment_time DESC`);
  res.json({appointments});
}));
router.patch('/appointments/:id/status', asyncHandler(async (req,res) => {
  const allowed = ['pending','confirmed','completed','cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({message:'Invalid status.'});
  const [result] = await db.query('UPDATE appointments SET status=? WHERE id=?',[req.body.status,req.params.id]);
  if (!result.affectedRows) return res.status(404).json({message:'Appointment not found.'});
  res.json({message:'Appointment status updated.'});
}));


router.get('/doctors', asyncHandler(async (req,res) => {
  const [doctors] = await db.query('SELECT id,user_id,name,specialization,experience_years,fee,active FROM doctors ORDER BY name');
  res.json({doctors});
}));
router.patch('/doctors/:id/active', asyncHandler(async (req,res) => {
  const active = req.body.active ? 1 : 0;
  const [result] = await db.query('UPDATE doctors SET active=? WHERE id=?',[active,req.params.id]);
  if (!result.affectedRows) return res.status(404).json({message:'Doctor profile not found.'});
  res.json({message:'Doctor profile updated.'});
}));

router.get('/users', asyncHandler(async (req,res) => {
  const [users] = await db.query('SELECT id,name,email,phone,role,created_at FROM users ORDER BY created_at DESC');
  res.json({users});
}));
router.get('/marketplace', asyncHandler(async (req,res) => {
  const [listings] = await db.query(`
    SELECT l.*,u.name AS seller_name,u.email AS seller_email
    FROM pet_listings l JOIN users u ON u.id=l.seller_user_id
    ORDER BY l.created_at DESC`);
  res.json({listings});
}));
router.patch('/marketplace/:id/status', asyncHandler(async (req,res) => {
  const allowed = ['approved','rejected'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({message:'Invalid listing status.'});
  const [result] = await db.query(
    'UPDATE pet_listings SET status=? WHERE id=? AND status IN (\'pending\',\'approved\',\'rejected\')',
    [req.body.status,req.params.id]);
  if (!result.affectedRows) return res.status(404).json({message:'Listing not found.'});
  res.json({message:'Pet listing status updated.'});
}));
module.exports = router;
