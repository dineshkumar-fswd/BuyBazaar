-- BuyBazaar MySQL Database Schema
-- Run this script in MySQL Workbench or MySQL CLI before starting the backend server.

CREATE DATABASE IF NOT EXISTS buybazaar_db;
USE buybazaar_db;

-- 1. Users table (Customers & Admins)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer', 'admin') DEFAULT 'customer',
  phone VARCHAR(40) DEFAULT '',
  address VARCHAR(255) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Products table (for Admin Product CRUD)
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  discount_percentage DECIMAL(5, 2) DEFAULT 0,
  category VARCHAR(80) NOT NULL,
  brand VARCHAR(100) DEFAULT 'Generic',
  stock INT DEFAULT 10,
  rating DECIMAL(3, 1) DEFAULT 4.5,
  thumbnail VARCHAR(500) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Orders table (Saved from Checkout, managed in Admin Orders)
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(40) PRIMARY KEY,
  user_id INT NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(160) NOT NULL,
  customer_phone VARCHAR(40) NOT NULL,
  street VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(30) NOT NULL,
  country VARCHAR(100) NOT NULL,
  notes TEXT,
  subtotal DECIMAL(10, 2) NOT NULL,
  shipping_cost DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  status ENUM('Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled') DEFAULT 'Processing',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 4. Order Items table
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(40) NOT NULL,
  product_id VARCHAR(80) NOT NULL,
  title VARCHAR(200) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL,
  thumbnail VARCHAR(500) DEFAULT '',
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- Seed default Admin and Customer accounts
-- Admin Login: admin@buybazaar.com / Admin123!
-- Customer Login: demo@buybazaar.com / BuyBazaar123!
INSERT IGNORE INTO users (name, email, password_hash, role, phone, address) VALUES
(
  'BuyBazaar Admin',
  'admin@buybazaar.com',
  '47633d0a6eff16bb26b5268dec775769:f9f316e73f8cb28b553da2ab5677214ba5f3dbe17e6310088b20af7eec9bb70144f1aadc4f24e4ef74e8e579f5864d96fe0e9df31cfac5f07eb892d56ddf599c',
  'admin',
  '+1 (555) 900-1122',
  '100 Market Street, San Francisco, CA'
),
(
  'Aarav Mehta',
  'demo@buybazaar.com',
  '2ceedaee2a0900d60dd522d96df3edbd:88241f9f1f9d1a0871e626e6844d4987bf190d6db012d90ce008adb7f56f46efad0184751b0e8609004f728a9577c8989c08b93a9ef0c4d5070c588da70cc1f9',
  'customer',
  '+1 (555) 234-8910',
  '742 Evergreen Terrace, San Francisco, CA'
);
