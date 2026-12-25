const router = require('express').Router();
const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const [listings] = await db.query(`
    SELECT l.id,l.pet_name,l.species,l.breed,l.age_years,l.price,l.description,l.contact_phone,l.status,
      u.name AS seller_name,u.email AS seller_email
    FROM pet_listings l JOIN users u ON u.id=l.seller_user_id
    WHERE l.status='approved'
    ORDER BY l.created_at DESC`);
  res.json({ listings });
}));

router.get('/mine', asyncHandler(async (req, res) => {
  const [listings] = await db.query(
    'SELECT * FROM pet_listings WHERE seller_user_id=? ORDER BY created_at DESC', [req.user.id]);
  res.json({ listings });
}));

router.post('/', asyncHandler(async (req, res) => {
  const { pet_name, species, breed, age_years, price, description, contact_phone } = req.body;
  if (!pet_name?.trim() || !species?.trim() || price === undefined || Number(price) <= 0) {
    return res.status(400).json({ message: 'Pet name, species and a valid asking price are required.' });
  }
  const [result] = await db.query(`
    INSERT INTO pet_listings
      (seller_user_id,pet_name,species,breed,age_years,price,description,contact_phone,status)
    VALUES (?,?,?,?,?,?,?,?,'pending')`,
    [req.user.id, pet_name.trim(), species.trim(), breed || null,
      age_years || null, Number(price), description || null, contact_phone || null]);
  res.status(201).json({ message: 'Your listing was submitted for admin approval.', listingId: result.insertId });
}));

router.patch('/:id/sold', asyncHandler(async (req, res) => {
  const [result] = await db.query(
    "UPDATE pet_listings SET status='sold' WHERE id=? AND seller_user_id=? AND status='approved'",
    [req.params.id, req.user.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Approved listing not found.' });
  res.json({ message: 'Listing marked as sold.' });
}));
module.exports = router;
