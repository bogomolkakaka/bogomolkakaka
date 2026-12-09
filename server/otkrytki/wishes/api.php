<?php
// Доска пожеланий: гости оставляют пожелания, хозяйка проверяет их, одобренные видят все.
//   GET  api.php?a=list      — одобренные пожелания и открыта ли доска (&preview=1 — и до открытия)
//   GET  api.php?a=state     — задан ли уже пароль хозяйки
//   POST a=add               — новое пожелание (name, text; по желанию secret, photo, card, gif или gif_url)
//                              secret — секретное сообщение: его отдаёт только a=admin, на доску оно не попадает;
//                              пожелание без text (только секрет) получает статус private и на доску не выходит
//   POST a=mine / a=remove   — гость узнаёт, что с его пожеланиями, или убирает своё (по ключу из ответа add)
//   POST a=setup / a=login   — хозяйка задаёт пароль (только пока он не задан) или входит
//   POST a=admin, a=moderate, a=delete, a=settings, a=logout — модерация (нужен t — ключ входа)
require __DIR__ . '/lib.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$okOrigin = in_array($origin, ALLOWED_ORIGINS, true)
    || preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#', $origin);
if ($okOrigin) {
    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Max-Age: 86400');
}
$GLOBALS['written'] = [];
function out(array $v) { echo json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function fail(int $code, string $msg) {
    foreach ($GLOBALS['written'] as $f) @unlink($f);   // не оставляем половину пожелания
    http_response_code($code); out(['error' => $msg]);
}

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'OPTIONS') { http_response_code($okOrigin ? 204 : 403); exit; }

foreach (['', '/w', '/rate', '/sessions'] as $d) @mkdir(w_data() . $d, 0755, true);
@mkdir(w_media(), 0755, true);
w_cleanup();

$a = (string)($_GET['a'] ?? $_POST['a'] ?? '');
$openAt = strtotime(W_OPEN_AT);
$isOpen = time() >= $openAt;

/* ---------- чтение для всех ---------- */
if ($method === 'GET') {
    if ($a === 'list') {
        $s = w_settings();
        // до открытия на доске могут быть только тестовые пожелания хозяйки — их видно в предпросмотре
        $list = $isOpen || ($_GET['preview'] ?? '') === '1' ? w_read_json(w_data() . '/approved.json', []) : [];
        out(['open' => $isOpen, 'openAt' => $openAt, 'now' => time(), 'accepting' => $s['accepting'], 'wishes' => $list]);
    }
    if ($a === 'state') out(['hasAdmin' => is_file(w_data() . '/admin.json'), 'open' => $isOpen, 'openAt' => $openAt, 'now' => time()]);
    fail(400, 'action');
}
if ($method !== 'POST') fail(405, 'method');
if (!$okOrigin) fail(403, 'origin');

/* ---------- хозяйка ---------- */
function admin_ok(): bool {
    $t = (string)($_POST['t'] ?? '');
    if (!preg_match('/^[a-f0-9]{48}$/', $t)) return false;
    $f = w_data() . '/sessions/' . hash('sha256', $t);
    if (!is_file($f)) return false;
    return (int)file_get_contents($f) > time();
}
function need_admin() { if (!admin_ok()) fail(401, 'login'); }
function new_session(): string {
    $t = bin2hex(random_bytes(24));
    file_put_contents(w_data() . '/sessions/' . hash('sha256', $t), (string)(time() + W_SESSION_DAYS * 86400), LOCK_EX);
    return $t;
}
function ip_key(string $kind): string {
    return w_data() . "/rate/$kind-" . substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . date('Y-m-d-H') . '|' . __DIR__), 0, 24);
}
function bump(string $f): int { $n = (is_file($f) ? (int)file_get_contents($f) : 0) + 1; file_put_contents($f, (string)$n, LOCK_EX); return $n; }
function count_of(string $f): int { return is_file($f) ? (int)file_get_contents($f) : 0; }
function password_in(): string {
    $p = (string)($_POST['password'] ?? '');
    if (mb_strlen($p, 'UTF-8') < 8 || strlen($p) > 200) fail(400, 'password');
    return $p;
}

if ($a === 'setup') {
    // пароль задаётся один раз; чтобы задать заново, удалить data/admin.json в менеджере файлов
    $p = password_in();
    $f = w_data() . '/admin.json';
    $h = @fopen($f, 'x');
    if (!$h) fail(409, 'exists');
    fwrite($h, json_encode(['hash' => password_hash($p, PASSWORD_DEFAULT), 'set' => time()]));
    fclose($h);
    @chmod($f, 0600);
    out(['token' => new_session()]);
}
if ($a === 'login') {
    $mine = ip_key('login'); $all = w_data() . '/rate/login-all-' . date('Y-m-d-H');
    if (count_of($mine) >= 10 || count_of($all) >= 60) fail(429, 'too many');
    $p = (string)($_POST['password'] ?? '');
    $adm = w_read_json(w_data() . '/admin.json');
    if (!is_array($adm) || !isset($adm['hash'])) fail(409, 'no admin');
    if (!password_verify($p, $adm['hash'])) { bump($mine); bump($all); usleep(400000); fail(403, 'wrong'); }
    out(['token' => new_session()]);
}
if ($a === 'logout') {
    $t = (string)($_POST['t'] ?? '');
    if (preg_match('/^[a-f0-9]{48}$/', $t)) @unlink(w_data() . '/sessions/' . hash('sha256', $t));
    out(['ok' => true]);
}
if ($a === 'admin') {
    need_admin();
    $list = array_map(fn($w) => w_public($w) + ['status' => $w['status'], 'test' => !empty($w['test']), 'secret' => (string)($w['secret'] ?? '')], w_all());
    out(['wishes' => $list, 'accepting' => w_settings()['accepting'], 'open' => $isOpen, 'openAt' => $openAt]);
}
if ($a === 'moderate') {
    need_admin();
    $w = w_load((string)($_POST['id'] ?? ''));
    $st = (string)($_POST['status'] ?? '');
    if (!$w || !in_array($st, ['approved', 'rejected', 'pending'], true)) fail(400, 'id');
    if ($w['status'] === 'private' || ($st === 'approved' && trim((string)$w['text']) === '')) fail(400, 'private');
    $w['status'] = $st; $w['decided'] = time();
    if (!w_write_json(w_data() . "/w/{$w['id']}.json", $w)) fail(500, 'write');
    w_rebuild();
    out(['ok' => true]);
}
if ($a === 'delete') {
    need_admin();
    $w = w_load((string)($_POST['id'] ?? ''));
    if (!$w) fail(404, 'id');
    w_delete_media($w['id']);
    @unlink(w_data() . "/w/{$w['id']}.json");
    w_rebuild();
    out(['ok' => true]);
}
if ($a === 'settings') {
    need_admin();
    w_write_json(w_data() . '/settings.json', ['accepting' => ($_POST['accepting'] ?? '') === '1']);
    out(['accepting' => w_settings()['accepting']]);
}

/* ---------- гость: его пожелания ---------- */
function own(array $w, string $key): bool { return $key !== '' && isset($w['key']) && hash_equals($w['key'], hash('sha256', $key)); }
if ($a === 'mine') {
    $items = json_decode((string)($_POST['items'] ?? ''), true);
    if (!is_array($items)) fail(400, 'items');
    $res = [];
    foreach (array_slice($items, 0, 30) as $it) {
        $w = is_array($it) ? w_load((string)($it['id'] ?? '')) : null;
        $res[(string)($it['id'] ?? '')] = $w && own($w, (string)($it['key'] ?? '')) ? $w['status'] : 'gone';
    }
    out(['statuses' => $res]);
}
if ($a === 'remove') {
    $w = w_load((string)($_POST['id'] ?? ''));
    if (!$w || !own($w, (string)($_POST['key'] ?? ''))) fail(404, 'id');
    w_delete_media($w['id']);
    @unlink(w_data() . "/w/{$w['id']}.json");
    if ($w['status'] === 'approved') w_rebuild();
    out(['ok' => true]);
}

/* ---------- гость: новое пожелание ---------- */
if ($a !== 'add') fail(400, 'action');
$admin = admin_ok();
if (!$admin) {
    if (!$isOpen) fail(403, 'not open');
    if (!w_settings()['accepting']) fail(403, 'closed');
}
$rateFile = ip_key('add');
$dayFile = w_data() . '/rate/day-' . date('Y-m-d');
if (!$admin && (count_of($rateFile) >= W_PER_HOUR)) fail(429, 'too many');
if (!$admin && count_of($dayFile) >= W_PER_DAY) fail(429, 'daily limit');

$name = w_line($_POST['name'] ?? '', W_NAME_MAX);
$text = w_text($_POST['text'] ?? '', W_TEXT_MAX);
if ($name === '') fail(400, 'name');
$secret = w_text($_POST['secret'] ?? '', W_SECRET_MAX);
if (mb_strlen($text, 'UTF-8') < 2 && mb_strlen($secret, 'UTF-8') < 2) fail(400, 'text');
if (mb_strlen($text, 'UTF-8') < 2) $text = '';
$status = $text === '' ? 'private' : 'pending';

$id = w_new_id();

// фото и открытка: только JPEG (страница сама уменьшает картинку), пересохраняем — внутри не останется ничего лишнего
function take_jpeg(string $field, string $dest): ?array {
    $f = $_FILES[$field] ?? null;
    if (!$f || ($f['error'] ?? 4) === UPLOAD_ERR_NO_FILE) return null;
    if (in_array($f['error'] ?? 1, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) fail(413, $field . ' too big');
    if (($f['error'] ?? 1) !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) fail(400, $field);
    if ($f['size'] > 4 * 1024 * 1024) fail(413, $field . ' too big');
    $info = @getimagesize($f['tmp_name']);
    if (!$info || $info[2] !== IMAGETYPE_JPEG || $info[0] < 40 || $info[1] < 40 || $info[0] > 2400 || $info[1] > 2400) fail(400, $field . ' bad image');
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
    return ['w' => $info[0], 'h' => $info[1]];
}
// гифка файлом: проверяем, что это действительно GIF, и кладём как есть, чтобы не пропала анимация
function take_gif(string $dest): ?array {
    $f = $_FILES['gif'] ?? null;
    if (!$f || ($f['error'] ?? 4) === UPLOAD_ERR_NO_FILE) return null;
    if (in_array($f['error'] ?? 1, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) fail(413, 'gif too big');
    if (($f['error'] ?? 1) !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) fail(400, 'gif');
    if ($f['size'] > W_GIF_MAX_MB * 1024 * 1024) fail(413, 'gif too big');
    $head = (string)file_get_contents($f['tmp_name'], false, null, 0, 6);
    $info = @getimagesize($f['tmp_name']);
    if (!in_array($head, ['GIF87a', 'GIF89a'], true) || !$info || $info[2] !== IMAGETYPE_GIF || $info[0] > 2000 || $info[1] > 2000) fail(400, 'gif bad image');
    if (!move_uploaded_file($f['tmp_name'], $dest)) fail(500, 'write');
    @chmod($dest, 0644);
    $GLOBALS['written'][] = $dest;
    return ['w' => $info[0], 'h' => $info[1], 'url' => ''];
}
function gif_link(): ?array {
    $u = trim((string)($_POST['gif_url'] ?? ''));
    if ($u === '') return null;
    $p = parse_url($u);
    $host = strtolower($p['host'] ?? '');
    $okHost = false;
    foreach (W_GIF_HOSTS as $h) if ($host === $h || str_ends_with($host, '.' . $h)) $okHost = true;
    if (strlen($u) > 400 || ($p['scheme'] ?? '') !== 'https' || !$okHost || isset($p['user']) || isset($p['port'])
        || !preg_match('#^/[A-Za-z0-9_\-./]+\.gif$#', $p['path'] ?? '') || isset($p['fragment'])) fail(400, 'gif link');
    $w = max(1, min(4000, (int)($_POST['gif_w'] ?? 1)));
    $h = max(1, min(4000, (int)($_POST['gif_h'] ?? 1)));
    return ['w' => $w, 'h' => $h, 'url' => 'https://' . $host . $p['path'] . (isset($p['query']) ? '?' . $p['query'] : '')];
}

$photo = take_jpeg('photo', w_media() . "/$id-p.jpg");
$card = take_jpeg('card', w_media() . "/$id-c.jpg");
$gif = take_gif(w_media() . "/$id.gif") ?? gif_link();

$key = bin2hex(random_bytes(16));
$rec = ['id' => $id, 'name' => $name, 'text' => $text, 'secret' => $secret, 'photo' => $photo, 'card' => $card, 'gif' => $gif,
        'status' => $status, 'created' => time(), 'key' => hash('sha256', $key), 'test' => $admin && !$isOpen];
if (!w_write_json(w_data() . "/w/$id.json", $rec)) fail(500, 'write');
if (!$admin) { bump($rateFile); bump($dayFile); }

out(['id' => $id, 'key' => $key, 'status' => $status]);
