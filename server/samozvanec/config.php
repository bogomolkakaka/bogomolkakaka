<?php
// Настройки сайта открыток «Самозванца» на samozvanec.team (страница и сервер коротких ссылок в одной папке).
const SITE_URL = 'https://samozvanec.team/';               // страница открыток
const ALLOWED_ORIGINS = [                                  // откуда можно загружать открытки
    'https://samozvanec.team',
    'https://www.samozvanec.team',
];
const KEEP_DAYS = 90;          // через сколько дней открытка удаляется
const MAX_PER_HOUR = 30;       // сколько открыток в час можно загрузить с одного адреса
const MAX_PER_DAY = 3000;      // и сколько всего за сутки
