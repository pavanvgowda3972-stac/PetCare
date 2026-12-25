CREATE DATABASE IF NOT EXISTS petcare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE petcare;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('user','admin','doctor') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(80) NOT NULL,
  species VARCHAR(40) NOT NULL,
  breed VARCHAR(80),
  age_years DECIMAL(4,1),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  specialization VARCHAR(100) NOT NULL,
  experience_years INT DEFAULT 1,
  fee DECIMAL(10,2) NOT NULL DEFAULT 500,
  bio TEXT,
  avatar_url VARCHAR(500),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  user_id INT NULL UNIQUE,
  CONSTRAINT fk_doctors_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  duration_minutes INT NOT NULL DEFAULT 30,
  price DECIMAL(10,2) NOT NULL DEFAULT 500,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  pet_id INT NOT NULL,
  doctor_id INT NOT NULL,
  service_id INT NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status ENUM('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
  reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_appt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_appt_pet FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE,
  CONSTRAINT fk_appt_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id),
  CONSTRAINT fk_appt_service FOREIGN KEY (service_id) REFERENCES services(id),
  INDEX idx_doctor_slot (doctor_id, appointment_date, appointment_time, status)
);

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
  CONSTRAINT fk_listing_seller FOREIGN KEY (seller_user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_listing_status (status, created_at)
);

INSERT INTO doctors (name,specialization,experience_years,fee,bio,avatar_url) VALUES
('Dr. Ananya Rao','Veterinary Surgeon',8,700,'Compassionate care with a focus on preventive health.','https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400'),
('Dr. Karthik Shetty','Pet Dentist',6,600,'Special interest in dental care and oral hygiene.','https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400'),
('Dr. Meera Nair','Dermatology Specialist',5,650,'Helping pets feel comfortable, healthy and happy.','https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400')
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO services (name,description,duration_minutes,price) VALUES
('General Check-up','A complete wellness and health assessment.',30,500),
('Vaccination','Essential vaccinations and preventive care.',20,800),
('Dental Care','Oral examination and dental hygiene consultation.',45,1000),
('Grooming Consultation','Skin, coat and grooming recommendations.',30,600),
('Surgery Consultation','Initial consultation and treatment planning.',45,1200);
