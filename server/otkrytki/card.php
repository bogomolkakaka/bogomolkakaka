<?php
// Страница по короткой ссылке: соцсети берут отсюда заголовок и картинку для превью,
// а человека сразу отправляем на сайт, где открытка открывается целиком.
require __DIR__ . '/lib.php';

header('Content-Type: text/html; charset=utf-8');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');

$id = (string)($_GET['id'] ?? '');
$m = load_card($id);
$base = base_url();

if (!$m) {
    http_response_code(404);
    $go = SITE_URL;
    echo '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Открытка не найдена</title>'
       . '<meta property="og:title" content="Новогодние открытки для себя и своих"><meta property="og:image" content="' . esc(SITE_URL . 'og/main.jpg') . '">'
       . '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#2A1C4A;color:#fff;font:18px/1.45 system-ui,sans-serif;text-align:center;padding:24px}a{color:#C77BFF}</style></head>'
       . '<body><p>Эта открытка устарела или её не существует.<br><a href="' . esc($go) . '">Собрать свою открытку</a></p></body></html>';
    exit;
}

$go = SITE_URL . '?k=' . $m['id'] . ($m['hash'] !== '' ? '#' . $m['hash'] : '');
$og = $base . 'c/' . $m['id'] . '-og.jpg';
$url = $base . 'k/' . $m['id'];
// текст сниппета одинаковый для всех открыток (Настя, 24.12.2026): «Самозванец поздравляет с Новым годом»
// и «Забери персональную открытку»; имя и подпись из открытки в превью больше не идут.
// Сетка, ВК и iPhone показывают в превью только заголовок, поэтому вторая строчка дописана в него
// с переносом. Телеграм, WhatsApp, Slack и Discord показывают подпись отдельно (тонким) —
// им заголовок без второй строчки, иначе она повторится дважды.
$line1 = 'Самозванец поздравляет с Новым годом';
$line2 = 'Забери персональную открытку';
$ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
$separate = (bool)preg_match('/TelegramBot|WhatsApp|Slackbot|Discordbot/i', $ua);
$title = $separate ? $line1 : $line1 . ".\n" . $line2;
$desc = $line2;
header('Vary: User-Agent');
?><!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title><?= esc($line1 . '. ' . $line2) ?></title>
<meta name="description" content="<?= esc($desc) ?>">
<meta property="og:type" content="website">
<meta property="og:site_name" content="bogomolka.art">
<meta property="og:title" content="<?= esc($title) ?>">
<meta property="og:description" content="<?= esc($desc) ?>">
<meta property="og:image" content="<?= esc($og) ?>">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="<?= esc($url) ?>">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="<?= esc($og) ?>">
<link rel="image_src" href="<?= esc($og) ?>">
<meta name="theme-color" content="#2A1C4A">
<style>html,body{margin:0;background:#2A1C4A;color:#fff;font:17px/1.4 system-ui,sans-serif}p{padding:24px}a{color:#C77BFF}</style>
<script>location.replace(<?= json_encode($go, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_APOS) ?>);</script>
</head>
<body><p>Открываю открытку… Если ничего не происходит, <a href="<?= esc($go) ?>">нажми сюда</a>.</p></body>
</html>
