/* ТЕХОТДЕЛ — Яндекс Метрика, цели и уведомления о кликах для отдельных страниц
   (terrasy/, pavilony/, projects/...). Подключается после data/settings.js:
   номер счётчика, цели и ключ Web3Forms берутся оттуда же. */
(function () {
  'use strict';
  var S = window.SETTINGS, F = (S && S.forms) || {};
  var A = (S && S.analytics) || {};
  var id = A.yandexMetrikaId ? Number(A.yandexMetrikaId) : 0;

  if (id) {
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(id, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
  }

  function goal(name) {
    if (!id || !window.ym) return;
    var g = A.goals && A.goals[name];
    if (g) { try { window.ym(id, 'reachGoal', g); } catch (e) {} }
  }

  function sessionId() {
    try {
      var sid = sessionStorage.getItem('to_sid');
      if (!sid) { sid = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4); sessionStorage.setItem('to_sid', sid); }
      return sid;
    } catch (e) { return ''; }
  }
  function utmList() {
    var out = [];
    try { new URLSearchParams(location.search).forEach(function (v, k) { if (k.indexOf('utm_') === 0) out.push(k + '=' + v); }); } catch (e) {}
    return out.join(', ');
  }
  function localTime() {
    try {
      return new Date().toLocaleString('ru-RU', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return new Date().toISOString(); }
  }
  function deviceType() {
    return (window.matchMedia && window.matchMedia('(max-width: 760px)').matches) ? 'телефон/планшет' : 'компьютер';
  }

  /* Письмо-уведомление о клике «Позвонить» / «Написать в Max» (то же, что и на главной) */
  function notifyClick(kind, label, phone) {
    var key = String(F.web3formsKey || '').trim();
    if (!key || F.notifyClicks === false) return;
    var sig = kind + '|' + location.pathname;
    var now = Date.now();
    var last = '';
    try { last = sessionStorage.getItem('to_last_click') || ''; } catch (e) {}
    if (last && last.split('@')[0] === sig && now - Number(last.split('@')[1]) < 2000) return;
    try { sessionStorage.setItem('to_last_click', sig + '@' + now); } catch (e) {}
    var payload = {
      access_key: key,
      subject: (F.subjectClick || 'Клик по кнопке на сайте') + ' — «' + label + '»',
      from_name: 'Сайт ТЕХОТДЕЛ',
      what: kind === 'phone'
        ? 'Нажал(а) «Позвонить» — открывается звонок' + (phone ? ' на ' + phone : '')
        : 'Нажал(а) «Написать в Max» — открывается чат в Max',
      page: location.pathname,
      page_title: document.title,
      time: localTime(),
      device: deviceType(),
      referrer: document.referrer || 'прямой заход',
      utm: utmList() || 'нет',
      session_id: sessionId(),
      message: 'Посетитель нажал кнопку «' + label + '» на странице ' + location.pathname + '. Время: ' + localTime() +
        '. Устройство: ' + deviceType() + '. Источник: ' + (document.referrer || 'прямой заход') +
        (utmList() ? '. UTM: ' + utmList() : '') + '. Сессия: ' + sessionId() + '.'
    };
    try {
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var phone = a.textContent.replace(/\s+/g, ' ').trim();
    if (href.indexOf('tel:') === 0) { goal('phone'); notifyClick('phone', 'Позвонить', phone); }
    if (a.hasAttribute('data-max')) { goal('max'); notifyClick('max', 'Написать в Max'); }
  }, true);
})();
