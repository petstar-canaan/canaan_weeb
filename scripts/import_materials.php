<?php
// === IMPORT AUTOMATIQUE DES MATERIAUX CANAAN ===

require_once __DIR__ . '/../data/config_canaan.php';

header('Content-Type: text/html; charset=utf-8');
echo "<h2>💎 Import automatique des matériaux Canaan</h2>";

// Option: vider la table avant import (?truncate=1)
$truncate = isset($_GET['truncate']) && $_GET['truncate'] == '1';
if ($truncate) {
    $conn->query('TRUNCATE TABLE materiaux');
    echo "<p>Table materiaux vidée.</p>";
}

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

// Upsert par nom (évite doublons et complète les infos)
$inserted = 0; $updated = 0; $skipped = 0;
foreach ($materials as $mat) {
    [$nom, $ville, $rarete] = $mat;
    // Existe déjà ?
    $sel = $conn->prepare('SELECT id, ville AS v, rarete AS r FROM materiaux WHERE nom = ? LIMIT 1');
    $sel->bind_param('s', $nom);
    $sel->execute();
    $res = $sel->get_result();
    $row = $res ? $res->fetch_assoc() : null;
    $sel->close();

    if ($row) {
        // Mettre à jour ville/rarete (toujours écraser par la référence officielle)
        $upd = $conn->prepare('UPDATE materiaux SET ville = ?, rarete = ? WHERE id = ?');
        $upd->bind_param('ssi', $ville, $rarete, $row['id']);
        if ($upd->execute()) $updated++;
        $upd->close();
    } else {
        $ins = $conn->prepare('INSERT INTO materiaux (nom, ville, rarete) VALUES (?, ?, ?)');
        $ins->bind_param('sss', $nom, $ville, $rarete);
        if ($ins->execute()) $inserted++;
        $ins->close();
    }
}
echo "<p>✅ Matériaux — insérés: $inserted ; mis à jour: $updated ; inchangés: $skipped</p>";

$conn->close();
echo "<p>=== Import terminé ===</p>";
?>
