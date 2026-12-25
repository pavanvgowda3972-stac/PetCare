const router = require('express').Router();
const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);

router.get('/', asyncHandler(async (req,res) => {
  const [rows] = await db.query('SELECT * FROM pets WHERE user_id=? ORDER BY created_at DESC', [req.user.id]);
  res.json({ pets: rows });
}));
router.post('/', asyncHandler(async (req,res) => {
  const { name, species, breed, age_years, notes } = req.body;
  if (!name?.trim() || !species?.trim()) return res.status(400).json({message:'Pet name and species are required.'});
  const [result] = await db.query('INSERT INTO pets (user_id,name,species,breed,age_years,notes) VALUES (?,?,?,?,?,?)',
    [req.user.id,name.trim(),species.trim(),breed || null,age_years || null,notes || null]);
  const [rows] = await db.query('SELECT * FROM pets WHERE id=?',[result.insertId]);
  res.status(201).json({ pet: rows[0] });
}));
router.delete('/:id', asyncHandler(async (req,res) => {
  const [result] = await db.query('DELETE FROM pets WHERE id=? AND user_id=?',[req.params.id,req.user.id]);
  if (!result.affectedRows) return res.status(404).json({message:'Pet not found.'});
  res.json({message:'Pet removed.'});
}));
module.exports = router;
