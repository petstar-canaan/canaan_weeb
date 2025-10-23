-- === Base de données Canaan ===
CREATE DATABASE IF NOT EXISTS canaan_database CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE canaan_database;

-- === Table des familiers ===
CREATE TABLE IF NOT EXISTS familiers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  classe VARCHAR(50),
  icone VARCHAR(255),
  rarete VARCHAR(50),
  description TEXT
);

-- === Table des matériaux ===
CREATE TABLE IF NOT EXISTS materiaux (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  icone VARCHAR(255),
  ville VARCHAR(100),
  rarete VARCHAR(50)
);

-- === Table des instances ===
CREATE TABLE IF NOT EXISTS instances (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  image VARCHAR(255),
  niveau INT,
  description TEXT
);

-- === Table des liaisons ===
CREATE TABLE IF NOT EXISTS liaisons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_familier INT,
  id_materiau INT,
  quantite INT DEFAULT 1,
  FOREIGN KEY (id_familier) REFERENCES familiers(id),
  FOREIGN KEY (id_materiau) REFERENCES materiaux(id)
);

-- Indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_familiers_nom ON familiers (nom);
CREATE INDEX IF NOT EXISTS idx_familiers_classe ON familiers (classe);
CREATE INDEX IF NOT EXISTS idx_materiaux_nom ON materiaux (nom);
CREATE INDEX IF NOT EXISTS idx_materiaux_ville ON materiaux (ville);
CREATE INDEX IF NOT EXISTS idx_instances_nom ON instances (nom);
