<?php
// Принимает готовую открытку со страницы и возвращает короткую ссылку.
require __DIR__ . '/lib.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$okOrigin = in_array($origin, ALLOWED_ORIGINS, true)
    || preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#', $origin);
if ($okOrigin) {
    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Max-Age: 86400');
}
$GLOBALS['written'] = [];
function fail(int $code, string $msg) {
    foreach ($GLOBALS['written'] as $f) @unlink($f);   // не оставляем половину открытки
    http_response_code($code); echo json_encode(['error' => $msg], JSON_UNESCAPED_UNICODE); exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code($okOrigin ? 204 : 403); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail(405, 'POST only');
if (!$okOrigin) fail(403, 'origin');

@mkdir(data_dir() . '/rate', 0755, true);
cleanup();

// ограничения: с одного адреса и всего за сутки
$ipKey = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . date('Y-m-d-H') . '|' . __DIR__);
$rateFile = data_dir() . '/rate/' . substr($ipKey, 0, 24);
$count = is_file($rateFile) ? (int)file_get_contents($rateFile) : 0;
if ($count >= MAX_PER_HOUR) fail(429, 'too many');
$dayFile = data_dir() . '/rate/day-' . date('Y-m-d');
$day = is_file($dayFile) ? (int)file_get_contents($dayFile) : 0;
if ($day >= MAX_PER_DAY) fail(429, 'daily limit');

// данные открытки
$meta = json_decode($_POST['meta'] ?? '', true);
if (!is_array($meta)) fail(400, 'meta');
$title = clean_text($meta['title'] ?? '', 120);
$desc = clean_text($meta['desc'] ?? '', 200);
$hash = is_string($meta['hash'] ?? null) ? $meta['hash'] : '';
$card = (int)($meta['card'] ?? 0);
if ($title === '' || $card < 1 || $card > 20) fail(400, 'meta');   // номер персонажа: 1–20 (до 23.12.2026 — картинки 1–6)
if ($hash !== '' && (!preg_match('/^v[12]\.[A-Za-z0-9_\-]{1,2400}$/', $hash))) fail(400, 'hash');

// картинки: только JPEG разумного размера; пересохраняем, чтобы внутри не осталось ничего лишнего
function take_jpeg(string $field, int $maxBytes, callable $sizeOk, string $dest): void {
    $f = $_FILES[$field] ?? null;
    if (!$f || ($f['error'] ?? 1) !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) fail(400, $field);
    if ($f['size'] > $maxBytes) fail(413, $field . ' too big');
    $info = @getimagesize($f['tmp_name']);
    if (!$info || $info[2] !== IMAGETYPE_JPEG || !$sizeOk($info[0], $info[1])) fail(400, $field . ' bad image');
    if (function_exists('imagecreatefromjpeg')) {
        $im = @imagecreatefromjpeg($f['tmp_name']);
        if (!$im) fail(400, $field . ' bad image');
        imageinterlace($im, true);
        if (!imagejpeg($im, $dest, 86)) fail(500, 'write');
        imagedestroy($im);
    } elseif (!move_uploaded_file($f['tmp_name'], $dest)) {
        fail(500, 'write');
    }
    @chmod($dest, 0644);
    $GLOBALS['written'][] = $dest;
}

$id = new_id();
take_jpeg('og', 900 * 1024, fn($w, $h) => $w === 1200 && $h === 630, card_dir() . "/$id-og.jpg");
take_jpeg('full', 3 * 1024 * 1024, fn($w, $h) => $w >= 400 && $w <= 1800 && $h >= 400 && $h <= 3200, card_dir() . "/$id.jpg");

// фото с открытки отдельно (квадрат): получатель рисует открытку сам и кладёт фото на скрепку
if (!empty($_FILES['photo']) && ($_FILES['photo']['error'] ?? 4) !== UPLOAD_ERR_NO_FILE) {
    take_jpeg('photo', 2 * 1024 * 1024, fn($w, $h) => $w === $h && $w >= 200 && $w <= 1600, card_dir() . "/$id-p.jpg");
}

$rec = ['id' => $id, 'title' => $title, 'desc' => $desc, 'hash' => $hash, 'card' => $card, 'created' => time()];
if (file_put_contents(data_dir() . "/$id.json", json_encode($rec, JSON_UNESCAPED_UNICODE), LOCK_EX) === false) fail(500, 'write');
file_put_contents($rateFile, (string)($count + 1), LOCK_EX);
file_put_contents($dayFile, (string)($day + 1), LOCK_EX);

echo json_encode(['id' => $id, 'url' => base_url() . "k/$id", 'image' => base_url() . "c/$id.jpg"], JSON_UNESCAPED_SLASHES);
