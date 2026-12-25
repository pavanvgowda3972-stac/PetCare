const router = require('express').Router();
const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);

router.get('/', asyncHandler(async (req,res) => {
  const [appointments] = await db.query(`
    SELECT a.id,a.appointment_date,a.appointment_time,a.status,a.reason,
      p.name AS pet_name,p.species,d.name AS doctor_name,d.specialization,
      s.name AS service_name,s.price
    FROM appointments a
    JOIN pets p ON p.id=a.pet_id JOIN doctors d ON d.id=a.doctor_id
    JOIN services s ON s.id=a.service_id
    WHERE a.user_id=? ORDER BY a.appointment_date DESC,a.appointment_time DESC`, [req.user.id]);
  res.json({appointments});
}));

router.post('/', asyncHandler(async (req,res) => {
  const { pet_id, doctor_id, service_id, appointment_date, appointment_time, reason } = req.body;
  if (!pet_id || !doctor_id || !service_id || !appointment_date || !appointment_time)
    return res.status(400).json({message:'Please complete all required booking details.'});
  if (!/^\d{4}-\d{2}-\d{2}$/.test(appointment_date) || !/^\d{2}:\d{2}$/.test(appointment_time))
    return res.status(400).json({message:'Invalid appointment date or time.'});
  if (appointment_date < new Date().toISOString().slice(0,10))
    return res.status(400).json({message:'Please choose a future date.'});

  const [pet] = await db.query('SELECT id FROM pets WHERE id=? AND user_id=?',[pet_id,req.user.id]);
  if (!pet.length) return res.status(404).json({message:'Selected pet was not found.'});
  const [doctor] = await db.query('SELECT id FROM doctors WHERE id=? AND active=1',[doctor_id]);
  const [service] = await db.query('SELECT id FROM services WHERE id=? AND active=1',[service_id]);
  if (!doctor.length || !service.length) return res.status(400).json({message:'Selected doctor or service is unavailable.'});

  const [conflicts] = await db.query(
    "SELECT id FROM appointments WHERE doctor_id=? AND appointment_date=? AND appointment_time=? AND status IN ('pending','confirmed')",
    [doctor_id,appointment_date,appointment_time]);
  if (conflicts.length) return res.status(409).json({message:'This doctor is already booked at that time. Please choose another slot.'});

  const [result] = await db.query(
    'INSERT INTO appointments (user_id,pet_id,doctor_id,service_id,appointment_date,appointment_time,reason) VALUES (?,?,?,?,?,?,?)',
    [req.user.id,pet_id,doctor_id,service_id,appointment_date,appointment_time,reason || null]);
  res.status(201).json({message:'Appointment request submitted.',appointmentId:result.insertId});
}));

router.patch('/:id/cancel', asyncHandler(async (req,res) => {
  const [result] = await db.query(
    "UPDATE appointments SET status='cancelled' WHERE id=? AND user_id=? AND status IN ('pending','confirmed')",
    [req.params.id,req.user.id]);
  if (!result.affectedRows) return res.status(404).json({message:'Appointment cannot be cancelled.'});
  res.json({message:'Appointment cancelled.'});
}));
module.exports = router;
