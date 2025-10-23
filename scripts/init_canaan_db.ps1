# === REINITIALISATION DE LA BASE CANAAN ===
$mysqlPath = "C:\xampp\mysql\bin\mysql.exe"
$dbName = "canaan_database"
$user = "root"
$pass = ""  # mot de passe vide

Write-Host "=== Création de la base $dbName ===" -ForegroundColor Cyan

# Supprimer et recréer la base directement
& $mysqlPath -u $user -e "DROP DATABASE IF EXISTS $dbName;"
& $mysqlPath -u $user -e "CREATE DATABASE $dbName CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Créer les tables dans la base
$sql = @"
USE $dbName;

CREATE TABLE familiers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  classe VARCHAR(50),
  icone VARCHAR(255),
  rarete VARCHAR(50),
  description TEXT
);

CREATE TABLE materiaux (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  icone VARCHAR(255),
  ville VARCHAR(100),
  rarete VARCHAR(50)
);

CREATE TABLE instances (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  image VARCHAR(255),
  niveau INT,
  description TEXT
);

CREATE TABLE liaisons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_familier INT,
  id_materiau INT,
  quantite INT DEFAULT 1,
  FOREIGN KEY (id_familier) REFERENCES familiers(id),
  FOREIGN KEY (id_materiau) REFERENCES materiaux(id)
);
"@

# Écrire le SQL dans un fichier temporaire
$tmp = "$env:TEMP\canaan_init.sql"
$sql | Out-File -FilePath $tmp -Encoding UTF8

# Exécuter le fichier SQL
& $mysqlPath -u $user $dbName < $tmp

# Nettoyer
Remove-Item $tmp -Force

Write-Host "=== ✅ Base $dbName créée avec succès ===" -ForegroundColor Green
