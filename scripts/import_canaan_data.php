<?php
// === IMPORT DES DONNÉES CANAAN DANS MYSQL ===
// Auteur : David Frey x ChatGPT

require_once __DIR__ . '/../data/config_canaan.php';

// === Import des familiers ===
$petsData = json_decode(file_get_contents(__DIR__ . "/../data/pets.json"), true);
if ($petsData) {
    $stmt = $conn->prepare("INSERT INTO familiers (nom, classe, icone, rarete, description) VALUES (?, ?, ?, ?, ?)");
    foreach ($petsData as $name => $info) {
        $nom = $name;
        $classe = $info["class"] ?? "";
        $icone = $info["icon"] ?? "";
        $rarete = $info["rarity"] ?? "";
        $desc = $info["description"] ?? "";
        $stmt->bind_param("sssss", $nom, $classe, $icone, $rarete, $desc);
        $stmt->execute();
    }
    $stmt->close();
    echo "✅ Familiers importés : " . count($petsData) . "\n";
}

// === Import des matériaux ===
$html = file_get_contents(__DIR__ . "/../materials.html");
if ($html && preg_match_all('/<div class="material-item">.*?<img src="([^"]+)".*?<span>([^<]+)<\/span>/s', $html, $matches, PREG_SET_ORDER)) {
    $stmt = $conn->prepare("INSERT INTO materiaux (nom, icone) VALUES (?, ?)");
    foreach ($matches as $m) {
        $icone = trim($m[1]);
        $nom = trim($m[2]);
        $stmt->bind_param("ss", $nom, $icone);
        $stmt->execute();
    }
    $stmt->close();
    echo "✅ Matériaux importés : " . count($matches) . "\n";
}

// === Import des cartes d’instances ===
$maps = file_get_contents(__DIR__ . "/../maps.html");
if ($maps && preg_match_all('/<img src="([^"]+)" alt="([^"]+)"/', $maps, $matches, PREG_SET_ORDER)) {
    $stmt = $conn->prepare("INSERT INTO instances (nom, image) VALUES (?, ?)");
    foreach ($matches as $m) {
        $image = trim($m[1]);
        $nom = trim($m[2]);
        $stmt->bind_param("ss", $nom, $image);
        $stmt->execute();
    }
    $stmt->close();
    echo "✅ Instances importées : " . count($matches) . "\n";
}

$conn->close();
echo "=== Import terminé avec succès ===\n";
?>
