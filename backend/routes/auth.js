const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { authenticate } = require('../middleware/auth');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  next();
};
const tokenFor = user => jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

router.post('/register',
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be at least 2 characters.'),
  body('email').isEmail().withMessage('Enter a valid email.'),
  body('password').isLength({ min: 8 }).withMessage('Password must contain at least 8 characters.'),
  validate,
  asyncHandler(async (req, res) => {
    const { name, email, password, phone } = req.body;
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
    if (existing.length) return res.status(409).json({ message: 'An account with this email already exists.' });
    const hash = await bcrypt.hash(password, 12);
    const [result] = await db.query('INSERT INTO users (name,email,password_hash,phone) VALUES (?,?,?,?)', [name, email.toLowerCase(), hash, phone || null]);
    const user = { id: result.insertId, name, email: email.toLowerCase(), role: 'user' };
    res.status(201).json({ token: tokenFor(user), user });
  })
);

router.post('/login',
  body('email').isEmail().withMessage('Enter a valid email.'),
  body('password').notEmpty().withMessage('Password is required.'),
  validate,
  asyncHandler(async (req, res) => {
    const [rows] = await db.query('SELECT id,name,email,password_hash,role FROM users WHERE email = ?', [req.body.email.toLowerCase()]);
    if (!rows.length || !(await bcrypt.compare(req.body.password, rows[0].password_hash))) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }
    const { password_hash, ...user } = rows[0];
    res.json({ token: tokenFor(user), user });
  })
);

router.get('/me', authenticate, asyncHandler(async (req, res) => {
  const [rows] = await db.query('SELECT id,name,email,phone,role,created_at FROM users WHERE id = ?', [req.user.id]);
  if (!rows.length) return res.status(404).json({ message: 'User not found.' });
  res.json({ user: rows[0] });
}));

module.exports = router;
