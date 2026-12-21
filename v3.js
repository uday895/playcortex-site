/* PlayCortex v3 — shared behaviour */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* header: scrolled state, dropdowns, mobile menu */
const hd = $('.hd');
const onS = () => hd && hd.classList.toggle('sc', scrollY > 30);
addEventListener('scroll', onS, { passive: true }); onS();
$$('.dd').forEach(d => {
  const b = $('button', d);
  b.addEventListener('click', e => { e.stopPropagation(); const o = !d.classList.contains('open'); $$('.dd.open').forEach(x => x.classList.remove('open')); d.classList.toggle('open', o); b.setAttribute('aria-expanded', o); });
});
document.addEventListener('click', e => { if (!e.target.closest('.dd')) $$('.dd.open').forEach(x => x.classList.remove('open')); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.dd.open').forEach(x => x.classList.remove('open')); closeVid(); document.body.classList.remove('mopen'); } });
const bg = $('.burger');
if (bg) bg.addEventListener('click', () => { const o = document.body.classList.toggle('mopen'); bg.setAttribute('aria-expanded', o); });

/* reveal on scroll */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(el => io.observe(el));

/* count-up numbers */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), t0 = performance.now(), D = RM ? 0 : 1400;
  const f = t => { const p = D ? Math.min(1, (t - t0) / D) : 1, v = to * (1 - Math.pow(1 - p, 3)); el.textContent = v.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}), { threshold: .4 });
$$('[data-to]').forEach(el => cio.observe(el));

/* bars */
const bio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $$('.bar i', e.target).forEach(i => i.style.setProperty('--s', 1)); } }), { threshold: .2 });
$$('.board').forEach(b => bio.observe(b));

/* tabs (generic): [data-tabs] container with buttons[data-i] and panels .tp[data-i] */
$$('[data-tabs]').forEach(w => {
  const bs = $$('[data-i]', $(w.dataset.tabs === 'self' ? '.tabs' : w.dataset.tabs, w) || w).filter(b => b.tagName === 'BUTTON');
  const ps = $$('.tp', w);
  bs.forEach(b => b.addEventListener('click', () => {
    bs.forEach(x => x.classList.toggle('on', x === b));
    ps.forEach(p => p.classList.toggle('on', p.dataset.i === b.dataset.i));
    $$('.bar i', w).forEach(i => { i.style.setProperty('--s', 0); requestAnimationFrame(() => requestAnimationFrame(() => i.style.setProperty('--s', 1))); });
  }));
});

/* carousel pager */
$$('[data-car]').forEach(w => {
  const c = $('.car', w), n = $('.pg-n', w), cards = $$('.lc', c);
  const step = () => cards[0].getBoundingClientRect().width + 20;
  const upd = () => { const i = Math.round(c.scrollLeft / step()); if (n) n.textContent = String(Math.min(cards.length, i + 1)).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0'); };
  $('.pg-p', w).addEventListener('click', () => c.scrollBy({ left: -step(), behavior: 'smooth' }));
  $('.pg-x', w).addEventListener('click', () => c.scrollBy({ left: step(), behavior: 'smooth' }));
  c.addEventListener('scroll', upd, { passive: true }); upd();
});

/* video modal */
const vm = $('.vm');
function closeVid() { if (!vm) return; const v = $('video', vm); v.pause(); vm.classList.remove('on'); }
$$('[data-video]').forEach(b => b.addEventListener('click', () => {
  const v = $('video', vm), src = new URL(b.dataset.video, location.href).href;
  if (v.src !== src) { v.src = src; if (b.dataset.poster) v.poster = b.dataset.poster; }
  vm.classList.add('on'); v.play().catch(() => {});
}));
if (vm) { $('button', vm).addEventListener('click', closeVid); vm.addEventListener('click', e => { if (e.target === vm) closeVid(); }); }

/* report bank filter */
const rb = $('#rbank');
if (rb) $$('[data-rf]').forEach(b => b.addEventListener('click', () => { $$('[data-rf]').forEach(x => x.classList.toggle('on', x === b)); $$('.rbk', rb).forEach(c => { c.hidden = b.dataset.rf !== 'all' && c.dataset.k !== b.dataset.rf; }); }));

/* Report bank: details form first (once per browser), then the full list opens on the page; reports open in an on-page viewer */
(() => {
  const bank = $('#rbank'); if (!bank) return;
  const gate = $('.rg'), f = $('.rgf'), sub = f && $('[type=submit]', f), vw = $('.rvw');
  const KEY = 'pc_reports_access';
  const has = () => { try { return localStorage.getItem(KEY) === '1'; } catch (x) { return false; } };
  const lock = on => document.documentElement.classList.toggle('wl-lock', on);
  const step = ok => { $$('.wl-st', gate).forEach(s => s.classList.toggle('on', s.classList.contains('rg-ok') === ok)); };
  const openGate = () => { step(false); gate.classList.add('on'); gate.setAttribute('aria-hidden', 'false'); lock(true); setTimeout(() => $('input', f).focus({ preventScroll: true }), 300); };
  const closeGate = () => { gate.classList.remove('on'); gate.setAttribute('aria-hidden', 'true'); lock(false); };
  const reveal = () => { bank.hidden = false; const m = $('#rb-more'); if (m) m.parentElement.remove(); bank.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const view = b => {
    const id = b.dataset.rep, n = +b.dataset.pages;
    $('.rvw-bar b', vw).textContent = $('b', b).textContent;
    $('.rvw-pages', vw).innerHTML = Array.from({ length: n }, (_, i) => '<img src="/assets/reports/' + id + '/p' + (i + 1) + '.jpg" alt="Page ' + (i + 1) + '">').join('');
    $('.rvw-pages', vw).scrollTop = 0;
    vw.classList.add('on'); vw.setAttribute('aria-hidden', 'false'); lock(true);
  };
  const closeView = () => { vw.classList.remove('on'); vw.setAttribute('aria-hidden', 'true'); lock(false); };
  $$('[data-rb-open]').forEach(b => b.addEventListener('click', () => { if (has()) reveal(); else openGate(); }));
  bank.addEventListener('click', e => { const b = e.target.closest('.rbk'); if (!b) return; if (has()) view(b); else openGate(); });
  const valid = () => !!f.name.value.trim() && /^\S+@\S+\.\S+$/.test(f.email.value) && f.phone.value.replace(/\D/g, '').length >= 10;
  f.addEventListener('input', () => { sub.disabled = !valid(); });
  f.addEventListener('submit', e => {
    e.preventDefault(); if (!valid()) return;
    const d = Object.fromEntries(new FormData(f));
    const row = { role: d.role, name: d.name.slice(0, 80), number: "'+91 " + d.phone, topic: [d.email, 'Report access'].join(' · '), page: location.hostname + location.pathname };
    try { fetch(PC_SHEET_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(row) }).catch(() => {}); } catch (x) {}
    try { localStorage.setItem(KEY, '1'); } catch (x) {}
    step(true);
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-rg-go]')) { closeGate(); reveal(); return; }
    if (e.target.closest('[data-rg-x]')) { const ok = $('.rg-ok', gate).classList.contains('on'); closeGate(); if (ok) reveal(); }
    if (e.target.closest('[data-rvw-x]') || e.target === vw) closeView();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeGate(); closeView(); } });
})();

/* story filters + load more */
const sg = $('#stories-grid');
if (sg) {
  const items = $$('.stc', sg); let lim = 12, f = 'all';
  const draw = () => { let n = 0; items.forEach(it => { const ok = f === 'all' || it.dataset.k === f; const show = ok && n < lim; if (ok) n++; it.hidden = !show; }); const m = $('#more'); if (m) m.hidden = n <= lim; };
  $$('.filt button').forEach(b => b.addEventListener('click', () => { $$('.filt button').forEach(x => x.classList.toggle('on', x === b)); f = b.dataset.f; lim = 12; draw(); }));
  const m = $('#more'); if (m) m.addEventListener('click', () => { lim += 12; draw(); });
  draw();
}

/* ---------- KRU scenario timeline (real app screens) ---------- */
const scn = $('.scn');
if (scn) {
  const S = JSON.parse($('#scn-data').textContent);
  const btns = $$('.tl button', scn), stage = $('.stage', scn), phones = $$('.scr-set .phone', scn), txt = $('.sc-txt', scn);
  let cur = 0, timer, vis = false, started = false;
  function show(i) {
    cur = i; clearTimeout(timer);
    btns.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
    phones.forEach((p, j) => p.classList.toggle('on', j === i));
    stage.dataset.c = S[i].c;
    txt.style.opacity = 0;
    setTimeout(() => { $('.chip b', txt).textContent = S[i].who; $('h3', txt).textContent = S[i].h; $('p', txt).innerHTML = S[i].p; txt.style.opacity = 1; }, RM ? 0 : 180);
    if (!RM) timer = setTimeout(() => { if (vis) show((cur + 1) % S.length); }, 6000);
  }
  new IntersectionObserver(es => es.forEach(e => { const was = vis; vis = e.isIntersecting; if (vis && !started) { started = true; show(0); } else if (vis && !was) show(cur); }), { threshold: .3 }).observe(scn);
  btns.forEach((b, j) => b.addEventListener('click', () => show(j)));
}

/* browser window tabs: [data-btabs] with .btabs buttons and .browser-v imgs */
$$('[data-btabs]').forEach(w => {
  const bs = $$('.btabs button', w), ims = $$('.browser-v img', w), cap = $('.browser-b span', w);
  const pick = i => {
    bs.forEach((b, j) => b.classList.toggle('on', j === i));
    ims.forEach((m, j) => { if (j === i && m.dataset.src) { m.src = m.dataset.src; m.removeAttribute('data-src'); } m.classList.toggle('on', j === i); });
    if (cap) cap.textContent = bs[i].dataset.cap || '';
  };
  bs.forEach((b, i) => b.addEventListener('click', () => pick(i)));
});

/* static KRU windows that play once when visible: .kw[data-chat] */
$$('.kw[data-chat]').forEach(w => {
  const msgs = $$('.msg', w);
  const run = () => msgs.forEach((m, i) => setTimeout(() => { m.classList.add('in'); $$('.sl .tr i', m).forEach(x => x.style.width = x.dataset.v); }, RM ? 0 : 350 + i * 750));
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { run(); o.disconnect(); } }), { threshold: .35 }).observe(w);
});

/* FAQ: one open at a time */
$$('.faq details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('.faq details').forEach(x => { if (x !== d) x.open = false; }); }));

/* "Ask KRU" box → waitlist (message carried in sessionStorage, never the URL) */
const ask = $('.ask form');
if (ask) {
  const ta = $('textarea', ask);
  $$('.sugg button').forEach(b => b.addEventListener('click', () => { ta.value = b.textContent; ta.focus(); }));
  ask.addEventListener('submit', e => { e.preventDefault(); try { sessionStorage.setItem('kru_ask', ta.value.trim()); } catch (x) {} location.href = ask.getAttribute('action'); });
}

const PC_SHEET_URL = 'https://script.google.com/macros/s/AKfycbxKrHTl3pDPZwBhFLbrFvARP-10PgIYSAayVOHdaK-twtHeCE047bX54yzx-e024g/exec'; window.PC_SHEET_URL = PC_SHEET_URL;
/* Neko-style: thin bar on top + "Join the waitlist" opens a stepped side panel */
(() => {
  const HI = document.documentElement.lang === 'hi', onWL = /\/waitlist/.test(location.pathname), P = HI ? '/hi' : '';
  const t = HI ? { bar: '<b>KRU by PlayCortex</b> जल्द आ रहा है।', join: 'वेटलिस्ट से जुड़ें', back: 'पीछे', close: 'बंद करें',
      meta: 'जल्द आ रहा है <i>|</i> अकादमियों और कोचों के ज़रिए',
      lead: 'खेल में आपका रोज़ का साथी। शरीर, मन और खाने के लिए असली एक्सपर्ट्स और AI, एथलीटों के लिए बना।',
      s2t: 'आपके बारे में', s2h: 'आप कौन हैं?', s2p: 'वह चुनें जो आपके बारे में सबसे सही हो।',
      roles: [['An athlete', 'एथलीट', 'मैं खुद खेलता/खेलती हूँ', 'trophy'], ['A parent or guardian', 'पेरेंट या अभिभावक', 'मेरा बच्चा खेलता है', 'calm'], ['A coach', 'कोच', 'मैं एथलीटों को ट्रेन करता/करती हूँ', 'checklist'], ['An academy or team', 'अकादमी या टीम', 'हमारे पास कई एथलीट हैं', 'podium']],
      s3t: 'संपर्क जानकारी', s3h: 'अपनी जानकारी दें', s3p: 'आपकी बारी आने पर हम आपसे संपर्क करेंगे।',
      fn: 'पहला नाम', ln: 'उपनाम', em: 'ईमेल', ph: 'WhatsApp नंबर', sp: 'खेल', city: 'आपका शहर', heard: 'आपने हमारे बारे में कहाँ सुना?', pick: 'चुनें',
      hear: ['Instagram', 'LinkedIn', 'किसी दोस्त से', 'मेरे कोच या अकादमी से', 'कहीं और'],
      legal: 'आगे बढ़कर आप हमारी <a href="' + P + '/privacy">प्राइवेसी पॉलिसी</a> और <a href="' + P + '/terms">शर्तों</a> से सहमत होते हैं। अगर आपकी उम्र 18 से कम है, तो माता-पिता या अभिभावक की सहमति ज़रूरी है।',
      go: 'आगे बढ़ें', ok: 'आप लिस्ट में हैं।', okp: 'हम छोटे ग्रुप्स में जोड़ते हैं, और आपकी बारी आने पर WhatsApp या ईमेल पर संपर्क करेंगे।', done: 'हो गया' }
    : { bar: '<b>KRU by PlayCortex</b> is coming soon.', join: 'Join the waitlist', back: 'Back', close: 'Close',
      meta: 'Coming soon <i>|</i> Through academies and coaches',
      lead: 'Your everyday companion for sport. Real experts and AI for body, mind and nutrition, built for athletes.',
      s2t: 'About you', s2h: 'Who are you?', s2p: 'Pick the one that fits you best.',
      roles: [['An athlete', 'An athlete', 'I play the sport myself', 'trophy'], ['A parent or guardian', 'A parent or guardian', 'My child plays a sport', 'calm'], ['A coach', 'A coach', 'I train athletes', 'checklist'], ['An academy or team', 'An academy or team', 'We have many athletes', 'podium']],
      s3t: 'Contact details', s3h: 'Add your contact details', s3p: 'We will contact you when it is your turn.',
      fn: 'First name', ln: 'Last name', em: 'Email', ph: 'WhatsApp number', sp: 'Sport', city: 'Your city', heard: 'How did you hear about us?', pick: 'Click to select',
      hear: ['Instagram', 'LinkedIn', 'A friend', 'My coach or academy', 'Somewhere else'],
      legal: 'By continuing you agree to our <a href="' + P + '/privacy">privacy policy</a> and <a href="' + P + '/terms">terms</a>. If you are under 18, a parent or guardian must agree first.',
      go: 'Continue', ok: "You're on the list.", okp: 'We onboard in small groups and will reach out on WhatsApp or email when it is your turn.', done: 'Done' };
  const bar = document.createElement('div'); bar.className = 'abar';
  bar.innerHTML = '<div class="w abar-in"><span>' + t.bar + '</span><a href="' + P + '/waitlist">' + t.join + '</a></div>';
  document.body.prepend(bar);
  if (onWL) return;
  const arrow = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';
  const backI = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M16 10H4M9 5l-5 5 5 5"/></svg>';
  const fld = (n, l, ty, req, ac) => '<label class="wf"><input name="' + n + '" type="' + ty + '" placeholder=" "' + (req ? ' required' : '') + (ac ? ' autocomplete="' + ac + '"' : '') + '><span>' + l + '</span></label>';
  const wl = document.createElement('div'); wl.className = 'wl'; wl.setAttribute('aria-hidden', 'true');
  wl.innerHTML = '<div class="wl-bg" data-wl-x></div><aside class="wl-p" role="dialog" aria-modal="true" aria-label="' + t.join + '">'
   + '<section class="wl-st on" data-st="1">'
   + '<div class="wl-hero"><div class="wl-bar"><button type="button" class="wl-ic" data-wl-x aria-label="' + t.close + '">×</button><span>' + t.join + '</span></div></div>'
   + '<div class="wl-b"><h2>KRU</h2><p class="wl-meta">' + t.meta + '</p><p class="wl-l">' + t.lead + '</p></div>'
   + '<div class="wl-f"><button type="button" class="wl-go" data-go="2">' + t.join + ' ' + arrow + '</button></div></section>'
   + '<section class="wl-st" data-st="2">'
   + '<div class="wl-bar"><button type="button" class="wl-ic" data-go="1" aria-label="' + t.back + '">' + backI + '</button><span>' + t.s2t + '</span></div>'
   + '<div class="wl-b"><h2>' + t.s2h + '</h2><p class="wl-l">' + t.s2p + '</p><div class="wl-rows">'
   + t.roles.map(r => '<button type="button" class="wl-row" data-role="' + r[0] + '"><span><b>' + r[1] + '</b></span>' + arrow + '</button>').join('')
   + '</div></div></section>'
   + '<section class="wl-st" data-st="3">'
   + '<div class="wl-bar"><button type="button" class="wl-ic" data-go="2" aria-label="' + t.back + '">' + backI + '</button><span>' + t.s3t + '</span></div>'
   + '<form class="wlf" novalidate><div class="wl-b"><h2>' + t.s3h + '</h2><p class="wl-l">' + t.s3p + '</p>'
   + fld('first', t.fn, 'text', true, 'given-name') + fld('last', t.ln, 'text', false, 'family-name') + fld('email', t.em, 'email', true, 'email')
   + '<label class="wf wf-ph"><em>+91</em><input name="phone" type="tel" placeholder=" " required autocomplete="tel-national"><span>' + t.ph + '</span></label>'
   + fld('sport', t.sp, 'text', false, '') + fld('city', t.city, 'text', false, 'address-level2')
   + '<label class="wf-sel"><small>' + t.heard + '</small><select name="heard"><option value="">' + t.pick + '</option>' + t.hear.map(h => '<option>' + h + '</option>').join('') + '</select></label>'
   + '<p class="wl-legal">' + t.legal + '</p></div>'
   + '<div class="wl-f"><button type="submit" class="wl-go" disabled>' + t.go + ' ' + arrow + '</button></div></form></section>'
   + '<section class="wl-st" data-st="4">'
   + '<div class="wl-bar"><button type="button" class="wl-ic" data-wl-x aria-label="' + t.close + '">×</button><span></span></div>'
   + '<div class="wl-b wl-ok"><img src="/assets/kru/orbs/celebrate.webp" alt=""><h2>' + t.ok + '</h2><p class="wl-l">' + t.okp + '</p></div>'
   + '<div class="wl-f"><button type="button" class="wl-go" data-wl-x>' + t.done + '</button></div></section></aside>';
  document.body.appendChild(wl);
  const p = $('.wl-p', wl), f = $('.wlf', wl), sub = $('[type=submit]', f); let role = '';
  const go = n => { $$('.wl-st', wl).forEach(s => s.classList.toggle('on', s.dataset.st == n)); p.scrollTop = 0; if (n == 3) setTimeout(() => $('input', f).focus({ preventScroll: true }), 300); };
  const valid = () => !!f.first.value.trim() && /^\S+@\S+\.\S+$/.test(f.email.value) && f.phone.value.replace(/\D/g, '').length >= 10;
  f.addEventListener('input', () => { sub.disabled = !valid(); });
  const open = () => { go(1); wl.classList.add('on'); wl.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('wl-lock'); };
  const close = () => { wl.classList.remove('on'); wl.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('wl-lock'); };
  $$('.wl-row', wl).forEach(b => b.addEventListener('click', () => { role = b.dataset.role; go(3); }));
  f.addEventListener('submit', e => {
    e.preventDefault(); if (!valid()) return;
    const d = Object.fromEntries(new FormData(f));
    const row = { role: role, name: [d.first, d.last].filter(Boolean).join(' ').slice(0, 80), number: "'+91 " + d.phone,
      topic: [d.email, 'PlayCortex waitlist', d.sport && 'Sport: ' + d.sport, d.city && 'City: ' + d.city, d.heard && 'Heard via: ' + d.heard].filter(Boolean).join(' · '),
      page: location.hostname + location.pathname };
    try { fetch(PC_SHEET_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(row) }).catch(() => {}); } catch (x) {}
    f.reset(); sub.disabled = true; go(4);
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (a && /^\/(hi\/)?waitlist\/?$/.test(a.getAttribute('href')) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); document.body.classList.remove('mopen'); open(); return; }
    const g = e.target.closest('[data-go]'); if (g && wl.contains(g)) { go(g.dataset.go); return; }
    if (e.target.closest('[data-wl-x]')) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

/* forms → same Google Sheet endpoint as the live site */
$$('form.form').forEach(f => {
  const q = new URLSearchParams(location.search), sel = $('select[name=role]', f);
  if (sel && q.get('topic') === 'demo') sel.value = 'An academy, team or coach interested in KRU';
  if (sel && q.get('topic') === 'join') sel.value = "I'd like to join the team";
  if (sel && q.get('topic') === 'story') sel.value = "I'd like to share my story";
  const msg = $('textarea[name=message]', f); try { const a = sessionStorage.getItem('kru_ask'); if (msg && a) { msg.value = a; sessionStorage.removeItem('kru_ask'); } } catch (x) {}
  f.addEventListener('submit', e => {
    e.preventDefault();
    const bad = $$('[required]', f).find(x => !x.value.trim() || (x.type === 'email' && !/^\S+@\S+\.\S+$/.test(x.value)) || (x.type === 'tel' && x.value.replace(/\D/g, '').length < 10));
    if (bad) { bad.focus(); bad.style.borderColor = '#C2410C'; return; }
    const d = Object.fromEntries(new FormData(f)), subject = f.dataset.subject || 'PlayCortex enquiry';
    const LBL = { sport: 'Sport', org: 'Organisation', city: 'City' };
    // same columns the live site writes: role, name, number, topic, page
    const row = { role: d.role || subject, name: (d.name || '').slice(0, 80), number: d.phone ? "'" + d.phone : '', topic: [d.email || '', subject, ...Object.keys(LBL).filter(k => d[k]).map(k => LBL[k] + ': ' + d[k]), d.message || ''].filter(Boolean).join(' · '), page: location.hostname + location.pathname };
    try { fetch(PC_SHEET_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(row) }).catch(() => {}); } catch (x) {}
    f.classList.add('done'); f.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});

/* "How KRU works" diagram: plays only when scrolled into view, then loops every 12s while visible */
$$('.dg-wrap').forEach(w => {
  let vis = false, timer;
  const dots = () => $$('animateMotion', w).forEach((m, i) => { try { m.beginElement(); } catch (x) {} });
  const play = () => {
    clearTimeout(timer);
    w.classList.add('reset'); w.classList.remove('dg-on'); void w.offsetWidth; w.classList.remove('reset');
    setTimeout(() => { w.classList.add('dg-on'); setTimeout(dots, RM ? 0 : 2600); }, 40);
    if (!RM) timer = setTimeout(() => { timer = 0; if (vis) play(); }, 12000);
  };
  if (RM) { w.classList.add('dg-on'); dots(); return; }
  let started = false;
  new IntersectionObserver(es => es.forEach(e => {
    vis = e.isIntersecting && e.intersectionRatio > 0;
    if (vis && !started) { started = true; play(); }               // begins the first time it is scrolled to
    else if (vis && !timer) timer = setTimeout(() => { timer = 0; if (vis) play(); }, 1500);  // resume looping
  }), { threshold: [0, .35] }).observe(w);
});

/* ---------- KRU chat demos (same look as the real app): shared helpers ---------- */
const kdWait = ms => new Promise(r => setTimeout(r, ms));
const kdData = root => { const m = {}; if (root) $$('[data-k]', root).forEach(d => { const q = $('.q', d), a = $('.a', d); m[d.dataset.k] = { q: q ? q.textContent : '', a: a ? a.innerHTML : '', kw: (d.dataset.kw || '').split(',').filter(Boolean), steps: +(d.dataset.steps || 3) }; }); return m; };
/* coach: grey bubble, then "Worked for N s · N steps", a rule, then the plain-text answer. athlete: grey bubble, then plain text. */
async function kdReply(th, body, it, alive, coach, wk) {
  let u = null;
  if (it.q) { u = document.createElement('div'); u.className = 'kd-u'; u.textContent = it.q; th.appendChild(u); }
  const r = document.createElement('div'); r.className = coach ? 'kd-r cw-r' : 'kd-r ka-r';
  const w = coach && it.q ? document.createElement('div') : null;
  if (w) { w.className = 'cw-wk'; w.innerHTML = '<span class="kd-dots"><i></i><i></i><i></i></span>'; r.appendChild(w); }
  const a = document.createElement('div'); a.className = 'kd-ans';
  if (!w) a.innerHTML = '<span class="kd-dots"><i></i><i></i><i></i></span>';
  r.appendChild(a); th.appendChild(r);
  body.scrollTo({ top: (u || r).offsetTop - 12, behavior: RM ? 'auto' : 'smooth' });
  await kdWait(RM ? 0 : (coach ? 1300 : 950)); if (!alive()) return;
  if (w) w.textContent = (wk || 'Worked for {s} s · {n} steps').replace('{s}', 2 + it.steps).replace('{n}', it.steps) + ' ›';
  a.innerHTML = it.a; void a.offsetWidth; a.classList.add('in');
}

/* academies page: auto-playing coach demo. Plays only while on screen; chips and sidebar jump to a topic. */
$$('[data-kd=auto]').forEach(W => {
  const kd = $('.cw', W), th = $('.kd-th', kd), body = $('.kd-body', kd), tx = $('.kd-tx', kd), go = $('.kd-go', kd);
  const chips = $$('.kd-chips button', W), side = $$('.cw-si', kd), D = kdData($('.kd-data', W)), keys = chips.map(c => c.dataset.k);
  const wk = ($('.kd-wk', W) || {}).textContent;
  let cur = 0, tok = 0, vis = false, started = false, holdT, waiting = false;
  const HOLD = 3500;
  async function run(i) {
    const me = ++tok, alive = () => me === tok; clearTimeout(holdT); waiting = false;
    cur = i;
    chips.forEach((c, j) => { c.classList.toggle('on', j === i); c.classList.toggle('hold', false); c.setAttribute('aria-selected', j === i); });
    side.forEach((s, j) => s.classList.toggle('on', j === i));
    const cr = chips[i].parentNode; if (cr.scrollWidth > cr.clientWidth) cr.scrollTo({ left: chips[i].offsetLeft - (cr.clientWidth - chips[i].offsetWidth) / 2, behavior: RM ? 'auto' : 'smooth' });
    const it = D[keys[i]]; th.innerHTML = ''; kd.classList.toggle('asked', false); tx.textContent = ''; body.scrollTop = 0;
    if (RM) { kd.classList.add('asked'); await kdReply(th, body, it, alive, true, wk); return; }
    await kdWait(700); if (!alive()) return;
    for (let n = 1; n <= it.q.length; n++) { tx.textContent = it.q.slice(0, n); await kdWait(32); if (!alive()) return; }
    await kdWait(380); if (!alive()) return;
    go.classList.add('hit'); setTimeout(() => go.classList.toggle('hit', false), 160);
    tx.textContent = ''; kd.classList.add('asked');
    await kdReply(th, body, it, alive, true, wk); if (!alive()) return;
    chips[i].style.setProperty('--hold', HOLD + 'ms'); void chips[i].offsetWidth; chips[i].classList.add('hold');
    holdT = setTimeout(() => { if (!alive()) return; if (vis) run((cur + 1) % keys.length); else waiting = true; }, HOLD);
  }
  chips.forEach((c, j) => c.addEventListener('click', () => { started = true; run(j); }));
  side.forEach((s, j) => s.addEventListener('click', () => { started = true; run(j); }));
  new IntersectionObserver(es => es.forEach(e => {
    vis = e.isIntersecting;
    if (vis && !started) { started = true; run(0); }
    else if (vis && waiting) run((cur + 1) % keys.length);
  }), { threshold: .3 }).observe(kd);
});

/* Try KRU: a small free preview, opened by any [data-try]. Athlete = phone chat, coach = coach workspace. 3 questions in total. */
const kt = $('.kt');
if (kt) {
  const MSG = kdData($('.kt-msg', kt)), wk = ($('.kd-wk', kt) || {}).textContent;
  const P = {};
  ['athlete', 'coach'].forEach(m => {
    const root = $(`[data-m=${m}].ka, [data-m=${m}].kc`, kt);
    P[m] = { root, th: $('.kd-th', root), body: $('.kd-body', root), form: $('form', root), ta: $('textarea', root), D: kdData($('.kd-data', root)), coach: m === 'coach', shell: $('.cw', root) || root };
  });
  let mode = 'athlete', left = 3, busy = false, tok = 0, opener;
  const nEls = $$('.kt-n', kt);
  const setMode = m => {
    mode = m; tok++; busy = false;
    $$('.kt-mode button', kt).forEach(b => b.classList.toggle('on', b.dataset.m === m));
    Object.keys(P).forEach(k => { P[k].root.hidden = k !== m; });
    kt.classList.toggle('kt-coach', m === 'coach');
  };
  const open = e => {
    opener = e && e.currentTarget; kt.hidden = false; document.body.classList.add('kt-open');
    $$('.dd.open').forEach(x => x.classList.toggle('open', false)); document.body.classList.toggle('mopen', false);
    if (matchMedia('(hover:hover)').matches) setTimeout(() => P[mode].ta.focus({ preventScroll: true }), 60);
  };
  const close = () => { kt.hidden = true; document.body.classList.toggle('kt-open', false); if (opener) opener.focus({ preventScroll: true }); };
  $$('[data-try]').forEach(b => b.addEventListener('click', open));
  $$('.kt-x', kt).forEach(b => b.addEventListener('click', close));
  kt.addEventListener('click', e => { if (e.target === kt || e.target.classList.contains('kt-in')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !kt.hidden) close(); });
  $$('.kt-mode button', kt).forEach(b => b.addEventListener('click', () => setMode(b.dataset.m)));
  const newChat = $('.ka-new', kt);
  if (newChat) newChat.addEventListener('click', () => { if (left > 0) { tok++; busy = false; P.athlete.th.innerHTML = ''; P.athlete.shell.classList.toggle('asked', false); } });
  async function ask(q, key) {
    const S = P[mode];
    if (busy || left <= 0 || !q) return;
    busy = true; const me = ++tok, alive = () => me === tok;
    left--; nEls.forEach(n => { n.textContent = left; });
    S.shell.classList.add('asked');
    const it = key && S.D[key] ? S.D[key] : { a: MSG.none.a, steps: 2 };
    if (key) $$(`.kt-sug button[data-k=${key}]`, S.root).forEach(b => { b.hidden = true; });
    if (S.coach) S.root.querySelectorAll('.cw-si').forEach(s => s.classList.toggle('on', s.dataset.k === key));
    await kdReply(S.th, S.body, { q, a: it.a, steps: it.steps }, alive, S.coach, wk);
    if (left === 0 && alive()) {
      await kdWait(900);
      if (alive()) { await kdReply(S.th, S.body, { q: '', a: MSG.end.a }, alive, false); Object.values(P).forEach(x => { x.ta.disabled = true; x.root.classList.add('done'); }); }
    }
    if (alive()) busy = false;
  }
  const match = t => { t = t.toLowerCase(); let best = null, n = 0; Object.entries(P[mode].D).forEach(([k, v]) => { const c = v.kw.filter(w => t.includes(w)).length; if (c > n) { n = c; best = k; } }); return best; };
  $$('.kt-sug button', kt).forEach(b => b.addEventListener('click', () => ask(b.textContent, b.dataset.k)));
  Object.values(P).forEach(S => {
    S.form.addEventListener('submit', e => { e.preventDefault(); const q = S.ta.value.trim(); S.ta.value = ''; ask(q, match(q)); });
    S.ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); S.form.requestSubmit(); } });
  });
}

/* A4 sheets: scale the real report to the width available, so the whole page shows with no scrolling */
$$('[data-a4]').forEach(box => {
  const z = $('.a4z', box), W = +box.dataset.a4;
  const fit = () => { const k = box.clientWidth / W; z.style.transform = `scale(${k})`; box.style.height = z.offsetHeight * k + 'px'; };
  fit(); new ResizeObserver(fit).observe(box);
});

/* blog: sort A to Z and filter by sport */
const blg = $('.bl-g');
if (blg) {
  const cards = $$('.ba', blg), sp = $('[data-bl=sport]'), n = $('[data-bl=n]');
  if (sp) sp.addEventListener('change', () => {
    let shown = 0;
    cards.forEach(c => { const ok = !sp.value || c.dataset.s === sp.value; c.hidden = !ok; if (ok) shown++; });
    if (n) n.textContent = shown;
  });
}
})();

/* KRU pages, phones: Neko-style bottom bar with the waitlist button (header button hidden there) */
(() => {
  const src = document.querySelector('.kru .k-act .btn-d');
  if (!src || /\/waitlist/.test(location.pathname)) return;
  const hi = document.documentElement.lang === 'hi';
  const bar = document.createElement('div');
  bar.className = 'kbar';
  bar.innerHTML = `<div class="kbar-in"><div class="kbar-t"><b>KRU by PlayCortex</b><span>${hi ? 'जल्दी शुरुआत पाएँ' : 'Get early access'}</span></div><a class="btn btn-d" href="${src.getAttribute('href')}">${src.textContent}</a></div>`;
  document.body.appendChild(bar);
  document.body.classList.add('has-kbar');
  const ft = document.querySelector('footer');
  const upd = () => {
    const nearFt = ft && ft.getBoundingClientRect().top < innerHeight - 40;
    bar.classList.toggle('on', scrollY > 240 && !nearFt);
  };
  addEventListener('scroll', upd, { passive: true }); upd();
})();

/* homepage hero: starts lined up with the page edges, opens to full width as you scroll */
(() => {
  const hg = document.querySelector('[data-grow]'); if (!hg) return;
  const ref = document.querySelector('.stmt .w') || document.querySelector('.w');
  const upd = () => {
    const cs = getComputedStyle(ref);
    const side = Math.max(0, ref.getBoundingClientRect().left + parseFloat(cs.paddingLeft));
    const top = hg.getBoundingClientRect().top + scrollY;
    const span = Math.max(1, top - 76);
    const t = Math.min(1, Math.max(0, scrollY / span));
    const k = Math.pow(1 - t, 1.15);
    hg.style.setProperty('--hx-s', (side * k).toFixed(1) + 'px');
    hg.style.setProperty('--hx-r', (4 * k).toFixed(2) + 'px');
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
})();

/* KRU beige panel carousel (01 / 04) */
document.querySelectorAll('[data-kp]').forEach(kp => {
  const ims = kp.querySelectorAll('.kp-i'), ss = kp.querySelectorAll('.kp-s'), n = kp.querySelector('[data-kp-n]');
  let i = 0; const go = d => { i = (i + d + ss.length) % ss.length;
    ims.forEach((e, k) => e.classList.toggle('on', k === i)); ss.forEach((e, k) => e.classList.toggle('on', k === i));
    if (n) n.textContent = String(i + 1).padStart(2, '0'); };
  kp.querySelector('[data-kp-p]')?.addEventListener('click', () => go(-1));
  kp.querySelector('[data-kp-x]')?.addEventListener('click', () => go(1));
});
/* KRU reserve flow: "Reserve your spot" inline (WhatsApp number, name, sport), then a waitlist ticket pop-up */
(() => {
  const $ = (q, r) => (r || document).querySelector(q), $$ = (q, r) => Array.from((r || document).querySelectorAll(q));
  const COUNT = 1028;
  const HI = document.documentElement.lang === 'hi';
  const fmt = n => n.toLocaleString('en-IN');
  const t = HI ? { ph: 'आपका WhatsApp नंबर', go: 'अपनी जगह पक्की करें', n: fmt(COUNT) + ' लोग पहले से वेटलिस्ट पर हैं', view: 'अपना टिकट देखें', you: n => 'लाइन में आपका नंबर: ' + fmt(n), more: 'और जानें',
      res: fmt(COUNT) + ' लोगों ने जगह पक्की की', h: 'आप वेटलिस्ट पर हैं।<br>यह रहा आपका टिकट।', tk: 'वेटलिस्ट टिकट', line: 'लाइन में आपका नंबर',
      r1: 'WhatsApp', r2: 'कैसे मिलेगा', r2v: 'आपकी अकादमी या कोच के ज़रिए', r3: 'कीमत', r3v: 'मुफ़्त', st: 'जगह पक्की', back: 'वापस', bad: 'सही WhatsApp नंबर डालें',
      ph2: 'आपका नाम', ph3: 'आपका खेल', next: 'आगे', fin: 'मेरा टिकट लें', bad2: 'अपना नाम लिखें', bad3: 'अपना खेल लिखें', r0: 'नाम', r4: 'खेल',
      sports: ['क्रिकेट', 'फ़ुटबॉल', 'बैडमिंटन', 'टेनिस', 'पैडल', 'एथलेटिक्स', 'हॉकी', 'कबड्डी', 'बास्केटबॉल', 'तैराकी', 'कुश्ती', 'बॉक्सिंग'] }
    : { ph: 'Your WhatsApp number', go: 'Reserve your spot', n: fmt(COUNT) + ' people already on the waitlist', view: 'View your ticket', you: n => 'You are number ' + fmt(n) + ' in line', more: 'Learn more',
      res: fmt(COUNT) + ' reserved', h: 'You are on the waitlist.<br>Here’s your ticket.', tk: 'Waitlist ticket', line: 'in line',
      r1: 'WhatsApp', r2: 'How you get it', r2v: 'Through your academy or coach', r3: 'Your price', r3v: 'Free', st: 'Reserved', back: 'Back', bad: 'Enter a valid WhatsApp number',
      ph2: 'Your name', ph3: 'Your sport', next: 'Next', fin: 'Get my ticket', bad2: 'Enter your name', bad3: 'Enter your sport', r0: 'Name', r4: 'Sport',
      sports: ['Cricket', 'Football', 'Badminton', 'Tennis', 'Padel', 'Athletics', 'Hockey', 'Kabaddi', 'Basketball', 'Swimming', 'Wrestling', 'Boxing'] };
  const KEY = 'kru_ticket';
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (x) { return null; } };
  const backI = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M16 10H4M9 5l-5 5 5 5"/></svg>';
  const tk = document.createElement('div'); tk.className = 'tk'; tk.setAttribute('aria-hidden', 'true');
  tk.innerHTML = '<div class="tk-in" role="dialog" aria-modal="true" aria-label="' + t.tk + '"><button type="button" class="tk-back" data-tk-x aria-label="' + t.back + '">' + backI + '</button>'
    + '<p class="tk-res">' + t.res + '</p><h2 class="tk-h">' + t.h + '</h2><div class="tk-fx" aria-hidden="true"></div>'
    + '<div class="tk-roll"><i class="tk-bar"></i><div class="tk-paper"><img class="tk-logo" src="/assets/kru/kru-wordmark.png" alt="KRU" width="96" height="26"><p class="tk-t">' + t.tk + '</p><p class="tk-u">playcortex.in</p>'
    + '<div class="tk-num"><b></b><span>' + t.line + '</span></div>'
    + '<dl class="tk-rows"><div><dt>' + t.r0 + '</dt><dd class="tk-nm"></dd></div><div><dt>' + t.r4 + '</dt><dd class="tk-sp"></dd></div><div><dt>' + t.r1 + '</dt><dd class="tk-em"></dd></div><div><dt>' + t.r2 + '</dt><dd>' + t.r2v + '</dd></div><div><dt>' + t.r3 + '</dt><dd>' + t.r3v + '</dd></div></dl>'
    + '<p class="tk-st">' + t.st + '</p></div></div></div>';
  document.body.appendChild(tk);
  const dl = document.createElement('datalist'); dl.id = 'rsv-sports'; dl.innerHTML = t.sports.map(x => '<option value="' + x + '">').join(''); document.body.appendChild(dl);
  const fx = $('.tk-fx', tk);
  fx.innerHTML = Array.from({ length: 28 }, (_, i) => '<i style="left:' + ((i * 37) % 100) + '%;animation-delay:' + ((i * 0.13) % 1.4).toFixed(2) + 's;animation-duration:' + (2.4 + (i % 5) * 0.35).toFixed(2) + 's"></i>').join('');
  const show = () => {
    const d = get(); if (!d) return;
    $('.tk-num b', tk).textContent = fmt(d.n); $('.tk-em', tk).textContent = d.email;
    $('.tk-nm', tk).textContent = d.name || '';  $('.tk-sp', tk).textContent = d.sport || '';
    $$('.tk-nm, .tk-sp', tk).forEach(x => { x.parentNode.hidden = !x.textContent; });
    tk.classList.remove('on'); void tk.offsetWidth;
    tk.classList.add('on'); tk.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('wl-lock');
  };
  const hide = () => { tk.classList.remove('on'); tk.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('wl-lock'); };
  const viewBtn = () => '<button type="button" class="btn btn-d rsv-v" data-tk-open>' + t.view + '</button>';
  const paint = el => {
    const extra = el.dataset.rsvNote ? '<span class="rsv-x">' + el.dataset.rsvNote + '</span>' : '';
    const more = el.dataset.rsvMore ? '<a class="btn btn-l" href="' + el.dataset.rsvMore + '">' + t.more + '</a>' : '';
    if ('rsvDirect' in el.dataset) {
      el.innerHTML = get() ? '<div class="rsv-b">' + viewBtn() + '</div><p class="rsv-n">' + t.you(get().n) + '</p>'
        : '<form class="rsv-f" novalidate><input type="tel" name="email" inputmode="tel" placeholder="' + t.ph + '" autocomplete="tel" aria-label="WhatsApp number" required><button type="submit">' + t.go + '</button></form>';
      return;
    }
    el.innerHTML = (get() ? '<div class="rsv-b">' + viewBtn() + more + '</div>'
      : '<div class="rsv-b"><button type="button" class="btn btn-d" data-rsv-open>' + t.go + '</button>' + more + '</div>'
        + '<form class="rsv-f" novalidate hidden><button type="button" class="rsv-c" data-rsv-cancel aria-label="' + t.back + '">×</button><input type="tel" name="email" inputmode="tel" placeholder="' + t.ph + '" autocomplete="tel" aria-label="WhatsApp number" required><button type="submit">' + t.go + '</button></form>')
      + (get() ? '<p class="rsv-n">' + t.you(get().n) + '</p>' : 'rsvNocount' in el.dataset ? '' : '<p class="rsv-n">' + t.n + '</p>') + extra;
  };
  const all = () => $$('[data-rsv]').forEach(paint);
  const topLink = () => { const a = $('.abar-in a'); if (a && get()) { a.textContent = t.view; a.setAttribute('data-tk-open', ''); } };
  /* narrow screens: bottom bar instead of the top bar */
  const bb = document.createElement('div'); bb.className = 'bbar';
  const bbPaint = () => {
    const P = HI ? '/hi' : '';
    bb.innerHTML = '<div class="bbar-t"><b>KRU by PlayCortex</b><span>' + (HI ? 'जल्द आ रहा है' : 'Coming soon') + '</span></div>'
      + (get() ? '<button type="button" class="btn btn-d" data-tk-open>' + t.view + '</button>'
               : '<a class="btn btn-d" href="' + P + '/waitlist">' + (HI ? 'वेटलिस्ट से जुड़ें' : 'Join the waitlist') + '</a>');
  };
  if (!/\/waitlist/.test(location.pathname)) {
    bbPaint(); document.body.appendChild(bb);
    const onS = () => bb.classList.toggle('on', scrollY > 160);
    addEventListener('scroll', onS, { passive: true }); onS();
  }
  all(); topLink();
  /* three steps in the same inline form: WhatsApp number, then name, then sport */
  const setStep = (f, n) => {
    const i = f.email, b = $('[type=submit]', f);
    f.dataset.step = n; f.classList.remove('bad'); i.value = '';
    if (n === 2) { i.type = 'text'; i.inputMode = 'text'; i.autocomplete = 'name'; i.placeholder = t.ph2; i.setAttribute('aria-label', t.ph2); i.removeAttribute('list'); b.textContent = t.next; }
    if (n === 3) { i.type = 'text'; i.inputMode = 'text'; i.autocomplete = 'off'; i.placeholder = t.ph3; i.setAttribute('aria-label', t.ph3); i.setAttribute('list', 'rsv-sports'); b.textContent = t.fin; }
    i.focus();
  };
  const bad = (f, msg) => { f.classList.add('bad'); f.email.value = ''; f.email.placeholder = msg; f.email.focus(); };
  document.addEventListener('submit', e => {
    const f = e.target.closest('.rsv-f'); if (!f) return;
    e.preventDefault();
    const v = f.email.value.trim(), step = +(f.dataset.step || 1);
    f._d = f._d || {};
    if (step === 1) { if (v.replace(/\D/g, '').length < 10) return bad(f, t.bad); f._d.phone = v; return setStep(f, 2); }
    if (step === 2) { if (v.length < 2) return bad(f, t.bad2); f._d.name = v.slice(0, 80); return setStep(f, 3); }
    if (v.length < 2) return bad(f, t.bad3);
    const d = { n: COUNT + 1, email: f._d.phone, name: f._d.name, sport: v.slice(0, 60) };
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (x) {}
    const row = { role: '', name: d.name, number: "'" + d.email, topic: 'KRU reservation · Sport: ' + d.sport, page: location.hostname + location.pathname };
    try { fetch(window.PC_SHEET_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(row) }).catch(() => {}); } catch (x) {}
    all(); topLink(); if (bb.isConnected) bbPaint(); show();
  });
  document.addEventListener('input', e => { const f = e.target.closest('.rsv-f'); if (f) f.classList.remove('bad'); });
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-rsv-open]');
    const cx = e.target.closest('[data-rsv-cancel]');
    if (cx) { const w = cx.closest('[data-rsv]'); paint(w); return; }
    if (o) { const w = o.closest('[data-rsv]'); $('.rsv-b', w).hidden = true; const f = $('.rsv-f', w); f.hidden = false; $('input', f).focus(); return; }
    if (e.target.closest('[data-tk-open]')) { e.preventDefault(); e.stopImmediatePropagation(); show(); return; }
    if (e.target.closest('[data-tk-x]') || e.target === tk) hide();
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  /* tuning-in tiles: count up when they scroll into view */
  $$('[data-tiles]').forEach(el => {
    const end = +el.dataset.tiles, L = String(end).length;
    const draw = v => { el.innerHTML = String(v).padStart(L, '0').split('').map(c => '<span>' + c + '</span>').join(''); };
    draw(end);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    draw(0);
    const run = () => { const t0 = performance.now(), D = 1800;
      const step = now => { const k = Math.min(1, (now - t0) / D); draw(Math.round(end * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); };
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: .6 }); io.observe(el);
  });
})();

