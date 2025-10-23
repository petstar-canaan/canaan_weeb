<?php
require_once __DIR__ . '/../data/config_canaan.php';

echo "<h2>🐾 Liste des familiers</h2>";
$result = $conn->query("SELECT id, nom, classe, rarete FROM familiers LIMIT 20");
if ($result && $result->num_rows > 0) {
    echo "<table border='1' cellpadding='6'><tr><th>ID</th><th>Nom</th><th>Classe</th><th>Rareté</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr><td>{$row['id']}</td><td>{$row['nom']}</td><td>{$row['classe']}</td><td>{$row['rarete']}</td></tr>";
    }
    echo "</table>";
} else {
    echo "<p>Aucun familier trouvé.</p>";
}

echo "<h2>💎 Liste des matériaux</h2>";
$result = $conn->query("SELECT id, nom, ville, rarete FROM materiaux LIMIT 20");
if ($result && $result->num_rows > 0) {
    echo "<table border='1' cellpadding='6'><tr><th>ID</th><th>Nom</th><th>Ville</th><th>Rareté</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr><td>{$row['id']}</td><td>{$row['nom']}</td><td>{$row['ville']}</td><td>{$row['rarete']}</td></tr>";
    }
    echo "</table>";
} else {
    echo "<p>Aucun matériau trouvé.</p>";
}

echo "<h2>🗺️ Liste des instances</h2>";
$result = $conn->query("SELECT id, nom, niveau FROM instances LIMIT 20");
if ($result && $result->num_rows > 0) {
    echo "<table border='1' cellpadding='6'><tr><th>ID</th><th>Nom</th><th>Niveau</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr><td>{$row['id']}</td><td>{$row['nom']}</td><td>{$row['niveau']}</td></tr>";
    }
    echo "</table>";
} else {
    echo "<p>Aucune instance trouvée.</p>";
}

$conn->close();
?>
