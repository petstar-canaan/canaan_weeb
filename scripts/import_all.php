<?php
// === Import complet Canaan (familiers, materiaux, instances) ===
// Usage: http://localhost/canaan_site/scripts/import_all.php?truncate=1

header('Content-Type: text/html; charset=utf-8');
$truncate = isset($_GET['truncate']) && $_GET['truncate'] == '1';

echo '<h1>📦 Import complet Canaan</h1>';
echo '<p>Option truncate: ' . ($truncate ? 'ON' : 'OFF') . '</p>';

echo '<h2>1) Familiers + matériaux (HTML)</h2>';
// Propage le paramètre truncate aux scripts inclus
if ($truncate) { $_GET['truncate'] = '1'; }
// Nouvelle connexion pour ce bloc
include __DIR__ . '/../data/config_canaan.php';
ob_start();
include __DIR__ . '/import_canaan_data.php';
$out1 = ob_get_clean();
echo '<pre style="background:#0b1f2a;color:#eaf6ff;padding:12px;border-radius:8px;">' . htmlspecialchars($out1, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</pre>';

echo '<h2>2) Matériaux officiels (ville + rareté)</h2>';
// Nouvelle connexion pour ce bloc
include __DIR__ . '/../data/config_canaan.php';
ob_start();
include __DIR__ . '/import_materials.php';
$out2 = ob_get_clean();
echo $out2; // déjà HTML

echo '<h2>3) Instances (depuis JSON)</h2>';
// Nouvelle connexion pour ce bloc
include __DIR__ . '/../data/config_canaan.php';
ob_start();
include __DIR__ . '/import_instances.php';
$out3 = ob_get_clean();
echo $out3; // déjà HTML

echo '<hr><p>Terminé. Tu peux relancer <a href="./import_all.php?truncate=1">avec TRUNCATE</a> ou <a href="./import_all.php">sans TRUNCATE</a>.</p>';
