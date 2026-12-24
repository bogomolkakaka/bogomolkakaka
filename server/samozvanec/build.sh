#!/bin/sh
# Собирает архив сайта для папки /www/samozvanec.team на хостинге REG.RU:
# страница из otkrytki/ + код сервера из server/otkrytki/ + настройки из server/samozvanec/.
# Запуск из корня репозитория: sh server/samozvanec/build.sh /путь/к/samozvanec-site.zip
set -e
OUT="${1:-samozvanec-site.zip}"
T=$(mktemp -d)
cp -R otkrytki/index.html otkrytki/app.js otkrytki/img otkrytki/fonts otkrytki/og otkrytki/o "$T/"
cp otkrytki/favicon.ico otkrytki/apple-touch-icon.png otkrytki/icon-32.png otkrytki/icon-192.png otkrytki/icon-512.png "$T/"
cp server/otkrytki/card.php server/otkrytki/save.php server/otkrytki/img.php server/otkrytki/lib.php "$T/"
cp server/samozvanec/config.php server/samozvanec/.htaccess "$T/"
rm -f "$OUT"
(cd "$T" && zip -q -X -r - .) > "$OUT"
rm -rf "$T"
echo "$OUT"
