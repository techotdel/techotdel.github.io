/* ТЕХОТДЕЛ — сборка страниц из файлов в папке data/. Обычно этот файл менять не нужно. */
(function () {
  'use strict';

  var S = window.SETTINGS, C = window.CONTENT, P = window.PROJECTS, V = window.SERVICES;
  if (!S || !C || !P || !V) {
    document.body.insertAdjacentHTML('afterbegin',
      '<p style="padding:24px;font:16px sans-serif">Не загрузились файлы из папки data/. ' +
      'Проверьте, что они лежат рядом с index.html и в них нет опечаток (откройте консоль браузера, F12).</p>');
    return;
  }

  /* ---------- Вспомогательное ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) { return new Intl.NumberFormat('ru-RU').format(n); }
  function rub(n) { return num(n) + '\u00A0₽'; }
  function coefText(c) { return String(c).replace('.', ','); }

  var ct = S.contacts, co = S.company, pr = S.prices;
  var telHref = 'tel:' + ct.phoneLink;
  var hasMax = !!ct.maxUrl;

  /* ---------- Цены ---------- */
  function perM2(pkg) { return Math.round(pr.perM2 * pkg.coef / 1000) * 1000; }
  function total(area, pkg) { return Math.round(area * pr.perM2 * pkg.coef / 1000) * 1000; }
  function findPkg(id) {
    for (var i = 0; i < pr.packages.length; i++) if (pr.packages[i].id === id) return pr.packages[i];
    return pr.packages[0];
  }

  /* ---------- Метрика ---------- */
  var ymId = S.analytics && S.analytics.yandexMetrikaId ? Number(S.analytics.yandexMetrikaId) : 0;
  if (ymId) {
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(ymId, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
  }
  function goal(name) {
    if (!ymId || !window.ym) return;
    var g = S.analytics.goals && S.analytics.goals[name];
    if (g) { try { window.ym(ymId, 'reachGoal', g); } catch (e) {} }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    if (a.getAttribute('href') && a.getAttribute('href').indexOf('tel:') === 0) goal('phone');
    if (a.hasAttribute('data-max')) goal('max');
  });

  /* ---------- Фото: заглушка, если файла нет ---------- */
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG') {
      var ph = t.closest ? t.closest('.photo') : null;
      if (ph) ph.classList.add('missing');
    }
  }, true);
  if (S.site && S.site.showPhotoPlaceholders === false) document.documentElement.classList.add('no-placeholders');

  function photo(img, cls) {
    return '<figure class="photo ' + (cls || '') + '"><img src="' + esc(img.src) + '" alt="' + esc(img.alt) +
      '" loading="lazy" decoding="async"><figcaption class="ph"><span>Здесь будет фото</span><small>' + esc(img.alt) +
      '</small></figcaption></figure>';
  }
  function galleryHtml(list) {
    return '<div class="gallery" data-gallery>' + list.map(function (g) {
      return '<button class="g-item" type="button" aria-label="Открыть фото: ' + esc(g.alt) + '">' + photo(g) + '</button>';
    }).join('') + '</div>';
  }

  /* ---------- Кнопки контактов ---------- */
  function maxLink(cls, label) {
    return '<a class="' + cls + '" href="' + esc(ct.maxUrl) + '" target="_blank" rel="noopener" data-max>' + esc(label) + '</a>';
  }
  function callLink(cls, label) {
    return '<a class="' + cls + '" href="' + telHref + '">' + esc(label) + '</a>';
  }
  /* «Написать в Max», а если ссылка на Max не заполнена — «Позвонить» */
  function contactBtn(cls) {
    return hasMax ? maxLink(cls, C.hero.maxButton) : callLink(cls, C.hero.callButton);
  }

  /* ---------- Чертёж павильона для главного экрана ---------- */
  function blueprint() {
    return '' +
    '<svg class="bp" viewBox="0 0 640 430" role="img" aria-label="Схема павильона: строим за ' + S.build.days + ' дней, ' + num(70000) + ' рублей за квадратный метр под ключ">' +
    '<defs><pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="currentColor" stroke-opacity=".3" stroke-width="2"/></pattern></defs>' +
    '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
      '<path class="draw" pathLength="1" style="--d:0s" d="M16 340H624"/>' +
      '<rect class="draw" pathLength="1" style="--d:.15s" x="70" y="168" width="440" height="172" rx="9"/>' +
      '<path class="draw" pathLength="1" style="--d:.5s" d="M54 168H526V136Z"/>' +
      '<path class="draw" pathLength="1" style="--d:.9s;stroke-width:1.6" d="M145 168V340M220 168V340M295 168V340"/>' +
      '<path class="draw" pathLength="1" style="--d:1s;stroke-width:1.6" d="M70 208H370"/>' +
      '<rect class="fade" style="stroke:none;--d:1.2s" x="370" y="168" width="140" height="172" fill="url(#hatch)"/>' +
      '<path class="draw" pathLength="1" style="--d:.8s;stroke:#C89B6D;stroke-width:9" d="M370 168V340"/>' +
      /* размерная линия */
      '<path class="draw" pathLength="1" style="--d:1.2s;stroke-width:1.8" d="M70 378H510M70 368V388M510 368V388"/>' +
      /* выноски */
      '<path class="draw" pathLength="1" style="--d:1.4s;stroke-width:1.8" d="M470 96V134"/>' +
      '<path class="draw" pathLength="1" style="--d:1.5s;stroke-width:1.8" d="M150 112V166"/>' +
    '</g>' +
    '<text class="t-dim fade" style="--d:1.5s" x="290" y="416" text-anchor="middle">до 7 м</text>' +
    '<text class="t-big fade" style="--d:1.6s" x="330" y="60">' + S.build.days + ' дней</text>' +
    '<text class="t-sub fade" style="--d:1.7s" x="330" y="90">стандартная комплектация</text>' +
    '<text class="t-big fade" style="--d:1.8s" x="70" y="60">' + num(70000) + '\u00A0₽/м²</text>' +
    '<text class="t-sub fade" style="--d:1.9s" x="70" y="90">под ключ</text>' +
    '</svg>';
  }

  /* ---------- Блоки страниц ---------- */
  function projectCard(p) {
    return '<a class="project-card" href="#projects/' + esc(p.id) + '">' + photo(p.cover) +
      '<div class="project-body"><h3 class="project-title">' + esc(p.title) + '</h3>' +
      '<p class="project-place">' + esc(p.place) + '</p>' +
      '<p class="project-price">' + esc(p.price) + ' <span>' + esc(p.priceNote) + '</span></p></div></a>';
  }

  function includesBlock() {
    var I = C.includes;
    return '<div class="includes-intro section-head"><h2>' + esc(I.title) + '</h2><p>' + esc(I.intro) + '</p></div>' +
      '<div class="includes">' +
      '<div class="inc-col inc-yes"><h3>' + esc(I.includedTitle) + '</h3><ul>' + I.included.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="inc-col inc-no"><h3>' + esc(I.excludedTitle) + '</h3><ul>' + I.excluded.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
      '</div>';
  }

  function stepsBlock(dark) {
    var St = C.stages;
    return '<div class="section-head"><h2>' + esc(St.title) + '</h2><p>' + esc(St.lead) + '</p></div>' +
      '<ol class="steps">' + St.items.map(function (s) {
        return '<li><h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p></li>';
      }).join('') + '</ol>';
  }

  function ctaBlock() {
    var c = C.cta;
    return '<section class="cta"><div class="wrap cta-in"><div><h2>' + esc(c.title) + '</h2><p>' + esc(c.text) + '</p></div>' +
      '<a class="btn btn-dark" href="#calc">' + esc(c.button) + '</a></div></section>';
  }

  function videoBlock() {
    if (!S.media || !S.media.video) return '';
    var poster = S.media.videoPoster ? ' poster="' + esc(S.media.videoPoster) + '"' : '';
    return '<section class="section"><div class="wrap video-box"><div class="section-head" style="margin:0"><h2>' + esc(C.video.title) + '</h2><p>' + esc(C.video.text) + '</p></div>' +
      '<video controls playsinline preload="metadata"' + poster + ' src="' + esc(S.media.video) + '"></video></div></section>';
  }

  function packagesBlock() {
    return '<div class="packs">' + pr.packages.map(function (pk) {
      var price = (pk.coef >= 1 ? 'от\u00A0' : '≈\u00A0') + rub(perM2(pk)) + '/м²';
      return '<div class="pkg"><h3>' + esc(pk.name) + '</h3><p class="pkg-price">' + price + '</p><p>' + esc(pk.includes) + '</p></div>';
    }).join('') + '</div>';
  }

  function estimateBtn(cls) {
    if (!S.files || !S.files.estimatePdf) return '';
    return '<a class="btn btn-ghost ' + (cls || '') + '" href="' + esc(S.files.estimatePdf) + '" download>Скачать пример сметы (PDF)</a>';
  }

  /* ---------- Формы ---------- */
  function typeOptions() {
    return S.forms.objectTypes.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('');
  }
  function formHtml(mode) {
    var calc = mode === 'calc';
    var btn = calc ? C.calcPage.button : C.contactsPage.submit;
    return '<form class="req-form" data-mode="' + mode + '" novalidate>' +
      '<div class="field"><label for="f-type-' + mode + '">Тип объекта</label><select id="f-type-' + mode + '" name="type">' + typeOptions() + '</select></div>' +
      (calc ? '' : '<div class="field"><label for="f-area-' + mode + '">Площадь, м² (если знаете)</label><input id="f-area-' + mode + '" name="area" type="number" inputmode="decimal" min="' + pr.minArea + '" step="0.5" placeholder="Например, 20"></div>') +
      '<div class="field"><label for="f-phone-' + mode + '">Телефон</label><input id="f-phone-' + mode + '" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 900 000-00-00" required></div>' +
      '<div class="field"><label for="f-name-' + mode + '">Имя (по желанию)</label><input id="f-name-' + mode + '" name="name" type="text" autocomplete="given-name"></div>' +
      '<label class="consent"><input type="checkbox" name="consent"><span>' + esc(C.form.consent) + '. <a href="#privacy">' + esc(C.form.consentLink) + '</a></span></label>' +
      '<button class="btn btn-primary btn-block" type="submit">' + esc(btn) + '</button>' +
      '<div class="form-status" role="status" aria-live="polite"></div></form>';
  }

  var calcState = { area: pr.defaultArea, pkg: pr.defaultPackage };

  function buildMessage(d) {
    var lines = ['Заявка с сайта ' + co.brand];
    lines.push('Тип объекта: ' + d.type);
    if (d.area) lines.push('Площадь: ' + d.area + ' м²');
    if (d.pkg) lines.push('Комплектация: ' + d.pkg.name);
    if (d.estimate) lines.push('Расчёт на сайте: от ' + rub(d.estimate).replace(/\u00A0/g, ' '));
    lines.push('Телефон: ' + d.phone);
    if (d.name) lines.push('Имя: ' + d.name);
    return lines.join('\n');
  }

  function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
    } catch (e) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy'); document.body.removeChild(ta);
      return Promise.resolve(ok);
    } catch (e2) { return Promise.resolve(false); }
  }

  function setStatus(form, cls, html) {
    var st = $('.form-status', form);
    st.className = 'form-status ' + cls;
    st.innerHTML = html;
  }

  function bindForm(form) {
    var mode = form.getAttribute('data-mode');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var phone = f.phone.value.trim();
      var digits = phone.replace(/\D/g, '');
      if (digits.length < 10) {
        setStatus(form, 'err', 'Проверьте телефон: нужно минимум 10 цифр.');
        f.phone.focus(); return;
      }
      if (!f.consent.checked) {
        setStatus(form, 'err', 'Отметьте согласие на обработку персональных данных.');
        f.consent.focus(); return;
      }
      var d = { type: f.type.value, phone: phone, name: f.name.value.trim() };
      if (mode === 'calc') {
        var pk = findPkg(calcState.pkg);
        d.area = calcState.area; d.pkg = pk; d.estimate = total(calcState.area, pk);
      } else if (f.area && f.area.value) { d.area = f.area.value; }
      var text = buildMessage(d);
      goal('lead');

      var copied = copyText(text);                    // копируем сразу, пока действует «касание»
      if (hasMax) window.open(ct.maxUrl, '_blank', 'noopener');
      var endpoint = S.forms.endpoint;
      var sending = endpoint ? fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ type: d.type, area: d.area || '', phone: d.phone, name: d.name, message: text })
      }).then(function (r) { return r.ok; }, function () { return false; }) : Promise.resolve(false);

      setStatus(form, 'ok', 'Отправляем…');
      Promise.all([copied, sending]).then(function (res) {
        var wasCopied = res[0], wasSent = res[1];
        if (wasSent) { setStatus(form, 'ok', esc(C.form.sent)); return; }
        if (hasMax) {
          setStatus(form, 'ok', esc(C.form.maxCopied) +
            '<div class="msg-box">' + esc(text) + '</div>' +
            '<div class="msg-actions"><button class="btn btn-ghost" type="button" data-copy>Скопировать ещё раз</button>' +
            maxLink('btn btn-primary', 'Открыть Max') + '</div>');
          var cb = $('[data-copy]', form);
          if (cb) cb.addEventListener('click', function () { copyText(text).then(function (ok) { cb.textContent = ok ? 'Скопировано' : 'Выделите текст выше вручную'; }); });
          return;
        }
        setStatus(form, 'err', esc(C.form.notConnected) + ' ' + callLink('', ct.phone).replace('class=""', 'style="font-weight:800"'));
      });
    });
  }

  /* ---------- Страницы ---------- */
  var pages = {};

  pages.home = function () {
    var H = C.hero, A = C.advantages;
    var html = '<section class="hero"><div class="wrap hero-in"><div class="hero-copy">' +
      '<h1>' + esc(H.title) + '</h1><p class="lead">' + esc(H.lead) + '</p>' +
      '<div class="hero-actions"><a class="btn btn-primary" href="#calc">' + esc(H.primaryButton) + '</a>' + contactBtn('btn btn-ghost') + '</div>' +
      '<ul class="hero-meta">' + H.meta.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="hero-art">' + blueprint() + '</div></div></section>';

    html += '<section class="section"><div class="wrap split"><div class="section-head"><h2>' + esc(A.title) + '</h2><p>' + esc(A.lead) + '</p></div>' +
      '<dl class="spec">' + A.items.map(function (it) {
        return '<div class="spec-row"><dt>' + esc(it.title) + '</dt><dd>' + esc(it.text) + '</dd></div>';
      }).join('') + '</dl></div></section>';

    html += '<section class="section section-alt"><div class="wrap"><div class="section-head"><h2>' + esc(C.projectsPage.title) + '</h2><p>' + esc(C.projectsPage.lead) + '</p></div>' +
      '<div class="cards">' + P.map(projectCard).join('') + '</div>' +
      '<p class="more-link"><a class="btn btn-ghost" href="#projects">Все объекты</a></p></div></section>';

    html += videoBlock();

    html += '<section class="section"><div class="wrap">' + includesBlock() + '</div></section>';
    html += '<section class="section section-dark"><div class="wrap">' + stepsBlock() + '</div></section>';
    html += ctaBlock();
    return html;
  };

  pages.services = function () {
    var SP = C.servicesPage;
    var html = '<div class="page-head"><div class="wrap"><h1 class="page-title">' + esc(SP.title) + '</h1><p>' + esc(SP.lead) + '</p></div></div>';
    html += '<section class="section"><div class="wrap">' +
      '<ul class="subnav" aria-label="Быстрый переход">' + V.map(function (s) { return '<li><a href="#services/' + esc(s.id) + '">' + esc(s.title) + '</a></li>'; }).join('') + '</ul>' +
      V.map(function (s) {
        return '<article class="service" id="services-' + esc(s.id) + '">' +
          photo(s.image, 'service-photo') +
          '<div><h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p><ul>' + s.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
          '<a class="btn btn-dark" href="#calc">Рассчитать стоимость</a></div></article>';
      }).join('') + '</div></section>';
    html += '<section class="section section-alt"><div class="wrap"><div class="section-head"><h2>' + esc(SP.packagesTitle) + '</h2><p>' + esc(SP.packagesLead) + '</p></div>' + packagesBlock() + '</div></section>';
    html += '<section class="section"><div class="wrap">' + includesBlock() + '</div></section>';
    html += ctaBlock();
    return html;
  };

  pages.projects = function () {
    var PP = C.projectsPage, St = C.stages;
    var html = '<div class="page-head"><div class="wrap"><h1 class="page-title">' + esc(PP.title) + '</h1><p>' + esc(PP.lead) + '</p></div></div>';
    html += '<section class="section"><div class="wrap">' + P.map(function (p) {
      return '<article class="project-full" id="projects-' + esc(p.id) + '">' +
        '<div class="project-head"><div><h2>' + esc(p.title) + '</h2><p class="project-place" style="margin-top:6px">' + esc(p.place) + '</p></div>' +
        '<p class="project-price">' + esc(p.price) + ' <span>' + esc(p.priceNote) + '</span></p></div>' +
        galleryHtml(p.gallery) +
        '<div class="project-text"><div>' + p.description.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
        '<a class="btn btn-dark" href="#calc" data-area="' + esc(p.area) + '">Рассчитать похожий объект</a></div>' +
        '<dl class="spec spec-compact">' + p.specs.map(function (s) { return '<div class="spec-row"><dt>' + esc(s.label) + '</dt><dd>' + esc(s.value) + '</dd></div>'; }).join('') + '</dl></div></article>';
    }).join('');

    var staged = St.items.filter(function (s) { return s.photos && s.photos.length; });
    if (staged.length) {
      html += '<div class="stage-block"><div class="section-head"><h2>' + esc(St.photosTitle) + '</h2><p>' + esc(St.photosLead) + '</p></div><div class="stage-photos">' +
        staged.map(function (s) { return '<div><h3>' + esc(s.title) + '</h3>' + galleryHtml(s.photos) + '</div>'; }).join('') + '</div></div>';
    }
    html += '</div></section>' + ctaBlock();
    return html;
  };

  pages.calc = function () {
    var K = C.calcPage;
    var html = '<div class="page-head"><div class="wrap"><h1 class="page-title">' + esc(K.title) + '</h1><p>' + esc(K.lead) + '</p></div></div>';
    html += '<section class="section"><div class="wrap calc"><div class="calc-form">' +
      '<fieldset><legend>Площадь, м²</legend><div class="area-row">' +
      '<input id="calc-area" type="number" inputmode="decimal" min="' + pr.minArea + '" max="1000" step="0.5" value="' + calcState.area + '" aria-label="Площадь в квадратных метрах">' +
      '<input id="calc-range" type="range" min="' + pr.minArea + '" max="100" step="1" value="' + Math.min(calcState.area, 100) + '" aria-label="Площадь, ползунок"></div>' +
      '<p class="hint">Минимальный объект — ' + pr.minArea + ' м².</p></fieldset>' +
      '<fieldset><legend>Комплектация</legend><div class="pack-list">' + pr.packages.map(function (pk) {
        var price = (pk.coef >= 1 ? 'от\u00A0' : '≈\u00A0') + rub(perM2(pk)) + '/м²';
        return '<label class="pack"><input type="radio" name="pack" value="' + esc(pk.id) + '"' + (pk.id === calcState.pkg ? ' checked' : '') + '>' +
          '<span class="pack-name">' + esc(pk.name) + '</span><span class="pack-price">' + price + '</span><span class="pack-incl">' + esc(pk.includes) + '</span></label>';
      }).join('') + '</div></fieldset>' + estimateBtn('docs-btn') + '</div>' +
      '<aside class="calc-result"><p class="result-label">' + esc(K.resultLabel) + '</p>' +
      '<p class="result-price" id="res-price" aria-live="polite"></p><p class="result-formula" id="res-formula"></p><p class="result-m2" id="res-m2"></p>' +
      '<p class="result-note">' + esc(pr.disclaimer) + ' ' + esc(C.includes.intro) + '</p>' + formHtml('calc') + '</aside></div></section>';
    return html;
  };

  pages.about = function () {
    var A = C.about;
    var facts = [
      { k: 'На рынке', v: 'с ' + co.sinceYear + ' года' },
      { k: 'Реализовано объектов', v: String(co.objectsDone) },
      { k: 'Гарантия', v: co.guaranteeMonths + ' месяцев' },
      { k: 'Бригада', v: co.teamSize + ', прораб — владелец' },
      { k: 'Группа компаний', v: co.group }
    ];
    var html = '<div class="page-head"><div class="wrap"><h1 class="page-title">' + esc(A.title) + '</h1><p>' + esc(A.lead) + '</p></div></div>';
    html += '<section class="section"><div class="wrap about-grid"><div class="about-text">' + A.paragraphs.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
      '<dl class="spec spec-compact">' + facts.map(function (f) { return '<div class="spec-row"><dt>' + esc(f.k) + '</dt><dd>' + esc(f.v) + '</dd></div>'; }).join('') + '</dl></div>' +
      photo(A.teamPhoto, 'team-photo') + '</div></section>';
    html += videoBlock();
    html += '<section class="section section-alt"><div class="wrap"><div class="section-head"><h2>' + esc(A.docsTitle) + '</h2><p>' + esc(A.docsLead) + '</p></div>' +
      '<div class="docs" data-gallery>' + A.documents.map(function (d) {
        return '<div class="doc"><button class="g-item" type="button" aria-label="Открыть: ' + esc(d.title) + '">' + photo(d) + '</button><h3>' + esc(d.title) + '</h3></div>';
      }).join('') + '</div>' + estimateBtn('docs-btn') + '</div></section>';
    html += '<section class="section"><div class="wrap"><div class="section-head"><h2>' + esc(A.requisitesTitle) + '</h2></div>' + requisites() + '</div></section>';
    html += ctaBlock();
    return html;
  };

  function requisites() {
    var rows = [
      ['Полное наименование', co.name + ', в составе ' + co.group],
      ['ИНН / КПП', co.inn + ' / ' + co.kpp],
      ['ОГРН', co.ogrn],
      ['Дата регистрации', co.registered],
      ['Адрес', ct.address]
    ];
    return '<dl class="spec spec-compact">' + rows.map(function (r) { return '<div class="spec-row"><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
  }

  pages.contacts = function () {
    var K = C.contactsPage;
    var yandex = 'https://yandex.ru/maps/?text=' + encodeURIComponent(ct.address);
    var gis = 'https://2gis.ru/search/' + encodeURIComponent(ct.address);
    var list = '<ul class="contact-list">' +
      '<li><span class="k">Телефон</span><span class="v"><a href="' + telHref + '">' + esc(ct.phone) + '</a></span></li>' +
      (hasMax ? '<li><span class="k">Мессенджер</span><span class="v">' + maxLink('', 'Написать в Max').replace('class=""', '') + '</span></li>' : '') +
      '<li><span class="k">Почта</span><span class="v"><a href="mailto:' + esc(ct.email) + '">' + esc(ct.email) + '</a></span></li>' +
      '<li><span class="k">Офис</span><span class="v">' + esc(ct.address) + '</span><span>' + esc(ct.addressNote) + '</span></li>' +
      (ct.workHours ? '<li><span class="k">График работы</span><span class="v">' + esc(ct.workHours) + '</span></li>' : '') + '</ul>';
    var map = ct.mapEmbedUrl
      ? '<div class="map-box"><iframe src="' + esc(ct.mapEmbedUrl) + '" title="Карта: ' + esc(ct.address) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>'
      : '<div class="map-box"><div class="map-fallback"><strong>' + esc(ct.address) + '</strong>' +
        '<a class="btn btn-dark" href="' + yandex + '" target="_blank" rel="noopener">Открыть в Яндекс.Картах</a>' +
        '<a class="btn btn-ghost" href="' + gis + '" target="_blank" rel="noopener">Открыть в 2ГИС</a></div></div>';
    return '<div class="page-head"><div class="wrap"><h1 class="page-title">' + esc(K.title) + '</h1><p>' + esc(K.lead) + '</p></div></div>' +
      '<section class="section"><div class="wrap contacts-grid"><div>' + list + map + '</div>' +
      '<div class="form-card"><h2>' + esc(K.formTitle) + '</h2><p>' + esc(K.formLead) + '</p>' + formHtml('contact') + '</div></div></section>';
  };

  pages.privacy = function () {
    var R = C.privacy;
    return '<div class="page-head"><div class="wrap"><h1 class="page-title">' + esc(R.title) + '</h1></div></div>' +
      '<section class="section"><div class="wrap prose">' + R.paragraphs.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
      '<p><strong>' + esc(co.name) + '</strong>, ИНН ' + esc(co.inn) + ', ' + esc(ct.address) + ', ' + esc(ct.email) + '</p></div></section>';
  };

  /* ---------- Подвал, шапка, нижняя панель ---------- */
  function renderChrome() {
    $$('[data-brand]').forEach(function (n) { n.textContent = co.brand; });
    $$('[data-descriptor]').forEach(function (n) { n.textContent = co.descriptor; });
    $$('[data-phone-btn]').forEach(function (a) { a.href = telHref; a.textContent = ct.phone; });

    $('#nav-list').innerHTML = C.nav.map(function (n) {
      return '<li><a href="#' + esc(n.id) + '" data-nav="' + esc(n.id) + '">' + esc(n.label) + '</a></li>';
    }).join('');

    $('#footer').innerHTML = '<div class="wrap"><div class="foot-grid">' +
      '<div class="foot-brand"><a class="brand" href="#home"><img class="brand-mark" src="assets/mark-inverse.svg" alt="" width="46" height="46">' +
      '<span class="brand-text"><span class="brand-name">' + esc(co.brand) + '</span><span class="brand-sub">' + esc(co.descriptor) + '</span></span></a><p>' + esc(C.footer.text) + '</p></div>' +
      '<div><h2>Разделы</h2><ul>' + C.nav.map(function (n) { return '<li><a href="#' + esc(n.id) + '">' + esc(n.label) + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><h2>Контакты</h2><p><a href="' + telHref + '">' + esc(ct.phone) + '</a></p><p><a href="mailto:' + esc(ct.email) + '">' + esc(ct.email) + '</a></p><p>' + esc(ct.address) + '</p>' +
      (hasMax ? '<p>' + maxLink('', 'Написать в Max').replace('class=""', '') + '</p>' : '') + '</div>' +
      '<div><h2>Реквизиты</h2><p>' + esc(co.name) + '</p><p>ИНН ' + esc(co.inn) + ', КПП ' + esc(co.kpp) + '</p><p>ОГРН ' + esc(co.ogrn) + '</p><p><a href="#privacy">Политика обработки персональных данных</a></p></div>' +
      '</div><p class="foot-bottom">© ' + co.sinceYear + '–' + new Date().getFullYear() + ' ' + esc(co.name) + '. ' + esc(pr.disclaimer) + '</p></div>';

    $('#mobile-bar').innerHTML = callLink('btn btn-primary', 'Позвонить') +
      (hasMax ? maxLink('btn btn-ghost', 'Max') : '<a class="btn btn-ghost" href="#calc">Рассчитать</a>');

    /* Структурированная разметка организации находится в index.html.
       Не добавляем второй объект организации из JavaScript, чтобы не дублировать данные. */
  }

  /* ---------- Калькулятор ---------- */
  function bindCalc() {
    var area = $('#calc-area'), range = $('#calc-range');
    if (!area) return;
    var radios = $$('input[name="pack"]');
    function update() {
      var a = parseFloat(String(area.value).replace(',', '.'));
      var pk = findPkg(calcState.pkg);
      var valid = isFinite(a) && a >= pr.minArea;
      if (valid) calcState.area = a;
      $('#res-price').textContent = valid ? 'от\u00A0' + rub(total(a, pk)) : '—';
      $('#res-formula').textContent = valid ? num(a) + '\u00A0м² × ' + num(pr.perM2) + '\u00A0₽ × ' + coefText(pk.coef) : 'Минимальная площадь — ' + pr.minArea + '\u00A0м²';
      $('#res-m2').textContent = (pk.coef >= 1 ? 'от\u00A0' : '≈\u00A0') + rub(perM2(pk)) + ' за м², комплектация «' + pk.name + '»';
      radios.forEach(function (r) { r.closest('.pack').classList.toggle('is-checked', r.checked); });
    }
    area.addEventListener('input', function () {
      var a = parseFloat(String(area.value).replace(',', '.'));
      if (isFinite(a)) range.value = Math.min(Math.max(a, pr.minArea), 100);
      update();
    });
    range.addEventListener('input', function () { area.value = range.value; update(); });
    radios.forEach(function (r) { r.addEventListener('change', function () { if (r.checked) calcState.pkg = r.value; update(); }); });
    update();
  }
  function setCalcArea(a) {
    calcState.area = a;
    var el = $('#calc-area'), rg = $('#calc-range');
    if (el) { el.value = a; rg.value = Math.min(a, 100); el.dispatchEvent(new Event('input')); }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-area]') : null;
    if (a) setCalcArea(parseFloat(a.getAttribute('data-area')));
  });

  /* ---------- Просмотр фото ---------- */
  var lb = $('#lb'), lbImg = $('.lb-img', lb), lbCap = $('#lb-cap'), lbItems = [], lbIdx = 0, lbOpener = null;
  function lbShow(i) {
    lbIdx = (i + lbItems.length) % lbItems.length;
    lbImg.src = lbItems[lbIdx].src; lbImg.alt = lbItems[lbIdx].alt; lbCap.textContent = lbItems[lbIdx].alt;
    var many = lbItems.length > 1;
    $('.lb-prev', lb).hidden = !many; $('.lb-next', lb).hidden = !many;
  }
  function lbOpen(items, i, opener) {
    lbItems = items; lbOpener = opener; lb.hidden = false; document.documentElement.classList.add('no-scroll');
    lbShow(i); $('.lb-close', lb).focus();
  }
  function lbClose() {
    lb.hidden = true; lbImg.src = ''; document.documentElement.classList.remove('no-scroll');
    if (lbOpener) lbOpener.focus();
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.g-item') : null;
    if (!btn) return;
    var group = btn.closest('[data-gallery]');
    if (!group) return;
    var all = $$('.g-item', group).filter(function (b) { return !$('.photo.missing', b); });
    var items = all.map(function (b) { var im = $('img', b); return { src: im.getAttribute('src'), alt: im.getAttribute('alt') }; });
    var idx = all.indexOf(btn);
    if (idx < 0) return;                         // у этого фото нет файла — открывать нечего
    lbOpen(items, idx, btn);
  });
  $('.lb-close', lb).addEventListener('click', lbClose);
  $('.lb-prev', lb).addEventListener('click', function () { lbShow(lbIdx - 1); });
  $('.lb-next', lb).addEventListener('click', function () { lbShow(lbIdx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-stage')) lbClose(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) { if (e.key === 'Escape') closeMenu(); return; }
    if (e.key === 'Escape') lbClose();
    if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
    if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
  });
  var touchX = null;
  lbImg.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
  lbImg.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX; touchX = null;
    if (Math.abs(dx) > 50) lbShow(lbIdx + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------- Меню на телефоне ---------- */
  var burger = $('#burger'), nav = $('#nav');
  function closeMenu() { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('no-scroll'); }
  burger.addEventListener('click', function () {
    var open = !nav.classList.contains('open');
    nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('no-scroll', open);
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });

  /* ---------- Переходы между страницами (#services, #projects/office-13m ...) ---------- */
  var ids = C.nav.map(function (n) { return n.id; }).concat(['privacy']);
  var baseTitle = document.title, current = null;
  var pageTitles = {
    home: baseTitle,
    services: C.servicesPage.title + ' в Сочи — ' + co.brand,
    projects: C.projectsPage.title + ' — ' + co.brand,
    calc: C.calcPage.title + ' — ' + co.brand,
    about: C.about.title + ' — ' + co.brand,
    contacts: C.contactsPage.title + ' — ' + co.brand,
    privacy: C.privacy.title + ' — ' + co.brand
  };
  var pageDescriptions = {
    home: C.hero.lead,
    services: C.servicesPage.lead,
    projects: C.projectsPage.lead,
    calc: C.calcPage.lead,
    about: C.about.lead,
    contacts: C.contactsPage.lead,
    privacy: C.privacy.paragraphs.slice(0, 2).join(' ')
  };

  function setMeta(selector, attribute, key, value) {
    var node = document.head.querySelector(selector);
    if (!node) {
      node = document.createElement('meta');
      node.setAttribute(attribute, key);
      document.head.appendChild(node);
    }
    node.setAttribute('content', value);
  }

  function updatePageMetadata(id) {
    var title = pageTitles[id] || baseTitle;
    var description = String(pageDescriptions[id] || C.hero.lead).replace(/\s+/g, ' ').trim();
    if (description.length > 160) {
      description = description.slice(0, 157).replace(/\s+\S*$/, '') + '…';
    }
    document.title = title;
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  }

  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/');
    var id = ids.indexOf(parts[0]) >= 0 ? parts[0] : 'home';
    var sub = parts[1] || '';
    closeMenu();
    if (!lb.hidden) lbClose();
    if (id !== current) {
      $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
      current = id;
      updatePageMetadata(id);
      if (ymId && window.ym) window.ym(ymId, 'hit', location.pathname + location.hash);
    }
    $$('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var target = sub ? document.getElementById(id + '-' + sub) : null;
    if (target) { target.scrollIntoView(); }
    else { window.scrollTo(0, 0); }
  }

  /* ---------- Запуск ---------- */
  renderChrome();
  Object.keys(pages).forEach(function (id) { $('#page-' + id).innerHTML = pages[id](); });
  $$('.req-form').forEach(bindForm);
  bindCalc();
  window.addEventListener('hashchange', route);
  route();
})();