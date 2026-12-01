<?php
require __DIR__ . '/config.php';

const ID_RE = '/^[A-Za-z0-9]{8}$/';

function data_dir(): string { return __DIR__ . '/data'; }
function card_dir(): string { return __DIR__ . '/c'; }

function base_url(): string {
    $host = preg_replace('/[^A-Za-z0-9.\-:]/', '', $_SERVER['HTTP_HOST'] ?? 'localhost');
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
        || (($_SERVER['SERVER_PORT'] ?? '') === '443');
    return ($https ? 'https' : 'http') . '://' . $host . '/';
}

function new_id(): string {
    $abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    for ($try = 0; $try < 10; $try++) {
        $id = '';
        $bytes = random_bytes(8);
        for ($i = 0; $i < 8; $i++) $id .= $abc[ord($bytes[$i]) % strlen($abc)];
        if (!file_exists(data_dir() . "/$id.json")) return $id;
    }
    throw new RuntimeException('no id');
}

function load_card(string $id): ?array {
    if (!preg_match(ID_RE, $id)) return null;
    $f = data_dir() . "/$id.json";
    if (!is_file($f)) return null;
    $m = json_decode((string)file_get_contents($f), true);
    return is_array($m) ? $m : null;
}

function esc(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

function clean_text($s, int $max): string {
    $s = is_string($s) ? $s : '';
    $s = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $s) ?? '';
    $s = trim(preg_replace('/\s+/u', ' ', $s) ?? '');
    return mb_substr($s, 0, $max, 'UTF-8');
}

// удаляет открытки старше KEEP_DAYS; запускается не чаще раза в сутки
function cleanup(): void {
    $mark = data_dir() . '/.cleanup';
    if (is_file($mark) && filemtime($mark) > time() - 86400) return;
    @touch($mark);
    $limit = time() - KEEP_DAYS * 86400;
    foreach (glob(data_dir() . '/*.json') ?: [] as $f) {
        if (filemtime($f) < $limit) {
            $id = basename($f, '.json');
            @unlink($f);
            @unlink(card_dir() . "/$id.jpg");
            @unlink(card_dir() . "/$id-og.jpg");
            @unlink(card_dir() . "/$id-p.jpg");
        }
    }
    foreach (glob(data_dir() . '/rate/*') ?: [] as $f) {
        if (filemtime($f) < time() - 86400) @unlink($f);
    }
}
