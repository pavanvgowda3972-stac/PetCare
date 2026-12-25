const router = require('express').Router();
const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { authenticate, doctorOnly } = require('../middleware/auth');

router.use(authenticate, doctorOnly);

router.get('/appointments', asyncHandler(async (req, res) => {
  const [appointments] = await db.query(`
    SELECT a.id,a.appointment_date,a.appointment_time,a.status,a.reason,
      u.name AS customer_name,u.email AS customer_email,u.phone AS customer_phone,
      p.name AS pet_name,p.species,p.breed,
      d.name AS doctor_name,s.name AS service_name
    FROM appointments a
    JOIN doctors d ON d.id=a.doctor_id
    JOIN users u ON u.id=a.user_id
    JOIN pets p ON p.id=a.pet_id
    JOIN services s ON s.id=a.service_id
    WHERE d.user_id=?
    ORDER BY a.appointment_date DESC,a.appointment_time DESC`, [req.user.id]);
  res.json({ appointments });
}));

router.patch('/appointments/:id/status', asyncHandler(async (req, res) => {
  const allowed = ['confirmed','completed','cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid appointment status.' });
  const [result] = await db.query(`
    UPDATE appointments a
    JOIN doctors d ON d.id=a.doctor_id
    SET a.status=?
    WHERE a.id=? AND d.user_id=?`, [req.body.status, req.params.id, req.user.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Appointment not found for this doctor.' });
  res.json({ message: 'Appointment status updated.' });
}));
module.exports = router;
