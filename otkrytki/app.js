/* Новогодние открытки «Самозванца» · samozvanec.team (до 22.12.2026 — bogomolka.art/otkrytki/)
   Тексты вопросов и фраз — в списке Q ниже. Открытка рисуется на canvas функцией paintCard,
   поэтому на экране и в сохранённой картинке она одинаковая. */
(() => {
'use strict';

/* ---------- сервер открыток ----------
   Живёт на хостинге REG.RU (папка server/otkrytki в репозитории). Хранит картинку каждой открытки,
   которой поделились, и отдаёт короткую ссылку с превью для соцсетей. При переезде на другой
   домен поменяй адрес здесь и SITE_URL в server/otkrytki/config.php. Пустая строка — без сервера. */
const SHARE_API = 'https://samozvanec.team/';   // сервер коротких ссылок — на том же домене, что и страница

/* ---------- открытки ---------- */
const SKY = {
  1: '399,400,402,406,413,419,419,419,419,411,405,402,400,399,399,399,400,401,404,409,419,419,419,419,415,407,403,401,399,399,399,399,401,403,407,416,419,419,419,419,409,404,401,400,399,399,399,400,402,406,411,419,419,419,419,412,406,402,400,399,399,399,400,401,404,409,419,419,419,419,419,410,405,402,400,399,399,399,400,402,405,411,419,419,419,419,419,408,404,401,399,399,399,399,400,403,406,413,419,419,419,419,414,407,403,400,399,399,399,399,401,403,407,417,419,419,419,419,412,406,402,400,399,399,399,400,401,404,409,419,419,419,419,419,410,404,401,400,399,399,399,400,402,405,411,419,419,419,419,419,408,404,401,399,399,399,399,400,403,406,414,419,419,419,419,414,407,403,400,399,399,399,399,401,403,408,419,419,419,419,419,411,405,402,400,399,399,399,400,401,404,409,419,419,419,419,419,409,404,401,400,399,399,399,400,402,405,411,419,419,419,419,419',
  2: '393,394,395,398,404,413,413,413,413,411,401,397,395,393,393,393,394,395,397,402,413,413,413,414,414,404,399,396,394,393,393,394,395,397,400,406,414,414,414,414,408,401,397,395,394,394,394,395,396,399,404,414,414,414,414,414,404,399,396,395,394,394,395,396,398,402,409,415,415,415,415,413,403,399,397,395,395,395,395,397,399,398,395,392,390,389,387,385,384,382,381,381,380,380,379,380,380,381,381,382,384,385,386,388,391,389,389,390,390,393,396,396,397,399,404,416,416,416,416,407,401,399,397,396,396,396,397,399,402,409,416,416,416,416,416,406,401,399,397,396,396,397,398,400,404,412,417,417,417,417,415,405,401,399,397,397,397,397,399,401,405,417,417,417,417,417,411,404,401,399,397,397,397,398,399,402,407,418,418,418,418,418,410,404,401,399,398,398,398,399,400,403,409,418,418,418,418,418,409,404,401,399,398,398,398,399,401,405,411,419,419,419,419',
  3: '401,402,404,408,414,421,421,421,421,414,407,404,402,401,401,401,401,403,406,411,421,421,421,421,421,410,405,403,401,401,401,401,402,405,409,417,421,421,421,421,412,407,403,402,401,401,401,402,404,407,412,421,421,421,421,417,409,405,402,401,401,401,401,403,405,409,421,421,421,421,421,414,408,404,402,401,401,401,401,403,406,411,421,421,421,421,421,412,407,404,402,401,401,401,402,404,407,412,421,421,421,421,421,411,406,403,402,401,401,401,402,404,407,414,421,421,421,421,421,410,405,403,401,401,401,401,402,405,408,417,421,421,421,421,417,408,405,402,401,401,401,401,403,405,410,421,421,421,421,421,414,408,404,402,401,401,401,401,403,406,411,421,421,421,421,421,412,407,404,402,401,401,401,402,404,407,412,421,421,421,421,421,411,406,403,401,401,401,401,402,404,408,414,421,421,421,421,421,409,405,403,401,401,401,401,402,405,408,417,421,421,421,421',
  4: '399,400,402,406,413,419,419,419,419,411,405,402,400,399,399,399,400,401,404,409,419,419,419,419,415,407,403,401,399,399,399,399,401,403,407,416,419,419,419,419,409,404,401,400,399,399,399,400,402,406,411,419,419,419,419,412,406,402,400,399,399,399,400,401,404,409,419,419,419,419,419,410,405,402,400,396,391,387,382,378,374,371,369,368,367,367,367,369,370,373,374,377,380,383,386,349,344,340,338,337,336,335,336,336,336,336,333,330,327,323,320,317,314,312,309,307,303,301,299,297,296,295,294,296,297,300,306,347,344,341,339,336,334,332,331,329,329,329,330,330,333,336,399,394,390,385,383,380,377,377,376,377,378,379,381,385,397,400,403,406,414,419,419,419,419,414,407,403,400,399,399,399,399,401,403,408,419,419,419,419,419,411,405,402,400,399,399,399,400,401,404,409,419,419,419,419,419,409,404,401,400,399,399,399,400,402,405,411,419,419,419,419,419',
  5: '393,394,395,398,404,413,413,413,413,411,401,397,395,393,393,393,394,395,397,402,413,413,413,414,414,404,399,396,394,393,393,394,395,397,400,406,414,414,414,414,408,401,397,395,394,394,394,395,396,399,404,414,414,414,414,414,404,399,396,395,394,394,395,396,398,402,409,415,415,415,415,413,403,399,397,395,395,395,395,397,399,403,415,415,415,415,415,410,402,399,397,395,395,395,396,397,400,405,412,406,400,396,391,386,382,376,373,370,369,369,369,369,369,371,373,376,380,385,390,395,399,399,397,396,396,396,397,399,402,409,416,416,416,416,416,406,401,399,397,396,396,397,398,400,404,412,417,417,417,417,415,405,401,399,397,397,397,397,399,401,405,417,417,417,417,417,411,404,401,399,398,397,397,398,399,402,407,418,418,418,418,418,410,404,401,399,398,398,398,399,400,403,409,418,418,418,418,418,409,404,401,399,398,398,398,399,401,405,411,419,419,419,419',
  6: '401,402,404,408,414,421,421,421,421,414,407,404,402,401,401,401,401,403,406,411,421,421,421,421,421,410,405,403,401,401,401,401,402,405,409,417,421,421,421,421,412,407,403,402,401,401,401,402,404,407,412,421,421,421,421,417,409,405,402,401,401,401,401,403,405,409,421,421,421,421,421,414,408,404,402,401,401,401,401,403,400,393,385,381,378,373,367,366,362,361,359,358,357,356,355,354,354,353,353,353,353,354,355,356,357,358,360,361,362,365,369,372,376,378,380,384,390,398,400,401,402,403,401,401,401,401,402,405,408,412,413,414,417,419,417,408,405,402,401,401,401,401,403,405,410,421,421,421,421,421,414,408,404,402,401,401,401,401,403,406,411,421,421,421,421,421,412,407,404,402,401,401,401,402,404,407,412,421,421,421,421,421,411,406,403,401,401,401,401,402,404,408,414,421,421,421,421,421,409,405,403,401,401,401,401,402,405,408,417,421,421,421,421',
};
// top — цвет верхней плашки, ink — цвет текста, h — высота картинки (ширина всегда 852),
// ph — где по умолчанию висит фото на скрепке (центр, в координатах картинки)
const CARDS = {
  1: { top: '#F7DEFB', ink: '#221C2B', h: 1154, ph: [655, 905] },
  2: { top: '#C77BFF', ink: '#FFFFFF', h: 1158, ph: [205, 905] },
  3: { top: '#FFFFFF', ink: '#221C2B', h: 1158, ph: [660, 930] },
  4: { top: '#F7DEFB', ink: '#221C2B', h: 1154, ph: [655, 905] },
  5: { top: '#C77BFF', ink: '#FFFFFF', h: 1158, ph: [200, 560] },
  6: { top: '#FFFFFF', ink: '#221C2B', h: 1158, ph: [680, 610] }
};
for (const k in CARDS) CARDS[k].sky = SKY[k].split(',').map(Number);

/* ---------- вопросы ----------
   Логика конструктора «Самозванца»: 4 вопроса, у каждого ответа своя фраза (t), фразы идут
   на открытке по порядку вопросов: 1-й — первое предложение, 2-й — второе, 3-й — третье,
   4-й — два заключительных. В каждом режиме 16 фраз и 256 вариантов поздравления.
   l — подпись ответа, s — режим «себе», f — «друллеге». */
const Q = [
  { key: 'mood',
    title: { s: 'Что поднимало настроение в этом году?', f: 'Что в этом году было здорово делать вместе?' },
    opts: {
      s: [
        { l: 'Время с любимыми людьми', t: 'Как здорово, что в этом году было с кем разделить хорошие моменты.' },
        { l: 'Вкусная еда', t: 'Как здорово, что в этом году было чем себя побаловать.' },
        { l: 'Новые места и впечатления', t: 'Как здорово, что в этом году было куда выбраться и что потом вспоминать.' },
        { l: 'Любимые фильмы, сериалы и музыка', t: 'Как здорово, что в этом году было что посмотреть, послушать и посоветовать друзьям.' }
      ],
      f: [
        { l: 'Решать рабочие задачки', t: 'Как здорово, что в этом году мы были заодно.' },
        { l: 'Обмениваться мемами', t: 'Как здорово, что иногда нам хватало одного мема, чтобы понять друг друга.' },
        { l: 'Болтать обо всём', t: 'Как здорово, что с тобой можно обсудить и планы на жизнь, и всякую ерунду.' },
        { l: 'Делиться новостями (хорошими и не очень)', t: 'Как здорово, что в этом году было с кем разделить и большие радости, и маленькие жизненные драмы.' }
      ]
    } },
  { key: 'thanks',
    title: { s: 'За что хочется сказать себе спасибо?', f: 'За что хочется сказать друллеге спасибо?' },
    opts: {
      s: [
        { l: 'За то, что не забываю о себе', t: 'Спасибо, что среди тысячи дел находишь время и на себя.' },
        { l: 'За то, что не боюсь пробовать новое', t: 'Спасибо, что не отказываешься от интересных затей только потому, что немного страшно.' },
        { l: 'За то, что остаюсь собой', t: 'Спасибо, что позволяешь себе быть собой.' },
        { l: 'За то, что не теряю чувство юмора', t: 'Спасибо за умение находить повод посмеяться, даже когда день пошёл не по плану.' }
      ],
      f: [
        { l: 'За готовность помочь', t: 'Спасибо за то, что тебе всегда можно написать: «слушай, выручай».' },
        { l: 'За честность и открытость', t: 'Спасибо, что с тобой можно говорить как есть, не подбирая по полчаса слова.' },
        { l: 'За то, что делишься знаниями', t: 'Спасибо, что с тобой можно чего-то не знать и спокойно об этом спрашивать.' },
        { l: 'За то, что рядом легко быть собой', t: 'Спасибо, что рядом с тобой не нужно делать вид, что у меня всегда всё под контролем.' }
      ]
    } },
  { key: 'wish',
    title: { s: 'Под каким девизом хочется провести 2027 год?', f: 'Чего хочется пожелать друллеге в 2027 году?' },
    opts: {
      s: [
        { l: 'Больше гармонии, меньше суеты', t: 'В 2027 году желаю жить в своём темпе и не переживать, что кто-то успевает больше.' },
        { l: 'Время больших перемен', t: 'В 2027 году желаю перемен, за которые потом захочется поблагодарить себя.' },
        { l: 'Жить в кайф', t: 'В 2027 году желаю радоваться жизни не только по пятницам и в отпуске.' },
        { l: 'Поменьше «надо», побольше «хочу»', t: 'В 2027 году желаю почаще заниматься чем-нибудь просто потому, что хочется.' }
      ],
      f: [
        { l: 'Спокойствия и гармонии', t: 'В 2027 году желаю тебе закрывать ноутбук со спокойной душой, даже если ещё не все дела переделаны.' },
        { l: 'Интересных возможностей', t: 'В 2027 году желаю тебе побольше предложений, на которые хочется сразу ответить: «о, я в деле!»' },
        { l: 'Времени на любимые дела', t: 'В 2027 году желаю тебе побольше времени на всё то, ради чего обычно ждёшь выходных.' },
        { l: 'Приятных неожиданностей', t: 'Пусть в 2027 году будет побольше внезапных поводов для радости посреди обычного вторника.' }
      ]
    } },
  { key: 'gift',
    title: { s: 'Какой безлимит хочется получить от Деда Мороза?', f: 'Какой безлимит хочется подарить друллеге?' },
    opts: {
      s: [
        { l: 'Сон без будильника', t: 'А от Деда Мороза — бесконечный запас утр без будильника. И пусть все твои тревоги уносят в лес единороги.' },
        { l: 'Мандарины без косточек', t: 'А от Деда Мороза — горы сладких мандаринов без единой косточки. И пусть все твои заботы утащат к себе еноты.' },
        { l: 'Денежка, найденная в кармане', t: 'А от Деда Мороза — по неожиданной денежке в каждом кармане. И пусть удача ходит за тобой хвостиком, как котик.' },
        { l: 'Новые серии любимого сериала', t: 'А от Деда Мороза — неиссякаемый запас новых серий любимого сериала. И пусть моль съест все твои переживания, а свитеры не тронет.' }
      ],
      f: [
        { l: 'Кофе, который не успевает остыть', t: 'А от Деда Мороза — бесконечный запас горячего кофе. И пусть все твои тревоги уносят в лес единороги.' },
        { l: 'Премии без повода', t: 'А от Деда Мороза — премии просто за красивые глаза. И пусть все твои заботы утащат к себе еноты.' },
        { l: 'Отменённые созвоны', t: 'А от Деда Мороза — отмены всех двухчасовых созвонов. И пусть удача ходит за тобой хвостиком, как котик.' },
        { l: 'Такси без повышенного тарифа', t: 'А от Деда Мороза — такси без повышенного тарифа даже в снегопад. И пусть моль съест все твои переживания, а свитеры не тронет.' }
      ]
    } }
];
// картинка открытки — по ответу на 4-й вопрос (в обоих режимах одни и те же звери: единороги,
// еноты, котик, моль). Пока Настя рисует новые иллюстрации, стоят подходящие из прежних:
// 4 йети с ёлкой (лес), 2 Дед Мороз с мешком, 1 мишка с козой, 6 снеговик в одёжке
const CARD_BY_GIFT = [4, 2, 1, 6];
const TITLE = { s: 'С Новым годом!', n: 'С Новым годом, {n}!' };

/* ---------- вопросы первой версии (до 16.12.2026) ----------
   Нужны только чтобы открытки по уже разосланным ссылкам «#v1.…» выглядели как раньше.
   s — подпись варианта в режиме «себе», f — «другу / коллеге», t — фраза на открытке.
   c — «очки» картинкам: какая картинка наберёт больше всех, та и будет на открытке
   (1 мишка с козой, 2 Дед Мороз бежит, 3 шарик, 4 йети с ёлкой, 5 звезда, 6 снеговик).
   При равенстве побеждает картинка из первого вопроса. */
const Q1 = [
  { key: 'thing',
    title: { s: 'вспомни одну классную штуку за этот год. Что приходит в голову?',
             f: 'вспомни одну классную штуку про этого человека. Что приходит в голову?' },
    opts: [
      { s: 'Победа на работе, которой я горжусь', f: 'Победа на работе, которой можно гордиться',
        t: 'Твоя рабочая победа в этом году — честная и заслуженная. Это не удача, это ты.', c: { 5: 1.5, 2: 1 } },
      { s: 'Личный челлендж: наконец дошли руки до хобби, которое давно ждало', f: 'Личный челлендж: дошли руки до хобби, которое давно ждало',
        t: 'Как здорово, что у тебя нашлось место для того, что давно хотелось попробовать. Пусть от этого по-прежнему горят глаза.', c: { 6: 1.5, 2: 1 } },
      { s: 'Удалось провести больше времени с семьёй', f: 'Удалось провести больше времени с семьёй',
        t: 'Как здорово, что в этом году нашлось больше времени для своих. Такие вечера потом греют весь год.', c: { 1: 1.5, 6: 1 } },
      { s: 'Получилось кому-то помочь, и мир стал чуточку добрее', f: 'Помощь кому-то — и мир стал чуточку добрее',
        t: 'Мир правда стал чуточку добрее — и в этом есть твоя заслуга. Такое добро всегда возвращается.', c: { 4: 1.5, 1: 1 } },
      { s: 'Великих дел не было. Зато получилось поберечь себя', f: 'Великих дел не было. Зато получилось поберечь себя',
        t: 'Не каждый год должен быть про подвиги. Поберечь себя — тоже большое дело, и у тебя получилось.', c: { 3: 1.5, 4: 0.5 } }
    ] },
  { key: 'thanks',
    title: { s: 'а за что хочется похвалить себя?', f: 'за что хочется сказать этому человеку спасибо?' },
    opts: {
      s: [
        { l: 'За смелость: было страшно, но получилось', t: 'Было страшно, но получилось — это и есть смелость.', c: { 5: 1 } },
        { l: 'За то, что начатое доведено до конца', t: 'Начатое доведено до конца, а это редкая суперсила.', c: { 2: 1 } },
        { l: 'За отдых без чувства вины', t: 'А отдыхать без чувства вины — отдельное достижение.', c: { 3: 1 } },
        { l: 'За то, что просить о помощи больше не страшно', t: 'И просить о помощи больше не страшно — это рост.', c: { 1: 1 } },
        { l: 'Год был непростой, но я справляюсь', t: 'Год был непростым, а ты справляешься. Это главное.', c: { 4: 1 } }
      ],
      f: [
        { l: 'За поддержку, когда было непросто', t: 'Спасибо за поддержку, когда было непросто.', c: { 1: 1, 4: 1 } },
        { l: 'За шутки, которые спасали серые будни', t: 'Спасибо за шутки, которые спасали самые серые будни.', c: { 6: 1 } },
        { l: 'За помощь без лишних вопросов', t: 'Спасибо, что помогаешь без лишних вопросов.', c: { 4: 1 } },
        { l: 'За то, что с этим человеком просто легко', t: 'Спасибо, что с тобой так легко.', c: { 1: 1 } },
        { l: 'За вдохновение: рядом хочется делать больше', t: 'Спасибо, что вдохновляешь: рядом с тобой хочется делать больше.', c: { 5: 1 } }
      ]
    } },
  { key: 'wish',
    title: { s: 'чего пожелаем себе в новом году?', f: 'чего пожелаем в новом году?' },
    opts: [
      { l: 'Больше отдыха и меньше дедлайнов', t: 'больше отдыха и меньше дедлайнов', c: { 3: 1 } },
      { l: 'Смелости браться за новое', t: 'смелости браться за новое', c: { 5: 1 } },
      { l: 'Лёгкости во всём и спокойных нервов', t: 'лёгкости во всём и спокойных нервов', c: { 6: 1 } },
      { l: 'Людей рядом, с которыми тепло', t: 'людей рядом, с которыми тепло', c: { 1: 1 } },
      { l: 'Денег. Просто много денег', t: 'много денег и приятных поводов их тратить', c: { 2: 1 } }
    ] },
  { key: 'bonus',
    title: { s: 'а что положим в мешок сверху?', f: 'а что положим в мешок сверху?' },
    opts: [
      { l: 'Бессрочный отпуск для внутреннего критика', t: 'внутренний критик ушёл в бессрочный отпуск', c: { 3: 1 } },
      { l: '«Я молодец» вместо «просто повезло»', t: '«мне просто повезло» превратилось в «я молодец»', c: { 5: 1 } },
      { l: 'Путешествие, о котором давно мечтается', t: 'путешествие мечты наконец случилось', c: { 2: 1 } },
      { l: 'Сон до обеда хотя бы по выходным', t: 'по выходным получалось спать до обеда', c: { 3: 1 } },
      { l: 'Маленькие чудеса по будням', t: 'маленькие чудеса случались даже по понедельникам', c: { 6: 1 } }
    ] },
  { key: 'greet',
    title: { s: 'и последнее: как поздравим?', f: 'и последнее: как поздравим?' },
    opts: [
      { l: 'С Новым годом!', t: 'С Новым годом!', n: 'С Новым годом, {n}!' },
      { l: 'С наступающим!', t: 'С наступающим!', n: 'С наступающим, {n}!', c: { 2: 1 } },
      { l: 'С новым счастьем!', t: 'С новым счастьем!', n: 'С новым счастьем, {n}!', c: { 1: 1 } },
      { l: 'Ура, Новый год!', t: 'Ура, Новый год!', n: '{n}, ура, Новый год!', c: { 6: 1 } },
      { l: 'Счастливого 2027-го!', t: 'Счастливого 2027-го!', n: '{n}, счастливого 2027-го!', c: { 4: 1 } }
    ] }
];
// фраза-пожелание собирается из вопросов «чего пожелаем» и «что положим в мешок»
const WISH_TPL_V1 = 'Желаю в новом году {wish} — и чтобы {bonus}.';

const optsFor = (q, mode) => Array.isArray(q.opts) ? q.opts : q.opts[mode];
const labelOf = (o, mode) => o[mode] || o.l;

/* ---------- текст открытки ---------- */
const SMALL = 'в|и|с|а|к|у|о|не|на|за|по|до|от|из|что|это|я|ты|же|ли|бы|без|для|при|над|под';
const reSmall = new RegExp('(^|[\\s\\u00A0(«])(' + SMALL + ')\\s', 'giu');
function typo(s) {
  s = s.replace(/\s+([—–])/g, ' $1');
  for (let i = 0; i < 2; i++) s = s.replace(reSmall, '$1$2 ');
  return s;
}
const clean = (s, max) => String(s || '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
// личное пожелание: до 100 знаков и до 3 строк, переносы строк сохраняются
const WISH_MAX = 100, WISH_LINES = 3;
function cleanWish(s) {
  return String(s || '').replace(/\r/g, '').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    .split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
    .slice(0, WISH_LINES).join('\n').slice(0, WISH_MAX);
}

// какая картинка достанется: сейчас — по ответу на 4-й вопрос; в ссылках первой версии — по «очкам» ответов
function pickCard(m, a, v) {
  if (v !== 1) return CARD_BY_GIFT[a[3]] || CARD_BY_GIFT[0];
  const score = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  const chosen = Q1.map((q, i) => optsFor(q, m)[a[i]]);
  chosen.forEach(o => { for (const k in (o.c || {})) score[k] += o.c[k]; });
  const best = Math.max(...Object.values(score));
  const tied = Object.keys(score).filter(k => score[k] === best).map(Number);
  for (const o of chosen) {
    const keys = Object.keys(o.c || {}).map(Number).sort((x, y) => o.c[y] - o.c[x]);
    for (const k of keys) if (tied.includes(k)) return k;
  }
  return tied[0];
}

function composeCard(st) {
  const a = st.a, m = st.m, v = st.v === 1 ? 1 : 2;
  const to = m === 'f' ? clean(st.t, 40).replace(/[!.,]+$/, '') : '';
  let title, body;
  if (v === 1) {   // открытка по старой ссылке
    const thing = Q1[0].opts[a[0]], thanks = optsFor(Q1[1], m)[a[1]];
    const wish = Q1[2].opts[a[2]], bonus = Q1[3].opts[a[3]], greet = Q1[4].opts[a[4]];
    title = to ? greet.n.replace('{n}', to) : greet.t;
    body = [thing.t, thanks.t, WISH_TPL_V1.replace('{wish}', wish.t).replace('{bonus}', bonus.t)].join(' ');
  } else {         // фразы четырёх ответов по порядку
    title = to ? TITLE.n.replace('{n}', to) : TITLE.s;
    body = Q.map((q, i) => optsFor(q, m)[a[i]].t).join(' ');
  }
  return {
    card: pickCard(m, a, v),
    title,
    body: typo(body),
    wish: m === 'f' ? cleanWish(st.w).split('\n').map(typo).join('\n') : '',
    sig: m === 'f' ? clean(st.s, 48) : ''
  };
}

/* ---------- раскладка и рисование ---------- */
const W = 852, PAD = 58, MAXW = W - PAD * 2, RADIUS = 61;
const F_TITLE = '"Shantell OTK", "Comic Sans MS", cursive';
const F_BODY = '"Onest OTK", "Helvetica Neue", Arial, sans-serif';
let mctx = null;
function measureCtx() {
  if (!mctx) mctx = document.createElement('canvas').getContext('2d');
  return mctx;
}
function wrap(ctx, text, maxW) {
  const words = text.split(' ').filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (!cur || ctx.measureText(test).width <= maxW) cur = test;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function fitBlock(ctx, text, fontFn, size, minSize, maxW) {
  // уменьшает шрифт, пока самое длинное слово не влезет в строку
  let s = size;
  for (;;) {
    ctx.font = fontFn(s);
    const longest = Math.max(...text.split(' ').map(w => ctx.measureText(w).width));
    if (longest <= maxW || s <= minSize) break;
    s -= 2;
  }
  ctx.font = fontFn(s);
  return { size: s, lines: wrap(ctx, text, maxW) };
}

function layoutCard(c) {
  const card = CARDS[c.card];
  const ctx = measureCtx();
  const items = [];
  const add = (text, font, size, baseline, align) => {
    ctx.font = font;
    const w = ctx.measureText(text).width;
    const x1 = align === 'right' ? W - 62 : (W + w) / 2;
    items.push({ text, font, size, baseline, align, x0: x1 - w, x1 });
  };
  // заголовок
  const tFont = s => `700 ${s}px ${F_TITLE}`;
  const t = fitBlock(ctx, c.title, tFont, 52, 34, MAXW);
  let y = 36 + t.size * 0.8;
  t.lines.forEach((ln, i) => { if (i) y += t.size * 1.12; add(ln, tFont(t.size), t.size, y, 'center'); });
  // основной текст: чем длиннее, тем чуть мельче
  const len = c.body.length;
  const bs = len <= 150 ? 34 : len <= 215 ? 32.5 : len <= 270 ? 31 : 29;
  const bFont = s => `400 ${s}px ${F_BODY}`;
  ctx.font = bFont(bs);
  const bl = wrap(ctx, c.body, MAXW);
  y += 46 + bs * 0.95;
  bl.forEach((ln, i) => { if (i) y += bs * 1.17; add(ln, bFont(bs), bs, y, 'center'); });
  // личное пожелание от руки
  if (c.wish) {
    const wFont = s => `700 ${s}px ${F_TITLE}`;
    const paras = c.wish.split('\n');
    let ws = 33, lines;
    for (;;) {   // не больше трёх строк: если не влезает, буквы чуть мельче
      ctx.font = wFont(ws);
      lines = paras.flatMap(pr => wrap(ctx, pr, MAXW));
      const longest = Math.max(...paras.join(' ').split(' ').map(x => ctx.measureText(x).width));
      if ((lines.length <= WISH_LINES && longest <= MAXW) || ws <= 24) break;
      ws -= 1.5;
    }
    y += 24 + ws * 0.95;
    lines.forEach((ln, i) => { if (i) y += ws * 1.13; add(ln, wFont(ws), ws, y, 'center'); });
  }
  // подпись справа
  if (c.sig) {
    const sFont = s => `700 ${s}px ${F_TITLE}`;
    const sg = fitBlock(ctx, c.sig, sFont, 37, 26, MAXW * 0.92);
    y += (c.wish ? 20 : 30) + sg.size;
    sg.lines.forEach((ln, i) => { if (i) y += sg.size * 1.1; add(ln, sFont(sg.size), sg.size, y, 'right'); });
  }
  // картинка подъезжает к тексту настолько близко, насколько позволяет её силуэт
  let off = 0;
  for (const it of items) {
    const bottom = it.baseline + it.size * 0.26;
    const i0 = Math.max(0, Math.floor((it.x0 - 6) / 4)), i1 = Math.min(card.sky.length - 1, Math.ceil((it.x1 + 6) / 4));
    let minSky = Infinity;
    for (let i = i0; i <= i1; i++) minSky = Math.min(minSky, card.sky[i]);
    off = Math.max(off, bottom + 16 - minSky);
  }
  off = Math.ceil(off);
  return { card, items, off, H: off + card.h };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// рисует открытку в координатах 852 × H (ctx уже отмасштабирован)
function paintCard(ctx, L, img) {
  ctx.save();
  roundRect(ctx, 0, 0, W, L.H, RADIUS);
  ctx.clip();
  ctx.fillStyle = L.card.top;
  ctx.fillRect(0, 0, W, L.H);
  // на 1 единицу шире, чтобы по краям не просвечивала подложка
  if (img && img.complete && img.naturalWidth) ctx.drawImage(img, -1, L.off, W + 2, L.card.h + 1);
  ctx.fillStyle = L.card.ink;
  ctx.textBaseline = 'alphabetic';
  for (const it of L.items) {
    ctx.font = it.font;
    ctx.textAlign = it.align === 'right' ? 'right' : 'center';
    ctx.fillText(it.text, it.align === 'right' ? it.x1 : W / 2, it.baseline);
  }
  ctx.restore();
}

/* ---------- фото на скрепке ----------
   Фото в неровной бумажной рамке пристёгнуто к боковому краю открытки скрепкой:
   изгиб скрепки торчит за край, ножки лежат на фото. Рисуется тушью с зерном, как иллюстрации. */
const PH_F = 300;       // сторона рамки, в единицах открытки (ширина открытки 852)
const PH_OVER = 12;     // насколько рамка выступает за край открытки
const PH_BOX = 470;     // квадрат, в который помещается фото со скрепкой и тенью
const PH_ROT = 3;       // наклон по умолчанию, градусы
const PH_ROT_MAX = 25;  // насколько можно повернуть фото в каждую сторону
const CLIP_YELLOW = '#F4C24A';
const INK = '#17121F';

function rng(seed) {    // повторяемый «случай», чтобы рамка не дрожала при перерисовке
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// неровный прямоугольник: край плавно гуляет, как у вырезанной вручную бумажки
function wobblyRect(x0, y0, x1, y1, amp, rand) {
  const waves = [0, 1, 2].map(() => ({ f: 2 + Math.floor(rand() * 6), p: rand() * 6.283, a: amp * (0.3 + rand() * 0.55) }));
  const per = 2 * ((x1 - x0) + (y1 - y0));
  const off = t => waves.reduce((sum, w) => sum + w.a * Math.sin(w.f * 6.283 * t + w.p), 0);
  const edges = [[x0, y0, x1, y0, 0, -1], [x1, y0, x1, y1, 1, 0], [x1, y1, x0, y1, 0, 1], [x0, y1, x0, y0, -1, 0]];
  const pts = [];
  let acc = 0;
  for (const [ax, ay, bx, by, nx, ny] of edges) {
    const len = Math.hypot(bx - ax, by - ay), n = Math.max(2, Math.round(len / 9));
    for (let i = 0; i < n; i++) {
      const u = i / n, o = off((acc + u * len) / per);
      pts.push([ax + (bx - ax) * u + nx * o, ay + (by - ay) * u + ny * o]);
    }
    acc += len;
  }
  return pts;
}
// скрепка: три вложенные петли, чуть неровная линия
function clipPoints(rand) {
  const pts = [], J = () => (rand() - 0.5) * 0.7;
  const line = (ax, ay, bx, by) => {
    const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 5));
    for (let i = 0; i < n; i++) { const u = i / n; pts.push([ax + (bx - ax) * u + J(), ay + (by - ay) * u + J()]); }
  };
  const arc = (cx, cy, r, a0, a1) => {
    const n = Math.max(5, Math.round(Math.abs(a1 - a0) * r / 4));
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + r * Math.cos(a) + J(), cy + r * Math.sin(a) + J()]); }
  };
  line(24, 56, 24, 112); arc(32, 112, 8, Math.PI, 0);
  line(40, 112, 40, 30); arc(24, 30, 16, 0, -Math.PI);
  line(8, 30, 8, 122); arc(32, 122, 24, Math.PI, 0);
  line(56, 122, 56, 46); pts.push([56, 46]);
  return pts;
}
function polyPath(ctx, pts, close) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
}
// скрепка надета на край открытки: изгиб снаружи, ножки на фото
const CLIP_SCALE = 0.62; // скрепка меньше фото
// скрепка надета наискосок на верхний внешний угол фото (он у самого края открытки):
// изгиб торчит наружу по диагонали, ножки лежат на углу фото
function clipTransform(ctx, side) {
  ctx.translate(side * (PH_F / 2 - 9), -PH_F / 2 + 9);
  ctx.rotate(side * Math.PI / 4);
  ctx.scale(CLIP_SCALE, CLIP_SCALE);
  ctx.translate(-32, -62);                        // эта точка оси скрепки ложится на угол
}
let grainCv = null;
function grain() {      // карандашное зерно: случайные «проплешины» в линиях
  if (grainCv) return grainCv;
  grainCv = document.createElement('canvas');
  grainCv.width = grainCv.height = 128;
  const g = grainCv.getContext('2d'), d = g.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) {
    const r = Math.random();
    d.data[i + 3] = r < 0.1 ? 230 : r < 0.32 ? 90 : 0;
  }
  g.putImageData(d, 0, 0);
  return grainCv;
}
function inkLayer(k, draw) {
  const px = Math.max(2, Math.ceil(PH_BOX * k));
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const x = c.getContext('2d');
  x.setTransform(k, 0, 0, k, px / 2, px / 2);
  x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = INK;
  draw(x);
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'destination-out';
  x.fillStyle = x.createPattern(grain(), 'repeat');
  x.fillRect(0, 0, px, px);
  return c;
}
// фото со скрепкой с центром в начале координат; k — пикселей на единицу открытки
function drawPhotoGroup(ctx, k, ph) {
  const F = PH_F, b = F * 0.075, rand = rng(ph.seed);
  const outer = wobblyRect(-F / 2, -F / 2, F / 2, F / 2, 3.4, rand);
  const inner = wobblyRect(-F / 2 + b, -F / 2 + b, F / 2 - b, F / 2 - b, 1.5, rand);
  const cp = clipPoints(rand);
  ctx.save();
  ctx.shadowColor = 'rgba(25, 12, 45, .32)';
  ctx.shadowBlur = 20 * k;
  ctx.shadowOffsetY = 7 * k;
  ctx.fillStyle = '#FFFDF8';
  polyPath(ctx, outer, true); ctx.fill();
  ctx.restore();
  ctx.save();
  polyPath(ctx, inner, true); ctx.clip();
  ctx.drawImage(ph.img, -F / 2 + b - 3, -F / 2 + b - 3, F - 2 * b + 6, F - 2 * b + 6);
  ctx.restore();
  const ink = inkLayer(k, x => {
    x.lineWidth = 5.6; polyPath(x, outer, true); x.stroke();
    x.lineWidth = 2.8; polyPath(x, inner, true); x.stroke();
    x.save(); clipTransform(x, ph.side); x.lineWidth = 13; polyPath(x, cp, false); x.stroke(); x.restore();
  });
  ctx.drawImage(ink, -PH_BOX / 2, -PH_BOX / 2, PH_BOX, PH_BOX);
  ctx.save();
  clipTransform(ctx, ph.side);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = CLIP_YELLOW; ctx.lineWidth = 5.6;
  polyPath(ctx, cp, false); ctx.stroke();
  ctx.restore();
}
const photoX = ph => ph.side > 0 ? W - PH_F / 2 + PH_OVER : PH_F / 2 - PH_OVER;
function paintPhoto(ctx, L, ph, k) {
  if (!ph || !ph.img) return;
  ctx.save();
  ctx.translate(photoX(ph), L.off + ph.y);
  ctx.rotate(ph.rot * Math.PI / 180);
  drawPhotoGroup(ctx, k, ph);
  ctx.restore();
}

/* ---------- кодирование ссылки ---------- */
function b64e(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64d(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  return new TextDecoder().decode(Uint8Array.from(bin, ch => ch.charCodeAt(0)));
}
function validAnswers(m, a, v) {
  const qs = v === 1 ? Q1 : Q;
  if (!Array.isArray(a) || a.length !== qs.length) return false;
  return qs.every((q, i) => Number.isInteger(a[i]) && a[i] >= 0 && a[i] < optsFor(q, m).length);
}
function encodeState(st) {
  const o = { m: st.m, a: st.a.join('') };
  // где висит фото (сторона, высота, наклон, рисунок рамки) — само фото лежит на сервере
  if (st.photo) o.p = [st.photo.side, Math.round(st.photo.y), Math.round(st.photo.rot * 10) / 10, st.photo.seed];
  if (st.m === 'f') {
    if (clean(st.t, 40)) o.t = clean(st.t, 40);
    if (clean(st.s, 48)) o.s = clean(st.s, 48);
    if (cleanWish(st.w)) o.w = cleanWish(st.w);
  }
  return (st.v === 1 ? 'v1.' : 'v2.') + b64e(JSON.stringify(o));
}
function decodeState(hash) {
  try {
    const raw = hash.replace(/^#/, '');
    const v = raw.startsWith('v2.') ? 2 : raw.startsWith('v1.') ? 1 : 0;   // v1 — ссылки на открытки до 16.12.2026
    if (!v) return null;
    const o = JSON.parse(b64d(raw.slice(3)));
    const m = o.m === 's' ? 's' : o.m === 'f' ? 'f' : null;
    const a = String(o.a || '').split('').map(Number);
    if (v === 1 && a.length === 6) a.splice(2, 1); // самые первые ссылки, где был вопрос про настроение
    if (!m || !validAnswers(m, a, v)) return null;
    const p = Array.isArray(o.p) && o.p.length === 4 && o.p.every(Number.isFinite) && Math.abs(o.p[0]) === 1
      ? { side: o.p[0], y: o.p[1], rot: Math.max(-30, Math.min(30, o.p[2])), seed: o.p[3] | 0 } : null;
    return { v, m, a, t: o.t || '', s: o.s || '', w: o.w || '', p };
  } catch (e) { return null; }
}

/* ---------- картинки ---------- */
const IMGS = {};
function cardImg(n) {
  if (!IMGS[n]) {
    const im = new Image();
    im.decoding = 'async';
    im.src = 'img/card' + n + '.webp';
    IMGS[n] = im;
  }
  return IMGS[n];
}
const imgReady = im => im.complete && im.naturalWidth ? Promise.resolve(im)
  : new Promise(res => { im.addEventListener('load', () => res(im), { once: true }); im.addEventListener('error', () => res(im), { once: true }); });

const fontsReady = () => Promise.all([
  document.fonts.load(`700 52px ${F_TITLE}`, 'С Новым годом'),
  document.fonts.load(`400 30px ${F_BODY}`, 'Как здорово'),
  document.fonts.load('700 40px "Unbounded OTK"', 'открытка')
]).catch(() => {});

// экспорт для генерации превью (не мешает странице)
/* ---------- превью ссылки 1200×630 ----------
   Сетка показывает превью маленьким квадратом из середины картинки (x 285…915), поэтому всё важное —
   в центральном квадрате: открытка по центру во всю высоту, плашка «для тебя» / «для меня» на её углу
   и плашка с подписью снизу. По бокам только снег: в Телеграме и ВК превью широкое и выглядит так же.
   card — открытка на полях цвета фона (pad по краям). */
function ogPill(x, text, cx, cy, size, rot, bg, ink) {
  x.save();
  x.font = `700 ${size}px "Shantell OTK", "Comic Sans MS", cursive`;
  const pw = x.measureText(text).width + size * 0.95, ph = size * 1.48;
  x.translate(cx, cy); x.rotate(rot * Math.PI / 180);
  x.shadowColor = 'rgba(10,5,25,.35)'; x.shadowBlur = 14; x.shadowOffsetY = 5;
  x.fillStyle = bg;
  x.beginPath();
  if (x.roundRect) x.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); else x.rect(-pw / 2, -ph / 2, pw, ph);
  x.fill();
  x.shadowColor = 'transparent';
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 0, -size * 0.04);
  x.restore();
  return pw;
}
function drawOgScene(x, card, pad, opts) {
  x.fillStyle = '#2A1C4A'; x.fillRect(0, 0, 1200, 630);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 170; i++) {
    const z = rnd(), px = rnd() * 1200, py = rnd() * 630, r = 1.2 + z * z * 4.4;
    const g = x.createRadialGradient(px, py, 0, px, py, r * 2);
    g.addColorStop(0, `rgba(255,255,255,${0.35 + z * 0.55})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(px, py, r * 2, 0, 7); x.fill();
  }
  // открытка по центру во всю высоту, чуть наклонена
  const ch = 572, k = ch / (card.height - 2 * pad), cw = (card.width - 2 * pad) * k;
  x.save();
  x.translate(600, 318); x.rotate(-2 * Math.PI / 180);
  x.save();
  x.shadowColor = 'rgba(10,5,25,.55)'; x.shadowBlur = 40; x.shadowOffsetY = 16;
  x.fillStyle = '#2A1C4A';
  x.beginPath();
  if (x.roundRect) x.roundRect(-cw / 2, -ch / 2, cw, ch, 61 * cw / W); else x.rect(-cw / 2, -ch / 2, cw, ch);
  x.fill();
  x.restore();
  x.drawImage(card, -card.width * k / 2, -card.height * k / 2, card.width * k, card.height * k);
  x.restore();
  // плашки — внутри центрального квадрата
  const left = 600 - cw / 2, right = 600 + cw / 2;
  const pill = opts.mode === 's' ? 'для меня' : 'для тебя';
  x.font = '700 44px "Shantell OTK", "Comic Sans MS", cursive';
  const pw = x.measureText(pill).width + 44 * 0.95;
  // на левом краю открытки, ниже заголовка — не закрывает текст и целиком в центральном квадрате
  ogPill(x, pill, Math.max(292 + pw / 2, left + 30), 300, 44, -7, '#C77BFF', '#2A1C4A');
  if (opts.sig) {
    let sig = opts.sig;
    x.font = '700 34px "Shantell OTK", "Comic Sans MS", cursive';
    while (x.measureText(sig).width > 380 && sig.length > 4) sig = sig.slice(0, -2) + '…';
    const sw = x.measureText(sig).width + 34 * 0.95;
    ogPill(x, sig, Math.min(900 - sw / 2, right - 10), 560, 34, 4, '#F7DEFB', '#2A1C4A');
  }
}

window.OTK = { Q, CARDS, composeCard, layoutCard, paintCard, paintPhoto, cardImg, imgReady, fontsReady, encodeState, drawOgScene, W };

/* ================= интерфейс ================= */
const app = document.getElementById('app');
if (!app) return;

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const coarse = matchMedia('(pointer: coarse)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const S = { m: 's', v: 2, a: [], step: 0, t: '', s: '', w: '', photo: null, view: false };

const scr = {
  intro: $('#s-intro'), quiz: $('#s-quiz'), result: $('#s-result'), view: $('#s-view')
};
function show(name) {
  // открытка по ссылке — всплывающее окно поверх стартового экрана
  document.body.classList.toggle('modal-open', name === 'view');
  for (const k in scr) {
    const on = k === name || (name === 'view' && k === 'intro');
    scr[k].hidden = !on;
    // у стартового экрана своя анимация (видео); общий «въезд» помешал бы смешиванию видео с фоном
    if (on && !reduce && k !== 'intro') { scr[k].classList.remove('enter'); void scr[k].offsetWidth; scr[k].classList.add('enter'); }
  }
  window.scrollTo(0, 0);
  if (name === 'intro') playIntro();
  if (name === 'result') camArtLoad();
}

/* ----- заставка: герой входит, потом появляется текст ----- */
const heroVid = $('.hero-vid');
let introStarted = false;
function playIntro() {
  if (introStarted) return;
  introStarted = true;
  const box = scr.intro;
  if (reduce || !heroVid || !heroVid.canPlayType('video/mp4')) return;
  box.classList.add('anim');
  let shown = false, ok = false;
  const reveal = () => { if (shown) return; shown = true; box.classList.add('copy-in'); };
  // пока герой входит и стоит в центре, кадр растянут на всю ширину экрана;
  // когда он уходит в угол, кадр плавно сходится к месту из макета
  let zoomed = false;
  const zoomIn = () => {
    if (innerWidth <= 760 || innerWidth < innerHeight) return;
    const r = heroVid.getBoundingClientRect();
    const k = innerWidth / r.width;
    if (k <= 1.01) return;
    const hatTop = r.bottom - 0.9 * k * r.height;   // верх колпака в растянутом кадре
    const ty = Math.max(0, 18 - hatTop);
    heroVid.style.transformOrigin = '100% 100%';
    heroVid.style.transform = `translateY(${ty.toFixed(1)}px) scale(${k.toFixed(4)})`;
    zoomed = true;
  };
  const zoomOut = instant => {
    if (!zoomed) return;
    zoomed = false;
    heroVid.style.transition = instant ? 'none' : 'transform 1.05s cubic-bezier(.45,0,.2,1)';
    heroVid.style.transform = 'none';
  };
  const fallback = () => {
    if (ok) return;
    heroVid.pause();
    zoomOut(true);
    box.classList.remove('anim', 'copy-in');
  };
  const tick = () => {
    if (shown) return;
    const t = heroVid.currentTime;
    if (t >= 2.0) zoomOut(false);
    if (t >= 2.3) reveal(); else requestAnimationFrame(tick);
  };
  zoomIn();
  heroVid.addEventListener('playing', () => { ok = true; requestAnimationFrame(tick); }, { once: true });
  heroVid.addEventListener('ended', () => { zoomOut(false); reveal(); box.classList.add('done'); }, { once: true });
  heroVid.addEventListener('error', fallback, { once: true });
  // если видео не стартовало (экономия заряда на iPhone, медленная сеть) — сразу обычный экран
  setTimeout(() => { if (!ok) fallback(); }, 2600);
  const p = heroVid.play();
  if (p && p.catch) p.catch(fallback);
  // нажатие или клавиша — пропустить заставку
  const skip = () => {
    if (shown) return;
    zoomOut(true);
    reveal();
    box.classList.add('done');
    try { if (heroVid.duration) heroVid.currentTime = heroVid.duration - 0.05; } catch (e) {}
  };
  box.addEventListener('pointerdown', skip, { once: true });
  document.addEventListener('keydown', skip, { once: true });
}

/* ----- снег: мягкие круглые снежинки разной величины ----- */
(function snow() {
  const cv = document.createElement('canvas');
  cv.className = 'snow';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  // спрайт: мягкий круг с размытым краем
  const sp = document.createElement('canvas');
  sp.width = sp.height = 64;
  const sx = sp.getContext('2d');
  const g = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,.9)');
  g.addColorStop(0.7, 'rgba(255,255,255,.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  sx.fillStyle = g; sx.fillRect(0, 0, 64, 64);
  let Wd = 0, Hd = 0, flakes = [], last = 0, raf = 0;
  const make = fresh => {
    const z = Math.random();                       // 0 — далеко, 1 — близко
    return {
      x: Math.random() * Wd,
      y: fresh ? Math.random() * Hd : -12 - Math.random() * 40,
      r: 1.1 + z * z * 4.2,                        // радиус
      vy: 14 + z * 46,                             // скорость падения, px/с
      sway: 6 + z * 18, ph: Math.random() * 6.3, f: 0.25 + Math.random() * 0.6,
      a: 0.28 + z * 0.55,
      tw: 1.2 + Math.random() * 2.6, tp: Math.random() * 6.3   // мерцание: своя частота и фаза
    };
  };
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    Wd = innerWidth; Hd = innerHeight;
    cv.width = Math.round(Wd * dpr); cv.height = Math.round(Hd * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, Math.max(30, Wd * Hd / 14000)));   // снега поменьше
    while (flakes.length < n) flakes.push(make(true));
    flakes.length = n;
    if (reduce) draw(0);
  }
  function draw(t) {
    ctx.clearRect(0, 0, Wd, Hd);
    for (const fl of flakes) {
      const x = fl.x + Math.sin(fl.ph + t * fl.f) * fl.sway;
      // лёгкое мерцание: снежинка то чуть гаснет, то вспыхивает
      const s = Math.sin(fl.tp + t * fl.tw);
      ctx.globalAlpha = Math.min(1, fl.a * (0.62 + 0.38 * s + (s > 0.93 ? (s - 0.93) * 6 : 0)));
      ctx.drawImage(sp, x - fl.r * 2, fl.y - fl.r * 2, fl.r * 4, fl.r * 4);
    }
    ctx.globalAlpha = 1;
  }
  function frame(now) {
    const t = now / 1000, dt = Math.min(0.05, last ? t - last : 0);
    last = t;
    for (let i = 0; i < flakes.length; i++) {
      const fl = flakes[i];
      fl.y += fl.vy * dt;
      fl.x += 6 * dt;                              // лёгкий ветер вправо
      if (fl.y - fl.r * 2 > Hd) flakes[i] = make(false);
      else if (fl.x > Wd + 20) fl.x -= Wd + 40;
    }
    draw(t);
    raf = requestAnimationFrame(frame);
  }
  resize();
  window.addEventListener('resize', resize);
  if (reduce) { draw(0); return; }
  raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  });
})();

/* ----- старт ----- */
$$('[data-mode]').forEach(b => b.addEventListener('click', () => startQuiz(b.dataset.mode)));
function startQuiz(m) {
  S.m = m; S.v = 2; S.a = []; S.step = 0; S.view = false;
  $('#q-mode').textContent = m === 'f' ? 'для друллеги' : 'для себя';
  [1, 2, 3, 4, 5, 6].forEach(cardImg);
  show('quiz');
  renderQ();
}

/* ----- тест ----- */
const qTitle = $('#q-title'), qOpts = $('#q-opts'), qCount = $('#q-count');
const qProg = $('#q-prog');
qProg.style.setProperty('--n', Q.length);
qProg.innerHTML = '<i></i>'.repeat(Q.length);
const qSegs = $$('#q-prog i');
let locked = false;
function renderQ() {
  const i = S.step, q = Q[i];
  qCount.textContent = `вопрос ${i + 1} из ${Q.length}`;
  qSegs.forEach((s, k) => s.classList.toggle('on', k <= i));
  qTitle.textContent = q.title[S.m];
  qOpts.className = 'q-opts';
  qOpts.innerHTML = '';
  optsFor(q, S.m).forEach((o, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt';
    b.style.setProperty('--d', (k * 45) + 'ms');
    b.textContent = labelOf(o, S.m);
    if (S.a[i] === k) b.classList.add('sel');
    b.addEventListener('click', () => choose(k, b));
    qOpts.appendChild(b);
  });
  qTitle.focus({ preventScroll: true });
  updateArt();
}

/* ----- справа «колдуется» открытка ----- */
const qArt = $('.q-art'), qArtImgs = $$('.q-art-card img');
const ART_BLUR = [26, 21, 17, 14, 11];   // размытие на каждом вопросе (в точках при ширине картинки 470)
let artCur = 0, artLayer = 0, artTimer = 0;
// картинка зависит от последнего вопроса, так что до конца теста открытка «перебирает» варианты
function leadCard(m, a) {
  return a.length === Q.length && a.every(k => k != null) ? pickCard(m, a, 2) : 0;
}
function artShow(n) {
  if (n === artCur) return;
  artCur = n;
  const next = qArtImgs[artLayer ^ 1], prev = qArtImgs[artLayer];
  let done = false;
  const go = () => { if (done || artCur !== n) return; done = true; next.classList.add('on'); prev.classList.remove('on'); artLayer ^= 1; };
  next.onload = go;
  next.src = 'img/card' + n + '.webp';
  if (next.complete && next.naturalWidth) go();
}
function updateArt() {
  if (!qArt) return;
  qArt.style.setProperty('--blur', ART_BLUR[Math.min(S.step, ART_BLUR.length - 1)]);
  clearInterval(artTimer);
  const lead = leadCard(S.m, S.a.slice(0, S.step));
  if (lead) { artShow(lead); return; }
  // ответов ещё нет — открытка «перебирает» варианты
  let k = artCur || 1 + Math.floor(Math.random() * 6);
  artShow(k);
  if (reduce) return;
  artTimer = setInterval(() => {
    if (scr.quiz.hidden) { clearInterval(artTimer); return; }
    k = k % 6 + 1; artShow(k);
  }, 2300);
}
function choose(k, btn) {
  if (locked) return;
  locked = true;
  S.a[S.step] = k;
  $$('.sel', qOpts).forEach(e => e.classList.remove('sel'));
  btn.classList.add('sel');
  if (qArt && !reduce) { qArt.classList.remove('pulse'); void qArt.offsetWidth; qArt.classList.add('pulse'); }
  setTimeout(() => {
    locked = false;
    if (S.step < Q.length - 1) { S.step++; renderQ(); window.scrollTo(0, 0); }
    else showResult();
  }, reduce ? 120 : 340);
}
$('#q-back').addEventListener('click', () => {
  if (S.step === 0) show('intro');
  else { S.step--; renderQ(); }
});
document.addEventListener('keydown', e => {
  if (scr.quiz.hidden || e.target.closest('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
  const n = parseInt(e.key, 10);
  const btns = $$('button', qOpts);
  if (n >= 1 && n <= btns.length) btns[n - 1].click();
});

/* ----- открытка на экране ----- */
const holders = {};
function mountCard(where) {
  const wrap = $(where + ' .card-wrap');
  return holders[where] || (holders[where] = { wrap, canvas: $('canvas', wrap), photo: $('.ph', wrap) });
}
let lastL = null;
function drawInto(h, st) {
  const c = composeCard(st);
  const L = layoutCard(c);
  const img = cardImg(c.card);
  fitWidth(h, L);
  const cssW = h.wrap.clientWidth || 600;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const scale = cssW * dpr / W;
  h.canvas.width = Math.round(W * scale);
  h.canvas.height = Math.round(L.H * scale);
  const ctx = h.canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  paintCard(ctx, L, img);
  h.canvas.setAttribute('aria-label', [c.title, c.body, c.wish, c.sig].filter(Boolean).join(' '));
  if (!img.complete) imgReady(img).then(() => drawInto(h, st));
  return L;
}
// на компьютере открытка не выше экрана, чтобы кнопки были видны
function fitWidth(h, L) {
  const host = h.wrap.closest('.scr');
  if (host.id === 's-view') {   // во всплывающем окне открытка с кнопками помещается в экран
    const col = h.wrap.parentElement.clientWidth || 360;
    const maxH = innerHeight - (innerWidth <= 760 ? 284 : 290);   // место под кнопки: «подарить», «формат для Сетки», «сохранить»
    const w = Math.round(Math.min(col, Math.max(220, maxH * W / L.H)));
    host.style.setProperty('--cw', w + 'px');
    host.style.setProperty('--cw-r', (w * RADIUS / W) + 'px');
    return;
  }
  if (innerWidth <= 760) {
    host.style.removeProperty('--cw');
    host.style.setProperty('--cw-r', (h.wrap.clientWidth * RADIUS / W) + 'px');
    return;
  }
  const col = h.wrap.parentElement.clientWidth;
  const u = Math.min(innerWidth / 1440, innerHeight / 930);
  const extra = host.id === 's-result' ? u * (72 + 90 + 82 + 34 + 14 + 60) : u * 190;   // два ряда кнопок: ссылка и сохранить, формат для Сетки
  const maxH = innerHeight - extra;
  const w = Math.round(Math.min(col, Math.max(col * (host.id === 's-result' ? 0.72 : 0.82), maxH * W / L.H)));
  host.style.setProperty('--cw', w + 'px');
  host.style.setProperty('--cw-r', (w * RADIUS / W) + 'px');
}
function placePhoto(h, L) {
  const el = h.photo;
  if (!S.photo || !L) { el.hidden = true; return; }
  const wasHidden = el.hidden;
  el.hidden = false;
  const ph = S.photo, x = ph.dragX != null ? ph.dragX : photoX(ph);
  el.style.width = (PH_BOX / W * 100) + '%';
  el.style.left = (x / W * 100) + '%';
  el.style.top = ((L.off + ph.y) / L.H * 100) + '%';
  el.style.transform = `translate(-50%, -50%) rotate(${ph.rot.toFixed(2)}deg)`;
  // кружок для поворота — в нижнем углу фото со стороны рисунка
  const rh = $('.ph-rot', el);
  if (rh) {
    rh.style.left = (50 - ph.side * (PH_F / 2 - 6) / PH_BOX * 100) + '%';
    rh.style.top = (50 + (PH_F / 2 - 6) / PH_BOX * 100) + '%';
  }
  // сам рисунок фото перерисовываем, только когда он меняется
  const cv = $('.ph-cv', el), dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const px = Math.round(el.clientWidth * dpr);
  const key = [ph.seed, ph.side, px].join('/');
  if (wasHidden || el.dataset.key !== key) {
    el.dataset.key = key;
    cv.width = cv.height = px;
    const k = px / PH_BOX, c = cv.getContext('2d');
    c.setTransform(k, 0, 0, k, px / 2, px / 2);
    c.clearRect(-PH_BOX / 2, -PH_BOX / 2, PH_BOX, PH_BOX);
    drawPhotoGroup(c, k, ph);
  }
}
let rafId = 0;
function redraw() {
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(() => {
    const where = S.view ? '#s-view' : '#s-result';
    const h = mountCard(where);
    lastL = drawInto(h, S);
    placePhoto(h, lastL);
    schedulePng();
  });
}
window.addEventListener('resize', () => { if (!scr.result.hidden || !scr.view.hidden) redraw(); });

/* ----- результат ----- */
const inTo = $('#f-to'), inFrom = $('#f-from'), inWish = $('#f-wish');
function showResult() {
  S.view = false;
  scr.result.classList.toggle('self', S.m === 's');
  $('#r-sub').textContent = S.m === 'f'
    ? 'Можно подписать открытку и добавить пару слов от себя.'
    : 'Можно добавить фото — оно прикрепится к открытке скрепкой.';
  if (S.photo) resetPhotoPos();
  show('result');
  fontsReady().then(redraw);
  redraw();
}
const wishCount = $('#wish-count');
function limitWish() {
  const v = inWish.value.replace(/\r/g, '');
  const parts = v.split('\n');
  if (parts.length > WISH_LINES) {
    const pos = inWish.selectionStart;
    inWish.value = parts.slice(0, WISH_LINES - 1).join('\n') + '\n' + parts.slice(WISH_LINES - 1).join(' ');
    inWish.setSelectionRange(pos, pos);
  }
  if (inWish.value.length > WISH_MAX) inWish.value = inWish.value.slice(0, WISH_MAX);
  wishCount.textContent = `${inWish.value.length} / ${WISH_MAX}`;
  wishCount.classList.toggle('full', inWish.value.length >= WISH_MAX);
}
inWish.addEventListener('keydown', e => {
  if (e.key === 'Enter' && inWish.value.split('\n').length >= WISH_LINES) e.preventDefault();
});
[inTo, inFrom, inWish].forEach(el => el.addEventListener('input', () => {
  if (el === inWish) limitWish();
  S.t = inTo.value; S.s = inFrom.value; S.w = inWish.value;
  redraw();
}));
$('#r-again').addEventListener('click', () => {
  S.photo = null; updatePhotoUi();
  inTo.value = inFrom.value = inWish.value = ''; S.t = S.s = S.w = '';
  limitWish();
  show('intro');
});

/* ----- фото ----- */
const fileGal = $('#file-gallery'), fileCam = $('#file-camera');
$('#ph-add').addEventListener('click', () => fileGal.click());
// камера открывается в зеркале у персонажа — и на компьютере, и на телефоне;
// если браузер не умеет показывать камеру на странице, сразу открываем системную
$('#ph-shot').addEventListener('click', () => {
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) openCamera();
  else fileCam.click();
});
$('#ph-del').addEventListener('click', () => { S.photo = null; updatePhotoUi(); redraw(); });
[fileGal, fileCam].forEach(inp => inp.addEventListener('change', () => {
  const f = inp.files && inp.files[0];
  inp.value = '';
  if (f) loadPhotoFile(f);
}));
function squareFrom(source, sw, sh, mirror) {
  const size = 900, side = Math.min(sw, sh);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d');
  if (mirror) { x.translate(size, 0); x.scale(-1, 1); }
  x.drawImage(source, (sw - side) / 2, (sh - side) / 2, side, side, 0, 0, size, size);
  return c;
}
function loadPhotoFile(file) {
  if (!/^image\//.test(file.type) && !/\.(heic|heif|jpe?g|png|webp|gif)$/i.test(file.name)) { toast('Нужна картинка: jpg, png или heic'); return; }
  const url = URL.createObjectURL(file);
  const im = new Image();
  im.onload = () => { setPhoto(squareFrom(im, im.naturalWidth, im.naturalHeight, false)); URL.revokeObjectURL(url); };
  im.onerror = () => { toast('Не получилось открыть фото, попробуй другое'); URL.revokeObjectURL(url); };
  im.src = url;
}
function resetPhotoPos() {
  const card = CARDS[composeCard(S).card];
  S.photo.side = card.ph[0] > W / 2 ? 1 : -1;
  S.photo.y = card.ph[1];
  S.photo.rot = S.photo.side * PH_ROT;
}
function setPhoto(canvas) {
  const keep = S.photo;
  S.photo = { img: canvas, seed: (Math.random() * 1e9) | 0, side: 1, y: 0 };
  if (keep) { S.photo.side = keep.side; S.photo.y = keep.y; S.photo.rot = keep.rot; } else resetPhotoPos();
  updatePhotoUi();
  redraw();
}
function updatePhotoUi() {
  const has = !!S.photo;
  $('#ph-add .t').textContent = has ? 'другое фото' : 'добавить фото';
  $('#ph-del').hidden = !has;
  $('#ph-hint').hidden = !has;
  $$('.r-note').forEach(n => { n.hidden = !has; });
  if (!has) $$('.ph').forEach(p => { p.hidden = true; });
}
// перетаскивание фото: вверх-вниз вдоль края и на другую сторону; отпустили — пристёгивается к ближайшему краю
$$('.ph-hit').forEach(hit => {
  const el = hit.parentElement;
  let start = null;
  hit.addEventListener('pointerdown', e => {
    if (!S.photo || S.view) return;
    e.preventDefault();
    hit.setPointerCapture(e.pointerId);
    el.classList.remove('snap');
    el.classList.add('drag');
    start = { x: e.clientX, y: e.clientY, px: photoX(S.photo), py: S.photo.y, k: W / el.parentElement.clientWidth };
  });
  hit.addEventListener('pointermove', e => {
    if (!start || !lastL) return;
    const ph = S.photo, half = PH_F / 2 + 20;
    const top = 395 + PH_F / 2 - 30;   // выше рисунка не пускаем, чтобы фото не закрывало текст
    ph.dragX = Math.max(PH_F * 0.3, Math.min(W - PH_F * 0.3, start.px + (e.clientX - start.x) * start.k));
    const side = ph.dragX > W / 2 ? 1 : -1;
    if (side !== ph.side) { ph.side = side; ph.rot = -ph.rot; }   // на другой стороне — зеркальный наклон
    ph.y = Math.max(top, Math.min(lastL.card.h - half, start.py + (e.clientY - start.y) * start.k));
    placePhoto(mountCard('#s-result'), lastL);
  });
  const end = () => {
    if (!start) return;
    start = null;
    el.classList.remove('drag');
    if (S.photo) {
      delete S.photo.dragX;
      el.classList.add('snap');
      placePhoto(mountCard('#s-result'), lastL);
      setTimeout(() => el.classList.remove('snap'), 350);
      schedulePng();
    }
  };
  hit.addEventListener('pointerup', end);
  hit.addEventListener('pointercancel', end);
});

// поворот фото: тянуть за кружок в углу (или стрелками, если кружок выбран клавишей Tab)
const clampRot = r => Math.max(-PH_ROT_MAX, Math.min(PH_ROT_MAX, r));
$$('.ph-rot').forEach(rh => {
  const el = rh.parentElement;
  let st = null;
  const angleAt = e => {
    const r = el.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  rh.addEventListener('pointerdown', e => {
    if (!S.photo || S.view) return;
    e.preventDefault(); e.stopPropagation();
    rh.setPointerCapture(e.pointerId);
    el.classList.add('turning');
    st = { a: angleAt(e), rot: S.photo.rot };
  });
  rh.addEventListener('pointermove', e => {
    if (!st || !S.photo || !lastL) return;
    let d = angleAt(e) - st.a;
    if (d > 180) d -= 360; else if (d < -180) d += 360;
    S.photo.rot = clampRot(st.rot + d);
    placePhoto(mountCard('#s-result'), lastL);
  });
  const end = () => { if (!st) return; st = null; el.classList.remove('turning'); schedulePng(); };
  rh.addEventListener('pointerup', end);
  rh.addEventListener('pointercancel', end);
  rh.addEventListener('keydown', e => {
    if (!S.photo || !lastL) return;
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -3 : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 3 : 0;
    if (!step) return;
    e.preventDefault();
    S.photo.rot = clampRot(S.photo.rot + step);
    placePhoto(mountCard('#s-result'), lastL);
    schedulePng();
  });
});

/* ----- камера: персонаж держит зеркало, в зеркале — видео ----- */
const cam = $('#cam'), camVideo = $('#cam-video'), camArt = $('#cam-art'), camMsg = $('#cam-msg');
const camPhone = matchMedia('(max-width: 760px) and (orientation: portrait)');
let camStream = null, camFacing = 'user', camDevice = '', camMirror = true, camTimer = 0;
// картинку с зеркалом подгружаем заранее, когда открылся экран с открыткой
function camArtLoad() {
  const src = camPhone.matches ? 'img/mirror-m.webp' : 'img/mirror.webp';
  if (camArt.getAttribute('src') !== src) camArt.src = src;
}
if (camPhone.addEventListener) camPhone.addEventListener('change', () => { if (camArt.getAttribute('src')) camArtLoad(); });
function camState(st) { // wait — включаем, live — видео идёт, fail — камера не включилась
  cam.classList.toggle('live', st === 'live');
  camMsg.textContent = st === 'fail'
    ? (coarse ? 'камера здесь не включилась — сфоткай обычной камерой или выбери готовое фото' : 'камера не включилась — можно выбрать готовое фото')
    : 'включаю камеру…';
  $('#cam-shoot').hidden = st === 'fail';
  $('#cam-pick').hidden = st !== 'fail';
  $('#cam-native').hidden = !(st === 'fail' && coarse);
  // на телефоне главная запасная кнопка — системная камера, на компьютере — выбрать файл
  $('#cam-pick').className = 'btn ' + (coarse ? 'btn-line' : 'btn-pink main');
  if (st !== 'live') $('#cam-flip').hidden = true;
}
function camTrackSettings(stream) {
  const t = stream && stream.getVideoTracks()[0];
  return (t && t.getSettings && t.getSettings()) || {};
}
async function camGet() {
  const md = navigator.mediaDevices, size = { width: { ideal: 1280 }, height: { ideal: 1280 } };
  if (camDevice) {
    try { return await md.getUserMedia({ video: Object.assign({ deviceId: { exact: camDevice } }, size), audio: false }); } catch (e) {}
  }
  try {
    return await md.getUserMedia({ video: Object.assign({ facingMode: { exact: camFacing } }, size), audio: false });
  } catch (e) {
    // нет камеры с такой стороной (компьютер) — берём любую подходящую; запрет доступа пробрасываем дальше
    if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) throw e;
  }
  return md.getUserMedia({ video: Object.assign({ facingMode: camFacing }, size), audio: false });
}
function camStop() {
  clearTimeout(camTimer);
  if (camStream) camStream.getTracks().forEach(t => t.stop());
  camStream = null; camVideo.srcObject = null;
}
async function openCamera() {
  camArtLoad();
  camStop();
  cam.hidden = false;
  document.body.classList.add('cam-open');
  camState('wait');
  // если разрешение или камера долго молчат — показываем запасные кнопки (видео включится, если всё-таки придёт)
  camTimer = setTimeout(() => { if (!cam.hidden && !cam.classList.contains('live')) camState('fail'); }, 10000);
  try {
    const stream = await camGet();
    if (cam.hidden) { stream.getTracks().forEach(t => t.stop()); return; } // окно закрыли, пока спрашивали разрешение
    camStream = stream;
    camVideo.srcObject = stream;
    // зеркалим только фронтальную камеру — по той, что включилась на самом деле
    const set = camTrackSettings(stream);
    camMirror = set.facingMode ? set.facingMode !== 'environment' : (camDevice ? true : camFacing === 'user');
    camVideo.classList.toggle('mirror', camMirror);
    await camVideo.play().catch(() => {});
    const devs = await navigator.mediaDevices.enumerateDevices().catch(() => []);
    if (cam.classList.contains('live')) $('#cam-flip').hidden = devs.filter(d => d.kind === 'videoinput').length < 2;
    else camVideo.dataset.cams = devs.filter(d => d.kind === 'videoinput').length;
  } catch (e) {
    if (!cam.hidden) { clearTimeout(camTimer); camState('fail'); }
  }
}
camVideo.addEventListener('playing', () => {
  if (cam.hidden || !camStream) return;
  clearTimeout(camTimer);
  camState('live');
  if (+camVideo.dataset.cams > 1) $('#cam-flip').hidden = false;
});
function closeCamera() {
  camStop();
  cam.hidden = true;
  cam.classList.remove('live', 'flash');
  document.body.classList.remove('cam-open');
}
$('#cam-shoot').addEventListener('click', () => {
  if (!camVideo.videoWidth || cam.classList.contains('flash')) return;
  const shot = squareFrom(camVideo, camVideo.videoWidth, camVideo.videoHeight, camMirror);
  const done = () => { setPhoto(shot); closeCamera(); };
  if (reduce) { done(); return; }
  // вспышка в зеркале, кадр замирает — и фото уходит на открытку
  camVideo.pause();
  cam.classList.add('flash');
  setTimeout(done, 420);
});
$('#cam-cancel').addEventListener('click', closeCamera);
$('#cam-pick').addEventListener('click', () => { closeCamera(); fileGal.click(); });
$('#cam-native').addEventListener('click', () => { closeCamera(); fileCam.click(); });
// другая камера: на телефоне — строго задняя или передняя (иначе iPhone может оставить ту же);
// на компьютере у камер нет «задней» — переключаем по очереди все подключённые (встроенная, iPhone, внешняя)
$('#cam-flip').addEventListener('click', async () => {
  const set = camTrackSettings(camStream);
  const devs = await navigator.mediaDevices.enumerateDevices().then(d => d.filter(x => x.kind === 'videoinput' && x.deviceId)).catch(() => []);
  if ((!coarse || !set.facingMode) && devs.length > 1) {
    const cur = set.deviceId || camDevice;
    const i = devs.findIndex(d => d.deviceId === cur);
    camDevice = devs[(i + 1) % devs.length].deviceId;
  } else {
    camFacing = (set.facingMode || camFacing) === 'user' ? 'environment' : 'user';
    camDevice = '';
  }
  openCamera();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !cam.hidden) closeCamera(); });

/* ----- поделиться и сохранить ----- */
function shareUrl() {
  const c = composeCard(S);
  return new URL('o/' + c.card + '/', location.href.split('#')[0].replace(/index\.html$/, '')).href + '#' + encodeState(S);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (er) {}
    ta.remove(); return ok;
  }
}
$$('[data-act=share]').forEach(b => b.addEventListener('click', shareLink));
// картинка открытки готовится заранее: телефон разрешает открыть меню «Поделиться» только сразу после нажатия
let pngCache = { key: '', blob: null }, pngT = 0;
const stateKey = () => JSON.stringify([S.m, S.a, S.t, S.s, S.w, S.view, S.photo && [S.photo.seed, S.photo.side, Math.round(S.photo.y), Math.round(S.photo.rot)]]);
function schedulePng() {
  if (upCache.key !== stateKey()) setShareLabel('поделиться ссылкой');
  clearTimeout(pngT);
  pngT = setTimeout(async () => {
    const key = stateKey();
    if (pngCache.key === key) return;
    const blob = await renderPng().catch(() => null);
    if (blob && key === stateKey()) pngCache = { key, blob };
  }, 450);
}
async function getPng() {
  if (pngCache.key === stateKey() && pngCache.blob) return { blob: pngCache.blob, fresh: false };
  const blob = await renderPng();
  pngCache = { key: stateKey(), blob };
  return { blob, fresh: true };
}
const pngFile = blob => new File([blob], 'otkrytka.png', { type: 'image/png' });
const shareText = () => S.m === 'f' ? 'Держи новогоднюю открытку' : 'Моя новогодняя открытка';
function setShareLabel(text) {
  $$('[data-act=share]').forEach(b => { b.textContent = text; });
}
async function shareLink(e) {
  const btn = e && e.currentTarget;
  if (!SHARE_API) return shareFallback(btn);
  const key = stateKey();
  const ready = upCache.key === key && upCache.p && upCache.ready;
  // на компьютере ссылка кладётся в буфер прямо в момент нажатия (Safari иначе не разрешит)
  if (!(coarse && navigator.share)) {
    if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write && !ready) {
      try {
        const blob = shortUrl().then(u => new Blob([u], { type: 'text/plain' }));
        btnBusy(true);
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
        btnBusy(false);
        toast('Ссылка скопирована — вставь её в сообщение');
        return;
      } catch (er) { btnBusy(false); }
    }
    let url = null;
    btnBusy(true);
    try { url = await shortUrl(); } catch (er) {} finally { btnBusy(false); }
    if (!url) return shareFallback(btn);
    if (await copyText(url)) toast('Ссылка скопирована — вставь её в сообщение');
    else window.prompt('Скопируй ссылку:', url);
    return;
  }
  // телефон: короткая ссылка с превью (картинка открытки с фото), её берут любые соцсети
  let url = null;
  btnBusy(true);
  try { url = await shortUrl(); upCache.ready = true; } catch (er) {} finally { btnBusy(false); }
  if (!url) { toast('Не получилось сделать ссылку — отправлю картинку'); return shareFallback(btn); }
  // отдаём только ссылку (фраза — заголовком, его берёт почта): с отдельным текстом Сетка вставляет ссылку
  // простым текстом без превью, а одну ссылку и Сетка, и Телеграм, и ВК показывают с картинкой открытки
  try { await navigator.share({ title: shareText(), url }); setShareLabel('поделиться ссылкой'); }
  catch (er) {
    if (er && er.name === 'AbortError') return;
    if (er && er.name === 'NotAllowedError' && !ready) {
      // пока ссылка готовилась, телефон «забыл» нажатие — нужно нажать ещё раз
      setShareLabel('отправить ссылку');
      toast('Ссылка готова — нажми «отправить ссылку»');
      return;
    }
    if (await copyText(url)) toast('Ссылка скопирована — вставь её в сообщение');
  }
}
function btnBusy(on) {
  $$('[data-act=share]').forEach(b => {
    b.disabled = on;
    if (on) { b.dataset.label = b.textContent; b.textContent = 'готовлю ссылку…'; }
    else if (b.dataset.label) { b.textContent = b.dataset.label; delete b.dataset.label; }
  });
}
// запасной путь без сервера: картинка открытки и длинная ссылка
async function shareFallback(btn) {
  const url = shareUrl();
  const text = (S.m === 'f' ? 'Держи новогоднюю открытку: ' : 'Моя новогодняя открытка: ') + url;
  if (navigator.share && navigator.canShare) {
    let got = null;
    try { if (btn) btn.disabled = true; got = await getPng(); } catch (er) {} finally { if (btn) btn.disabled = false; }
    if (got && navigator.canShare({ files: [pngFile(got.blob)] })) {
      try { await navigator.share({ files: [pngFile(got.blob)], text }); return; }
      catch (er) {
        if (er && er.name === 'AbortError') return;
        if (er && er.name === 'NotAllowedError' && got.fresh) { toast('Открытка готова — нажми «поделиться» ещё раз'); return; }
      }
    }
  }
  if (coarse && navigator.share) {
    try { await navigator.share({ title: 'Новогодняя открытка', text }); return; }
    catch (er) { if (er && er.name === 'AbortError') return; }
  }
  if (await copyText(url)) toast(S.photo ? 'Ссылка скопирована. Картинку с фото можно сохранить и приложить к сообщению' : 'Ссылка скопирована — вставь её в сообщение');
  else window.prompt('Скопируй ссылку:', url);
}

// открытка целиком (с фото) на подложке; k — масштаб, pad — поля вокруг
async function renderCard(k = 1.5, pad = 46, bg = '#422C74') {
  await fontsReady();
  const c = composeCard(S), L = layoutCard(c), img = await imgReady(cardImg(c.card));
  const cv = document.createElement('canvas');
  cv.width = Math.round((W + pad * 2) * k);
  cv.height = Math.round((L.H + pad * 2) * k);
  const ctx = cv.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(k, 0, 0, k, pad * k, pad * k);
  paintCard(ctx, L, img);
  paintPhoto(ctx, L, S.photo, k);
  return { cv, L, c };
}
async function renderPng() {
  const { cv } = await renderCard();
  return new Promise(res => cv.toBlob(res, 'image/png'));
}
// горизонтальная картинка для поста в Сетке (макет Насти 1280×890): слева заголовок с наклейкой
// «от своих и Самозванчика» (img/post-title.webp — вырезан из макета, в 2× размере) и общий текст,
// справа полученная открытка с фото — в рамке 541×736 от точки (669, 77)
const POST_W = 1280, POST_H = 890;
const POST_TEXT = ['иногда очень важно', 'услышать, что ты молодец.', 'особенно когда кажется,', 'что ты самозванец'];
let postTitle = null;
async function renderPost(k = 2) {
  if (!postTitle) { postTitle = new Image(); postTitle.src = 'img/post-title.webp'; }
  await fontsReady();
  const title = await imgReady(postTitle);
  const L = layoutCard(composeCard(S)), P = 46;
  const s = Math.min(541 / W, 736 / L.H);                  // открытка целиком в рамку макета
  const { cv: card } = await renderCard(k * s, P, '#2A1C4A');
  const cv = document.createElement('canvas');
  cv.width = POST_W * k; cv.height = POST_H * k;
  const x = cv.getContext('2d');
  x.scale(k, k);
  x.fillStyle = '#2A1C4A'; x.fillRect(0, 0, POST_W, POST_H);
  if (title.naturalWidth) x.drawImage(title, 70, 73.5, title.naturalWidth / 2, title.naturalHeight / 2);
  x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  x.font = `400 40px ${F_BODY}`;
  POST_TEXT.forEach((line, i) => x.fillText(line, 82, 656 + i * 49));
  const cw = W * s, ch = L.H * s;
  x.drawImage(card, 669 + (541 - cw) / 2 - P * s, 77 + (736 - ch) / 2 - P * s, card.width / k, card.height / k);
  return cv;
}
// картинка для превью ссылки 1200×630: слева заголовок, справа открытка с фото
async function renderOg() {
  const { cv: card } = await renderCard(1.4, 46, '#2A1C4A');
  const og = document.createElement('canvas');
  og.width = 1200; og.height = 630;
  drawOgScene(og.getContext('2d'), card, 46 * 1.4, { mode: S.m, sig: S.m === 'f' ? clean(S.s, 48) : '' });
  return og;
}
const toJpeg = (cv, q) => new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('jpeg')), 'image/jpeg', q));
function cardMeta() {
  const c = composeCard(S);
  const sig = S.m === 'f' ? clean(S.s, 48) : '';
  const desc = S.m === 'f'
    ? (sig ? 'Новогодняя открытка ' + (/^от\s/i.test(sig) ? sig : '— ' + sig) : 'Новогодняя открытка — там пара тёплых слов для тебя')
    : 'Новогодняя открытка для себя и своих';
  return { title: c.title, desc, hash: encodeState(S), card: c.card };
}
// загружает открытку на сервер и возвращает короткую ссылку; одна и та же открытка загружается один раз
let upCache = { key: '', p: null };
function shortUrl() {
  const key = stateKey();
  if (upCache.key === key && upCache.p) return upCache.p;
  const p = (async () => {
    const [og, full] = await Promise.all([renderOg(), renderCard(900 / (W + 92), 46, '#2A1C4A').then(r => r.cv)]);
    const fd = new FormData();
    fd.append('og', await toJpeg(og, 0.86), 'og.jpg');
    fd.append('full', await toJpeg(full, 0.88), 'card.jpg');
    fd.append('meta', JSON.stringify(cardMeta()));
    if (S.photo) fd.append('photo', await toJpeg(S.photo.img, 0.88), 'photo.jpg');
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000);
    try {
      const r = await fetch(SHARE_API + 'api/save', { method: 'POST', body: fd, signal: ctl.signal });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.url) throw new Error(j.error || 'save');
      return j.url;
    } finally { clearTimeout(t); }
  })();
  upCache = { key, p };
  p.catch(() => { if (upCache.p === p) upCache = { key: '', p: null }; });
  return p;
}
async function savePng(btn) {
  btn.disabled = true;
  try {
    let got = null;
    if (S.view && S.viewImg) {   // открытка по короткой ссылке: сохраняем её картинку с фото
      try {
        const r = await fetch(S.viewImg.replace(/c\/([A-Za-z0-9]{8})\.jpg$/, 'img.php?id=$1'));
        if (r.ok) got = { blob: await r.blob(), fresh: true };
      } catch (er) {}
    }
    if (!got) got = await getPng();
    const file = got.blob.type === 'image/jpeg' ? new File([got.blob], 'otkrytka.jpg', { type: 'image/jpeg' }) : pngFile(got.blob);
    if (coarse && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Новогодняя открытка' }); return; }
      catch (e) {
        if (e && e.name === 'AbortError') return;
        if (e && e.name === 'NotAllowedError' && got.fresh) { toast('Картинка готова — нажми «сохранить» ещё раз'); return; }
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(got.blob);
    a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Картинка сохранена');
  } catch (e) {
    toast('Не получилось сохранить, попробуй ещё раз');
  } finally { btn.disabled = false; }
}
$$('[data-act=save]').forEach(b => b.addEventListener('click', e => savePng(e.currentTarget)));
// «формат для Сетки»: горизонтальная картинка с полученной открыткой
async function savePost(btn) {
  btn.disabled = true;
  try {
    const cv = await renderPost();
    const blob = await new Promise(res => cv.toBlob(res, 'image/jpeg', 0.92));
    const file = new File([blob], 'otkrytka-dlya-setki.jpg', { type: 'image/jpeg' });
    if (coarse && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Новогодняя открытка' }); return; }
      catch (e) {
        if (e && e.name === 'AbortError') return;
        if (e && e.name === 'NotAllowedError') { toast('Картинка готова — нажми «формат для Сетки» ещё раз'); return; }
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Картинка для Сетки сохранена');
  } catch (e) {
    toast('Не получилось сохранить, попробуй ещё раз');
  } finally { btn.disabled = false; }
}
$$('[data-act=post]').forEach(b => b.addEventListener('click', e => savePost(e.currentTarget)));
// окно с открыткой закрывается по клику мимо него и по Esc — дальше человек видит стартовый экран
scr.view.addEventListener('click', e => { if (e.target === scr.view) $('#s-view .vm-own').click(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !scr.view.hidden && cam.hidden) $('#s-view .vm-own').click(); });
$$('[data-act=own]').forEach(b => b.addEventListener('click', () => {
  history.replaceState(null, '', location.pathname);
  S.view = false; S.viewImg = ''; S.photo = null; S.t = S.s = S.w = '';
  showViewImg(false);
  show('intro');
}));

/* ----- тост ----- */
let toastT = 0;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => { t.hidden = true; }, 2800);
}

/* ----- открыли по ссылке ----- */
// по короткой ссылке показываем готовую картинку с сервера (там есть фото); не загрузилась — рисуем сами
function showViewImg(on) {
  const wrap = $('#s-view .card-wrap'), post = $('#s-view [data-act=post]');
  // старые ссылки (готовая картинка с сервера, фото отдельно не хранится) — без «формата для Сетки»
  if (post) post.hidden = !!on;
  let im = $('.card-img', wrap);
  if (!on) { if (im) im.remove(); wrap.classList.remove('has-img'); return; }
  if (!im) { im = document.createElement('img'); im.className = 'card-img'; im.alt = 'Новогодняя открытка'; wrap.appendChild(im); }
  im.onload = () => wrap.classList.add('has-img');
  im.onerror = () => { wrap.classList.remove('has-img'); im.remove(); S.viewImg = ''; if (post) post.hidden = false; };
  im.src = S.viewImg;
}
function boot() {
  const st = decodeState(location.hash);
  if (st) {
    const place = st.p;
    delete st.p;
    Object.assign(S, st, { view: true, photo: null });
    const k = new URLSearchParams(location.search).get('k');
    const okK = SHARE_API && k && /^[A-Za-z0-9]{8}$/.test(k);
    S.viewImg = '';
    if (okK && place) {
      // открытку рисуем сами, фото с сервера вешаем на скрепку там же, где оно было у отправителя
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => { if (S.view) { S.photo = Object.assign({ img: im }, place); redraw(); } };
      im.src = SHARE_API + 'img.php?id=' + k + '&t=p';
      showViewImg(false);
    } else {
      // старые короткие ссылки: показываем готовую картинку с сервера
      S.viewImg = okK ? SHARE_API + 'c/' + k + '.jpg' : '';
      showViewImg(!!S.viewImg);
    }
    show('view');
    fontsReady().then(redraw);
    redraw();
  } else {
    show('intro');
  }
}
boot();
window.addEventListener('hashchange', boot);
fontsReady();
})();
