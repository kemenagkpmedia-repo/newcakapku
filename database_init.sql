-- Script Pembuatan Database MySQL untuk Sistem LANCAR
-- Silakan jalankan script ini di dalam phpMyAdmin atau HeidiSQL

-- 1. Buat Database
CREATE DATABASE IF NOT EXISTS lancar_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lancar_db;

-- 2. Buat Tabel Users
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nip VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'kepala kantor', 'kepala satker', 'kepala seksi', 'pegawai') NOT NULL,
  birth_year INT NOT NULL,
  department VARCHAR(100),
  satker_seksi VARCHAR(100)
) ENGINE=InnoDB;

-- 3. Buat Tabel SKPs (Sasaran Kinerja Pegawai)
CREATE TABLE IF NOT EXISTS skps (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  year INT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  rhk TEXT,
  reviewer_id INT,
  review_note TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Buat Tabel Activities (Catatan Harian Kinerja)
CREATE TABLE IF NOT EXISTS activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  date DATETIME NOT NULL,
  skp_id INT NOT NULL,
  ik_id VARCHAR(50) NOT NULL,
  sk_id VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (skp_id) REFERENCES skps(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Buat Tabel Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Catatan: Data awal (Seeding) untuk User tidak disertakan pada file SQL ini.
-- Nanti, saat Anda menyalakan ulang 'npm run dev', server Node.js akan secara otomatis
-- memasukkan data Admin dan Pegawai ke MySQL menggunakan hashing password yang benar.
