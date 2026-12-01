<?php
// Отдаёт картинку открытки так, чтобы страница сайта могла её скачать (кнопка «сохранить» у получателя).
require __DIR__ . '/lib.php';
$id = (string)($_GET['id'] ?? '');
$f = preg_match(ID_RE, $id) ? card_dir() . "/$id.jpg" : '';
header('Access-Control-Allow-Origin: *');
header('X-Content-Type-Options: nosniff');
if ($f === '' || !is_file($f)) { http_response_code(404); exit; }
header('Content-Type: image/jpeg');
header('Content-Length: ' . filesize($f));
header('Cache-Control: public, max-age=2592000');
readfile($f);
