<?php
// === IMPORT AUTOMATIQUE DES MATERIAUX CANAAN ===

require_once __DIR__ . '/../data/config_canaan.php';

echo "<h2>💎 Import automatique des matériaux Canaan</h2>";

// Données officielles (basées sur ta correspondance)
$materials = [
    // Karugarner (10+)
    ["Cuir", "Karugarner", "Commun"],
    ["Tissu", "Karugarner", "Commun"],
    ["Fer", "Karugarner", "Peu commun"],
    ["Bronze", "Karugarner", "Peu commun"],
    ["Métal météorite", "Karugarner", "Rare"],
    ["Soie", "Karugarner", "Rare"],
    ["Tissu magique", "Karugarner", "Très rare"],
    ["Perle noire", "Karugarner", "Très rare"],

    // Goradora (30+)
    ["Cuir", "Goradora", "Commun"],
    ["Tissu", "Goradora", "Commun"],
    ["Diamant", "Goradora", "Rare"],
    ["Rubis", "Goradora", "Rare"],
    ["Perle blanche", "Goradora", "Rare"],
    ["Béryo (émeraude)", "Goradora", "Rare"],
    ["Jade squelette (foncé)", "Goradora", "Très rare"],
    ["Tissu magique", "Goradora", "Très rare"],

    // Kazan (30+)
    ["Fer", "Kazan", "Commun"],
    ["Bronze", "Kazan", "Commun"],
    ["Béryo (émeraude)", "Kazan", "Rare"],
    ["Soie", "Kazan", "Rare"],

    // Felyas (50+)
    ["Tissu", "Felyas", "Commun"],
    ["Argent", "Felyas", "Rare"],
    ["Métal météorite", "Felyas", "Rare"],
    ["Jade squelette (foncé)", "Felyas", "Très rare"],

    // Péninsule de Kartal (50+)
    ["Cuir", "Péninsule de Kartal", "Commun"],
    ["Tissu magique", "Péninsule de Kartal", "Rare"],
    ["Diamant", "Péninsule de Kartal", "Rare"],
    ["Or", "Péninsule de Kartal", "Très rare"],

    // Terrelfic / Helven
    ["Rubis", "Terrelfic (Helven)", "Rare"],
    ["Perle blanche", "Terrelfic (Helven)", "Rare"],
    ["Pierre divine", "Terrelfic (Helven)", "Très rare"],
    ["Béryo (émeraude)", "Terrelfic (Helven)", "Très rare"],
    ["Perle noire", "Terrelfic (Helven)", "Très rare"]
];

// Insertion
$inserted = 0;
foreach ($materials as $mat) {
    [$nom, $ville, $rarete] = $mat;
    $stmt = $conn->prepare("INSERT INTO materiaux (nom, ville, rarete) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $nom, $ville, $rarete);
    if ($stmt->execute()) {
        $inserted++;
    }
}
echo "<p>✅ $inserted matériaux importés avec succès.</p>";

$conn->close();
echo "<p>=== Import terminé ===</p>";
?>
