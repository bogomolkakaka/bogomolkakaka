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

/* ---------- персонажи ----------
   21 рисунок Насти (img/p/01.webp … 21.webp, обрезаны по контуру; 21 — Дед Мороз с венком, 24.12.2026).
   Размеры нужны раскладке заранее, чтобы открытка не прыгала, пока грузится картинка. */
const PICS = 21;
const PIC_SIZE = [null, [877, 960], [801, 960], [856, 960], [812, 960], [845, 960], [960, 869], [960, 871], [943, 960], [691, 960], [960, 870],
  [897, 960], [960, 878], [827, 960], [960, 903], [724, 960], [960, 916], [960, 727], [922, 960], [655, 960], [789, 960], [876, 960]];
const picSrc = n => 'img/p/' + String(n).padStart(2, '0') + '.webp';
// по старым ссылкам (до 23.12.2026) — те же герои, что были на открытке:
// 1 мишка с козой, 2 Дед Мороз бежит, 3 шарик, 4 йети с ёлкой, 5 звезда, 6 снеговик
const PIC_BY_OLD = { 1: 3, 2: 2, 3: 13, 4: 15, 5: 5, 6: 14 };

/* ---------- вопросы ----------
   Логика конструктора «Самозванца»: 4 вопроса, у каждого ответа своя фраза (t), фразы идут
   на открытке по порядку вопросов: 1-й — первое предложение, 2-й — второе, 3-й — третье,
   4-й — два заключительных. В каждом режиме 16 фраз и 256 вариантов поздравления.
   l — подпись ответа, s — режим «себе», f — «друллеге». Тексты — из документа «Конструктор открытки»
   (Google Docs, версия от 23.12.2026), слово в слово. */
const Q = [
  { key: 'mood',
    title: { s: 'Что поднимало настроение в этом году?', f: 'Что в этом году было здорово делать вместе?' },
    opts: {
      s: [
        { l: 'Время с любимыми людьми', t: 'Как здорово, что было с кем разделить хорошие моменты.' },
        { l: 'Вкусная еда', t: 'Как здорово, что было чем себя побаловать.' },
        { l: 'Новые места и впечатления', t: 'Как здорово, что было куда выбраться и что потом вспоминать.' },
        { l: 'Любимые фильмы, сериалы и музыка', t: 'Как здорово, что было что посмотреть, послушать и посоветовать друзьям.' }
      ],
      f: [
        { l: 'Решать рабочие задачки', t: 'Как здорово, что мы были заодно.' },
        { l: 'Обмениваться мемами', t: 'Как здорово, что нам хватало одного мема, чтобы понять друг друга.' },
        { l: 'Болтать обо всём', t: 'Как здорово, мы можем обсудить и планы на жизнь, и всякую ерунду.' },
        { l: 'Делиться новостями (хорошими и не очень)', t: 'Как здорово, что мы делились и большими радостями, и маленькими драмами.' }
      ]
    } },
  { key: 'thanks',
    title: { s: 'За что хочется сказать себе спасибо?', f: 'За что хочется сказать друллеге спасибо?' },
    opts: {
      s: [
        { l: 'За то, что не забываю о себе', t: 'Спасибо, что среди тысячи дел находишь время и на себя.' },
        { l: 'За то, что не боюсь пробовать новое', t: 'Спасибо, что пробуешь новое, даже когда страшно.' },
        { l: 'За то, что остаюсь собой', t: 'Спасибо, что позволяешь себе быть собой.' },
        { l: 'За то, что не теряю чувство юмора', t: 'Спасибо, что находишь повод посмеяться, даже если день не задался.' }
      ],
      f: [
        { l: 'За готовность помочь', t: 'Спасибо за то, что тебе всегда можно написать: «выручай».' },
        { l: 'За честность и открытость', t: 'Спасибо, что с тобой можно говорить как есть, не подбирая слов.' },
        { l: 'За то, что делишься знаниями', t: 'Спасибо, что с тобой можно что-то не знать и спокойно спрашивать.' },
        { l: 'За то, что рядом легко быть собой', t: 'Спасибо, что рядом с тобой не нужно делать вид, что все под контролем.' }
      ]
    } },
  { key: 'wish',
    title: { s: 'Под каким девизом хочется провести 2027 год?', f: 'Чего хочется пожелать друллеге в 2027 году?' },
    opts: {
      s: [
        { l: 'Больше гармонии, меньше суеты', t: 'Желаю жить в своем темпе, не оглядываясь на других.' },
        { l: 'Время больших перемен', t: 'В 2027-м желаю перемен, за которые захочется сказать себе спасибо.' },
        { l: 'Жить в кайф', t: 'В 2027-м желаю радоваться жизни не только по пятницам.' },
        { l: 'Поменьше «надо», побольше «хочу»', t: 'В 2027-м желаю чаще делать что-то просто потому, что хочется.' }
      ],
      f: [
        { l: 'Спокойствия и гармонии', t: 'Желаю закрывать ноутбук со спокойной душой в 17:59.' },
        { l: 'Интересных возможностей', t: 'Желаю больше предложений, на которые хочется ответить: «о, я в деле!»' },
        { l: 'Времени на любимые дела', t: 'Желаю побольше времени на то, ради чего ждешь выходных.' },
        { l: 'Приятных неожиданностей', t: 'Желаю побольше поводов для радости посреди обычного вторника.' }
      ]
    } },
  { key: 'gift',
    title: { s: 'Какой безлимит хочется получить от Деда Мороза?', f: 'Какой безлимит хочется подарить друллеге?' },
    opts: {
      s: [
        { l: 'Сон без будильника', t: 'А от Деда Мороза — запас утр без будильника. И пусть тревоги уносят в лес единороги.' },
        { l: 'Мандарины без косточек', t: 'А от Деда Мороза — горы мандаринов без косточек. И пусть все заботы утащат еноты.' },
        { l: 'Денежка, найденная в кармане', t: 'А от Деда Мороза — по денежке в каждом кармане. И пусть удача ходит за тобой хвостиком, как котик.' },
        { l: 'Новые серии любимого сериала', t: 'А от Деда Мороза — новые серии любимого сериала. И пусть моль съест все заботы, а свитеры не тронет.' }
      ],
      f: [
        { l: 'Кофе, который не успевает остыть', t: 'А от Деда Мороза — запас крепного кофе. И пусть тревоги уносят в лес единороги.' },
        { l: 'Премии без повода', t: 'А от Деда Мороза — премии просто за красивые глаза. Пусть все заботы утащат еноты.' },
        { l: 'Отмененные созвоны', t: 'А от Деда Мороза — отмену всех 2-часовых созвонов. Пусть удача ходит за тобой хвостиком, как котик.' },
        { l: 'Такси без повышенного тарифа', t: 'А от Деда Мороза — неоверпрайс-такси даже в снегопад. И пусть моль съест заботы, а свитеры не тронет.' }
      ]
    } }
];
// фразы открыток по ссылкам, разосланным до 23.12.2026 16:50 (в ссылке нет поля x: 3): [вопрос][режим][ответ] —
// чтобы у получателя открытка выглядела так же, как у отправителя
const T_V2 = [
  { s: ['Как здорово, что в этом году было с кем разделить хорошие моменты.', 'Как здорово, что в этом году было чем себя побаловать.', 'Как здорово, что в этом году было куда выбраться и что потом вспоминать.', 'Как здорово, что в этом году было что посмотреть, послушать и посоветовать друзьям.'],
    f: ['Как здорово, что в этом году мы были заодно.', 'Как здорово, что иногда нам хватало одного мема, чтобы понять друг друга.', 'Как здорово, что с тобой можно обсудить и планы на жизнь, и всякую ерунду.', 'Как здорово, что в этом году было с кем разделить и большие радости, и маленькие жизненные драмы.'] },
  { s: ['Спасибо, что среди тысячи дел находишь время и на себя.', 'Спасибо, что не отказываешься от интересных затей только потому, что немного страшно.', 'Спасибо, что позволяешь себе быть собой.', 'Спасибо за умение находить повод посмеяться, даже когда день пошёл не по плану.'],
    f: ['Спасибо за то, что тебе всегда можно написать: «слушай, выручай».', 'Спасибо, что с тобой можно говорить как есть, не подбирая по полчаса слова.', 'Спасибо, что с тобой можно чего-то не знать и спокойно об этом спрашивать.', 'Спасибо, что рядом с тобой не нужно делать вид, что у меня всегда всё под контролем.'] },
  { s: ['В 2027 году желаю жить в своём темпе и не переживать, что кто-то успевает больше.', 'В 2027 году желаю перемен, за которые потом захочется поблагодарить себя.', 'В 2027 году желаю радоваться жизни не только по пятницам и в отпуске.', 'В 2027 году желаю почаще заниматься чем-нибудь просто потому, что хочется.'],
    f: ['В 2027 году желаю тебе закрывать ноутбук со спокойной душой, даже если ещё не все дела переделаны.', 'В 2027 году желаю тебе побольше предложений, на которые хочется сразу ответить: «о, я в деле!»', 'В 2027 году желаю тебе побольше времени на всё то, ради чего обычно ждёшь выходных.', 'Пусть в 2027 году будет побольше внезапных поводов для радости посреди обычного вторника.'] },
  { s: ['А от Деда Мороза — бесконечный запас утр без будильника. И пусть все твои тревоги уносят в лес единороги.', 'А от Деда Мороза — горы сладких мандаринов без единой косточки. И пусть все твои заботы утащат к себе еноты.', 'А от Деда Мороза — по неожиданной денежке в каждом кармане. И пусть удача ходит за тобой хвостиком, как котик.', 'А от Деда Мороза — неиссякаемый запас новых серий любимого сериала. И пусть моль съест все твои переживания, а свитеры не тронет.'],
    f: ['А от Деда Мороза — бесконечный запас горячего кофе. И пусть все твои тревоги уносят в лес единороги.', 'А от Деда Мороза — премии просто за красивые глаза. И пусть все твои заботы утащат к себе еноты.', 'А от Деда Мороза — отмены всех двухчасовых созвонов. И пусть удача ходит за тобой хвостиком, как котик.', 'А от Деда Мороза — такси без повышенного тарифа даже в снегопад. И пусть моль съест все твои переживания, а свитеры не тронет.'] }
];
// какой персонаж на открытке: с 23.12.2026 — случайный из всех (PICS) при каждом прохождении теста (randomPic),
// номер записан в ссылке (поле c), так что получатель видит того же. picFor — как было раньше
// (по ответам) — нужен только ссылкам, разосланным до этого, чтобы их открытки не поменялись.
function randomPic() {
  let last = 0;
  try { last = +localStorage.getItem('otk-pic') || 0; } catch (e) { /* нет хранилища — не страшно */ }
  let n;
  do { n = 1 + Math.floor(Math.random() * PICS); } while (n === last);   // два раза подряд одного не даём
  try { localStorage.setItem('otk-pic', n); } catch (e) { /* ничего */ }
  return n;
}
// старые ссылки считали персонажа из 20 — так и оставляем, иначе у них поменяется картинка
function picFor(m, a) {
  const n = ((a[0] * 4 + a[1]) * 4 + a[2]) * 4 + a[3];
  return (n * 7 + (m === 'f' ? 3 : 0)) % 20 + 1;
}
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
// висячие предлоги: короткие предлоги, союзы и местоимения привязываем неразрывным пробелом к следующему слову,
// частицы же, ли, бы — к предыдущему, тире — к предыдущему слову
const SMALL = 'в|во|и|с|со|а|к|ко|у|о|об|обо|не|ни|но|на|за|по|до|от|из|изо|что|это|я|ты|мы|вы|он|их|да|как|или|без|для|при|над|под|про|через';
const reSmall = new RegExp('(^|[\\s\\u00A0(«„"])(' + SMALL + ') +', 'giu');
const rePart = / +(же|ли|бы)(?=[\s\u00A0.,!?…»)]|$)/giu;
function typo(s) {
  s = s.replace(/\s+([—–])/g, '\u00a0$1');
  // цепочки коротких слов («что я в деле»): повторяем, пока есть что привязать
  for (let i = 0, prev = ''; i < 8 && prev !== s; i++) { prev = s; s = s.replace(reSmall, '$1$2\u00a0'); }
  s = s.replace(/(^|[\s\u00A0(«])([а-яё]), +/giu, '$1$2,\u00a0');   // «о, я в деле» — «о,» не остаётся в конце строки
  return s.replace(rePart, '\u00a0$1');
}
// то же для текстов на странице: проходим по текстовым узлам (кроме полей ввода и скриптов)
function typoNodes(root) {
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n =>
    n.parentElement && !n.parentElement.closest('script,style,textarea,input,svg') && /\S/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  for (let n = tw.nextNode(); n; n = tw.nextNode()) { const t = typo(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
}
const clean = (s, max) => String(s || '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
// личное пожелание: до 100 знаков и до 3 строк, переносы строк сохраняются
const WISH_MAX = 100, WISH_LINES = 3;
function cleanWish(s) {
  return String(s || '').replace(/\r/g, '').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    .split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
    .slice(0, WISH_LINES).join('\n').slice(0, WISH_MAX);
}

// какой персонаж достанется; в ссылках первой версии — по «очкам» ответов, как было
function pickCard(m, a, v) {
  if (v !== 1) return picFor(m, a);
  return PIC_BY_OLD[pickOld(m, a)];
}
function pickOld(m, a) {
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
  // имя в заголовке: для друллеги — получатель, для себя — тоже можно вписать (например, своё)
  const to = m === 'f' || v === 2 ? clean(st.t, 40).replace(/[!.,]+$/, '') : '';
  let title, body;
  if (v === 1) {   // открытка по старой ссылке
    const thing = Q1[0].opts[a[0]], thanks = optsFor(Q1[1], m)[a[1]];
    const wish = Q1[2].opts[a[2]], bonus = Q1[3].opts[a[3]], greet = Q1[4].opts[a[4]];
    title = to ? greet.n.replace('{n}', to) : greet.t;
    body = [thing.t, thanks.t, WISH_TPL_V1.replace('{wish}', wish.t).replace('{bonus}', bonus.t)].join(' ');
  } else {         // фразы четырёх ответов по порядку
    title = to ? TITLE.n.replace('{n}', to) : TITLE.s;
    // tv 3 — тексты из документа от 23.12.2026; ссылки, разосланные раньше, показывают свои прежние фразы
    body = Q.map((q, i) => st.tv === 3 ? optsFor(q, m)[a[i]].t : T_V2[i][m][a[i]]).join(' ');
  }
  return {
    card: v === 2 && st.pic >= 1 && st.pic <= PICS ? st.pic : pickCard(m, a, v),
    title,
    body: typo(body),
    wish: m === 'f' ? cleanWish(st.w).split('\n').map(typo).join('\n') : '',
    sig: m === 'f' ? typo(clean(st.s, 48)) : ''
  };
}

/* ---------- раскладка и рисование ----------
   Открытка 1080 × 1440 по макетам Насти (23.12.2026, вторая редакция — «3.10»): сверху сиреневое поле
   с персонажем (и фото на скотче), снизу белое поле с фестоном — заголовок, текст и личное пожелание.
   Текст стоит у нижнего края, белое поле начинается над заголовком, а персонаж занимает всё сиреневое
   поле над ним — чем короче текст, тем он крупнее; ноги уходят за фестон. */
const W = 1080, H = 1440, RADIUS = 53;
const TX_W = 934;   // ширина строк текста (поля 73)
// от руки: заголовок, пожелание, подпись — шрифт Насти из макета (fonts/hand.woff); в нём нет Ъ, Ь, «–» и
// прямых кавычек — их браузер берёт из Shantell
const F_TITLE = '"Hand OTK", "Shantell OTK", "Comic Sans MS", cursive';
const F_BODY = '"Onest OTK", "Helvetica Neue", Arial, sans-serif';
const C_TOP = '#FFFFFF', C_LAV = '#C77BFF', C_HAND = '#2A1C4A', C_BODY = '#000000';
// фестон: белые полукруги на верхнем краю белого поля; край чуть наклонён — справа выше (−2,27°).
// Середины кругов — на линии края, через VS_P по горизонтали; размеры из макета
const VS_TAN = -0.0396, VS_P = 62.49, VS_X0 = 15.2, VS_R = 26;
let mctx = null;
function measureCtx() {
  if (!mctx) mctx = document.createElement('canvas').getContext('2d');
  return mctx;
}
// как wrap, но строки примерно равной длины (без короткого хвоста на второй строке)
function wrapEven(ctx, text, maxW) {
  const lines = wrap(ctx, text, maxW);
  if (lines.length < 2) return lines;
  let lo = maxW * 0.3, hi = maxW;
  for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (wrap(ctx, text, m).length > lines.length) lo = m; else hi = m; }
  return wrap(ctx, text, hi);
}
// сколько строк можно занять (по просьбе Насти от 24.12.2026): поздравление с именем — 2,
// личное пожелание — 3 (WISH_LINES), подпись «от кого» (имя, фамилия, отчество) — 3
const TITLE_LINES = 2, SIG_LINES = 3;
// подпись от руки: кегль, при котором самое длинное слово помещается в maxW и всё укладывается
// в SIG_LINES строк; строки — примерно равные
function fitSig(ctx, text, size, maxW) {
  return fitLines(ctx, text, s => `400 ${s}px ${F_TITLE}`, size, 36, 26, maxW, SIG_LINES, wrapEven);
}

// слово шире строки (например, «ывапролдж…» без пробелов) рвём по буквам — с дефисом, если разрыв между
// буквами, — как overflow-wrap: break-word: оно начинается с новой строки, ни одна строка не шире maxW
// куски примерно равные — без короткого хвоста вроде «с!» на последней строке
function breakWord(ctx, w, maxW) {
  const chars = Array.from(w), L = /\p{L}$/u, L0 = /^\p{L}/u;
  const cut = lim => {
    const out = [];
    let cur = '';
    for (const ch of chars) {
      const t = cur + ch;
      if (cur && ctx.measureText(t + '-').width > lim) { out.push(L.test(cur) && L0.test(ch) ? cur + '-' : cur); cur = ch; }
      else cur = t;
    }
    if (cur) out.push(cur);
    return out;
  };
  const n = cut(maxW).length;
  if (n < 2) return cut(maxW);
  let lo = maxW * 0.4, hi = maxW;
  for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (cut(m).length > n) lo = m; else hi = m; }
  return cut(hi);
}
function wrap(ctx, text, maxW) {
  const words = text.split(' ').filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w0 of words) {
    const parts = ctx.measureText(w0).width > maxW ? breakWord(ctx, w0, maxW) : [w0];
    parts.forEach((w, i) => {
      const test = cur ? cur + ' ' + w : w;
      if (!i && (!cur || ctx.measureText(test).width <= maxW)) cur = test;
      else { if (cur) lines.push(cur); cur = w; }
    });
  }
  if (cur) lines.push(cur);
  return lines;
}
// каждое слово влезает в строку — или не влезет даже в самом мелком кегле (k = мелкий / текущий),
// тогда шрифт ради него не уменьшаем: слово всё равно разорвётся
function wordsFit(ctx, text, maxW, k) {
  return text.split(/[ \n]+/).filter(Boolean).every(w => { const x = ctx.measureText(w).width; return x <= maxW || x * k > maxW; });
}
// уменьшает шрифт (шаг step), пока самое длинное слово не влезет в строку (не мельче minSize) и пока
// текст не уложится в maxLines строк (тут — до floor); не уложился и в floor — последняя строка с «…»
function fitLines(ctx, text, fontFn, size, minSize, floor, maxW, maxLines, wrapFn = wrap, step = 2) {
  let s = size, lines;
  for (;;) {
    ctx.font = fontFn(s);
    lines = wrapFn(ctx, text, maxW);
    const words = s <= minSize || wordsFit(ctx, text, maxW, minSize / s);
    if ((words && lines.length <= maxLines) || s <= floor) break;
    s = Math.max(floor, s - step);
  }
  ctx.font = fontFn(s);
  return { size: s, lines: clipLines(ctx, lines, maxLines, maxW) };
}
// личное пожелание: строки, которые написал человек, сохраняются, буквы мельчают до minSize (как раньше);
// не уложилось и так в WISH_LINES строк — переносы человека убираем и укладываем текст заново
// с исходного кегля, при нужде мельче — до floor
function fitWish(ctx, wish, fontFn, size, minSize, floor, maxW) {
  let s = size, lines;
  for (;;) {
    ctx.font = fontFn(s);
    lines = wish.split('\n').flatMap(p => wrap(ctx, p, maxW));
    if ((lines.length <= WISH_LINES && wordsFit(ctx, wish, maxW, minSize / s)) || s <= minSize) break;
    s -= 1;
  }
  if (lines.length <= WISH_LINES) return { size: s, lines };
  return fitLines(ctx, wish.split('\n').join(' '), fontFn, size, minSize, floor, maxW, WISH_LINES, wrap, 1);
}
// не больше n строк: лишнее отрезаем, последняя строка кончается на «…» и не шире maxW (шрифт уже в ctx)
function clipLines(ctx, lines, n, maxW) {
  if (lines.length <= n) return lines;
  const out = lines.slice(0, n);
  let last = Array.from(out[n - 1].replace(/-$/, ''));
  while (last.length && ctx.measureText(last.join('') + '…').width > maxW) last.pop();
  out[n - 1] = last.join('').replace(/\s+$/, '') + '…';
  return out;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- фото на скотче ----------
   Квадратное фото в белой рамке с рваным краем (по краю тонкая серая линия) лежит на сиреневом поле справа
   сверху, на внешнем верхнем углу — полоска жёлтого скотча. Фото можно двигать вверх-вниз, переносить
   на другую сторону и поворачивать. */
const PH_F = 408;       // сторона фото с рамкой, в единицах открытки (ширина 1080)
const PH_B = 9;         // белая рамка
const PH_DX = 273;      // центр фото от середины открытки
const PH_Y = 342;       // середина фото по высоте, если ничего не мешает
const PH_BOX = 660;     // квадрат, в который помещается фото со скотчем при любом наклоне
const PH_ROT = 6.75;    // наклон по умолчанию, градусы
const PH_ROT_MAX = 25;  // насколько можно повернуть фото в каждую сторону
const TAPE = '#F4C543', PH_LINE = '#E8E9F3';
const photoX = ph => W / 2 + ph.side * PH_DX;

// c — что написано на открытке (composeCard), ph — фото или null,
// sg — куда перетащили подпись (середина строк) или null — тогда она на своём месте
const SG_M = 18;   // отступ перетащенной подписи от края открытки
function layoutCard(c, ph, sg) {
  const ctx = measureCtx();
  const items = [];
  // desc — насколько буквы уходят под строку (у рукописного шрифта хвостики короткие)
  const add = (text, font, size, baseline, align, x, color, desc = 0.27) => {
    ctx.font = font;
    const w = ctx.measureText(text).width;
    const x0 = align === 'right' ? x - w : align === 'left' ? x : x - w / 2;
    items.push({ text, font, size, baseline, align, x, color, x0, x1: x0 + w, bottom: baseline + size * desc });
  };
  const hand = s => `400 ${s}px ${F_TITLE}`, bFont = s => `400 ${s}px ${F_BODY}`, HD = 0.1;
  // кегли и межстрочные из макета: заголовок 63, текст 32,26 (до 8 строк, длиннее — мельче), пожелание 49,5
  const t = fitLines(ctx, c.title, hand, 63, 44, 30, TX_W, TITLE_LINES), ts = t.size, tp = ts * 0.85;
  let bs = 32.26, bl;
  for (;;) {
    ctx.font = bFont(bs); bl = wrap(ctx, c.body, TX_W);
    if (bl.length <= 8 || bs <= 27) break;
    bs -= 0.5;
  }
  const bp = bs * 1.234;
  let ws = 49.5, wl = [];
  if (c.wish) ({ size: ws, lines: wl } = fitWish(ctx, c.wish, hand, 49.5, 38, 28, TX_W));
  const wp = ws * 0.8;
  // снизу вверх: последняя строка — в 66 от нижнего края
  let y = H - 66;
  if (wl.length) {
    const first = y - (wl.length - 1) * wp;
    wl.forEach((ln, i) => add(ln, hand(ws), ws, first + i * wp, 'center', W / 2, C_HAND, HD));
    y = first - ws * 0.72 - 37 - bs * 0.23;
  }
  const b0 = y - (bl.length - 1) * bp;
  bl.forEach((ln, i) => add(ln, bFont(bs), bs, b0 + i * bp, 'center', W / 2, C_BODY));
  const t0 = b0 - bs * 0.72 - 36 - ts * 0.01 - (t.lines.length - 1) * tp;
  t.lines.forEach((ln, i) => add(ln, hand(ts), ts, t0 + i * tp, 'center', W / 2, C_HAND, HD));
  // край белого поля: середина полукругов над заголовком; edgeY — высота края в точке x
  const yC = t0 - ts * 0.73 - 61.6;
  const edgeY = x => yC + VS_TAN * (x - W / 2);
  // подпись: при фото — под ним у внешнего края (48), без фото — в правом верхнем углу (58)
  const sgAll = c.sig ? fitSig(ctx, c.sig, ph ? 48 : 58, ph ? 520 : 560) : null;
  const sgLh = sgAll ? sgAll.size * 0.95 : 0, sgH = sgAll ? sgAll.size * 0.69 + (sgAll.lines.length - 1) * sgLh + 30 : 0;
  // где может лежать фото: на сиреневом поле, подпись под ним тоже не заходит на белое
  const phMin = 40 + PH_F / 2;
  const phMax = Math.max(phMin, Math.min(edgeY(W / 2 + PH_DX), edgeY(W / 2 - PH_DX)) - 24 - PH_F / 2 - sgH);
  const phDef = clamp(PH_Y, phMin, phMax);
  const phY = ph ? clamp(ph.y, phMin, phMax) : 0;
  if (sgAll) {
    const sgs = sgAll, f = hand(sgs.size), first = items.length;
    if (ph) {
      const edge = photoX(ph) + ph.side * (PH_F / 2 - 50);
      const by = phY + PH_F / 2 + 27 + sgs.size * 0.69;
      sgs.lines.forEach((ln, i) => add(ln, f, sgs.size, by + i * sgLh, ph.side > 0 ? 'right' : 'left', edge, C_HAND, HD));
    } else {
      const by = 31 + sgs.size * 0.69;
      sgs.lines.forEach((ln, i) => add(ln, f, sgs.size, by + i * sgLh, 'right', W - 51, C_HAND, HD));
    }
    // наклон: под фото — как у фото, в углу — 3°
    const ang = ph ? (ph.rot || 0) : 3;
    items.slice(first).forEach(it => { it.sig = true; it.ang = ang; });
  }
  // персонаж: занимает сиреневое поле от 57 сверху, ноги — на 40 за краем белого поля; с фото отходит
  // в другую сторону. Если текста так много, что места мало, — не меньше MIN_H и прячется за край глубже
  const [iw, ih] = PIC_SIZE[c.card] || [900, 960];
  const side = ph ? ph.side : 0, maxW = side ? 790 : 960, MIN_H = 560, cx = W / 2 - side * 118;
  const bottom = yC + 40;
  // длинная подпись в углу (в две строки или шире трети открытки) — персонаж начинается под ней
  let topMin = 57;
  if (sgAll && !ph) {
    const sw = Math.max(...items.filter(it => it.sig).map(it => it.x1 - it.x0));
    if (sgAll.lines.length > 1 || sw > 330) topMin = Math.max(57, 31 + sgAll.size * 0.69 + (sgAll.lines.length - 1) * sgLh + sgAll.size * 0.25 + 14);
  }
  let s = Math.min((bottom - topMin) / ih, maxW / iw);
  if (ih * s < MIN_H) s = Math.min(maxW / iw, MIN_H / ih);
  const y0 = Math.max(Math.min(30, topMin), bottom - ih * s);
  const pic = { x: cx - iw * s / 2, y: y0, w: iw * s, h: ih * s };
  // подпись перетащили: середина — где оставили, но целиком внутри открытки. Персонаж и фото
  // разложены так, будто подпись на своём месте, поэтому, пока её тянут, больше ничего не двигается
  const sgb = sigBox(items, false);
  if (sgb && sg) {
    const [ex, ey] = sigExt(sgb);
    const nx = clamp(sg.x, SG_M + ex, W - SG_M - ex), ny = clamp(sg.y, SG_M + ey, H - SG_M - ey);
    const dx = nx - sgb.cx, dy = ny - sgb.cy;
    sgb.sig.forEach(it => { it.x += dx; it.x0 += dx; it.x1 += dx; it.baseline += dy; it.bottom += dy; });
    sgb.cx = nx; sgb.cy = ny; sgb.moved = true;
  }
  return { items, yC, pic, phMin, phMax, phDef, phY, H, sg: sgb };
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

// рисует открытку в координатах 1080 × 1440 (ctx уже отмасштабирован); round — скруглённые углы
function paintCard(ctx, L, img, round = true, withSig = true) {
  ctx.save();
  if (round) { roundRect(ctx, 0, 0, W, H, RADIUS); ctx.clip(); }
  ctx.fillStyle = C_LAV;
  ctx.fillRect(0, 0, W, H);
  if (img && img.complete && img.naturalWidth) ctx.drawImage(img, L.pic.x, L.pic.y, L.pic.w, L.pic.h);
  // белое поле: всё ниже наклонной линии края и круги на ней
  const ey = x => L.yC + VS_TAN * (x - W / 2);
  ctx.fillStyle = C_TOP;
  ctx.beginPath();
  ctx.moveTo(-20, ey(-20)); ctx.lineTo(W + 20, ey(W + 20)); ctx.lineTo(W + 20, H + 20); ctx.lineTo(-20, H + 20); ctx.closePath();
  for (let x = VS_X0 - Math.ceil((VS_X0 + VS_R) / VS_P) * VS_P; x < W + VS_R; x += VS_P) {
    ctx.moveTo(x + VS_R, ey(x));
    ctx.arc(x, ey(x), VS_R, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.textBaseline = 'alphabetic';
  for (const it of L.items) {
    if (it.sig) continue;
    ctx.font = it.font;
    ctx.fillStyle = it.color;
    ctx.textAlign = it.align;
    ctx.fillText(it.text, it.x, it.baseline);
  }
  if (withSig) paintSig(ctx, L.items, false);
  ctx.restore();
}

/* ---------- подпись «от кого» ----------
   Подпись — просто текст от руки, без плашки (макеты от 23.12.2026, вторая редакция). На вертикальной
   открытке она чуть наклонена: под фото — вместе с фото, в углу — на 3°. В горизонтальной — в столбике текста.
   Плашка (pill) осталась для подписи, которую отцепили и перетащили в окне «формат для Сетки». */
// середина, размер и наклон подписи — так, как её рисует paintSig
function sigBox(items, pill = true, tilt = true) {
  const sig = items.filter(it => it.sig);
  if (!sig.length) return null;
  const size = sig[0].size;
  const x0 = Math.min(...sig.map(i => i.x0)), x1 = Math.max(...sig.map(i => i.x1));
  const top = sig[0].baseline - size * 0.72, bot = sig[sig.length - 1].baseline + size * 0.12;
  const w = x1 - x0, h = bot - top;
  const ang = sig[0].ang != null ? sig[0].ang : pill && tilt ? (sig[0].align === 'left' ? 3 : -3) : 0;
  return { sig, size, cx: (x0 + x1) / 2, cy: (top + bot) / 2, w, h, pw: w + size * 0.9, ph: h + size * 0.42, ang };
}
// сколько подпись с наклоном занимает от середины по x и по y
const sigExt = b => {
  const a = Math.abs(b.ang) * Math.PI / 180;
  return [(b.pw * Math.cos(a) + b.ph * Math.sin(a)) / 2, (b.pw * Math.sin(a) + b.ph * Math.cos(a)) / 2];
};
function paintSig(ctx, items, pill = true, tilt = true) {
  const b = sigBox(items, pill, tilt);
  if (!b) return;
  const { sig, size, cx, cy } = b;
  ctx.save();
  ctx.translate(cx, cy);
  if (b.ang) ctx.rotate(b.ang * Math.PI / 180);
  if (pill) {
    const pw = b.pw, ph = b.ph;
    ctx.fillStyle = '#F7DEFB';
    roundRect(ctx, -pw / 2, -ph / 2, pw, ph, Math.min(ph / 2, size * 0.63));   // в две строки — скруглённый прямоугольник, а не пузырь
    ctx.fill();
  }
  ctx.fillStyle = C_HAND; ctx.textBaseline = 'alphabetic';
  for (const it of sig) {
    ctx.font = it.font;
    ctx.textAlign = it.align;
    ctx.fillText(it.text, it.x - cx, it.baseline - cy);
  }
  ctx.restore();
}

function rng(seed) {    // повторяемый «случай», чтобы рамка не дрожала при перерисовке
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// квадрат с рваным краем, как у бумажки: мелкие неровные зубчики
function tornSquare(half, amp, rand) {
  const c = [[-half, -half], [half, -half], [half, half], [-half, half]], pts = [];
  for (let e = 0; e < 4; e++) {
    const [ax, ay] = c[e], [bx, by] = c[(e + 1) % 4];
    const len = Math.hypot(bx - ax, by - ay), n = Math.round(len / 5);
    const nx = (by - ay) / len, ny = (ax - bx) / len;
    for (let i = 0; i < n; i++) {
      const u = i / n, o = (rand() - 0.35) * amp;
      pts.push([ax + (bx - ax) * u + nx * o, ay + (by - ay) * u + ny * o]);
    }
  }
  return pts;
}
function polyPath(ctx, pts, close) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
}
// фото со скотчем с центром в начале координат; k — пикселей на единицу открытки
function drawPhotoGroup(ctx, k, ph) {
  const h = PH_F / 2, rand = rng(ph.seed);
  // белая рамка с рваным краем и тонкой серой линией по краю, без тени (как в макете)
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = PH_LINE;
  ctx.lineWidth = 4.6 / (ph.scale || 1);   // в горизонтальной открытке фото уменьшено, а линия та же
  ctx.lineJoin = 'round';
  polyPath(ctx, tornSquare(h, 4.2, rand), true);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  const inner = PH_F - PH_B * 2;
  ctx.drawImage(ph.img, -h + PH_B, -h + PH_B, inner, inner);
  // скотч — на внешнем верхнем углу, наискосок, наполовину над краем
  ctx.save();
  ctx.translate(ph.side * (h - 48), -h - 8);
  ctx.rotate(-ph.side * 60 * Math.PI / 180);
  ctx.fillStyle = TAPE;
  ctx.fillRect(-62, -28, 124, 56);
  ctx.restore();
}
function paintPhoto(ctx, L, ph, k) {
  if (!ph || !ph.img) return;
  ctx.save();
  ctx.translate(photoX(ph), L.phY);
  ctx.rotate(ph.rot * Math.PI / 180);
  drawPhotoGroup(ctx, k, ph);
  ctx.restore();
}

/* ---------- горизонтальная открытка 1280 × 890 — «формат для Сетки» (макеты Насти от 23.12.2026, Frame_23–26) ----------
   Слева белое поле, текст по центру столбика и по центру высоты: заголовок, текст, пожелание, подпись.
   Правый край белого поля — белые полукруги, выступающие в сиреневое, край чуть наклонён (внизу правее).
   Персонаж наклонён, стоит у правого края и растёт до высоты 768, пока силуэт не подойдёт к строкам текста
   (с фото — от верхнего края и наклонён меньше). Фото на скотче — справа внизу. */
const HW = 1280, HH = 890;
// край белого поля: середины полукругов на линии x = HS_X0 + HS_TAN·y, через HS_P по высоте, радиус HS_R
const HS_TAN = 0.0393, HS_X0 = 675.1, HS_P = 66.25, HS_Y0 = 22.2, HS_R = 27;
const hsX = y => HS_X0 + HS_TAN * y;
const HZ_POSE = { 2: [true, 6.98], 10: [true, -9.56] };   // [отразить, наклон в градусах]: Дед Мороз с мешком смотрит на текст,
                                                          // у бутерброда икра уходит влево из-под фото, и он крупнее
const HZ_POSE_DEF = [false, -9.56], HZ_ANG_PH = -4.07;    // с фото персонаж наклонён меньше
const HZ_PH = 272 / PH_F, HZ_PHX = 1088, HZ_PHY = 694;     // фото: 272 × 272, центр
const HZ_RIGHT = 1266, HZ_CHAR_H = 768;                   // персонаж: правый край и высота
const HZ_CX = 340.5, HZ_BM = 604, HZ_WM = 560;            // середина столбика текста, ширина текста и пожелания
const INK = {};
// точки рисунка (непрозрачные клетки сетки) в долях ширины и высоты — по ним считаем силуэт после наклона
function inkPts(n, img) {
  if (INK[n]) return INK[n];
  if (!img || !img.naturalWidth) return [[0, 0], [1, 0], [0, 1], [1, 1]];
  const gw = 80, gh = Math.round(gw * img.naturalHeight / img.naturalWidth);
  const cv = document.createElement('canvas'); cv.width = gw; cv.height = gh;
  const x = cv.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, gw, gh);
  const d = x.getImageData(0, 0, gw, gh).data, pts = [];
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) if (d[(j * gw + i) * 4 + 3] > 40) pts.push([(i + 0.5) / gw, (j + 0.5) / gh]);
  return (INK[n] = pts.length ? pts : [[0, 0], [1, 0], [0, 1], [1, 1]]);
}
// sgH — куда перетащили подпись в окне «формат для Сетки» ({x, y, a — наклон}) или null — тогда она на своём месте
function layoutCardH(c, ph, img, sgH) {
  const ctx = measureCtx(), items = [];
  const add = (text, font, size, baseline, align, x, color, desc) => {
    ctx.font = font;
    const w = ctx.measureText(text).width;
    const x0 = align === 'right' ? x - w : align === 'left' ? x : x - w / 2;
    items.push({ text, font, size, baseline, align, x, color, x0, x1: x0 + w, bottom: baseline + size * desc, avoid: true });
  };
  const hand = s => `400 ${s}px ${F_TITLE}`, bFont = s => `400 ${s}px ${F_BODY}`;
  const CX = HZ_CX, BM = HZ_BM, WM = HZ_WM, hasSig = !!c.sig;
  // заголовок: не влез в строку — переносим после запятой («С Новым годом, / Лена!»); так выходит больше
  // TITLE_LINES строк (длинное имя) — переносим как обычный текст, а если и так не влезает — буквы мельчают
  const rawTitle = ts => {
    ctx.font = hand(ts);
    if (ctx.measureText(c.title).width <= BM) return [c.title];
    const k = c.title.indexOf(', ');
    if (k > 0) {
      const L = [...wrap(ctx, c.title.slice(0, k + 1), BM), ...wrap(ctx, c.title.slice(k + 2), BM)];
      if (L.length <= TITLE_LINES) return L;
    }
    return wrap(ctx, c.title, BM);
  };
  const titleLines = ts => clipLines(ctx, rawTitle(ts), TITLE_LINES, BM);
  // пожелание — не больше WISH_LINES строк: со строками человека, а не влезает — одним абзацем (как fitWish)
  const paras = c.wish ? c.wish.split('\n') : [];
  const layWish = s => {
    ctx.font = hand(s);
    const L = paras.flatMap(p => wrap(ctx, p, WM));
    return clipLines(ctx, L.length <= WISH_LINES ? L : wrap(ctx, paras.join(' '), WM), WISH_LINES, WM);
  };
  const wordsOk = (txt, s, min, maxW) => { ctx.font = hand(s); return wordsFit(ctx, txt, maxW, min / s); };
  let ts = 63.5, bs = 27.76, ws = 43.4, ss = 48.8, T, B, Wl, Sg, hgt;
  while (ts > 30 && ((ts > 44 && !wordsOk(c.title, ts, 44, BM)) || rawTitle(ts).length > TITLE_LINES)) ts -= 1;
  if (c.wish) { ws = fitWish(ctx, c.wish, hand, ws, 34, 24, WM).size; Wl = layWish(ws); }
  if (hasSig) { Sg = fitLines(ctx, c.sig, hand, ss, 36, 26, BM, SIG_LINES, wrapEven); ss = Sg.size; }
  // высота всего столбика; не влезает — сначала мельчает основной текст, потом пожелание
  const measure = () => {
    T = titleLines(ts); ctx.font = bFont(bs); B = wrap(ctx, c.body, BM);
    if (c.wish) Wl = layWish(ws);
    let h = ts * 0.73 + (T.length - 1) * ts * 0.85 + 38 + bs * 0.72 + (B.length - 1) * bs * 1.22 + bs * 0.23;
    if (c.wish) h += 50 + ws * 0.72 + (Wl.length - 1) * ws * 0.853 + ws * 0.1;
    if (hasSig) h += (c.wish ? 29 : 53) + ss * 0.69 + (Sg.lines.length - 1) * ss * 0.95 + ss * 0.1;
    return h;
  };
  for (;;) {
    hgt = measure();
    if (hgt <= HH - 72) break;
    if (bs > 22) bs -= 0.5; else if (c.wish && ws > 34) ws -= 1; else if (ts > 44) ts -= 2; else break;
  }
  let y = Math.max(36, (HH - hgt) / 2) + ts * 0.73;
  T.forEach((ln, i) => { if (i) y += ts * 0.85; add(ln, hand(ts), ts, y, 'center', CX, C_HAND, 0.1); });
  y += 38 + bs * 0.72;
  B.forEach((ln, i) => { if (i) y += bs * 1.22; add(ln, bFont(bs), bs, y, 'center', CX, C_BODY, 0.23); });
  let last = y + bs * 0.23;
  if (c.wish) {
    y = last + 50 + ws * 0.72;
    Wl.forEach((ln, i) => { if (i) y += ws * 0.853; add(ln, hand(ws), ws, y, 'center', CX, C_HAND, 0.1); });
    last = y + ws * 0.1;
  }
  if (hasSig) {
    y = last + (c.wish ? 29 : 53) + ss * 0.69;
    const first = items.length;
    Sg.lines.forEach((ln, i) => { if (i) y += ss * 0.95; add(ln, hand(ss), ss, y, 'center', CX, C_HAND, 0.1); });
    items.slice(first).forEach(it => { it.sig = true; });
  }
  // фото — без подписи (она в столбике)
  const photo = ph && ph.img ? hzPhotoAt({ sz: 48, lines: [], ws: [], w: 0 }, ph) : null;
  // персонаж: наклон и отражение, правый край у HZ_RIGHT, середина по высоте; самый крупный, при котором
  // силуэт не заходит на строки текста (с запасом 14) и не дальше 125 за край белого поля
  const n = c.card, iw = img && img.naturalWidth || (PIC_SIZE[n] || [900, 960])[0], ih = img && img.naturalHeight || (PIC_SIZE[n] || [900, 960])[1];
  const top = !!photo;
  const [mir, ang0] = HZ_POSE[n] || HZ_POSE_DEF, ang = HZ_POSE[n] || !top ? ang0 : HZ_ANG_PH;
  const ca = Math.cos(ang * Math.PI / 180), sa = Math.sin(ang * Math.PI / 180);
  const R = inkPts(n, img).map(([u, v]) => { const qx = (u - 0.5) * iw * (mir ? -1 : 1), qy = (v - 0.5) * ih; return [qx * ca - qy * sa, qx * sa + qy * ca]; });
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (const [x, yy] of R) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, yy); maxY = Math.max(maxY, yy); }
  // с фото персонаж встаёт от верхнего края (34, как в макетах с фото), чтобы фото его не закрывало; без фото — по центру
  const place = s => [HZ_RIGHT - maxX * s, top ? 34 - minY * s : HH / 2 - (minY + maxY) / 2 * s];
  const obst = items.filter(it => it.avoid), leftOf = yy => hsX(yy) - 125;
  const fits = s => {
    const [cx, cy] = place(s);
    for (const [x, yy] of R) {
      const px = cx + x * s, py = cy + yy * s;
      if (px < leftOf(py)) return false;
      for (const o of obst) if (py > o.baseline - o.size * 0.78 - 10 && py < o.bottom + 10 && px < o.x1 + 14) return false;
    }
    return true;
  };
  const s0 = Math.min(HZ_CHAR_H / (maxY - minY), (HZ_RIGHT - hsX(HH / 2) + 125) / (maxX - minX));
  let lo = s0 * 0.45, hi = s0;
  if (fits(hi)) lo = hi;
  else for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (fits(m)) lo = m; else hi = m; }
  const [pcx, pcy] = place(lo);
  const pic = { cx: pcx, cy: pcy, w: iw * lo, h: ih * lo, mir, ang };
  // подпись перетащили — она отдельно, где оставили. Текст и персонаж разложены так,
  // будто она на своём месте (чтобы ничего не прыгало), а сама подпись из столбика убирается
  let sgFree = null;
  if (sgH && hasSig) {
    const sz = ss, lines = Sg.lines;
    ctx.font = hand(sz);
    const lh = sz * 0.95, b0 = (0.6 * sz - (lines.length - 1) * lh) / 2;
    const its = lines.map((ln, i) => {
      const w = ctx.measureText(ln).width;
      return { text: ln, font: hand(sz), size: sz, baseline: b0 + i * lh, align: 'center', x: 0, x0: -w / 2, x1: w / 2, sig: true };
    });
    const b = sigBox(its, true, false);
    sgFree = hzSigAt({ items: its, pw: b.pw, ph: b.ph, size: sz }, sgH);
    for (let i = items.length - 1; i >= 0; i--) if (items[i].sig) items.splice(i, 1);
  }
  return { items, pic, photo, sgFree, W: HW, H: HH };
}
// фото на горизонтальной открытке. g — подпись при фото (строки, кегль, ширины), ph — фото.
// Само по себе фото справа внизу (HZ_PHX, HZ_PHY). Если его перетащили в окне «формат для Сетки» (ph.hx, ph.hy),
// оно там, где оставили, но целиком внутри открытки вместе со скотчем и подписью. Подпись слева от нижнего края
// фото; у правого края открытки она съезжает влево под фото.
const HZ_M = 14;   // отступ фото от края открытки
function hzPhotoAt(g, ph) {
  const half = PH_F * HZ_PH / 2, { sz, lines, ws, w } = g, n = lines.length;
  const rad = ph.rot * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad);
  // точки контура в координатах фото (до наклона): фото с рваным краем, полоска скотча на правом верхнем углу
  // (как в drawPhotoGroup, в масштабе HZ_PH) и плашка подписи; right = false — без правого края подписи
  const h0 = PH_F / 2;
  const tape = [[62, 28], [62, -28], [-62, 28], [-62, -28]].map(([u, v]) =>
    [(h0 - 48 + u * 0.5 + v * 0.866) * HZ_PH, (-h0 - 8 - u * 0.866 + v * 0.5) * HZ_PH]);
  const box = (lx, right = true) => {
    const pts = [[-half - 4, -half - 4], [half + 4, -half - 4], [half + 4, half + 4], [-half - 4, half + 4], ...tape];
    if (n) {
      const top = half + 40 - sz * 0.93, bot = half + 40 + (n - 1) * sz * 0.95 + sz * 0.33;
      pts.push([lx - sz * 0.45, top], [lx - sz * 0.45, bot]);
      if (right) pts.push([lx + w + sz * 0.45, top], [lx + w + sz * 0.45, bot]);
    }
    return pts.map(([u, v]) => [u * cos - v * sin, u * sin + v * cos]);
  };
  const ext = pts => [Math.min(...pts.map(q => q[0])), Math.min(...pts.map(q => q[1])), Math.max(...pts.map(q => q[0])), Math.max(...pts.map(q => q[1]))];
  let x, y, lx = -half;
  const moved = ph.hx != null && ph.hy != null;
  if (!moved) {
    x = HZ_PHX;
    y = Math.min(HZ_PHY, HH - 26 - (n ? half + 56 + (n - 1) * sz * 0.95 : half + 20));
  } else {
    // по горизонтали: фото со скотчем и левый край подписи — внутри; правый край подписи догоняем сдвигом ниже
    const own = ext(box(lx, false));
    x = clamp(ph.hx, HZ_M - own[0], HW - HZ_M - own[2]);
  }
  if (n) {
    const over = x + (lx + w + sz * 0.45) * Math.cos(rad) - (HW - 24);
    if (over > 0) lx -= over / Math.cos(rad);
  }
  const all = ext(box(lx));
  if (moved) y = clamp(ph.hy, HZ_M - all[1], HH - HZ_M - all[3]);
  const sig = lines.map((ln, i) => ({ text: ln, font: `400 ${sz}px ${F_TITLE}`, size: sz, baseline: half + 40 + i * sz * 0.95, align: 'left', x: lx, x0: lx, x1: lx + ws[i], sig: true }));
  return { x, y, sig, box: all, moved, g };
}
// отдельная подпись на горизонтальной открытке: середина там, куда перетащили, но плашка целиком внутри
function hzSigAt(f, sgH) {
  const a = sgH.a || 0, [ex, ey] = sigExt({ pw: f.pw, ph: f.ph, ang: a });
  return Object.assign({}, f, { x: clamp(sgH.x, HZ_M + ex, HW - HZ_M - ex), y: clamp(sgH.y, HZ_M + ey, HH - HZ_M - ey), a });
}
function paintSigH(ctx, L) {
  const f = L.sgFree;
  if (!f) return;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.a * Math.PI / 180);
  paintSig(ctx, f.items, false, false);
  ctx.restore();
}
// top = false — только фон, персонаж и текст (окно «формат для Сетки» кладёт фото и подпись поверх само)
function paintCardH(ctx, L, img, ph, k, top = true) {
  ctx.save();
  ctx.fillStyle = C_LAV;
  ctx.fillRect(0, 0, HW, HH);
  // белое поле: всё левее наклонной линии края и круги на ней
  ctx.fillStyle = C_TOP;
  ctx.beginPath();
  ctx.moveTo(-20, -20); ctx.lineTo(hsX(-20), -20); ctx.lineTo(hsX(HH + 20), HH + 20); ctx.lineTo(-20, HH + 20); ctx.closePath();
  for (let y = HS_Y0 - Math.ceil((HS_Y0 + HS_R) / HS_P) * HS_P; y < HH + HS_R; y += HS_P) {
    ctx.moveTo(hsX(y) + HS_R, y);
    ctx.arc(hsX(y), y, HS_R, 0, Math.PI * 2);
  }
  ctx.fill();
  const p = L.pic;
  if (img && img.complete && img.naturalWidth) {
    ctx.save();
    ctx.translate(p.cx, p.cy);
    ctx.rotate(p.ang * Math.PI / 180);
    if (p.mir) ctx.scale(-1, 1);
    ctx.drawImage(img, -p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }
  ctx.textBaseline = 'alphabetic';
  for (const it of L.items) {
    if (it.sig) continue;
    ctx.font = it.font; ctx.fillStyle = it.color; ctx.textAlign = it.align;
    ctx.fillText(it.text, it.x, it.baseline);
  }
  paintSig(ctx, L.items, false);
  ctx.restore();
  if (!top) return;
  paintPhotoH(ctx, L, ph, k);
  paintSigH(ctx, L);
}
// фото со скотчем и подписью под ним — отдельно, чтобы в окне «формат для Сетки» двигать его поверх готового фона
function paintPhotoH(ctx, L, ph, k) {
  if (!L.photo || !ph || !ph.img) return;
  ctx.save();
  ctx.translate(L.photo.x, L.photo.y);
  ctx.rotate(ph.rot * Math.PI / 180);
  ctx.save();
  ctx.scale(HZ_PH, HZ_PH);
  drawPhotoGroup(ctx, k * HZ_PH, Object.assign({}, ph, { side: 1, scale: HZ_PH }));
  ctx.restore();
  paintSig(ctx, L.photo.sig, true, false);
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
  if (st.v !== 1 && st.pic) o.c = st.pic;   // какой персонаж выпал
  if (st.v !== 1 && st.tv === 3) o.x = 3;     // тексты от 23.12.2026 (без x — прежние фразы, T_V2)
  // где висит фото (сторона, высота, наклон, рисунок рамки) — само фото лежит на сервере
  if (st.photo) o.p = [st.photo.side, Math.round(st.photo.y), Math.round(st.photo.rot * 10) / 10, st.photo.seed];
  if (clean(st.t, 40)) o.t = clean(st.t, 40);
  if (st.m === 'f') {
    if (clean(st.s, 48)) o.s = clean(st.s, 48);
    if (clean(st.s, 48) && st.sg) o.g = [Math.round(st.sg.x), Math.round(st.sg.y)];   // куда перетащили подпись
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
    const pic = v === 2 && Number.isInteger(o.c) && o.c >= 1 && o.c <= PICS ? o.c : 0;   // нет — ссылка до 23.12.2026, персонаж по ответам
    const sg = Array.isArray(o.g) && o.g.length === 2 && o.g.every(Number.isFinite) ? { x: clamp(o.g[0], 0, W), y: clamp(o.g[1], 0, H) } : null;
    return { v, m, a, t: o.t || '', s: o.s || '', w: o.w || '', p, pic, sg, sgH: null, tv: v === 2 && o.x === 3 ? 3 : 2 };
  } catch (e) { return null; }
}

/* ---------- картинки ---------- */
const IMGS = {};
function cardImg(n) {
  if (!IMGS[n]) {
    const im = new Image();
    im.decoding = 'async';
    im.src = picSrc(n);
    IMGS[n] = im;
  }
  return IMGS[n];
}
const imgReady = im => im.complete && im.naturalWidth ? Promise.resolve(im)
  : new Promise(res => { im.addEventListener('load', () => res(im), { once: true }); im.addEventListener('error', () => res(im), { once: true }); });

const fontsReady = () => Promise.all([
  document.fonts.load(`400 52px ${F_TITLE}`, 'С Новым годом'),
  document.fonts.load('700 52px "Shantell OTK"', 'С Новым годом'),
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
  if (x.roundRect) x.roundRect(-cw / 2, -ch / 2, cw, ch, RADIUS * cw / W); else x.rect(-cw / 2, -ch / 2, cw, ch);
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

window.OTK = { get S() { return S; }, layoutCardH, paintCardH, paintSig, paintPhotoH, PH_ROT, typo, HW, HH, HZ_POSE, Q, PICS, composeCard, layoutCard, paintCard, paintPhoto, cardImg, imgReady, fontsReady, encodeState, drawOgScene, renderCard, W, H };

/* ================= интерфейс ================= */
const app = document.getElementById('app');
if (!app) return;

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const coarse = matchMedia('(pointer: coarse)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const S = { m: 's', v: 2, tv: 3, a: [], step: 0, t: '', s: '', w: '', photo: null, view: false, pic: 0, sg: null, sgH: null };   // sg — куда перетащили подпись на открытке, sgH — на горизонтальной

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
  // телефон: герой входит крупно — кадр в центре экрана, низом к низу экрана (герой ≈ 60 % высоты экрана),
  // потом кадр уезжает вправо, и герой встаёт в угол; когда появляется текст, он плавно уменьшается вниз,
  // на своё место под кнопками. Кадр и картинку видео рисуем вместе на canvas — одним вызовом на каждый кадр
  // видео (requestVideoFrameCallback): если двигать сам <video> трансформацией, сдвиг и новый кадр видео
  // попадают на экран в разные моменты, и герой дрожит. Как только герой в видео встал (VID_STOP),
  // на том же canvas поверх проявляется чёткая картинка героя, а уменьшение идёт уже 60 раз в секунду.
  const phone = innerWidth <= 760 && innerWidth < innerHeight;
  let phoneP = null;
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const P_PAN = 1.75, P_DOWN = 2.85, P_DUR = 1.1, VID_STOP = 2.9, SHARP = 0.35;
  const heroImg = box.querySelector('.hero');
  // картинку героя раскодировать заранее, иначе в момент смены браузер на долю секунды показывает пустое место
  try { if (heroImg.decode) heroImg.decode().catch(() => {}); } catch (e) {}
  // смена видео на чёткую картинку; встроенный transition у видео (от сдвига кадра) мешал задержке в CSS —
  // видео пропадало сразу, и герой на миг исчезал
  const finish = now => {
    heroVid.style.transition = '';
    if (now) box.classList.add('done-now');
    box.classList.add('done');
  };
  let cv = null, cx = null, cvK = 1;
  const cvStart = () => {
    try {
      cv = document.createElement('canvas');
      cv.className = 'hero-cv';
      cx = cv.getContext('2d');
      if (!cx) { cv = null; return; }
      cvK = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(innerWidth * cvK); cv.height = Math.round(innerHeight * cvK);
      cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
      heroVid.parentElement.appendChild(cv);
      box.classList.add('cv');
    } catch (e) { cv = null; }
  };
  const cvStop = () => { if (!cv) return; box.classList.remove('cv'); cv.remove(); cv = null; imgClear(); };
  const phoneGeo = t => {
    const P = phoneP;
    let tx = P.a, ty = P.ty, k = P.k, end = false;
    if (t >= P_DOWN) {
      const e = ease((t - P_DOWN) / P_DUR);
      if (e >= 1) end = true;
      tx = P.b * (1 - e); ty = P.ty * (1 - e); k = P.k + (1 - P.k) * e;
    } else if (t >= P_PAN) tx = P.a + (P.b - P.a) * ease((t - P_PAN) / P_DUR);
    return { tx, ty, k, end };
  };
  const cvDraw = g => {
    const r = phoneP.r, W = innerWidth, H = innerHeight;
    const x = r.left + g.tx, y = r.top + g.ty, w = g.k * r.width, h = g.k * r.height;
    cx.setTransform(cvK, 0, 0, cvK, 0, 0);
    cx.globalCompositeOperation = 'source-over';
    cx.clearRect(0, 0, W, H);
    cx.drawImage(heroVid, x, y, w, h);
    // левый край кадра растворяется, как маска у видео
    cx.globalCompositeOperation = 'destination-in';
    const gr = cx.createLinearGradient(x, 0, x + 0.09 * w, 0);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000');
    cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
    cx.globalCompositeOperation = 'source-over';
  };
  // чёткая картинка героя едет вместе с кадром (та же трансформация от угла кадра) и проявляется поверх видео
  const imgAt = (g, sharp) => {
    if (!sharp) { heroImg.style.opacity = ''; return; }
    const r = phoneP.r;
    heroImg.style.transformOrigin = `${-(r.width - heroImg.offsetWidth)}px ${-(r.height - heroImg.offsetHeight)}px`;
    heroImg.style.transform = `translate(${g.tx.toFixed(2)}px, ${g.ty.toFixed(2)}px) scale(${g.k.toFixed(5)})`;
    heroImg.style.transition = 'none';
    heroImg.style.opacity = sharp.toFixed(3);
  };
  const imgClear = () => { heroImg.style.transform = heroImg.style.transformOrigin = heroImg.style.opacity = heroImg.style.transition = ''; };
  const phoneAt = t => {   // true — герой на месте
    const g = phoneGeo(t);
    const ready = heroImg.complete && heroImg.naturalWidth;
    if (g.end) {
      heroVid.style.transform = 'none';
      const sharpDone = cv && ready && t >= VID_STOP + SHARP;
      cvStop(); imgClear();
      // чёткая картинка уже видна там же, где лежит <img class="hero">, — оставляем её без перехода
      finish(sharpDone);
      return true;
    }
    if (cv) {
      cvDraw(g);
      imgAt(g, ready ? Math.max(0, Math.min(1, (t - VID_STOP) / SHARP)) : 0);
    } else heroVid.style.transform = `translate(${g.tx.toFixed(1)}px, ${g.ty.toFixed(1)}px) scale(${g.k.toFixed(4)})`;
    return false;
  };
  const phoneZoom = () => {
    const r = heroVid.parentElement.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    if (!r.height) return;
    const k = Math.max(1.05, Math.min(2.4, 0.6 * vh / (0.893 * r.height)));
    phoneP = { a: vw / 2 - r.left - k * r.width / 2, b: vw - r.left - k * r.width, ty: vh - r.top - k * r.height, k, r };
    heroVid.style.transformOrigin = '0 0';
    heroVid.style.transition = 'none';
    cvStart();
    if (!cv) phoneAt(0);
    zoomed = true;
  };
  // пока герой идёт — по кадрам видео; когда он встал, картинка не меняется — по кадрам экрана (плавнее)
  // если кадры видео не приходят (бывает, когда браузер экономит), через 0,3 с переходим на кадры экрана
  let clock = null, gen = 0, lastDrive = 0, viaRaf = !heroVid.requestVideoFrameCallback;
  const phoneNext = () => {
    const my = gen;
    if (clock) requestAnimationFrame(now => { if (my === gen) phoneDrive(clock.t + (now - clock.now) / 1000); });
    else if (!viaRaf) heroVid.requestVideoFrameCallback((now, meta) => { if (my === gen) phoneDrive(meta.mediaTime, now); });
    else requestAnimationFrame(now => { if (my === gen) phoneDrive(Math.floor(heroVid.currentTime * 30) / 30, now); });
  };
  const phoneWatch = () => {
    if (!zoomed) return;
    if (!viaRaf && !clock && performance.now() - lastDrive > 300) { viaRaf = true; gen++; phoneNext(); }
    setTimeout(phoneWatch, 150);
  };
  const phoneDrive = (t, now) => {
    if (!zoomed) return;
    lastDrive = performance.now();
    if (t >= P_DOWN) reveal();
    if (phoneAt(t)) { zoomed = false; return; }
    if (!clock && t >= VID_STOP + 0.05 && now) clock = { t, now };
    phoneNext();
  };
  let zoomEnd = 0;
  const zoomOut = instant => {
    if (!zoomed) return;
    zoomed = false;
    if (phone) clock = null;
    cvStop();
    heroVid.style.transition = instant ? 'none' : 'transform 1.05s cubic-bezier(.45,0,.2,1)';
    heroVid.style.transform = 'none';
    if (!instant) zoomEnd = performance.now() + 1080;
  };
  const fallback = () => {
    if (ok) return;
    heroVid.pause();
    zoomOut(true);
    cvStop();
    box.classList.remove('anim', 'copy-in');
  };
  // компьютер: кадр сходится к месту из макета (2,0–3,05 с), герой в видео встаёт в 2,9 с —
  // как только и то и другое закончилось, сразу проявляется чёткая картинка героя
  const tick = () => {
    if (box.classList.contains('done')) return;
    const t = heroVid.currentTime;
    if (t >= 2.0) zoomOut(false);
    if (t >= 2.3) reveal();
    if (t >= VID_STOP && performance.now() >= zoomEnd) { finish(false); return; }
    requestAnimationFrame(tick);
  };
  if (phone) phoneZoom(); else zoomIn();
  heroVid.addEventListener('playing', () => { ok = true; if (phone && phoneP) { lastDrive = performance.now(); phoneNext(); phoneWatch(); } else requestAnimationFrame(tick); }, { once: true });
  heroVid.addEventListener('ended', () => { if (box.classList.contains('done')) return; zoomOut(true); reveal(); finish(false); }, { once: true });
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
    finish(false);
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
  S.m = m; S.v = 2; S.tv = 3; S.a = []; S.step = 0; S.view = false; S.pic = randomPic(); S.sg = S.sgH = null;
  $('#q-mode').textContent = m === 'f' ? 'для друллеги' : 'для себя';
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
  qTitle.textContent = typo(q.title[S.m]);
  qOpts.className = 'q-opts';
  qOpts.innerHTML = '';
  optsFor(q, S.m).forEach((o, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt';
    b.style.setProperty('--d', (k * 45) + 'ms');
    b.textContent = typo(labelOf(o, S.m));
    if (S.a[i] === k) b.classList.add('sel');
    b.addEventListener('click', () => choose(k, b));
    qOpts.appendChild(b);
  });
  qTitle.focus({ preventScroll: true });
}

/* ----- справа (на телефоне — под ответами) иллюстрация Насти: персонаж пишет открытку, вокруг мерцают звёзды (только разметка и CSS) ----- */
function choose(k, btn) {
  if (locked) return;
  locked = true;
  S.a[S.step] = k;
  $$('.sel', qOpts).forEach(e => e.classList.remove('sel'));
  btn.classList.add('sel');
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
  return holders[where] || (holders[where] = { wrap, canvas: $('canvas', wrap), photo: $('.ph', wrap), sig: $('.sg', wrap) });
}
let lastL = null;
function drawInto(h, st) {
  const c = composeCard(st);
  const L = layoutCard(c, st.photo, st.sg);
  const img = cardImg(c.card);
  fitWidth(h, L);
  const cssW = h.wrap.clientWidth || 600;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const scale = cssW * dpr / W;
  h.canvas.width = Math.round(W * scale);
  h.canvas.height = Math.round(L.H * scale);
  const ctx = h.canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  paintCard(ctx, L, img, true, false);   // подпись — отдельным слоем поверх фото (placeSig)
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
  const extra = host.id === 's-result' ? u * (64 + 17 + 82 + 20 + 82 + 40) : u * 190;   // над открыткой 64, под ней два ряда кнопок (как в макете)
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
  el.style.top = (clamp(ph.y, L.phMin, L.phMax) / L.H * 100) + '%';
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
// подпись — отдельным слоем над открыткой и фото: её можно перетащить, как фото
function placeSig(h, L) {
  const el = h.sig;
  if (!el) return;
  const b = L && L.sg;
  if (!b) { el.hidden = true; return; }
  const [ex, ey] = sigExt(b), pad = 10, bw = ex * 2 + pad * 2, bh = ey * 2 + pad * 2;
  el.hidden = false;
  el.style.left = ((b.cx - bw / 2) / W * 100) + '%';
  el.style.top = ((b.cy - bh / 2) / L.H * 100) + '%';
  el.style.width = (bw / W * 100) + '%';
  el.style.height = (bh / L.H * 100) + '%';
  // за плашку можно взяться (без полей вокруг)
  const hit = $('.sg-hit', el);
  if (hit) { hit.style.width = (b.pw / bw * 100) + '%'; hit.style.height = (b.ph / bh * 100) + '%'; hit.style.transform = `translate(-50%, -50%) rotate(${b.ang}deg)`; }
  const cv = $('.sg-cv', el), dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const k = (h.wrap.clientWidth || 600) * dpr / W;
  const key = [b.sig.map(i => i.text + i.align + Math.round(i.x - b.cx)).join('|'), b.size, b.ang, Math.round(k * 1000)].join('/');
  if (el.dataset.key === key) return;
  el.dataset.key = key;
  cv.width = Math.ceil(bw * k); cv.height = Math.ceil(bh * k);
  const c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, cv.width, cv.height);
  c.setTransform(k, 0, 0, k, (bw / 2 - b.cx) * k, (bh / 2 - b.cy) * k);
  paintSig(c, b.sig, false);
}
let rafId = 0;
function redraw() {
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(() => {
    const where = S.view ? '#s-view' : '#s-result';
    const h = mountCard(where);
    lastL = drawInto(h, S);
    placePhoto(h, lastL);
    placeSig(h, lastL);
    if (S.sg && lastL.sg) { S.sg.x = Math.round(lastL.sg.cx); S.sg.y = Math.round(lastL.sg.cy); }   // запоминаем место уже внутри открытки
    updateSigUi();
    schedulePng();
  });
}
window.addEventListener('resize', () => { if (!scr.result.hidden || !scr.view.hidden) redraw(); });

/* ----- результат ----- */
const inTo = $('#f-to'), inFrom = $('#f-from'), inWish = $('#f-wish');
function showResult() {
  S.view = false;
  scr.result.classList.toggle('self', S.m === 's');
  $('#r-sub').innerHTML = typo(S.m === 'f'
    ? 'Можно подписать открытку<br class="br-d"> и добавить пару слов от себя.'
    : 'Можно вписать имя и добавить фото — оно приклеится к открытке скотчем.');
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
  S.photo = null; S.sg = S.sgH = null; updatePhotoUi();
  inTo.value = inFrom.value = inWish.value = ''; S.t = S.s = S.w = '';
  limitWish();
  show('intro');
});

/* ----- фото ----- */
const fileGal = $('#file-gallery'), fileCam = $('#file-camera');
// «добавить фото» открывает камеру в зеркале у персонажа (там же можно выбрать фото из галереи);
// если браузер не умеет показывать камеру на странице — системная камера на телефоне, выбор файла на компьютере
$('#ph-add').addEventListener('click', () => {
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) openCamera();
  else (coarse ? fileCam : fileGal).click();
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
function resetPhotoPos() {   // справа, посередине свободного места под текстом
  S.photo.side = 1;
  S.photo.y = layoutCard(composeCard(S), null).phDef;
  S.photo.rot = PH_ROT;
}
function setPhoto(canvas) {
  const keep = S.photo;
  S.photo = { img: canvas, seed: (Math.random() * 1e9) | 0, side: 1, y: 0 };
  if (keep) { S.photo.side = keep.side; S.photo.y = keep.y; S.photo.rot = keep.rot; S.photo.hx = keep.hx; S.photo.hy = keep.hy; } else resetPhotoPos();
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
// перетаскивание фото: вверх-вниз и на другую сторону; отпустили — встаёт на своё место у края
$$('.ph-hit').forEach(hit => {
  const el = hit.parentElement;
  let start = null;
  hit.addEventListener('pointerdown', e => {
    if (!S.photo || S.view) return;
    e.preventDefault();
    hit.setPointerCapture(e.pointerId);
    el.classList.remove('snap');
    el.classList.add('drag');
    const py = lastL ? clamp(S.photo.y, lastL.phMin, lastL.phMax) : S.photo.y;
    start = { x: e.clientX, y: e.clientY, px: photoX(S.photo), py, k: W / el.parentElement.clientWidth };
  });
  hit.addEventListener('pointermove', e => {
    if (!start || !lastL) return;
    const ph = S.photo;
    ph.dragX = clamp(start.px + (e.clientX - start.x) * start.k, PH_F * 0.4, W - PH_F * 0.4);
    const side = ph.dragX > W / 2 ? 1 : -1;
    if (side !== ph.side) { ph.side = side; ph.rot = -ph.rot; }   // на другой стороне — зеркальный наклон
    // выше пожелания и ниже подписи не пускаем, чтобы фото не закрывало текст
    ph.y = clamp(start.py + (e.clientY - start.y) * start.k, lastL.phMin, lastL.phMax);
    redraw();   // подпись и персонаж ходят за фото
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

// подпись «от кого»: тянуть куда угодно в пределах открытки (мышкой, пальцем или стрелками) — там и останется,
// место попадает в ссылку, получатель видит подпись там же. «вернуть на место» под полями — обратно
const sgHint = $('#sg-hint'), sgReset = $('#sg-reset');
function updateSigUi() {
  const has = !S.view && S.m === 'f' && !!clean(S.s, 48);
  if (sgHint) sgHint.hidden = !has;
  if (sgReset) sgReset.hidden = !(has && S.sg);
}
if (sgReset) sgReset.addEventListener('click', () => { S.sg = null; redraw(); });
$$('#s-result .sg-hit').forEach(hit => {
  const el = hit.parentElement;
  let st = null;
  hit.addEventListener('pointerdown', e => {
    if (S.view || !lastL || !lastL.sg) return;
    e.preventDefault();
    hit.setPointerCapture(e.pointerId);
    el.classList.add('drag');
    st = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: lastL.sg.cx, cy: lastL.sg.cy, k: W / el.parentElement.clientWidth };
  });
  hit.addEventListener('pointermove', e => {
    if (!st || e.pointerId !== st.id) return;
    S.sg = { x: st.cx + (e.clientX - st.x) * st.k, y: st.cy + (e.clientY - st.y) * st.k };
    redraw();
  });
  const end = e => {
    if (!st || e.pointerId !== st.id) return;
    st = null;
    el.classList.remove('drag');
    redraw();
  };
  hit.addEventListener('pointerup', end);
  hit.addEventListener('pointercancel', end);
  hit.addEventListener('keydown', e => {
    if (!lastL || !lastL.sg) return;
    const k = e.shiftKey ? 60 : 16;
    const d = { ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, -k], ArrowDown: [0, k] }[e.key];
    if (!d) return;
    e.preventDefault();
    S.sg = { x: lastL.sg.cx + d[0], y: lastL.sg.cy + d[1] };
    redraw();
  });
});

/* ----- камера: персонаж держит зеркало, в зеркале — видео ----- */
const cam = $('#cam'), camVideo = $('#cam-video'), camArt = $('#cam-art'), camMsg = $('#cam-msg'), camScene = $('#cam-scene');
const camPhone = matchMedia('(max-width: 760px) and (orientation: portrait)');
// сцена 1440×1086 на весь экран. Компьютер и телефон боком: крупно, насколько позволяет экран, но так,
// чтобы облачко, зеркало и кнопки (x 340…1170, y 88…1050) поместились; лишнее уходит за край, а если сцена
// уже экрана — по бокам видно персонажа целиком на тёмном фоне (рисунок шире кадра).
// Телефон вертикально — как в макете 390: сцена в 1,41 ширины экрана, сдвинута влево, под ней сиреневое тело
function camLayout() {
  const vw = innerWidth, vh = innerHeight, phone = camPhone.matches;
  cam.classList.toggle('phone', phone);
  let s, x, y;
  if (phone) {
    s = vw / 1021.2;
    x = -0.1723 * vw;
    y = Math.max(8, (vh - 1190 * s) / 2 + 10 * s);
    // «из галереи» — над персонажем, посередине тёмного поля сверху (если поле есть), иначе под кнопками
    const top = y >= 96;
    cam.classList.toggle('gal-top', top);
    cam.classList.remove('gal-corner');
    if (top) {
      camScene.style.setProperty('--gal-x', ((vw / 2 - x) / s).toFixed(1) + 'px');
      camScene.style.setProperty('--gal-y', ((Math.max(y / 2, 44) - y) / s).toFixed(1) + 'px');
    }
  } else {
    s = Math.min(Math.max(vw / 1440, vh / 1086), vw / 830, vh / 962);
    const sw = 1440 * s, sh = 1086 * s;
    x = sw >= vw ? clamp(vw / 2 - 755 * s, vw - sw, 0) : (vw - sw) / 2;
    y = sh >= vh ? clamp(vh / 2 - 569 * s, vh - sh, 0) : (vh - sh) / 2;
    // «из галереи» — в правом нижнем углу экрана (там тёмный фон справа от персонажа), если там хватает места
    // правее зеркала и руки; иначе рядом с кнопками камеры
    const g = $('#cam-gal'), gw = g.offsetWidth * s, gh = g.offsetHeight * s;
    const gx = vw - 30 - gw / 2, gy = vh - 30 - gh / 2;
    const corner = gw > 0 && gx - gw / 2 > x + 1110 * s;
    cam.classList.remove('gal-top');
    cam.classList.toggle('gal-corner', corner);
    if (corner) {
      camScene.style.setProperty('--gal-x', ((gx - x) / s).toFixed(1) + 'px');
      camScene.style.setProperty('--gal-y', ((gy - y) / s).toFixed(1) + 'px');
    }
  }
  camScene.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
}
addEventListener('resize', () => { if (!cam.hidden) camLayout(); });
let camStream = null, camFacing = 'user', camDevice = '', camMirror = true, camTimer = 0;
// картинку с зеркалом подгружаем заранее, когда открылся экран с открыткой
function camArtLoad() {
  if (!camArt.getAttribute('src')) { camArt.src = 'img/cam-char.webp'; $('#cam-bubble').src = 'img/cam-bubble.webp'; }
}
function camState(st) { // wait — включаем, live — видео идёт, fail — камера не включилась
  cam.classList.toggle('live', st === 'live');
  cam.classList.toggle('fail', st === 'fail');
  camMsg.textContent = typo(st === 'fail'
    ? (coarse ? 'камера здесь не включилась — сфоткай обычной камерой или выбери готовое фото' : 'камера не включилась — можно выбрать готовое фото')
    : 'включаю камеру…');
  $('#cam-pick').hidden = st !== 'fail';
  $('#cam-native').hidden = !(st === 'fail' && coarse);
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
  camLayout();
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
  cam.classList.remove('live', 'flash', 'fail');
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
$('#cam-gal').addEventListener('click', () => { closeCamera(); fileGal.click(); });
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
const stateKey = () => JSON.stringify([S.m, S.a, S.t, S.s, S.w, S.view, S.photo && [S.photo.seed, S.photo.side, Math.round(S.photo.y), Math.round(S.photo.rot)], S.sg && [Math.round(S.sg.x), Math.round(S.sg.y)]]);
function schedulePng() {
  if (upCache.key !== stateKey()) setShareLabel('поделиться');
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
  try { await navigator.share({ title: shareText(), url }); setShareLabel('поделиться'); }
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
// pad = 0 — картинка ровно по открытке, без скруглений (так сохраняется: 1080 × 1440, как в макете)
async function renderCard(k = 1.5, pad = 46, bg = '#422C74') {
  await fontsReady();
  const c = composeCard(S), L = layoutCard(c, S.photo, S.sg), img = await imgReady(cardImg(c.card));
  const cv = document.createElement('canvas');
  cv.width = Math.round((W + pad * 2) * k);
  cv.height = Math.round((H + pad * 2) * k);
  const ctx = cv.getContext('2d');
  if (pad) { ctx.fillStyle = bg; ctx.fillRect(0, 0, cv.width, cv.height); }
  ctx.setTransform(k, 0, 0, k, pad * k, pad * k);
  paintCard(ctx, L, img, pad > 0, false);
  paintPhoto(ctx, L, S.photo, k);
  paintSig(ctx, L.items, false);   // подпись поверх фото — как на экране
  return { cv, L, c };
}
async function renderPng() {
  const { cv } = await renderCard(1, 0);
  return new Promise(res => cv.toBlob(res, 'image/png'));
}
// «формат для Сетки»: горизонтальная открытка 1280 × 890 (сохраняется в 2×: 2560 × 1780)
async function renderPost(k = 2) {
  await fontsReady();
  const c = composeCard(S), img = await imgReady(cardImg(c.card));
  const L = layoutCardH(c, S.photo, img, S.sgH);
  const cv = document.createElement('canvas');
  cv.width = HW * k; cv.height = HH * k;
  const x = cv.getContext('2d');
  x.scale(k, k);
  paintCardH(x, L, img, S.photo, k);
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
        if (e && e.name === 'NotAllowedError' && got.fresh) { toast('Картинка готова — нажми ещё раз'); return; }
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
// «формат для Сетки»: окно с горизонтальной открыткой. Фото на ней можно перетащить (мышкой, пальцем или стрелками),
// потом «скачать». Картинку для скачивания готовим заранее и после каждого перемещения, чтобы на телефоне
// меню «поделиться» открывалось сразу по нажатию.
const pv = $('#pv'), pvCv = $('#pv-cv'), pvSave = $('#pv-save'), pvReset = $('#pv-reset'), pvHint = $('#pv-hint');
const pvS = { L: null, img: null, base: null, k: 1, blob: null, job: 0, wait: null, from: null, own: false, raf: 0, drag: null };
async function openPost(btn) {
  btn.disabled = true;
  try {
    await fontsReady();
    pvS.img = await imgReady(cardImg(composeCard(S).card));
  } catch (e) { pvS.img = null; }
  btn.disabled = false;
  pvS.from = btn;
  pvS.own = !document.body.classList.contains('modal-open');
  document.body.classList.add('modal-open');
  pv.hidden = false;
  pv.classList.remove('enter'); void pv.offsetWidth; pv.classList.add('enter');
  pvLayout();
  pvPrepare();
  pvSave.focus({ preventScroll: true });
}
function closePost() {
  if (pv.hidden) return;
  pv.hidden = true;
  pvS.drag = null;
  if (pvS.own) document.body.classList.remove('modal-open');
  if (pvS.from && !pvS.from.closest('[hidden]')) pvS.from.focus({ preventScroll: true });
}
// размер холста по месту в окне; фон (всё, кроме фото) рисуем один раз, фото — поверх при каждом движении
function pvLayout() {
  if (pv.hidden) return;
  const c = composeCard(S), hasPh = !!(S.photo && S.photo.img), hasSg = !!c.sig;
  pvHint.firstChild.textContent = typo((hasPh && hasSg ? 'Фото и подпись можно перетащить' : hasPh ? 'Фото можно перетащить' : 'Подпись можно перетащить') + ' в любое место.') + ' ';
  pvHint.hidden = !(hasPh || hasSg);
  pvCv.classList.toggle('movable', hasPh || hasSg);
  pvCv.tabIndex = hasPh || hasSg ? 0 : -1;
  pvCv.setAttribute('aria-label', hasPh || hasSg ? 'Открытка для Сетки. ' + (hasPh ? 'Фото' : 'Подпись') + ' можно двигать стрелками' : 'Открытка для Сетки');
  pvS.L = layoutCardH(c, S.photo, pvS.img, S.sgH);
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const px = Math.max(1, Math.round(pvCv.clientWidth * dpr));
  pvS.k = px / HW;
  pvCv.width = px; pvCv.height = Math.round(HH * pvS.k);
  const base = pvS.base || (pvS.base = document.createElement('canvas'));
  base.width = pvCv.width; base.height = pvCv.height;
  const bx = base.getContext('2d');
  bx.setTransform(pvS.k, 0, 0, pvS.k, 0, 0);
  paintCardH(bx, pvS.L, pvS.img, null, pvS.k, false);
  pvPaint();
}
// поверх готового фона — фото (с подписью, если она при нём) и отдельная подпись
function pvPaint() {
  const L = pvS.L;
  if (!L) return;
  if (L.photo && S.photo) L.photo = hzPhotoAt(L.photo.g, S.photo);
  if (L.sgFree && S.sgH) L.sgFree = hzSigAt(L.sgFree, S.sgH);
  const x = pvCv.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.drawImage(pvS.base, 0, 0);
  x.setTransform(pvS.k, 0, 0, pvS.k, 0, 0);
  paintPhotoH(x, L, S.photo, pvS.k);
  paintSigH(x, L);
  pvReset.hidden = !((S.photo && S.photo.hx != null) || S.sgH);
}
function pvPrepare() {
  const id = ++pvS.job;
  pvS.blob = null;
  pvS.wait = renderPost().then(cv => toJpeg(cv, 0.92)).then(b => { if (id === pvS.job) pvS.blob = b; return b; });
  pvS.wait.catch(() => {});
  return pvS.wait;
}
function pvMoved() { pvS.job++; pvS.blob = null; pvS.wait = null; }
// за что взялись: отдельная подпись, подпись при фото или в столбике (её отцепляем), фото
const pvAt = e => {
  const r = pvCv.getBoundingClientRect();
  return [(e.clientX - r.left) * HW / r.width, (e.clientY - r.top) * HH / r.height];
};
// точка в координатах повёрнутого прямоугольника с серединой (cx, cy)
const inRect = ([x, y], cx, cy, ang, w, h, pad = 8) => {
  const a = -ang * Math.PI / 180, dx = x - cx, dy = y - cy;
  const u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a);
  return Math.abs(u) <= w / 2 + pad && Math.abs(v) <= h / 2 + pad;
};
function pvGrab(at) {
  const L = pvS.L;
  if (!L) return null;
  const f = L.sgFree;
  if (f && inRect(at, f.x, f.y, f.a, f.pw, f.ph)) return { what: 'sig' };
  const P = L.photo, ph = S.photo;
  if (P && ph && P.sig.length) {   // подпись под фото: в координатах фото
    const b = sigBox(P.sig, true, false), r = ph.rot * Math.PI / 180;
    const ax = P.x + b.cx * Math.cos(r) - b.cy * Math.sin(r), ay = P.y + b.cx * Math.sin(r) + b.cy * Math.cos(r);
    if (inRect(at, ax, ay, ph.rot, b.pw, b.ph)) return { what: 'sig', from: [ax, ay, ph.rot] };
  }
  {   // подпись в столбике под текстом — простым текстом
    const b = sigBox(L.items, false, false);
    if (b && inRect(at, b.cx, b.cy, 0, b.w, b.h, 14)) return { what: 'sig', from: [b.cx, b.cy, 0] };
  }
  if (P && ph && at[0] > P.x + P.box[0] - 8 && at[0] < P.x + P.box[2] + 8 && at[1] > P.y + P.box[1] - 8 && at[1] < P.y + P.box[3] + 8) return { what: 'photo' };
  return null;
}
// отцепить подпись от фото или столбика: дальше она отдельная, фото остаётся, где было
function pvDetach(from) {
  const P = pvS.L.photo;
  if (P && S.photo && S.photo.hx == null) { S.photo.hx = P.x; S.photo.hy = P.y; }
  S.sgH = { x: from[0], y: from[1], a: from[2] };
  pvLayout();
}
pvCv.addEventListener('pointerdown', e => {
  const at = pvAt(e), g = pvGrab(at);
  if (!g) return;
  e.preventDefault();
  pvCv.setPointerCapture(e.pointerId);
  pvCv.classList.add('drag');
  pvMoved();
  if (g.what === 'sig') {
    if (g.from) pvDetach(g.from);
    const f = pvS.L.sgFree;
    pvS.drag = { id: e.pointerId, what: 'sig', x: at[0], y: at[1], px: f.x, py: f.y };
  } else {
    const P = pvS.L.photo;
    pvS.drag = { id: e.pointerId, what: 'photo', x: at[0], y: at[1], px: P.x, py: P.y };
  }
});
pvCv.addEventListener('pointermove', e => {
  const d = pvS.drag;
  if (!d) { pvCv.classList.toggle('over', !!pvGrab(pvAt(e))); return; }
  if (e.pointerId !== d.id) return;
  const [x, y] = pvAt(e);
  if (d.what === 'sig') { S.sgH.x = d.px + x - d.x; S.sgH.y = d.py + y - d.y; }
  else { S.photo.hx = d.px + x - d.x; S.photo.hy = d.py + y - d.y; }
  cancelAnimationFrame(pvS.raf);
  pvS.raf = requestAnimationFrame(pvPaint);
});
// запоминаем место уже поставленным в границы открытки
function pvKeep() {
  const L = pvS.L;
  if (L.photo && S.photo && S.photo.hx != null) { S.photo.hx = L.photo.x; S.photo.hy = L.photo.y; }
  if (L.sgFree && S.sgH) { S.sgH.x = L.sgFree.x; S.sgH.y = L.sgFree.y; }
}
const pvDrop = e => {
  if (!pvS.drag || e.pointerId !== pvS.drag.id) return;
  pvS.drag = null;
  pvCv.classList.remove('drag');
  cancelAnimationFrame(pvS.raf);
  pvPaint();
  pvKeep();
  pvPrepare();
};
pvCv.addEventListener('pointerup', pvDrop);
pvCv.addEventListener('pointercancel', pvDrop);
pvCv.addEventListener('pointerleave', () => { if (!pvS.drag) pvCv.classList.remove('over'); });
// стрелки двигают фото, а если фото нет — подпись
let pvKeyT = 0;
pvCv.addEventListener('keydown', e => {
  const L = pvS.L;
  if (!L) return;
  const st = e.shiftKey ? 60 : 16;
  const d = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
  if (!d) return;
  if (L.photo && S.photo) { S.photo.hx = L.photo.x + d[0]; S.photo.hy = L.photo.y + d[1]; }
  else if (L.sgFree) { S.sgH.x = L.sgFree.x + d[0]; S.sgH.y = L.sgFree.y + d[1]; }
  else if (composeCard(S).sig) { const b = sigBox(L.items, false, false); if (!b) return; pvDetach([b.cx + d[0], b.cy + d[1], 0]); }
  else return;
  e.preventDefault();
  pvMoved();
  pvPaint();
  pvKeep();
  clearTimeout(pvKeyT);
  pvKeyT = setTimeout(pvPrepare, 250);
});
pvReset.addEventListener('click', () => {
  if (S.photo) { delete S.photo.hx; delete S.photo.hy; }
  S.sgH = null;
  pvMoved();
  pvLayout();
  pvPrepare();
  pvCv.focus({ preventScroll: true });
});
pvSave.addEventListener('click', async () => {
  pvSave.disabled = true;
  try {
    const blob = pvS.blob || await (pvS.wait || pvPrepare());
    const file = new File([blob], 'otkrytka-dlya-setki.jpg', { type: 'image/jpeg' });
    if (coarse && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Новогодняя открытка' }); return; }
      catch (e) {
        if (e && e.name === 'AbortError') return;
        if (e && e.name === 'NotAllowedError') { toast('Картинка готова — нажми «скачать» ещё раз'); return; }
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
  } finally { pvSave.disabled = false; }
});
$$('[data-act=pv-close]').forEach(b => b.addEventListener('click', closePost));
pv.addEventListener('click', e => { if (e.target === pv) closePost(); });
window.addEventListener('resize', () => { if (!pv.hidden) pvLayout(); });
$$('[data-act=post]').forEach(b => b.addEventListener('click', e => openPost(e.currentTarget)));
// окно с открыткой закрывается по клику мимо него и по Esc — дальше человек видит стартовый экран
scr.view.addEventListener('click', e => { if (e.target === scr.view) $('#s-view .vm-own').click(); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!pv.hidden) { closePost(); return; }
  if (!scr.view.hidden && cam.hidden) $('#s-view .vm-own').click();
});
$$('[data-act=own]').forEach(b => b.addEventListener('click', () => {
  history.replaceState(null, '', location.pathname);
  S.view = false; S.viewImg = ''; S.photo = null; S.sg = S.sgH = null; S.t = S.s = S.w = '';
  showViewImg(false);
  show('intro');
}));

/* ----- тост ----- */
let toastT = 0;
function toast(msg) {
  const t = $('#toast');
  t.textContent = typo(msg); t.hidden = false;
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
      // открытку рисуем сами, фото с сервера клеим туда же, где оно было у отправителя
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
typoNodes(document.body);   // висячие предлоги в текстах страницы
boot();
window.addEventListener('hashchange', boot);
fontsReady();
})();
