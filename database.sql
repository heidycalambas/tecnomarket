-- Base de datos para TecnoMarket
-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS tecnomarket CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE tecnomarket;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    type ENUM('buyer', 'seller', 'admin') DEFAULT 'buyer',
    address TEXT,
    city VARCHAR(100),
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de productos
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INT DEFAULT 0,
    category VARCHAR(100),
    seller_email VARCHAR(255) NOT NULL,
    image VARCHAR(10) DEFAULT '📦',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (seller_email) REFERENCES users(email) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de pedidos
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_email VARCHAR(255) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    shipping_name VARCHAR(255) NOT NULL,
    shipping_address TEXT NOT NULL,
    shipping_city VARCHAR(100) NOT NULL,
    shipping_phone VARCHAR(20) NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_email) REFERENCES users(email) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de items del pedido
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertar usuarios de ejemplo
INSERT INTO users (email, name, password, type, address, city, phone) VALUES
('admin@tecnomarket.co', 'Administrador Principal', MD5('admin123'), 'admin', 'Carrera 15 #88-64, Bogotá', 'Bogotá', '3001234567'),
('vendedor@ejemplo.co', 'Juan Vendedor', MD5('vendedor123'), 'seller', 'Calle 100 #45-20', 'Medellín', '3107654321'),
('cliente@ejemplo.co', 'María Compradora', MD5('cliente123'), 'buyer', 'Avenida 68 #25-30', 'Cali', '3209876543');

-- Insertar productos de ejemplo
INSERT INTO products (name, description, price, stock, category, seller_email, image) VALUES
('iPhone 15 Pro Max 256GB', 'El smartphone más avanzado de Apple con Dynamic Island, cámara de 48MP y chip A17 Pro', 6999000, 8, 'Smartphones', 'admin@tecnomarket.co', '📱'),
('MacBook Air M3 13"', 'Laptop ultradelgada con chip M3, 8GB RAM, 256GB SSD, perfecta para productividad', 5499000, 12, 'Laptops', 'admin@tecnomarket.co', '💻'),
('Samsung Galaxy S24 Ultra', 'Smartphone Android con S-Pen, cámara 200MP, Snapdragon 8 Gen 3 y IA integrada', 5899000, 15, 'Smartphones', 'admin@tecnomarket.co', '📱'),
('AirPods Pro 3ra Generación', 'Audífonos inalámbricos con cancelación activa de ruido y sonido espacial personalizado', 1299000, 25, 'Audio', 'admin@tecnomarket.co', '🎧'),
('iPad Pro 12.9" M2', 'Tablet profesional con chip M2, pantalla Liquid Retina XDR y compatibilidad con Apple Pencil', 8999000, 6, 'Tablets', 'admin@tecnomarket.co', '📟'),
('Apple Watch Series 9 45mm', 'Reloj inteligente con monitor de salud avanzado, GPS y resistencia al agua', 2499000, 18, 'Wearables', 'admin@tecnomarket.co', '⌚'),
('Sony WH-1000XM5', 'Audífonos over-ear con cancelación de ruido líder en la industria y 30h de batería', 1799000, 10, 'Audio', 'admin@tecnomarket.co', '🎧'),
('Dell XPS 15 9530', 'Laptop creativa con Intel i7, RTX 4050, 16GB RAM, 1TB SSD, pantalla 3.5K OLED', 8999000, 7, 'Laptops', 'admin@tecnomarket.co', '💻'),
('Samsung Galaxy Tab S9 Ultra', 'Tablet premium con S-Pen, Snapdragon 8 Gen 2, 14.6" Dynamic AMOLED 2X', 6999000, 9, 'Tablets', 'admin@tecnomarket.co', '📟'),
('PlayStation 5 Slim', 'Consola de última generación con SSD 1TB, control DualSense y 4K 120Hz', 2499000, 14, 'Gaming', 'admin@tecnomarket.co', '🎮'),
('Nintendo Switch OLED', 'Consola híbrida con pantalla OLED 7", 64GB almacenamiento y Joy-Con neón', 1799000, 20, 'Gaming', 'admin@tecnomarket.co', '🎮'),
('GoPro HERO12 Black', 'Cámara deportiva 5.3K, HyperSmooth 6.0, estabilización vertical y 8x cámara lenta', 2199000, 11, 'Fotografía', 'admin@tecnomarket.co', '📷'),
('DJI Mini 3 Pro', 'Dron compacto con cámara 4K/60fps, 48MP, obstacle sensing y 34min vuelo', 3299000, 5, 'Drones', 'admin@tecnomarket.co', '🚁'),
('Xbox Series X 1TB', 'Consola de gaming 4K, 120fps, Quick Resume, incluye control inalámbrico', 2299000, 16, 'Gaming', 'admin@tecnomarket.co', '🎮'),
('Samsung Odyssey G9', 'Monitor gaming curvo 49" Dual QHD, 240Hz, 1ms, HDR1000, Quantum Dot', 5999000, 4, 'Monitores', 'admin@tecnomarket.co', '🖥️');

