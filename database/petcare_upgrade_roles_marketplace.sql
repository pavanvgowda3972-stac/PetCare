-- Run this ONCE in phpMyAdmin after selecting the petcare database.
-- It upgrades an existing PetCare database without deleting current users or appointments.

ALTER TABLE users
  MODIFY role ENUM('user','admin','doctor') NOT NULL DEFAULT 'user';

ALTER TABLE doctors
  ADD COLUMN user_id INT NULL,
  ADD UNIQUE KEY uq_doctors_user_id (user_id),
  ADD CONSTRAINT fk_doctors_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS pet_listings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  seller_user_id INT NOT NULL,
  pet_name VARCHAR(80) NOT NULL,
  species VARCHAR(40) NOT NULL,
  breed VARCHAR(80),
  age_years DECIMAL(4,1),
  price DECIMAL(10,2) NOT NULL,
  description TEXT,
  contact_phone VARCHAR(20),
  status ENUM('pending','approved','rejected','sold') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_listing_seller FOREIGN KEY (seller_user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_listing_status (status, created_at)
);

-- Link the doctor login to the first seeded doctor profile.
-- Change the doctor profile ID if you want to assign a different profile.
UPDATE doctors
SET user_id = (SELECT id FROM users WHERE email='doctor@gmail.com' LIMIT 1)
WHERE id = (SELECT min_id FROM (SELECT MIN(id) AS min_id FROM doctors) AS first_doctor)
  AND EXISTS (SELECT 1 FROM users WHERE email='doctor@gmail.com');
