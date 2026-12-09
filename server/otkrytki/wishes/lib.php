<?php
require_once __DIR__ . '/config.php';

const W_ID_RE = '/^[A-Za-z0-9]{10}$/';

function w_data(): string { return __DIR__ . '/data'; }
function w_media(): string { return __DIR__ . '/m'; }

function w_base_url(): string {
    $host = preg_replace('/[^A-Za-z0-9.\-:]/', '', $_SERVER['HTTP_HOST'] ?? 'localhost');
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
        || (($_SERVER['SERVER_PORT'] ?? '') === '443');
    $dir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/wishes/api.php')), '/');
    return ($https ? 'https' : 'http') . '://' . $host . $dir . '/';
}

function w_rand(int $len): string {
    $abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    $out = '';
    $bytes = random_bytes($len);
    for ($i = 0; $i < $len; $i++) $out .= $abc[ord($bytes[$i]) % strlen($abc)];
    return $out;
}

function w_new_id(): string {
    for ($try = 0; $try < 10; $try++) {
        $id = w_rand(10);
        if (!file_exists(w_data() . "/w/$id.json")) return $id;
    }
    throw new RuntimeException('no id');
}

function w_read_json(string $f, $def = null) {
    if (!is_file($f)) return $def;
    $v = json_decode((string)file_get_contents($f), true);
    return $v === null ? $def : $v;
}
function w_write_json(string $f, $v): bool {
    $tmp = $f . '.' . w_rand(6) . '.tmp';
    if (file_put_contents($tmp, json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX) === false) return false;
    return rename($tmp, $f);
}

function w_load(string $id): ?array {
    if (!preg_match(W_ID_RE, $id)) return null;
    $w = w_read_json(w_data() . "/w/$id.json");
    return is_array($w) ? $w : null;
}
function w_all(): array {
    $out = [];
    foreach (glob(w_data() . '/w/*.json') ?: [] as $f) {
        $w = w_read_json($f);
        if (is_array($w) && isset($w['id'])) $out[] = $w;
    }
    usort($out, fn($a, $b) => ($a['created'] ?? 0) <=> ($b['created'] ?? 0));
    return $out;
}

// имя: одна строка
function w_line($s, int $max): string {
    $s = is_string($s) ? $s : '';
    $s = preg_replace('/[\x00-\x1F\x7F\x{200B}-\x{200F}\x{202A}-\x{202E}\x{2066}-\x{2069}]+/u', ' ', $s) ?? '';
    $s = trim(preg_replace('/\s+/u', ' ', $s) ?? '');
    return mb_substr($s, 0, $max, 'UTF-8');
}
// пожелание: переносы строк сохраняем, но не больше одной пустой строки подряд
function w_text($s, int $max): string {
    $s = is_string($s) ? str_replace(["\r\n", "\r"], "\n", $s) : '';
    $s = preg_replace('/[\x00-\x09\x0B-\x1F\x7F\x{200B}-\x{200F}\x{202A}-\x{202E}\x{2066}-\x{2069}]+/u', ' ', $s) ?? '';
    $s = preg_replace('/[ \t]+/u', ' ', $s) ?? '';
    $s = preg_replace('/ *\n */u', "\n", $s) ?? '';
    $s = preg_replace('/\n{3,}/u', "\n\n", $s) ?? '';
    return trim(mb_substr(trim($s), 0, $max, 'UTF-8'));
}

// что видят гости: без служебных полей
function w_public(array $w): array {
    $base = w_base_url() . 'm/' . $w['id'];
    $o = ['id' => $w['id'], 'name' => $w['name'], 'text' => $w['text'], 'created' => $w['created']];
    if (!empty($w['photo'])) $o['photo'] = ['src' => "$base-p.jpg", 'w' => $w['photo']['w'], 'h' => $w['photo']['h']];
    if (!empty($w['card'])) $o['card'] = ['src' => "$base-c.jpg", 'w' => $w['card']['w'], 'h' => $w['card']['h']];
    if (!empty($w['gif'])) {
        $g = $w['gif'];
        $o['gif'] = ['src' => ($g['url'] ?? '') !== '' ? $g['url'] : "$base.gif", 'w' => $g['w'], 'h' => $g['h']];
    }
    return $o;
}

// доска для гостей хранится одним файлом и пересобирается после каждого решения хозяйки
function w_rebuild(): void {
    $list = [];
    foreach (w_all() as $w) if (($w['status'] ?? '') === 'approved') $list[] = w_public($w);
    w_write_json(w_data() . '/approved.json', $list);
}

function w_settings(): array {
    $s = w_read_json(w_data() . '/settings.json', []);
    return ['accepting' => !isset($s['accepting']) || $s['accepting'] !== false];
}

function w_delete_media(string $id): void {
    foreach (["$id-p.jpg", "$id-c.jpg", "$id.gif"] as $f) @unlink(w_media() . "/$f");
}

// чистит старые счётчики раз в сутки
function w_cleanup(): void {
    $mark = w_data() . '/.cleanup';
    if (is_file($mark) && filemtime($mark) > time() - 86400) return;
    @touch($mark);
    foreach (glob(w_data() . '/rate/*') ?: [] as $f) if (filemtime($f) < time() - 2 * 86400) @unlink($f);
    foreach (glob(w_data() . '/sessions/*') ?: [] as $f) {
        $exp = (int)@file_get_contents($f);
        if ($exp < time()) @unlink($f);
    }
}
