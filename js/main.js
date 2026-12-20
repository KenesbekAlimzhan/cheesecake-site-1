/* =========================================================
   Cheesecake School — main.js
   Хореография: «Пружина» (back.out) + мазки кисти (Hanzi Writer)
   ========================================================= */
(() => {
  'use strict';

  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const hasGsap = !!window.gsap;
  const INK = '#2B2624', BERRY = '#D8254F', CRUST = '#FD8B58';
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* Загрузка данных иероглифов со своего сервера */
  const charDataLoader = (ch, onLoad, onError) => {
    if (window.HANZI && window.HANZI[ch]) { onLoad(window.HANZI[ch]); return; }
    fetch(`${document.documentElement.dataset.root || ''}data/hanzi/u${ch.codePointAt(0).toString(16)}.json`)
      .then((r) => r.json()).then(onLoad).catch(onError);
  };

  /* ---------------- Декоративный рендер (контент уже в HTML) ---------------- */
  const has = (sel) => !!document.querySelector(sel);
  if (/[?&]review/.test(location.search)) document.documentElement.classList.add('review');

  const cake = $('#cake');
  if (cake && S.layers) {
    const LAYER_H = 12, BASE = 13; // % высоты
    S.layers.forEach((l, i) => {
      const el = document.createElement('div');
      el.className = 'cake__layer';
      el.style.background = l.color;
      el.style.bottom = `${BASE + i * LAYER_H}%`;
      el.innerHTML = `${esc(l.lvl)}<em>${i === 0 ? 'основа' : ''}</em>`;
      cake.appendChild(el);
    });
    const top = document.createElement('div');
    top.className = 'cake__top';
    top.style.bottom = `${BASE + S.layers.length * LAYER_H - 1}%`;
    top.innerHTML = [12, 34, 58, 80].map((x, i) => `<i class="cake__drip" style="left:${x}%;height:${60 + (i % 2) * 50}%"></i>`).join('');
    cake.appendChild(top);
  }

  const dots = $('#dots');
  if (dots) {
    const chosen = new Set([23, 56, 87]);
    dots.innerHTML = Array.from({ length: 100 }, (_, i) => `<i${chosen.has(i) ? ' data-chosen' : ''}></i>`).join('');
  }

  /* ---------------- Шапка и меню ---------------- */
  const hdr = $('#hdr'), burger = $('#burger'), menu = $('#menu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && hasGsap && !reduce) gsap.from('.menu__in > *', { y: 50, opacity: 0, stagger: .05, duration: .7, ease: 'back.out(1.6)' });
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  let lastY = 0;
  const brandSvg = $('.brand__svg');
  const onScroll = (y) => {
    const anyOpen = $$('.nav__item.is-open').length;
    if (menu.hidden && !anyOpen) hdr.classList.toggle('is-hidden', y > 200 && y > lastY);
    hdr.classList.toggle('is-scrolled', y > 40);
    if (brandSvg && !reduce) brandSvg.style.setProperty('--rot', `${(y * .12) % 360}deg`);
    lastY = y;
  };

  /* Мега-панели и «капля» под пунктами меню */
  const nav = $('.nav'), blob = $('.nav__blob');
  const moveBlob = (el) => {
    if (!blob || !el) return;
    const n = $('.bar').getBoundingClientRect(), r = el.getBoundingClientRect();
    blob.style.width = r.width + 'px';
    blob.style.transform = `translateX(${r.left - n.left - 2.5}px)`;
    blob.style.opacity = 1;
  };
  const hideBlob = () => { if (blob && !$('.nav__item.is-open')) blob.style.opacity = 0; };
  const closeDrops = (except) => $$('.nav__item.is-open').forEach((it) => {
    if (it === except) return;
    it.classList.remove('is-open'); $('.nav__link', it).setAttribute('aria-expanded', 'false');
  });
  const openDrop = (it) => {
    closeDrops(it);
    it.classList.add('is-open'); $('.nav__link', it).setAttribute('aria-expanded', 'true');
    moveBlob($('.nav__link', it));
    if (hasGsap && !reduce) gsap.fromTo($$('.tile', it), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .03, ease: 'back.out(1.8)', overwrite: true });
  };
  if (nav) {
    $$('.nav__link', nav).forEach((l) => l.addEventListener('pointerenter', () => moveBlob(l)));
    nav.addEventListener('pointerleave', hideBlob);
    $$('.nav__item[data-drop]').forEach((it) => {
      const btn = $('.nav__link', it);
      let t;
      btn.addEventListener('click', () => (it.classList.contains('is-open') ? (closeDrops(), hideBlob()) : openDrop(it)));
      if (!touch) {
        it.addEventListener('pointerenter', () => { clearTimeout(t); t = setTimeout(() => openDrop(it), 90); });
        it.addEventListener('pointerleave', () => { clearTimeout(t); t = setTimeout(() => { it.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); hideBlob(); }, 220); });
      }
    });
    $$('.nav > .nav__link').forEach((l) => l.addEventListener('pointerenter', () => closeDrops()));
    document.addEventListener('click', (e) => { if (!e.target.closest('.nav')) { closeDrops(); hideBlob(); } });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrops(); hideBlob(); } });
    $$('.drop a').forEach((a) => a.addEventListener('click', () => { closeDrops(); hideBlob(); }));
  }

  /* ---------------- Игра «Угадайте иероглиф» ---------------- */
  const game = $('#game'), gOpts = $('#g-opts'), gHint = $('#g-hint'), gPict = $('#g-pict'),
        gChar = $('#g-char'), gRound = $('#g-round'), gFinal = $('#g-final'), gScore = $('#g-score');
  let writer = null, rounds = [], idx = 0, score = 0, busy = false;

  const writerSize = () => Math.max(160, Math.round(gChar.offsetWidth) || 260);
  const glyphFallback = (el, ch) => { el.innerHTML = `<span class="glyph-fb">${ch}</span>`; };
  const makeWriter = (ch) => {
    gChar.innerHTML = '';
    writer = HanziWriter.create(gChar, ch, {
      width: writerSize(), height: writerSize(), padding: 4,
      showOutline: false, showCharacter: false,
      strokeColor: INK, strokeAnimationSpeed: 1.3, delayBetweenStrokes: 110,
      charDataLoader
    });
  };
  const drawChar = (ch) => {
    if (!window.HanziWriter) { writer = null; glyphFallback(gChar, ch); return; }
    try {
      if (!writer || !gChar.querySelector('svg')) makeWriter(ch);
      Promise.resolve(writer.setCharacter(ch))
        .then(() => reduce ? writer.showCharacter() : writer.animateCharacter())
        .catch(() => { writer = null; glyphFallback(gChar, ch); });
    } catch (_) { writer = null; glyphFallback(gChar, ch); }
  };

  const showRound = () => {
    const r = rounds[idx];
    busy = false;
    gRound.textContent = idx + 1;
    gHint.textContent = '';
    gChar.setAttribute('aria-label', `Иероглиф ${r.c}`);
    gPict.innerHTML = r.pict;
    if (hasGsap) { gsap.set(gPict, { opacity: 0 }); gsap.set(gChar, { opacity: 1, scale: 1 }); }
    gOpts.innerHTML = r.opts.map((o) => `<button class="game__opt" type="button">${esc(o)}</button>`).join('');
    if (hasGsap && !reduce) gsap.from('.game__opt', { y: 24, opacity: 0, stagger: .07, duration: .6, ease: 'back.out(1.8)', delay: .3 });
    drawChar(r.c);
  };

  if (game) gOpts.addEventListener('click', (e) => {
    const b = e.target.closest('.game__opt');
    if (!b || busy) return;
    busy = true;
    const r = rounds[idx];
    const ok = b.textContent === r.right;
    if (ok) score++;
    $$('.game__opt', gOpts).forEach((x) => {
      x.disabled = true;
      if (x.textContent === r.right) x.classList.add('is-right');
      else if (x === b) x.classList.add('is-wrong');
    });
    gHint.textContent = (ok ? 'Верно! ' : `Это «${r.right}». `) + r.hint;

    if (hasGsap && !reduce) {
      const paths = $$('path,circle', gPict);
      paths.forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
      gsap.timeline()
        .to(gChar, { opacity: .14, scale: .92, duration: .5, ease: 'power2.out' })
        .to(gPict, { opacity: 1, duration: .2 }, '<')
        .to(paths, { strokeDashoffset: 0, duration: 1.1, stagger: .12, ease: 'power2.inOut' }, '<');
      if (ok) gsap.fromTo(b, { scale: .9 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.4)' });
      else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .6, ease: 'elastic.out(1,.25)' });
    } else {
      gChar.style.opacity = .14; gPict.style.opacity = 1;
    }

    setTimeout(() => {
      idx++;
      if (idx < rounds.length) showRound();
      else finish();
    }, 3600);
  });

  const finish = () => {
    game.classList.add('is-done');
    gFinal.hidden = false;
    gPict.innerHTML = '';
    if (hasGsap) gsap.set(gChar, { opacity: 1, scale: 1 }); else gChar.style.opacity = 1;
    gChar.setAttribute('aria-label', 'Иероглиф 好 — «хорошо»');
    drawChar('好');
    gScore.textContent = `好 — «хорошо»: ${score} из ${rounds.length} без словаря`;
    if (hasGsap && !reduce) gsap.from(gFinal.children, { y: 20, opacity: 0, stagger: .08, duration: .6, ease: 'back.out(1.6)' });
  };

  const startGame = (random) => {
    const pool = S.game.slice();
    rounds = random ? pool.sort(() => Math.random() - .5).slice(0, 3) : pool.slice(0, 3);
    idx = 0; score = 0;
    game.classList.remove('is-done');
    gFinal.hidden = true;
    showRound();
  };
  if (game) $('#g-again').addEventListener('click', () => startGame(true));

  /* ---------------- Большой иероглиф в шапке подстраницы ---------------- */
  const initArt = () => {
    if (!window.HanziWriter) return;
    $$('[data-hanzi]').forEach((box) => {
      const ch = box.dataset.hanzi, size = Math.max(160, box.offsetWidth || 320);
      box.innerHTML = '';
      try {
        const w = HanziWriter.create(box, ch, { width: size, height: size, padding: 8, showOutline: false, showCharacter: !!reduce, strokeColor: INK, strokeAnimationSpeed: 1.1, delayBetweenStrokes: 140, charDataLoader });
        if (!reduce) w.loopCharacterAnimation();
      } catch (_) { box.innerHTML = `<span class="glyph-fb">${ch}</span>`; }
    });
  };

  /* ---------------- Догадливость 木 → 林 → 森 ---------------- */
  const guessWriters = [];
  const initGuess = () => {
    if (!window.HanziWriter) return;
    $$('.guess__step').forEach((btn, i) => {
      const box = $(`#gc-${i}`);
      const size = Math.max(60, Math.round(box.offsetWidth) || 100);
      guessWriters[i] = HanziWriter.create(box, btn.dataset.c, {
        width: size, height: size, padding: 6, showOutline: true, outlineColor: '#E8E6EA',
        showCharacter: i === 0, strokeColor: INK, strokeAnimationSpeed: 2, delayBetweenStrokes: 60, charDataLoader
      });
      btn.addEventListener('click', () => {
        $$('.guess__step').forEach((b, j) => b.classList.toggle('is-on', j <= i));
        for (let j = 0; j <= i; j++) reduce ? guessWriters[j].showCharacter() : guessWriters[j].animateCharacter();
        for (let j = i + 1; j < 3; j++) guessWriters[j].hideCharacter();
      });
    });
  };

  /* ---------------- Форма заявки → api/lead.php → amoCRM ---------------- */
  const phone = $('#phone'), form = $('#lead-form'), err = $('#phone-err'), consent = $('#consent');
  const digits = (v) => v.replace(/\D/g, '');
  const formatPhone = (v) => {
    let d = digits(v);
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (d && !d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    const p = d.slice(1);
    let out = '+7';
    if (p.length) out += ' (' + p.slice(0, 3);
    if (p.length >= 3) out += ') ' + p.slice(3, 6);
    if (p.length >= 6) out += '-' + p.slice(6, 8);
    if (p.length >= 8) out += '-' + p.slice(8, 10);
    return out;
  };
  phone.addEventListener('input', () => { phone.value = digits(phone.value) ? formatPhone(phone.value) : ''; err.textContent = ''; });
  phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+7 ('; });
  phone.addEventListener('blur', () => { if (digits(phone.value).length <= 1) phone.value = ''; });

  const params = new URLSearchParams(location.search);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameEl = $('#name');
    if (nameEl && nameEl.value.trim().length < 2) { err.textContent = 'Напишите, как к вам обращаться'; nameEl.focus(); return; }
    if (digits(phone.value).length !== 11) { err.textContent = 'Введите номер полностью — 10 цифр после +7'; phone.focus(); return; }
    if (!consent.checked) { err.textContent = 'Нужно согласие на обработку персональных данных'; consent.focus(); return; }
    const btn = $('#lead-submit');
    btn.disabled = true; btn.textContent = 'Отправляем…';
    const payload = {
      name: ($('#name') || {}).value?.trim() || '',
      phone: '+' + digits(phone.value),
      direction: ($('#direction') || {}).value || '',
      ads_consent: $('#ads').checked,
      page: location.href,
      utm_source: params.get('utm_source') || '', utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '', utm_content: params.get('utm_content') || '',
      utm_term: params.get('utm_term') || '', yclid: params.get('yclid') || ''
    };
    try {
      const r = await fetch((document.documentElement.dataset.root || '') + 'api/lead.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error(r.status);
      $('#lead-ok').hidden = false;
      form.reset();
      if (window.ym && window.YM_ID) window.ym(window.YM_ID, 'reachGoal', 'lead');
    } catch (_) {
      err.textContent = 'Не получилось отправить заявку. Позвоните нам: +7 903 168-08-44';
    } finally {
      btn.disabled = false; btn.textContent = 'Записаться на пробный урок';
    }
  });

  /* ---------------- Преподаватели: стрелки ---------------- */
  const track = $('#t-track');
  const stepBy = (dir) => {
    const card = $('.tcard', track);
    track.scrollBy({ left: dir * (card.getBoundingClientRect().width + 20), behavior: reduce ? 'auto' : 'smooth' });
  };
  if (track) {
  $('#t-prev').addEventListener('click', () => stepBy(-1));
  $('#t-next').addEventListener('click', () => stepBy(1));
  track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') stepBy(1); if (e.key === 'ArrowLeft') stepBy(-1); });
  }

  /* ---------------- Липкая кнопка на телефоне ---------------- */
  const sticky = $('#sticky-cta');
  const heroEl = $('.hero, .sub-hero'), leadEl = $('#lead');
  let heroOut = false, leadIn = false;
  const syncSticky = () => sticky.classList.toggle('is-on', heroOut && !leadIn);
  new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; syncSticky(); }).observe(heroEl);
  new IntersectionObserver(([e]) => { leadIn = e.isIntersecting; syncSticky(); }, { threshold: .15 }).observe(leadEl);

  /* =========================================================
     ХОРЕОГРАФИЯ
     ========================================================= */
  const start = () => {
    if (game) startGame(false);
    initGuess();
    initArt();

    if (!hasGsap || reduce) {
      document.documentElement.classList.add('no-anim');
      $$('[data-chosen]').forEach((d) => d.classList.add('is-chosen'));
      if (has('#trial-brush path')) $('#trial-brush path').style.strokeDashoffset = 0;
      addEventListener('scroll', () => onScroll(scrollY), { passive: true });
      return;
    }

    gsap.registerPlugin(ScrollTrigger, SplitText);

    /* Плавный скролл только на устройствах с мышью */
    if (!touch && window.Lenis) {
      const lenis = new Lenis({ lerp: .1 });
      lenis.on('scroll', ({ scroll }) => { ScrollTrigger.update(); onScroll(scroll); });
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const t = $(id);
        if (!t) return;
        e.preventDefault();
        lenis.scrollTo(t, { offset: id === '#top' ? 0 : -20, duration: 1.4 });
      }));
    } else {
      addEventListener('scroll', () => onScroll(scrollY), { passive: true });
    }

    document.fonts.ready.then(() => {
      /* Заголовки: строки выезжают из-под маски */
      $$('[data-split]').forEach((h) => {
        gsap.set(h, { opacity: 1 });
        const split = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
        const inHero = h.closest('.hero');
        gsap.from(split.lines, {
          yPercent: 110, rotate: 3, duration: 1.1, stagger: .09, ease: 'expo.out',
          delay: inHero ? .15 : 0,
          scrollTrigger: inHero ? null : { trigger: h, start: 'top 85%', once: true }
        });
      });

      /* Остальное — подпрыгивает снизу */
      $$('[data-rise]').forEach((el) => {
        const inHero = el.closest('.hero');
        gsap.to(el, {
          opacity: 1, y: 0, duration: .9, ease: 'back.out(1.4)',
          delay: inHero ? .45 + [...el.parentNode.children].indexOf(el) * .08 : 0,
          scrollTrigger: inHero ? null : { trigger: el, start: 'top 90%', once: true }
        });
      });

      /* Игра влетает как стикер */
      if (game) gsap.from('#game', { y: 80, rotate: 6, opacity: 0, duration: 1.2, ease: 'back.out(1.5)', delay: .5 });
      if (game) gsap.to('#game', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      /* Направления: строки по очереди */
      $$('.dirs__list').forEach((list) => gsap.from($$('.dir', list), { y: 60, opacity: 0, duration: .9, stagger: .12, ease: 'back.out(1.3)', scrollTrigger: { trigger: list, start: 'top 85%', once: true } }));
      if (has('.topics__list')) gsap.from('.topics__list li', { y: 40, opacity: 0, rotate: (i) => (i % 2 ? 2 : -2), duration: .8, stagger: .07, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.topics__list', start: 'top 85%', once: true } });
      if (has('.sub-art')) gsap.from('.sub-art', { scale: .6, rotate: -8, opacity: 0, duration: 1.3, ease: 'back.out(1.6)', delay: .3 });
      if (has('.sub-facts')) gsap.from('.sub-facts > div', { y: 30, opacity: 0, duration: .8, stagger: .1, ease: 'back.out(1.8)', delay: .8 });

      /* Слои HSK: торт собирается при прокрутке (десктоп) */
      const mm = gsap.matchMedia();
      if (cake) mm.add('(min-width: 901px)', () => {
        const layers = $$('.cake__layer');
        const lvl = $('#l-lvl'), txt = $('#l-txt');
        gsap.set(layers, { y: -window.innerHeight * .8, opacity: 0 });
        gsap.set('.cake__top', { y: -window.innerHeight * .8, opacity: 0 });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: '.layers__pin', start: 'top top', end: '+=' + window.innerHeight * 2.2, pin: true, scrub: .6,
            onUpdate: (self) => {
              const i = Math.min(S.layers.length - 1, Math.floor(self.progress * S.layers.length * 1.02));
              if (lvl.dataset.i !== String(i)) {
                lvl.dataset.i = i;
                lvl.textContent = S.layers[i].lvl;
                txt.textContent = S.layers[i].txt;
                gsap.fromTo([lvl, txt], { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .05, ease: 'back.out(2)' });
              }
            }
          }
        });
        layers.forEach((l, i) => tl.to(l, { y: 0, opacity: 1, duration: 1, ease: 'bounce.out' }, i));
        tl.to('.cake__top', { y: 0, opacity: 1, duration: 1, ease: 'bounce.out' }, layers.length - .2);
        tl.from('.cake__drip', { scaleY: 0, transformOrigin: 'top', duration: .8, stagger: .1, ease: 'power2.out' });
        return () => gsap.set([...layers, '.cake__top'], { clearProps: 'all' });
      });
      if (cake) mm.add('(max-width: 900px)', () => {
        gsap.from('#layers-list li', { x: (i) => (i % 2 ? 40 : -40), opacity: 0, duration: .8, stagger: .08, ease: 'back.out(1.5)', scrollTrigger: { trigger: '#layers-list', start: 'top 85%', once: true } });
      });

      /* Методика: карточки и счётчик */
      if (has('.method__grid')) gsap.from('.method__grid > *', { y: 70, opacity: 0, rotate: (i) => [-2, 2, 0][i], duration: 1, stagger: .12, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.method__grid', start: 'top 85%', once: true } });
      const cnt = $('[data-count]');
      const obj = { v: 0 };
      if (cnt) gsap.to(obj, { v: +cnt.dataset.count, duration: 2.2, ease: 'power3.out', onUpdate: () => { cnt.textContent = Math.round(obj.v).toLocaleString('ru-RU'); }, scrollTrigger: { trigger: '.big-num', start: 'top 85%', once: true } });

      /* Шифры: слова «расшифровываются» */
      const glyphs = '你好学中文木林森山人火日口';
      $$('[data-scramble]').forEach((li, i) => {
        const word = li.textContent;
        ScrollTrigger.create({
          trigger: li, start: 'top 90%', once: true,
          onEnter: () => {
            let f = 0; const total = 18 + i * 3;
            const tick = () => {
              f++;
              li.textContent = word.split('').map((ch, k) => (k < (f / total) * word.length ? ch : glyphs[(Math.random() * glyphs.length) | 0])).join('');
              if (f < total) requestAnimationFrame(tick); else li.textContent = word;
            };
            tick();
          }
        });
      });

      /* 3 из 100: 97 гаснут, 3 остаются */
      if (dots) {
      const allDots = $$('#dots i'), rest = allDots.filter((d) => !d.hasAttribute('data-chosen')), win = $$('#dots [data-chosen]');
      gsap.timeline({ scrollTrigger: { trigger: '#dots', start: 'top 75%', end: 'bottom 40%', scrub: .8 } })
        .from(allDots, { scale: 0, duration: .4, stagger: { each: .004, from: 'random' }, ease: 'back.out(2)' })
        .to(rest, { scale: .45, opacity: .16, duration: .5, stagger: { each: .004, from: 'random' } })
        .to(win, { backgroundColor: BERRY, scale: 1.35, duration: .4, ease: 'back.out(3)' });
      }

      /* Преподаватели въезжают веером */
      if (track) gsap.from('.tcard', { x: 120, rotate: 4, opacity: 0, duration: 1, stagger: .1, ease: 'back.out(1.3)', scrollTrigger: { trigger: '#t-track', start: 'top 85%', once: true } });

      /* Платформа: окно наклоняется, графики растут */
      if (has('#device')) {
      gsap.from('#device', { y: 80, rotate: -3, opacity: 0, duration: 1.2, ease: 'back.out(1.3)', scrollTrigger: { trigger: '#device', start: 'top 85%', once: true } });
      gsap.from('.device__bars i', { scaleY: 0, duration: .9, stagger: .08, ease: 'back.out(2)', scrollTrigger: { trigger: '#device', start: 'top 70%', once: true } });
      gsap.from('.device__side > *', { x: 40, opacity: 0, duration: .7, stagger: .12, ease: 'back.out(1.6)', scrollTrigger: { trigger: '#device', start: 'top 70%', once: true } });
      }

      /* Пробный урок: мазок кисти рисуется скроллом */
      const brush = $('#trial-brush path');
      if (brush) {
      const L = brush.getTotalLength();
      gsap.set(brush, { strokeDasharray: L, strokeDashoffset: L });
      gsap.to(brush, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.trial__path', start: 'top 80%', end: 'bottom 50%', scrub: .6 } });
      }
      if (has('.trial__steps')) gsap.from('.trial__steps li', { y: 40, opacity: 0, duration: .8, stagger: .12, ease: 'back.out(1.7)', scrollTrigger: { trigger: '.trial__steps', start: 'top 85%', once: true } });

      /* Тарифы */
      if (has('.plan')) gsap.from('.plan', { y: 80, opacity: 0, rotate: (i) => [-3, 0, 3][i % 3], duration: 1, stagger: .12, ease: 'back.out(1.4)', scrollTrigger: { trigger: '#plans', start: 'top 85%', once: true } });
      if (has('.rev')) gsap.from('.rev', { y: 50, opacity: 0, duration: .8, stagger: .1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '#reviews-grid', start: 'top 85%', once: true } });

      /* Форма и подвал */
      if (has('.form')) gsap.from('.form', { y: 80, rotate: 3, opacity: 0, duration: 1.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.form', start: 'top 85%', once: true } });
      gsap.from('.ftr__big', { yPercent: 60, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.ftr', start: 'top 85%', once: true } });

      /* Магнитные кнопки (только мышь) */
      if (!touch) {
        $$('.hero .btn, .lead .btn, .bar__cta').forEach((b) => {
          const xTo = gsap.quickTo(b, 'x', { duration: .6, ease: 'elastic.out(1,.4)' });
          const yTo = gsap.quickTo(b, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
          b.addEventListener('pointermove', (e) => {
            const r = b.getBoundingClientRect();
            xTo((e.clientX - r.left - r.width / 2) * .25);
            yTo((e.clientY - r.top - r.height / 2) * .35);
          });
          b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
        });
      }

      ScrollTrigger.refresh();
    });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
