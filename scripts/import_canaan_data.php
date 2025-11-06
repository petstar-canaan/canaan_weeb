<?php
// === IMPORT DES DONNÉES CANAAN DANS MYSQL ===
// Auteur : David Frey x ChatGPT

require_once __DIR__ . '/../data/config_canaan.php';

if (!headers_sent()) { header('Content-Type: text/plain; charset=utf-8'); }

// Option: vider les tables avant import (?truncate=1)
$truncate = isset($_GET['truncate']) && $_GET['truncate'] == '1';
if ($truncate) {
    $conn->query('TRUNCATE TABLE familiers');
    $conn->query('TRUNCATE TABLE materiaux');
}

// === Import des familiers (préférence pour pets.enriched.json) ===
$petsFile = __DIR__ . '/../data/pets.enriched.json';
if (!is_file($petsFile)) $petsFile = __DIR__ . '/../data/pets.json';
$iconMap = [];
$iconMapFile = __DIR__ . '/../data/pet-icon-map.json';
if (is_file($iconMapFile)) {
    $iconMap = json_decode(file_get_contents($iconMapFile), true) ?: [];
}

$petsData = [];
if (is_file($petsFile)) {
    $json = json_decode(file_get_contents($petsFile), true);
    if (is_array($json)) $petsData = $json;
}

$famInserted = 0; $famSkipped = 0;
if ($petsData) {
    $sel = $conn->prepare('SELECT id FROM familiers WHERE nom = ? LIMIT 1');
    $ins = $conn->prepare('INSERT INTO familiers (nom, classe, icone, rarete, description) VALUES (?, ?, ?, ?, ?)');
    foreach ($petsData as $name => $info) {
        $nom = (string)$name;
        $classe = isset($info['class']) ? (string)$info['class'] : '';
        $icone = isset($info['icon']) ? (string)$info['icon'] : (isset($iconMap[$nom]) ? (string)$iconMap[$nom] : '');
        $rarete = isset($info['rarity']) ? (string)$info['rarity'] : '';
        $desc = isset($info['description']) ? (string)$info['description'] : '';

        $sel->bind_param('s', $nom);
        $sel->execute();
        $res = $sel->get_result();
        if ($res && $res->fetch_assoc()) { $famSkipped++; continue; }

        $ins->bind_param('sssss', $nom, $classe, $icone, $rarete, $desc);
        if ($ins->execute()) $famInserted++;
    }
    $sel->close();
    $ins->close();
}
echo "✅ Familiers - insérés: $famInserted ; ignorés (déjà présents): $famSkipped\n";

// === Import des matériaux (scraping materials.html, avec anti-duplicat) ===
$matInserted = 0; $matSkipped = 0;
$htmlPath = __DIR__ . '/../materials.html';
if (is_file($htmlPath)) {
    $html = file_get_contents($htmlPath);
    if ($html && preg_match_all('/<div class=\"material-item\">.*?<img src=\"([^\"]+)\".*?<span>([^<]+)<\\/span>/s', $html, $matches, PREG_SET_ORDER)) {
        $sel = $conn->prepare('SELECT id FROM materiaux WHERE nom = ? LIMIT 1');
        $ins = $conn->prepare('INSERT INTO materiaux (nom, icone) VALUES (?, ?)');
        foreach ($matches as $m) {
            $icone = trim($m[1]);
            $nom = trim($m[2]);
            $sel->bind_param('s', $nom);
            $sel->execute();
            $res = $sel->get_result();
            if ($res && $res->fetch_assoc()) { $matSkipped++; continue; }
            $ins->bind_param('ss', $nom, $icone);
            if ($ins->execute()) $matInserted++;
        }
        $sel->close();
        $ins->close();
    }
}
echo "✅ Matériaux (depuis HTML) - insérés: $matInserted ; ignorés: $matSkipped\n";

echo "=== Import partiel terminé. Pour les instances, utiliser import_instances.php ===\n";

$conn->close();
?>
