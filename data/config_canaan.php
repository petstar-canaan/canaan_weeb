<?php
// === CONFIGURATION CONNEXION BASE DE DONNÉES CANAAN ===
$servername = "localhost";
$username = "root";
$password = "";
$database = "canaan_database";

// Connexion à MySQL
$conn = new mysqli($servername, $username, $password, $database);

// Vérifie la connexion
if ($conn->connect_error) {
    die("Échec de connexion à la base de données : " . $conn->connect_error);
}

// Optionnel : encodage UTF-8
$conn->set_charset("utf8mb4");

// === Message facultatif ===
// echo "Connexion réussie à la base Canaan";
?>
