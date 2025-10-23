<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../data/config_canaan.php';
function respond($status, $payload){ http_response_code($status); echo json_encode($payload, JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES); exit; }
function ok($data){ respond(200, ['ok'=>true,'data'=>$data]); }
function fail($status, $msg){ respond($status, ['ok'=>false,'error'=>$msg]); }
