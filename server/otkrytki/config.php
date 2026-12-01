<?php
// Настройки сервера открыток. При переезде сайта на другой домен поменяй SITE_URL.
const SITE_URL = 'https://bogomolka.art/otkrytki/';      // страница открыток
const ALLOWED_ORIGINS = [                                  // откуда можно загружать открытки
    'https://bogomolka.art',
    'https://www.bogomolka.art',
    'https://bogomolkakaka.github.io',
];
const KEEP_DAYS = 90;          // через сколько дней открытка удаляется
const MAX_PER_HOUR = 30;       // сколько открыток в час можно загрузить с одного адреса
const MAX_PER_DAY = 3000;      // и сколько всего за сутки
