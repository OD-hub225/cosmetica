/* Cosmetica Care — interactions (no dependencies) */
(() => {
  'use strict';
  const doc = document.documentElement;
  const AR = doc.lang === 'ar';
  const WA = '249129994020';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const T = AR ? {
    hello: 'مرحباً كوزمتيكا 🤎 حابة أطلب:',
    ask: 'مرحباً كوزمتيكا 🤎 حابة أعرف أكتر عن: ',
    routine: 'مرحباً كوزمتيكا 🤎 دي المنتجات اللي اخترتها لروتيني، ممكن تساعدوني؟',
    fields: '\n\nالاسم:\nالمنطقة:',
    added: 'اتضافت لروتينك', view: 'عرض', removed: 'اتشالت من روتينك',
    remove: 'إزالة', dec: 'تقليل الكمية', inc: 'زيادة الكمية',
    concerns: 'مختار لـ'
  } : {
    hello: "Hello Cosmetica 🤎 I'd like to order:",
    ask: "Hello Cosmetica 🤎 I'd like to know more about: ",
    routine: 'Hello Cosmetica 🤎 These are the products I picked for my routine — can you help me?',
    fields: '\n\nName:\nArea:',
    added: 'Added to your routine', view: 'View', removed: 'Removed from your routine',
    remove: 'Remove', dec: 'Decrease quantity', inc: 'Increase quantity',
    concerns: 'Picked for'
  };
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  $$('a[data-wa]').forEach((a) => { a.href = waLink(a.dataset.wa); });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('[data-reveal], .split-line');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
    // safety net: never leave content hidden
    setTimeout(() => revealEls.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); }), 2500);
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Header + FAB + parallax + statement fill (one rAF loop) ---------- */
  const header = $('.header');
  const fab = $('.fab');
  const hero = $('.hero');
  const parallax = reduce ? [] : $$('[data-parallax]');
  const fills = $$('[data-fill]');
  let lastY = scrollY, ticking = false;

  function onFrame() {
    const y = scrollY;
    const heroH = hero ? hero.offsetHeight : 400;
    header.classList.toggle('is-solid', y > 30);
    const menuOpen = $('.mnav')?.open;
    header.classList.toggle('is-hidden', y > heroH && y > lastY + 2 && !menuOpen);
    if (y < lastY - 2 || y < heroH) header.classList.remove('is-hidden');
    fab?.classList.toggle('show', y > heroH * 0.6);
    lastY = y;

    const vh = innerHeight;
    parallax.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const speed = parseFloat(el.dataset.parallax) || 0.1;
      const offset = (r.top + r.height / 2 - vh / 2) * speed * -1;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
    fills.forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.92 - r.top) / (vh * 0.5)));
      el.style.setProperty('--p', (reduce ? 100 : p * 100).toFixed(1) + '%');
    });
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }, { passive: true });
  addEventListener('resize', onFrame);
  onFrame();

  /* ---------- Counters ---------- */
  const counters = $$('[data-count]');
  const runCount = (el) => {
    const end = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split('.')[1] || '').length;
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + end.toFixed(dec) + suf; return; }
    const t0 = performance.now(), dur = 1800;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const v = end * (1 - Math.pow(1 - k, 4));
      el.textContent = pre + v.toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } }), { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  } else counters.forEach(runCount);

  /* ---------- Dialog helpers (with exit animation) ---------- */
  const openDlg = (d) => { if (!d.open) { d.classList.remove('closing'); d.showModal(); } };
  const closeDlg = (d) => {
    if (!d.open) return;
    if (reduce) { d.close(); return; }
    d.classList.add('closing');
    d.addEventListener('animationend', () => { d.classList.remove('closing'); d.close(); }, { once: true });
  };
  $$('dialog').forEach((d) => {
    d.addEventListener('cancel', (e) => { e.preventDefault(); closeDlg(d); });
    d.addEventListener('click', (e) => { if (e.target === d) closeDlg(d); });
    $$('[data-close]', d).forEach((b) => b.addEventListener('click', () => closeDlg(d)));
  });

  /* ---------- Mobile nav ---------- */
  const mnav = $('.mnav');
  $('.menu-btn')?.addEventListener('click', () => openDlg(mnav));
  $$('.mnav nav a').forEach((a) => a.addEventListener('click', () => mnav.close()));

  /* ---------- Products ---------- */
  const cards = $$('.card[data-id]');
  const products = {};
  cards.forEach((c) => {
    products[c.dataset.id] = { id: c.dataset.id, name: c.dataset.name, img: c.dataset.img, card: c };
  });
  $$('[data-add]').forEach((b) => {
    const id = b.dataset.add;
    if (!products[id]) products[id] = { id, name: b.dataset.name, img: b.dataset.img };
  });

  /* ---------- Bag (routine) ---------- */
  const KEY = 'cosmetica-bag';
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) { bag = []; }
  bag = bag.filter((i) => products[i.id]);
  const bagDlg = $('.bag');
  const bagList = $('.bag-items');
  const bagEmpty = $('.bag-empty');
  const bagFoot = $('.bag-foot');
  const bagSend = $('[data-bag-send]');
  const counts = $$('.bag-count');

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch (_) {} };
  function renderBag() {
    const total = bag.reduce((n, i) => n + i.qty, 0);
    counts.forEach((c) => { c.textContent = total; c.classList.toggle('has', total > 0); });
    bagEmpty.hidden = total > 0;
    bagFoot.hidden = total === 0;
    bagList.innerHTML = '';
    bag.forEach((item) => {
      const p = products[item.id];
      const li = document.createElement('li');
      li.className = 'bag-item';
      li.innerHTML = `<img src="${p.img}" alt="" width="62" height="74" loading="lazy">
        <div><h4></h4><button type="button" class="rm">${T.remove}</button></div>
        <div class="qty"><button type="button" aria-label="${T.dec}" data-q="-1">−</button><output aria-live="polite">${item.qty}</output><button type="button" aria-label="${T.inc}" data-q="1">+</button></div>`;
      $('h4', li).textContent = p.name;
      $('.rm', li).addEventListener('click', () => { bag = bag.filter((b) => b.id !== item.id); save(); renderBag(); toast(T.removed); });
      $$('[data-q]', li).forEach((b) => b.addEventListener('click', () => {
        item.qty += +b.dataset.q;
        if (item.qty < 1) bag = bag.filter((x) => x.id !== item.id);
        save(); renderBag();
      }));
      bagList.appendChild(li);
    });
    const lines = bag.map((i) => `• ${products[i.id].name} × ${i.qty}`).join('\n');
    if (bagSend) bagSend.href = waLink(`${T.hello}\n${lines}${T.fields}`);
  }
  function addToBag(id, silent) {
    const found = bag.find((i) => i.id === id);
    if (found) found.qty += 1; else bag.push({ id, qty: 1 });
    save(); renderBag();
    counts.forEach((c) => { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); });
    if (!silent) toast(`${T.added} — ${products[id].name}`, true);
  }
  $$('[data-open-bag]').forEach((b) => b.addEventListener('click', () => openDlg(bagDlg)));
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (b) { e.preventDefault(); addToBag(b.dataset.add); }
  });
  renderBag();

  /* ---------- Toast ---------- */
  const toastEl = $('.toast');
  let toastTimer;
  function toast(msg, withView) {
    $('span', toastEl).textContent = msg;
    $('button', toastEl).hidden = !withView;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }
  $('button', toastEl).textContent = T.view;
  $('button', toastEl).addEventListener('click', () => { toastEl.classList.remove('show'); openDlg(bagDlg); });

  /* ---------- Product modal ---------- */
  const pm = $('.pmodal');
  function openProduct(card) {
    const tpl = $('template', card);
    $('.pm-media', pm).style.setProperty('--tint', getComputedStyle(card).getPropertyValue('--tint'));
    const img = $('.pm-media img', pm);
    img.src = card.dataset.imgLg || card.dataset.img;
    img.alt = $('.card-media img', card).alt;
    $('.card-line', pm).textContent = $('.card-line', card).textContent;
    $('h2', pm).textContent = card.dataset.name;
    $('.pm-content', pm).replaceChildren(tpl.content.cloneNode(true));
    const add = $('[data-pm-add]', pm);
    add.dataset.add = card.dataset.id;
    $('[data-pm-wa]', pm).href = waLink(T.ask + card.dataset.name);
    openDlg(pm);
  }
  cards.forEach((c) => {
    $$('[data-details]', c).forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); openProduct(c); }));
  });
  $('[data-pm-add]', pm)?.addEventListener('click', () => closeDlg(pm));

  /* ---------- Shop filters ---------- */
  const filterBtns = $$('.filter');
  function applyFilter(cat) {
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
    $$('.grid > .card').forEach((c) => {
      const cats = (c.dataset.cat || '').split(' ');
      const show = cat === 'all' || cats.includes(cat) || cats.includes('keep');
      c.classList.toggle('is-out', !show);
      if (show && !reduce) c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.22,.8,.2,1)' });
    });
  }
  filterBtns.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
  $$('[data-filter-link]').forEach((a) => a.addEventListener('click', () => applyFilter(a.dataset.filterLink)));

  /* ---------- Bundles (e.g. the Jorri ritual) ---------- */
  $$('[data-ritual]').forEach((b) => b.addEventListener('click', () => {
    b.dataset.ritual.split(' ').forEach((id) => products[id] && addToBag(id, true));
    toast(T.added, true);
  }));

  /* ---------- Routine finder ---------- */
  const concernBtns = $$('.concern');
  const result = $('.finder-result');
  function pickConcern(key, btn) {
    concernBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const tip = $(`[data-tip="${key}"]`);
    const ids = (btn.dataset.ids || '').split(' ').filter((id) => products[id]);
    const wrap = document.createElement('div');
    wrap.innerHTML = `<p class="finder-tip"></p><ul class="finder-list"></ul><div class="finder-actions"><a class="btn btn-accent" target="_blank" rel="noopener" data-r-wa></a><button type="button" class="btn btn-ghost-dark" data-r-all></button></div>`;
    $('.finder-tip', wrap).textContent = tip ? tip.textContent : '';
    ids.forEach((id, i) => {
      const p = products[id];
      const li = document.createElement('li');
      li.className = 'finder-item';
      li.style.animationDelay = (i * 0.08) + 's';
      const line = p.card ? $('.card-line', p.card).textContent : '';
      li.innerHTML = `<img src="${p.img}" alt="" width="64" height="76" loading="lazy"><div><h4></h4><p></p></div><button type="button" class="mini-add" aria-label=""><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg></button>`;
      $('h4', li).textContent = p.name;
      $('p', li).textContent = line;
      const add = $('.mini-add', li);
      add.dataset.add = id;
      add.setAttribute('aria-label', (AR ? 'أضيفي ' : 'Add ') + p.name);
      $('.finder-list', wrap).appendChild(li);
    });
    const waBtn = $('[data-r-wa]', wrap);
    waBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-wa"/></svg><span>${btn.dataset.waLabel}</span>`;
    waBtn.href = waLink(`${T.routine}\n(${T.concerns}: ${btn.textContent.trim()})\n${ids.map((id) => '• ' + products[id].name).join('\n')}${T.fields}`);
    const allBtn = $('[data-r-all]', wrap);
    allBtn.textContent = btn.dataset.allLabel;
    allBtn.addEventListener('click', () => { ids.forEach((id) => addToBag(id, true)); toast(T.added); openDlg(bagDlg); });
    result.replaceChildren(...wrap.childNodes);
    // highlight matches in the shop grid
    cards.forEach((c) => c.classList.toggle('is-match', ids.includes(c.dataset.id)));
  }
  concernBtns.forEach((b) => b.addEventListener('click', () => pickConcern(b.dataset.concern, b)));

  /* ---------- Serum story spotlight ---------- */
  const frame = $('.story-frame');
  const panels = $$('.panel');
  const steps = $$('.story-step i');
  if (frame && panels.length && 'IntersectionObserver' in window) {
    const pio = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        const i = panels.indexOf(e.target);
        panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
        steps.forEach((s, k) => s.classList.toggle('on', k === i));
        const [x, y] = e.target.dataset.spot.split(',');
        frame.style.setProperty('--sx', x + '%');
        frame.style.setProperty('--sy', y + '%');
        frame.classList.add('is-zoom');
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    panels.forEach((p) => pio.observe(p));
  } else panels.forEach((p) => p.classList.add('is-active'));

  /* ---------- Magnetic buttons (desktop) ---------- */
  if (fine && !reduce) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Year ---------- */
  $$('[data-year]').forEach((y) => { y.textContent = new Date().getFullYear(); });
})();
