<?php
require_once __DIR__ . '/_bootstrap.php';

try {
  $q = isset($_GET['q']) ? trim($_GET['q']) : '';
  $classe = isset($_GET['classe']) ? trim($_GET['classe']) : '';
  $rarete = isset($_GET['rarete']) ? trim($_GET['rarete']) : '';
  $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
  $offset = isset($_GET['offset']) ? (int)$_GET['offset'] : 0;
  if ($limit <= 0 || $limit > 200) $limit = 50;
  if ($offset < 0) $offset = 0;

  $sql = "SELECT id, nom, classe, icone, rarete, description FROM familiers WHERE 1=1";
  $params = [];
  $types = '';

  if ($q !== '') { $sql .= " AND nom LIKE ?"; $params[] = "%$q%"; $types .= 's'; }
  if ($classe !== '') { $sql .= " AND classe = ?"; $params[] = $classe; $types .= 's'; }
  if ($rarete !== '') { $sql .= " AND rarete = ?"; $params[] = $rarete; $types .= 's'; }

  $sql .= " ORDER BY id ASC LIMIT $limit OFFSET $offset";

  $stmt = $conn->prepare($sql);
  if (!$stmt) fail(500, 'Prepare failed');
  if ($types !== '') $stmt->bind_param($types, ...$params);
  if (!$stmt->execute()) fail(500, 'Execute failed');

  $res = $stmt->get_result();
  $rows = [];
  while ($row = $res->fetch_assoc()) { $rows[] = $row; }
  $stmt->close();

  ok(['items' => $rows, 'limit' => $limit, 'offset' => $offset]);
} catch (Throwable $e) {
  fail(500, $e->getMessage());
}
