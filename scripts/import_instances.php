<?php
// === Import des cartes d'instances depuis JSON ou dossier images ===
// Usage: http://localhost/canaan_site/scripts/import_instances.php?truncate=1

header('Content-Type: text/html; charset=utf-8');
require_once __DIR__ . '/../data/config_canaan.php';

function norm_title($s) {
  $t = trim((string)$s);
  $t = preg_replace('/\.webp$/i', '', $t);
  $t = preg_replace('/\.way$/i', '', $t);
  return $t;
}

function load_maps_array() {
  $candidates = [
    __DIR__ . '/../assets/data/instance-maps.auto.json',
    __DIR__ . '/../assets/data/instance-maps.json',
  ];
  foreach ($candidates as $path) {
    if (is_file($path)) {
      $raw = file_get_contents($path);
      $json = json_decode($raw, true);
      if (!$json) continue;
      if (isset($json['maps']) && is_array($json['maps'])) return $json['maps'];
      if (is_array($json)) return $json; // array of {title/name,image}
    }
  }
  // Fallback: scan images directory
  $dir = __DIR__ . '/../assets/images/maps';
  $items = [];
  if (is_dir($dir)) {
    foreach (glob($dir . '/*.webp') as $file) {
      $rel = 'assets/images/maps/' . basename($file);
      $title = pathinfo($file, PATHINFO_FILENAME);
      $items[] = [ 'title' => $title, 'image' => $rel ];
    }
  }
  return $items;
}

try {
  $truncate = isset($_GET['truncate']) && $_GET['truncate'] == '1';
  if ($truncate) {
    $conn->query('TRUNCATE TABLE instances');
  }

  $maps = load_maps_array();
  if (!$maps || !is_array($maps)) {
    echo '<p>⚠️ Aucune carte trouvée.</p>';
    exit;
  }

  $sel = $conn->prepare('SELECT id FROM instances WHERE nom = ? LIMIT 1');
  $ins = $conn->prepare('INSERT INTO instances (nom, image) VALUES (?, ?)');

  $inserted = 0; $skipped = 0;
  foreach ($maps as $m) {
    $image = isset($m['image']) ? trim($m['image']) : '';
    $name  = isset($m['title']) ? $m['title'] : (isset($m['name']) ? $m['name'] : ($image ? pathinfo($image, PATHINFO_FILENAME) : ''));
    $nom = norm_title($name);

    if ($nom === '') continue;

    $sel->bind_param('s', $nom);
    $sel->execute();
    $res = $sel->get_result();
    if ($res && $res->fetch_assoc()) { $skipped++; continue; }

    $ins->bind_param('ss', $nom, $image);
    if ($ins->execute()) { $inserted++; }
  }

  echo '<h2>✅ Import des instances terminé</h2>';
  echo '<p>Insérés: ' . $inserted . ' — Ignorés (déjà présents): ' . $skipped . '</p>';
  echo '<p><a href="./import_instances.php?truncate=1">Recommencer en vidant la table</a></p>';
  echo '<p><a href="./import_all.php?truncate=1">Importer TOUT (familiers, matériaux, instances)</a></p>';
} catch (Throwable $e) {
  http_response_code(500);
  echo '<p>❌ Erreur: ' . htmlspecialchars($e->getMessage(), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>';
}

// Fermer connexion
if (isset($conn) && $conn instanceof mysqli) { $conn->close(); }
