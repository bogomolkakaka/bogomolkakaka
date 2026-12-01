<?php
// Корень поддомена ведёт на страницу открыток.
require __DIR__ . '/config.php';
header('Location: ' . SITE_URL, true, 302);
