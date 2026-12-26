// Sharing for the demo pages: links, buttons, texts in 11 languages, and a visit count without cookies.
// The library itself (letterflock.min.js) has nothing of this and never calls anywhere.
(function () {
  'use strict';
  var HOST = 'agentgid.github.io', SITE = 'https://' + HOST + '/letterflock/', X = 'agentgid';
  var query = new URLSearchParams(location.search);

  var TEXT = {
    en: { send: 'Send it to a friend:', note: 'The link opens this page, and its letters write your message.', copy: 'Copy link', copied: 'Link copied', more: 'Share', on: 'Share on', card: 'Now do it to someone else', card2: 'Write a name or a few words. The link opens this page, and its letters write them in gold.', close: 'Close', follow: 'More of this on X:', idle: 'Or leave this page alone for 10 seconds.', count: 'This page counts visits and clicks, without cookies.', clips: 'Take these clips for your own posts:', c1: 'party', c2: 'flight', pp: 'Let others try it too:',
      gift: 'Open this and don’t touch anything ✨', flock: 'The letters of this web page fly off and write Happy New Year in gold 🎆', party: 'Leave this web page alone for 10 seconds and its letters throw a party 🪩', banana: 'I turned my friend into a singing banana 🍌 Do it to yours:' },
    zh: { send: '发给朋友：', note: '打开链接就会进入本页，页面上的字会写出你的话。', copy: '复制链接', copied: '链接已复制', more: '分享', on: '分享到', card: '也给别人来一个', card2: '写个名字或一句话。对方打开链接，页面上的字会用金色把它写出来。', close: '关闭', follow: '更多好玩的在 X：', idle: '或者 10 秒别碰这个页面。', count: '本页统计访问和点击，不用 Cookie。', clips: '这些视频可以拿去发帖：', c1: '派对', c2: '飞行', pp: '让别人也试试：',
      gift: '打开它，什么都别碰 ✨', flock: '这个网页的字会飞起来，用金色写出新年快乐 🎆', party: '10 秒别碰这个网页，它的字会开派对 🪩', banana: '我把朋友变成了会唱歌的香蕉 🍌 你也试试：' },
    es: { send: 'Mándaselo a alguien:', note: 'El enlace abre esta página y sus letras escriben tu mensaje.', copy: 'Copiar enlace', copied: 'Enlace copiado', more: 'Compartir', on: 'Compartir en', card: 'Ahora házselo a otra persona', card2: 'Escribe un nombre o unas palabras. El enlace abre esta página y sus letras lo escriben en oro.', close: 'Cerrar', follow: 'Más cosas así en X:', idle: 'O no toques esta página durante 10 segundos.', count: 'Esta página cuenta visitas y clics, sin cookies.', clips: 'Usa estos vídeos en tus publicaciones:', c1: 'fiesta', c2: 'vuelo', pp: 'Que lo prueben los demás:',
      gift: 'Abre esto y no toques nada ✨', flock: 'Las letras de esta web echan a volar y escriben Feliz Año Nuevo en oro 🎆', party: 'Deja esta web tranquila 10 segundos y sus letras montan una fiesta 🪩', banana: 'He convertido a un amigo en un plátano cantante 🍌 Prueba con el tuyo:' },
    hi: { send: 'किसी दोस्त को भेजें:', note: 'लिंक यही पेज खोलता है और इसके अक्षर आपका संदेश लिखते हैं।', copy: 'लिंक कॉपी करें', copied: 'लिंक कॉपी हो गया', more: 'शेयर करें', on: 'यहाँ शेयर करें:', card: 'अब किसी और के साथ करें', card2: 'कोई नाम या कुछ शब्द लिखें। लिंक यही पेज खोलता है और इसके अक्षर उन्हें सुनहरे रंग में लिखते हैं।', close: 'बंद करें', follow: 'X पर ऐसा और:', idle: 'या इस पेज को 10 सेकंड तक मत छुइए।', count: 'यह पेज विज़िट और क्लिक गिनता है, बिना कुकी के।', clips: 'ये क्लिप अपनी पोस्ट में लगाएँ:', c1: 'पार्टी', c2: 'उड़ान', pp: 'औरों को भी आज़माने दें:',
      gift: 'इसे खोलिए और कुछ मत छुइए ✨', flock: 'इस वेब पेज के अक्षर उड़ते हैं और सोने से नया साल मुबारक लिखते हैं 🎆', party: 'इस वेब पेज को 10 सेकंड मत छुइए, इसके अक्षर पार्टी करने लगेंगे 🪩', banana: 'मैंने अपने दोस्त को गाता हुआ केला बना दिया 🍌 आप भी बनाइए:' },
    ar: { send: 'أرسلها إلى صديق:', note: 'يفتح الرابط هذه الصفحة فتكتب حروفها رسالتك.', copy: 'نسخ الرابط', copied: 'تم نسخ الرابط', more: 'مشاركة', on: 'المشاركة على', card: 'والآن أرسلها إلى شخص آخر', card2: 'اكتب اسمًا أو بضع كلمات. يفتح الرابط هذه الصفحة فتكتبها حروفها بالذهب.', close: 'إغلاق', follow: 'المزيد على X:', idle: 'أو اترك هذه الصفحة 10 ثوانٍ دون لمس.', count: 'تحسب هذه الصفحة الزيارات والنقرات من دون ملفات تعريف الارتباط.', clips: 'خذ هذه المقاطع لمنشوراتك:', c1: 'الحفلة', c2: 'الطيران', pp: 'دع غيرك يجربها:',
      gift: 'افتح هذا ولا تلمس شيئًا ✨', flock: 'حروف هذه الصفحة تطير وتكتب كل عام وأنتم بخير بالذهب 🎆', party: 'اترك هذه الصفحة 10 ثوانٍ وستقيم حروفها حفلة 🪩', banana: 'حوّلت صديقي إلى موزة تغني 🍌 جرّبها مع صديقك:' },
    pt: { send: 'Mande para alguém:', note: 'O link abre esta página e as letras dela escrevem a sua mensagem.', copy: 'Copiar link', copied: 'Link copiado', more: 'Compartilhar', on: 'Compartilhar no', card: 'Agora faça com outra pessoa', card2: 'Escreva um nome ou algumas palavras. O link abre esta página e as letras dela escrevem tudo em ouro.', close: 'Fechar', follow: 'Mais disso no X:', idle: 'Ou não toque nesta página por 10 segundos.', count: 'Esta página conta visitas e cliques, sem cookies.', clips: 'Use estes vídeos nos seus posts:', c1: 'festa', c2: 'voo', pp: 'Deixe outras pessoas tentarem:',
      gift: 'Abra isto e não toque em nada ✨', flock: 'As letras desta página voam e escrevem Feliz Ano Novo em ouro 🎆', party: 'Deixe esta página quieta por 10 segundos e as letras dão uma festa 🪩', banana: 'Transformei um amigo numa banana cantora 🍌 Faça com o seu:' },
    fr: { send: 'Envoyez-le à quelqu’un :', note: 'Le lien ouvre cette page et ses lettres écrivent votre message.', copy: 'Copier le lien', copied: 'Lien copié', more: 'Partager', on: 'Partager sur', card: 'À qui le tour ?', card2: 'Écrivez un prénom ou quelques mots. Le lien ouvre cette page et ses lettres les écrivent en or.', close: 'Fermer', follow: 'La suite sur X :', idle: 'Ou ne touchez pas à cette page pendant 10 secondes.', count: 'Cette page compte les visites et les clics, sans cookies.', clips: 'Prenez ces vidéos pour vos publications :', c1: 'fête', c2: 'envol', pp: 'Faites essayer les autres :',
      gift: 'Ouvre ça et ne touche à rien ✨', flock: 'Les lettres de cette page s’envolent et écrivent Bonne année en or 🎆', party: 'Laissez cette page tranquille 10 secondes et ses lettres font la fête 🪩', banana: 'J’ai transformé un ami en banane qui chante 🍌 À votre tour :' },
    de: { send: 'Schick es jemandem:', note: 'Der Link öffnet diese Seite, und ihre Buchstaben schreiben deine Nachricht.', copy: 'Link kopieren', copied: 'Link kopiert', more: 'Teilen', on: 'Teilen auf', card: 'Und jetzt für jemand anderen', card2: 'Schreib einen Namen oder ein paar Worte. Der Link öffnet diese Seite, und ihre Buchstaben schreiben sie in Gold.', close: 'Schließen', follow: 'Mehr davon auf X:', idle: 'Oder fass diese Seite 10 Sekunden lang nicht an.', count: 'Diese Seite zählt Besuche und Klicks, ohne Cookies.', clips: 'Nimm diese Clips für deine Posts:', c1: 'Party', c2: 'Flug', pp: 'Lass es andere auch probieren:',
      gift: 'Öffne das und fass nichts an ✨', flock: 'Die Buchstaben dieser Webseite fliegen los und schreiben Frohes neues Jahr in Gold 🎆', party: 'Lass diese Webseite 10 Sekunden in Ruhe, und ihre Buchstaben feiern eine Party 🪩', banana: 'Ich habe einen Freund in eine singende Banane verwandelt 🍌 Jetzt du:' },
    ja: { send: '友だちに送る：', note: 'リンクを開くとこのページの文字があなたのメッセージを書きます。', copy: 'リンクをコピー', copied: 'コピーしました', more: '共有', on: '共有先：', card: '次はだれかに送ろう', card2: '名前やひとことを書いてください。リンクを開くと、このページの文字が金色で書きます。', close: '閉じる', follow: 'ほかの作品は X で：', idle: 'または、このページに 10 秒さわらないでください。', count: 'このページは Cookie なしで訪問数とクリック数を数えています。', clips: 'この動画は投稿に使えます：', c1: 'パーティー', c2: '飛行', pp: 'ほかの人にも教える：',
      gift: 'これを開いて、何もさわらないでね ✨', flock: 'このページの文字が飛び立って、金色で新年のあいさつを書きます 🎆', party: 'このページに 10 秒さわらないと、文字がパーティーを始めます 🪩', banana: '友だちを歌うバナナにしました 🍌 あなたもどうぞ：' },
    ru: { send: 'Отправьте другу:', note: 'По ссылке откроется эта страница, и её буквы напишут ваше сообщение.', copy: 'Скопировать ссылку', copied: 'Ссылка скопирована', more: 'Поделиться', on: 'Поделиться:', card: 'А теперь отправьте кому-нибудь', card2: 'Напишите имя или пару слов. По ссылке откроется эта страница, и её буквы напишут их золотом.', close: 'Закрыть', follow: 'Больше такого в X:', idle: 'Или просто не трогайте страницу 10 секунд.', count: 'Страница считает посещения и нажатия, без cookie.', clips: 'Ролики можно брать в свои посты:', c1: 'корпоратив', c2: 'полёт', pp: 'Дайте попробовать другим:',
      gift: 'Открой и ничего не трогай ✨', flock: 'Буквы этой страницы взлетают и пишут золотом «С Новым годом» 🎆', party: 'Не трогай эту страницу 10 секунд, и её буквы устроят корпоратив 🪩', banana: 'Мой друг теперь поющий банан 🍌 Преврати своего:' },
    uk: { send: 'Надішліть другові:', note: 'За посиланням відкриється ця сторінка, і її літери напишуть ваше повідомлення.', copy: 'Скопіювати посилання', copied: 'Посилання скопійовано', more: 'Поділитися', on: 'Поділитися:', card: 'А тепер надішліть комусь', card2: 'Напишіть ім’я або кілька слів. За посиланням відкриється ця сторінка, і її літери напишуть їх золотом.', close: 'Закрити', follow: 'Більше такого в X:', idle: 'Або просто не чіпайте сторінку 10 секунд.', count: 'Сторінка рахує відвідування й натискання, без cookie.', clips: 'Ці ролики можна брати у свої дописи:', c1: 'корпоратив', c2: 'політ', pp: 'Дайте спробувати іншим:',
      gift: 'Відкрий і нічого не чіпай ✨', flock: 'Літери цієї сторінки злітають і пишуть золотом «З Новим роком» 🎆', party: 'Не чіпай цю сторінку 10 секунд, і її літери влаштують корпоратив 🪩', banana: 'Мій друг тепер банан, що співає 🍌 Перетвори свого:' }
  };

  // icons: Simple Icons, CC0
  var ICON = {
    x: 'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z',
    wa: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z', tg: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z', fb: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z', rd: 'M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z',
    li: 'M4.6 2.2a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8zM2.5 8.8h4.2v13H2.5zM9.3 8.8h4v1.8c.7-1.2 2.1-2.1 4-2.1 3.7 0 4.9 2.3 4.9 6v7.3H18v-6.6c0-1.9-.5-3-2.1-3-1.7 0-2.4 1.2-2.4 3v6.6H9.3z',
    copy: 'M10.6 13.4a4.5 4.5 0 0 0 6.8.5l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4l-1.8 1.8M13.4 10.6a4.5 4.5 0 0 0-6.8-.5l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.8-1.8'
  };
  var NETS = [
    ['wa', 'WhatsApp', function (u, t) { return 'https://wa.me/?text=' + t + '%20' + u; }],
    ['tg', 'Telegram', function (u, t) { return 'https://t.me/share/url?url=' + u + '&text=' + t; }],
    ['x', 'X', function (u, t) { return 'https://x.com/intent/post?text=' + t + '&url=' + u + '&via=' + X; }],
    ['fb', 'Facebook', function (u) { return 'https://www.facebook.com/sharer/sharer.php?u=' + u; }],
    ['rd', 'Reddit', function (u, t) { return 'https://www.reddit.com/submit?url=' + u + '&title=' + t; }],
    ['li', 'LinkedIn', function (u) { return 'https://www.linkedin.com/sharing/share-offsite/?url=' + u; }]
  ];
  function icon(k) { return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"' + (k === 'copy' ? ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"' : ' fill="currentColor"') + '><path d="' + ICON[k] + '"/></svg>'; }

  /* ---- how many people came and what they did. One request without cookies to our own site, which keeps daily totals. */
  var page = document.documentElement.getAttribute('data-page') || 'letterflock';
  function clean(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9.-]/g, '').slice(0, 40); }
  function via() {
    var v = query.get('via'); if (v) return clean(v);
    try { var h = document.referrer && new URL(document.referrer).hostname; return h && h !== HOST ? clean(h) : ''; } catch (e) { return ''; }
  }
  function count(what) {
    if (location.hostname !== HOST) return;
    var u = 'https://agentgid.com/robots.txt?lf=' + what + '&p=' + page + '&via=' + via() + '&r=' + Math.random().toString(36).slice(2, 10);
    try { fetch(u, { mode: 'no-cors', credentials: 'omit', keepalive: true, cache: 'no-store' }).catch(function () {}); } catch (e) { new Image().src = u; }
  }

  /* ---- a visible total once there is something to show; the number comes from the daily totals above */
  var SHOWS = { en: 'Shows so far: {n}', zh: '已上演 {n} 场', es: 'Funciones hasta ahora: {n}', hi: 'अब तक के शो: {n}', ar: 'عدد العروض حتى الآن: {n}', pt: 'Shows até agora: {n}', fr: 'Spectacles joués : {n}', de: 'Bisher gespielt: {n}', ja: 'これまでの上演回数：{n}', ru: 'Уже сыграли: {n}', uk: 'Уже зіграли: {n}' }, total = null;
  function shows(el, l) {
    var draw = function () {
      var n = total && total[page] && total[page].shows || 0; el.hidden = !(n >= 100); if (el.hidden) return;
      var f = n; try { f = n.toLocaleString(l); } catch (e) {} el.textContent = (SHOWS[l] || SHOWS.en).replace('{n}', f);
    };
    if (total) return draw();
    el.hidden = true; if (location.hostname !== HOST) return;
    var s = document.createElement('script'); s.async = true; s.src = 'https://agentgid.com/app/api/lf-count.js';
    s.onload = function () { total = window.LF_COUNT || {}; draw(); }; document.head.appendChild(s);
  }

  function copy(t) {
    var by = function () { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); };
    return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).catch(by) : Promise.resolve(by());
  }

  var style = document.createElement('style');
  style.textContent = '.lfs{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.lfs a,.lfs button{display:inline-flex;align-items:center;justify-content:center;gap:9px;height:46px;min-width:46px;padding:0;border:1.5px solid var(--s-line);border-radius:23px;background:none;color:var(--s-ink);font:600 16px/1 var(--sans,system-ui,sans-serif);cursor:pointer;text-decoration:none;box-sizing:border-box}' +
    '.lfs button{padding:0 19px 0 16px}.lfs a:hover,.lfs button:hover{background:var(--s-ink);border-color:var(--s-ink);color:var(--s-paper);text-decoration:none}.lfs a:focus-visible,.lfs button:focus-visible{outline:3px solid var(--s-focus);outline-offset:3px}.lfs svg{flex:none}.lfs .lead1{background:var(--s-ink);border-color:var(--s-ink);color:var(--s-paper)}';
  document.head.appendChild(style);

  // a row of buttons. o.link(net) and o.text() are asked at the moment of the click
  function row(box, lang, o) {
    var T = TEXT[lang] || TEXT.en; box.classList.add('lfs'); box.textContent = '';
    var phone = !!navigator.share && matchMedia('(pointer: coarse)').matches;
    if (phone) {
      var s = document.createElement('button'); s.type = 'button'; s.className = 'lead1'; s.textContent = T.more; s.style.paddingLeft = '19px'; box.appendChild(s);
      s.addEventListener('click', function () { count('share-native'); navigator.share({ text: o.text(), url: o.link('native') }).catch(function () {}); });
    }
    var c = document.createElement('button'); c.type = 'button'; c.innerHTML = icon('copy') + '<span></span>'; c.lastChild.textContent = T.copy; box.appendChild(c);
    c.addEventListener('click', function () { count('share-copy'); copy(o.link('copy')).then(function () { c.lastChild.textContent = T.copied; setTimeout(function () { c.lastChild.textContent = T.copy; }, 1800); }); });
    NETS.forEach(function (n) {
      var a = document.createElement('a'); a.target = '_blank'; a.rel = 'noopener'; a.href = '#'; a.innerHTML = icon(n[0]); a.title = n[1]; a.setAttribute('aria-label', T.on + ' ' + n[1]); box.appendChild(a);
      var set = function () { a.href = n[2](encodeURIComponent(o.link(n[0])), encodeURIComponent(o.text(n[0]))); }; set();
      ['pointerenter', 'pointerdown', 'focus'].forEach(function (e) { a.addEventListener(e, set); });
      a.addEventListener('click', function () { set(); count('share-' + n[0]); });
    });
  }

  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="https://x.com/' + X + '"]'); if (a) count('follow'); });
  window.LFShare = { site: SITE, query: query, text: function (l) { return TEXT[l] || TEXT.en; }, row: row, count: count, shows: shows, icon: icon, copy: copy };
  count('visit');
})();
