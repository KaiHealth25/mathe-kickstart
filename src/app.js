/* ============================================================
   app.js – Mathe Kickstart
   Onboarding (Name, Selbsteinschätzung, Mini-Check) → persönlicher Kurs
   → je Thema: Verstehen (Karten) und Üben (Runden à 5).
   Immer nur ein Schritt im Blick.
   ============================================================ */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const TOPIC = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
  const PATH = ['basis', 'arith', 'pot', 'gl', 'ungl', 'fkt', 'lgs', 'geo', 'trig', 'vek', 'diff', 'int', 'folg', 'logik'];
  const EXAM = PATH.filter((id) => id !== 'basis');
  const CHECK_ORDER = ['arith', 'pot', 'gl', 'fkt', 'trig', 'vek', 'diff', 'int', 'lgs', 'geo', 'ungl', 'basis', 'folg', 'logik'];
  const nn = (tid) => String(PATH.indexOf(tid) + 1).padStart(2, '0');
  const ROUND = 5, PASS = 4, DAY = 86400000;

  /* ---------- Speicher: jede Person hat ihren eigenen Fortschritt in ihrem Browser ---------- */
  const KEY = 'mathe-kickstart.v3';
  const fresh = () => ({ name: '', onboarded: false, self: {}, est: {}, placed: null, gen: {}, hist: {}, mod: {}, days: {}, tests: [], run: null });
  // Prüfen, ob der Browser wirklich speichern darf (privater Modus, blockierte Website-Daten …)
  const canStore = (() => { try { localStorage.setItem(KEY + '.t', '1'); const ok = localStorage.getItem(KEY + '.t') === '1'; localStorage.removeItem(KEY + '.t'); return ok; } catch (e) { return false; } })();
  let S;
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = fresh(); }
  let persistAsked = false;
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* privat/blockiert */ }
    // Browser bitten, die Daten dauerhaft zu behalten (schützt vor automatischem Aufräumen)
    if (!persistAsked && S.onboarded) { persistAsked = true; try { navigator.storage?.persist?.(); } catch (e) { /* egal */ } }
  };
  addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

  /* ---------- Sicherungscode (Fortschritt sichern & auf anderes Gerät übertragen) ---------- */
  const b64 = (bytes) => { let s = ''; bytes.forEach((b) => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = (str) => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, (c) => c.charCodeAt(0)); };
  async function exportCode() {
    const data = { ...S, run: null }; const raw = new TextEncoder().encode(JSON.stringify(data));
    if (window.CompressionStream) { const z = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); return 'MK2.' + b64(z); }
    return 'MK1.' + b64(raw);
  }
  async function importCode(code) {
    code = String(code).trim().replace(/\s+/g, ''); let bytes;
    if (code.startsWith('MK2.')) { if (!window.DecompressionStream) throw new Error('Dein Browser kann diesen Code nicht lesen.'); bytes = new Uint8Array(await new Response(new Blob([unb64(code.slice(4))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
    else if (code.startsWith('MK1.')) bytes = unb64(code.slice(4));
    else throw new Error('Das ist kein gültiger Sicherungscode.');
    const data = JSON.parse(new TextDecoder().decode(bytes));
    if (!data || typeof data !== 'object' || typeof data.name !== 'string' || typeof data.gen !== 'object') throw new Error('Der Code ist unvollständig.');
    return Object.assign(fresh(), data, { run: null });
  }
  const dkey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function streak() {
    const d = new Date(); if (!S.days[dkey(d)]) d.setDate(d.getDate() - 1);
    let n = 0; while (S.days[dkey(d)]) { n++; d.setDate(d.getDate() - 1); } return n;
  }

  /* ---------- Lernstand ---------- */
  const INTERVALS = [0, 10 * 60e3, DAY, 2 * DAY, 4 * DAY, 8 * DAY];
  function record(tid, gid, ok) {
    const k = tid + '/' + gid; const g = S.gen[k] || { box: 0, due: 0, n: 0, ok: 0 };
    g.n++; if (ok) g.ok++; g.box = ok ? Math.min(g.box + 1, 5) : 1; g.due = Date.now() + (ok ? INTERVALS[g.box] : 3 * 60e3); S.gen[k] = g;
    const h = S.hist[tid] || []; h.push(ok ? 1 : 0); while (h.length > 12) h.shift(); S.hist[tid] = h;
    S.days[dkey()] = (S.days[dkey()] || 0) + 1; save();
  }
  function level(tid) {
    const h = S.hist[tid] || []; const e = S.est[tid] ?? 0.4;
    if (!h.length) return e;
    let w = 0, s = 0; h.forEach((v, i) => { const wi = 1 + i * 0.25; w += wi; s += v * wi; });
    const k = Math.min(1, h.length / 5); return e * (1 - k) + (s / w) * k;
  }
  const done = (tid) => !!S.mod[tid]?.done;
  const mod = (tid) => (S.mod[tid] = S.mod[tid] || { learned: false, rounds: 0, best: 0, done: false });
  const dueCount = () => Object.values(S.gen).filter((g) => g.n && g.due <= Date.now()).length;
  function course() {
    const focus = PATH.filter((t) => !done(t) && level(t) < 0.7);
    const later = PATH.filter((t) => !done(t) && level(t) >= 0.7);
    return { focus, later, fin: PATH.filter(done), order: [...focus, ...later, ...PATH.filter(done)] };
  }
  function nextUp() {
    const c = course(); const tid = c.focus[0] || c.later[0]; if (!tid) return null;
    return { tid, stage: !S.mod[tid]?.learned && level(tid) < 0.7 ? 'learn' : 'practice' };
  }
  const statusOf = (tid) => (done(tid) ? 'Sitzt' : level(tid) < 0.7 ? 'Fokus' : 'Auffrischen');
  // Fortschritt kommt NUR aus Übungsrunden (bestes Ergebnis auf dem Weg zu 4 von 5) – die Einstufung legt nur die Reihenfolge fest.
  const progress = (tid) => (done(tid) ? 1 : Math.min(1, (S.mod[tid]?.best || 0) / PASS));
  const progLabel = (tid) => (done(tid) ? 'Sitzt' : S.mod[tid]?.best ? `Beste Runde ${S.mod[tid].best}/${ROUND}` : S.mod[tid]?.learned ? 'Verstanden, noch nicht geübt' : 'Noch nicht begonnen');

  /* ---------- MathJax ---------- */
  // Kommt MathJax nicht (blockiert, offline, zu langsam), zeigt die eingebaute Reserve (mathml.js) die Formeln.
  let mjOk = false, mjResolve; const mjWait = new Promise((r) => { mjResolve = r; });
  window.__mjReady = () => { mjOk = true; mjResolve(); };
  window.__mjFail = () => mjResolve();
  if (window.__mjState === 'ok') window.__mjReady(); else if (window.__mjState === 'fail') window.__mjFail();
  setTimeout(mjResolve, 2500);
  let mjChain = Promise.resolve();
  function typeset(el) {
    if (!el) return Promise.resolve();
    mjChain = mjChain.then(() => mjWait).then(() => {
      if (!el.isConnected) return;
      if (!mjOk) { TexML.render(el); return; }
      try { MathJax.typesetClear([el]); } catch (e) { /* ok */ }
      return MathJax.typesetPromise([el]).then(() => {
        el.querySelectorAll('mjx-container:not([display="true"])').forEach((c) => { const p = c.parentElement; if (p && c.getBoundingClientRect().width > p.clientWidth + 1) c.classList.add('mjx-wide'); });
      });
    }).catch((e) => { console.warn('MathJax', e); TexML.render(el); });
    return mjChain;
  }

  /* ---------- Kleinkram ---------- */
  function toast(msg) { document.querySelectorAll('.toast').forEach((t) => t.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
  function glitch(el) { if (!el) return; el.classList.remove('glitch'); void el.offsetWidth; el.classList.add('glitch'); }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  const ring = (v) => { const r = 10, c = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 26 26" aria-hidden="true"><circle class="b" cx="13" cy="13" r="${r}"/><circle class="f" cx="13" cy="13" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.max(0, Math.min(1, v)))}" transform="rotate(-90 13 13)"/></svg>`; };
  const progHTML = (n, cur, marks = []) => `<div class="prog" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${marks[i] || (i <= cur ? 'on' : '')}"></i>`).join('')}</div>`;
  function setFocus(on) { document.body.classList.toggle('focus', on); $('#mainWrap').className = on ? '' : 'wrap'; }
  const view = () => $('#main');
  let keyHandler = null, dockEl = null, timerInt = null;
  function dock(html, cls = '') {
    if (!dockEl) { dockEl = document.createElement('div'); dockEl.className = 'dock'; document.body.appendChild(dockEl); }
    dockEl.className = 'dock ' + cls; dockEl.innerHTML = `<div class="wrap">${html}</div>`; return dockEl;
  }
  const killDock = () => { dockEl?.remove(); dockEl = null; };
  function fbar(close, center, right = '') {
    return `<div class="fbar"><div class="wrap"><a class="x" href="${close}" aria-label="Schließen">×</a><div>${center}</div><span class="r px">${right}</span></div></div>`;
  }

  /* ---------- Halftone-Signatur (wie die KAI-Seite, nur ein Glyph) ---------- */
  function halftone(cv, glyph) {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr;
    const ctx = cv.getContext('2d'); const step = Math.max(7, Math.round(r.width / 70)) * dpr;
    const cols = Math.ceil(cv.width / step), rows = Math.ceil(cv.height / step);
    const off = document.createElement('canvas'); off.width = cols; off.height = rows; const o = off.getContext('2d');
    o.fillStyle = '#000'; o.textAlign = 'center'; o.textBaseline = 'middle';
    o.font = `600 ${rows * 0.82}px -apple-system, "Inter", sans-serif`; o.fillText(glyph, cols * 0.62, rows * 0.5);
    const data = o.getImageData(0, 0, cols, rows).data;
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const a = data[(y * cols + x) * 4 + 3] / 255;
      const noise = rnd() < 0.035 ? 0.35 + rnd() * 0.3 : 0;
      const v = Math.max(a, noise); if (v < 0.05) continue;
      cells.push([x, y, v, a > 0.05]);
    }
    let t0 = null; const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = (t) => {
      if (t0 == null) t0 = t; const p = reduce ? 1 : Math.min(1, (t - t0) / 900);
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const [x, y, v, ink] of cells) {
        const d = (x / cols) * 0.6 + rnd() * 0.0; if (p < d) continue;
        const s = step * 0.78 * Math.sqrt(v); ctx.fillStyle = ink ? '#1d1d1f' : '#b6b6bd';
        ctx.fillRect(x * step + (step - s) / 2, y * step + (step - s) / 2, s, s);
      }
      if (p < 1) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  /* ---------- Claude-Tutor (optional) ---------- */
  let sample = null;
  (async () => { try { if (window.claude?.use) sample = await window.claude.use('sample'); } catch (e) { sample = null; } })();
  const plain = (html) => String(html).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  async function explain(item, out, btn) {
    if (!sample) return; const p = item.p, a = p.ans;
    const correct = a.type === 'mc' ? plain(a.options[0]) : a.show;
    const given = a.type === 'mc' ? (item.input !== '' ? plain(a.options[+item.input]) : '(keine)') : (item.input || '(keine)');
    const prompt = `Du bist ein ruhiger Mathe-Tutor für Studienanfänger. Antworte auf Deutsch, duze${S.name ? ' (Name: ' + S.name + ')' : ''}, höchstens 110 Wörter, keine Überschriften, kein Fettdruck, keine Emojis. Formeln in LaTeX mit \\( ... \\).\n\nAufgabe: ${plain(p.q)}\nMusterlösung: ${plain((p.sol || []).join(' | '))}\nRichtig: ${correct}\nEingabe: ${given}\n\nBenenne den wahrscheinlichen Denkfehler konkret und erkläre die Regel, die hilft. Ein Satz Kontrolltipp am Ende.`;
    btn.disabled = true; out.textContent = 'Claude denkt nach …';
    try {
      const { text } = await sample(prompt, { onText: ({ text }) => { out.textContent = text; }, cache: { gcTime: 30 * 60e3 } });
      out.replaceChildren(); String(text).replace(/\*\*/g, '').split(/\n{2,}/).forEach((t) => { const pe = document.createElement('p'); pe.textContent = t.trim(); if (pe.textContent) out.appendChild(pe); });
      typeset(out);
    } catch (e) { out.textContent = e?.code === 'rate_limited' ? 'Gerade zu viele Anfragen. Gleich nochmal versuchen.' : 'Das hat nicht geklappt.'; if (e?.code === 'not_granted' || e?.code === 'sampling_disabled') sample = null; }
    finally { btn.disabled = false; }
  }

  /* ---------- Antwort-Eingabe ---------- */
  const FORMAT = {
    zahl: 'Brüche <code>3/4</code>, Dezimal <code>0,5</code>, Wurzeln <code>2sqrt(3)</code>, Pi <code>3pi/4</code>',
    liste: 'Mehrere Lösungen mit Semikolon: <code>2; -3</code> · keine Lösung: <code>keine</code>',
    tupel: 'Werte der Reihe nach mit Semikolon: <code>1; -2; 3</code>',
    term: 'Terme wie <code>3x^2-2x</code>, <code>e^(2x)</code>, <code>sqrt(x)</code>, <code>ln(x)</code>',
  };
  const KEYS = { zahl: ['/', '√', 'π', '^', '(', ')', '-'], liste: [';', '/', '√', 'π', '-'], tupel: [';', '/', '√', '-'], term: ['x', '^', '/', '√', 'e^(', 'ln(', '(', ')'] };
  const kindOf = (p) => (p.ans.type === 'set' ? 'liste' : p.ans.type === 'tuple' ? 'tupel' : p.ans.type === 'expr' ? 'term' : 'zahl');
  const PH = { zahl: 'Deine Antwort', liste: 'z. B. 2; -3', tupel: 'z. B. 1; 2', term: 'z. B. 2x+1' };
  function answerUI(item, { onEnter, onChange, locked } = {}) {
    const p = item.p; const box = document.createElement('div'); box.className = 'answer';
    const changed = () => onChange && onChange(String(item.input ?? '').trim() !== '');
    if (p.ans.type === 'mc') {
      const opts = document.createElement('div'); opts.className = 'opts'; opts.setAttribute('role', 'group');
      item.perm.forEach((orig, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.dataset.orig = orig; b.disabled = !!locked;
        b.innerHTML = `<span class="n">0${i + 1}</span><span>${p.ans.options[orig]}</span>`;
        b.setAttribute('aria-pressed', String(String(item.input) === String(orig)));
        b.addEventListener('click', () => { item.input = String(orig); opts.querySelectorAll('.opt').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); changed(); });
        opts.appendChild(b);
      });
      box.appendChild(opts); box.focusFirst = () => {}; box.lock = () => opts.querySelectorAll('.opt').forEach((o) => (o.disabled = true));
      box.mark = (ok) => opts.querySelectorAll('.opt').forEach((o) => { if (o.dataset.orig === '0') o.classList.add('ok'); else if (!ok && o.dataset.orig === String(item.input)) o.classList.add('bad'); });
      return box;
    }
    const kind = kindOf(p); const id = 'in-' + Math.random().toString(36).slice(2, 8);
    box.innerHTML = `<div class="inrow"><label class="sr" for="${id}">Antwort</label><input id="${id}" type="text" enterkeyhint="go" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${PH[kind]}"></div>
      ${FINE ? '' : '<div class="keys"></div>'}<div class="preview" aria-live="polite"></div><p class="fmt" hidden>${FORMAT[kind]}</p>`;
    const inp = $('input', box), prev = $('.preview', box), keys = $('.keys', box), fmt = $('.fmt', box);
    inp.value = item.input || ''; inp.disabled = !!locked;
    keys && KEYS[kind].forEach((k) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.setAttribute('aria-label', 'Einfügen ' + k);
      b.addEventListener('click', () => { const ins = k === '√' ? 'sqrt(' : k === 'π' ? 'pi' : k === ';' ? '; ' : k; const s = inp.selectionStart ?? inp.value.length, e = inp.selectionEnd ?? s; inp.value = inp.value.slice(0, s) + ins + inp.value.slice(e); inp.focus(); inp.setSelectionRange(s + ins.length, s + ins.length); inp.dispatchEvent(new Event('input')); });
      keys.appendChild(b);
    });
    const helpBtn = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'textbtn'; b.style.padding = '0'; b.textContent = fmt.hidden ? 'Wie eingeben?' : 'Ausblenden'; b.onclick = () => { fmt.hidden = !fmt.hidden; render(); }; return b; };
    let t;
    const render = () => {
      const v = inp.value.trim(); prev.replaceChildren();
      if (!v) { prev.appendChild(helpBtn()); return; }
      if (/^(keine|leer|\{\s*\})$/i.test(v)) { prev.textContent = 'leere Menge'; return; }
      try {
        const parts = kind === 'liste' || kind === 'tupel' ? splitList(v, kind === 'tupel' ? p.ans.values.length : 0) : [v.replace(/^\s*[a-zA-Z]('|’)?\s*(\([a-z]\))?\s*=\s*/, '')];
        const tex = parts.map((x) => toTeX(parse(x.replace(/^\s*[a-zA-Z]\s*_?\d*\s*=\s*/, '')))).join(';\\ ');
        const m = document.createElement('span'); m.textContent = '\\(' + (parts.length > 1 ? '\\{' + tex + '\\}' : tex) + '\\)'; prev.appendChild(m); typeset(prev);
      } catch (e) { const er = document.createElement('span'); er.className = 'err'; er.textContent = e.message; prev.append(er, ' · ', helpBtn()); }
    };
    inp.addEventListener('input', () => { item.input = inp.value; inp.classList.remove('ok', 'bad'); clearTimeout(t); t = setTimeout(render, 200); changed(); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter && onEnter(); } });
    render();
    box.focusFirst = () => { if (FINE) inp.focus({ preventScroll: true }); };
    box.lock = () => { inp.disabled = true; keys && (keys.hidden = true); };
    box.mark = (ok) => inp.classList.add(ok ? 'ok' : 'bad');
    return box;
  }
  function makeItem(tid, g) { const p = g.fn.call(g); const it = { tid, gid: g.id, gname: g.name, p, input: '' }; if (p.ans.type === 'mc') it.perm = shuffle(p.ans.options.map((_, i) => i)); return it; }
  const solHTML = (p) => `<div class="sol"><ol>${(p.sol || []).map((s) => `<li>${s}</li>`).join('')}</ol></div>`;
  const correctHTML = (p) => (p.ans.type === 'mc' ? p.ans.options[0] : m(p.ans.show));

  /* ---------- Aufgabenauswahl (Wiederholung + Schwäche) ---------- */
  let lastKeys = [];
  function chooseGen(tids, onlyGen) {
    const now = Date.now(); const c = [];
    for (const tid of tids) for (const g of TOPIC[tid].gens) {
      if (onlyGen && g.id !== onlyGen) continue;
      const k = tid + '/' + g.id, st = S.gen[k];
      let w = st && st.n && st.due <= now ? 6 : !st ? 3 : 0.6 + 2 * (1 - level(tid));
      if (lastKeys[0] === k && !onlyGen) w *= 0.03;
      c.push({ tid, g, k, w });
    }
    const tot = c.reduce((s, x) => s + x.w, 0); let r = Math.random() * tot; let pickd = c[c.length - 1];
    for (const x of c) { r -= x.w; if (r <= 0) { pickd = x; break; } }
    lastKeys = [pickd.k, ...lastKeys].slice(0, 3); return pickd;
  }

  /* ============================================================
     Onboarding & Einstufung
     ============================================================ */
  const OB = { step: 0, name: '', sure: new Set(), neu: new Set(), items: [], idx: 0, repeat: false };
  function startOnboarding(repeat, onlyName) {
    OB.repeat = !!repeat; OB.onlyName = !!onlyName; OB.name = S.name || ''; OB.items = []; OB.idx = 0;
    OB.sure = new Set(Object.keys(S.self).filter((k) => S.self[k] === 'sure')); OB.neu = new Set(Object.keys(S.self).filter((k) => S.self[k] === 'new'));
    OB.step = onlyName ? 1 : repeat ? 2 : 0; obRender();
  }
  const OB_STEPS = 4; // Name, Kann ich, Neu, Check
  function obRender() {
    setFocus(true); killDock(); keyHandler = null; const m = view();
    const close = S.onboarded ? '#start' : '#start';
    const stepNo = { 1: 1, 2: 2, 3: 3, 4: 4 }[OB.step];
    const bar = OB.step === 0 ? '' : fbar(S.onboarded ? close : '#hallo', progHTML(OB_STEPS, (stepNo || 1) - 1), stepNo ? `${stepNo}/${OB_STEPS}` : '');
    if (OB.step === 0) {
      m.innerHTML = `<div class="wrap focus-main"><div class="screen">
        <div class="halftone"><canvas></canvas><span class="px">Mathe · von 0 bis Integral</span></div>
        <h1 class="h-xl">Mathe.<br>Wieder sicher.</h1>
        <p class="lead">Ein kurzer Check, dann ein Kurs, der genau da anfängt, wo du stehst.</p>
        <div class="actions"><button class="btn" id="go">Los geht’s</button><a class="textbtn" href="#sichern">Fortschritt von anderem Gerät laden</a></div></div></div>`;
      requestAnimationFrame(() => halftone($('canvas', m), '∫'));
      $('#go', m).onclick = () => { OB.step = 1; obRender(); };
      return;
    }
    if (OB.step === 1) {
      m.innerHTML = bar + `<div class="wrap focus-main"><div class="screen">
        <h1 class="h-l">Wie heißt du?</h1>
        <input class="field" id="nm" type="text" autocomplete="given-name" enterkeyhint="next" placeholder="Vorname" maxlength="30" value="${esc(OB.name)}">
        <div class="actions"><button class="btn" id="go" ${OB.name.trim() ? '' : 'disabled'}>Weiter</button></div></div></div>`;
      const nm = $('#nm', m), go = $('#go', m);
      nm.oninput = () => { OB.name = nm.value; go.disabled = !nm.value.trim(); };
      const next = () => { if (!OB.name.trim()) return; S.name = OB.name.trim(); save(); drawTop(); if (OB.onlyName) { location.hash = '#start'; return; } OB.step = 2; obRender(); };
      nm.onkeydown = (e) => { if (e.key === 'Enter') next(); }; go.onclick = next;
      setTimeout(() => nm.focus(), 50); return;
    }
    if (OB.step === 2 || OB.step === 3) {
      const isSure = OB.step === 2; const set = isSure ? OB.sure : OB.neu; const other = isSure ? OB.neu : OB.sure;
      m.innerHTML = bar + `<div class="wrap focus-main"><div class="screen">
        <h1 class="h-l">${isSure ? `Was kannst du schon, ${esc(S.name)}?` : 'Und was ist neu für dich?'}</h1>
        <p class="lead">${isSure ? 'Tippe an, was sitzt.' : 'Tippe an, was du noch nie oder kaum hattest.'}</p>
        <div class="chips">${PATH.map((t) => `<button class="chip" type="button" data-t="${t}" aria-pressed="${set.has(t)}" ${other.has(t) ? 'disabled' : ''}>${esc(TOPIC[t].name)}</button>`).join('')}</div>
        <div class="actions"><button class="btn" id="go">Weiter</button><button class="textbtn" id="back">Zurück</button></div></div></div>`;
      m.querySelectorAll('.chip').forEach((c) => (c.onclick = () => { const t = c.dataset.t; set.has(t) ? set.delete(t) : set.add(t); c.setAttribute('aria-pressed', String(set.has(t))); }));
      $('#go', m).onclick = () => { OB.step++; obRender(); };
      $('#back', m).onclick = () => { OB.step = OB.repeat && OB.step === 2 ? 2 : OB.step - 1; if (OB.step < 1) OB.step = 1; obRender(); };
      return;
    }
    if (OB.step === 4) {
      m.innerHTML = bar + `<div class="wrap focus-main"><div class="screen">
        <h1 class="h-l">Kurzer Check.</h1>
        <p class="lead">8 Aufgaben, etwa 10 Minuten. Ohne Druck: Es geht nur darum, dass dein Kurs passt. Kannst du was nicht, tipp auf „Weiß ich nicht“.</p>
        <div class="actions"><button class="btn" id="go">Check starten</button><button class="textbtn" id="skip">Überspringen</button></div></div></div>`;
      $('#go', m).onclick = () => { OB.items = CHECK_ORDER.filter((t) => !OB.neu.has(t)).slice(0, 8).map((t) => makeItem(t, pick(TOPIC[t].gens))); OB.idx = 0; OB.step = 5; obRender(); };
      $('#skip', m).onclick = () => { finishPlacement(false); };
      return;
    }
    if (OB.step === 5) {
      const it = OB.items[OB.idx]; const n = OB.items.length;
      m.innerHTML = fbar(S.onboarded ? '#start' : '#hallo', progHTML(n, OB.idx), `${OB.idx + 1}/${n}`) + `<div class="wrap focus-main"><div class="screen task">
        <span class="px muted">${esc(TOPIC[it.tid].name)}</span><div class="q">${it.p.q}</div><div class="slot"></div></div></div>`;
      const advance = (skip) => { if (skip) it.input = ''; OB.idx++; if (OB.idx >= n) finishPlacement(true); else obRender(); };
      const ui = answerUI(it, { onEnter: () => it.input && advance(false), onChange: (has) => { $('#go', dockEl).disabled = !has; } });
      $('.slot', m).appendChild(ui);
      dock(`<div class="acts"><button class="textbtn" id="idk">Weiß ich nicht</button><button class="btn" id="go" disabled>${OB.idx === n - 1 ? 'Auswerten' : 'Weiter'}</button></div>`);
      $('#go', dockEl).onclick = () => advance(false); $('#idk', dockEl).onclick = () => advance(true);
      typeset(m).then(() => ui.focusFirst());
      keyHandler = (e) => { if (it.p.ans.type === 'mc' && /^[1-4]$/.test(e.key)) m.querySelectorAll('.opt')[+e.key - 1]?.click(); else if (e.key === 'Enter' && it.p.ans.type === 'mc' && it.input !== '') advance(false); };
      return;
    }
    if (OB.step === 6) {
      const c = course(); const show = c.order.filter((t) => !done(t)).slice(0, 4);
      const tested = OB.items.length; const right = OB.items.filter((i) => i.ok).length;
      m.innerHTML = `<div class="wrap focus-main"><div class="screen">
        <span class="px muted">${tested ? `Check: ${right} von ${tested} richtig` : 'Ohne Check, nach deiner Einschätzung'}</span>
        <h1 class="h-l">Dein Kurs steht, ${esc(S.name)}.</h1>
        <p class="lead">Die Einstufung legt nur fest, womit du anfängst. Fortschritt sammelst du beim Üben.</p>
        <div class="list">${show.map((t, i) => `<div><span class="n px">${String(i + 1).padStart(2, '0')}</span><span><span class="name">${esc(TOPIC[t].name)}</span><span class="sub">${level(t) < 0.7 ? 'Hier fangen wir an' : 'Zum Auffrischen'}</span></span><span class="st"></span></div>`).join('')}</div>
        <p class="muted">${c.order.length - show.length > 0 ? `+ ${c.order.length - show.length} weitere Themen` : ''}</p>
        <div class="actions"><button class="btn" id="go">Los geht’s</button></div></div></div>`;
      glitch($('h1', m));
      $('#go', m).onclick = () => { if (location.hash === '#start') route(); else location.hash = '#start'; };
    }
  }
  function finishPlacement(withCheck) {
    S.self = {}; PATH.forEach((t) => { S.self[t] = OB.sure.has(t) ? 'sure' : OB.neu.has(t) ? 'new' : 'unsure'; });
    const base = { sure: 0.75, unsure: 0.4, new: 0.1 };
    PATH.forEach((t) => { S.est[t] = base[S.self[t]]; });
    if (withCheck) OB.items.forEach((it) => {
      const r = checkAnswer(it.p.ans, it.input); it.ok = !!r.ok; const sure = S.self[it.tid] === 'sure';
      S.est[it.tid] = it.ok ? (sure ? 0.9 : 0.75) : (sure ? 0.45 : 0.2);
    }); else OB.items = [];
    S.placed = Date.now(); S.onboarded = true; save(); killDock(); OB.step = 6; obRender();
  }

  /* ============================================================
     Startseite
     ============================================================ */
  function home() {
    setFocus(false); killDock(); const m = view(); const nx = nextUp(); const c = course(); const due = dueCount();
    const d = new Date(); const greet = d.getHours() < 11 ? 'Guten Morgen' : d.getHours() < 18 ? 'Hi' : 'Guten Abend';
    let next;
    if (!nx) next = `<div class="meta"><span class="px">Alles geschafft</span></div><h2 class="h-m">Zeit für die Prüfungssimulation.</h2><a class="btn" href="#pruefung">Starten</a>`;
    else {
      const t = TOPIC[nx.tid]; const md = S.mod[nx.tid];
      const sub = nx.stage === 'learn' ? `Verstehen · ${t.cards.length} kurze Karten` : `Üben · ${ROUND} Aufgaben${md?.best ? ` · bisher ${md.best}/${ROUND}` : ''}`;
      next = `<div class="meta"><span class="px">Als Nächstes</span><span class="px">${nn(nx.tid)}</span></div>
        <h2 class="h-m">${esc(t.name)}</h2><p class="muted">${sub}</p>
        <div class="bar"><i style="width:${Math.round(progress(nx.tid) * 100)}%"></i></div>
        <div class="row"><a class="btn" href="#${nx.stage === 'learn' ? 'l' : 'p'}-${nx.tid}">Weiter lernen</a>${due ? `<a class="link" href="#p-mix">Wiederholen · ${due}</a>` : ''}</div>`;
    }
    m.innerHTML = `<div class="view">
      <section class="hello"><span class="px muted">${d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</span><h1 class="h-l">${greet} ${esc(S.name)}.</h1></section>
      <section class="next">${next}</section>
      <section><div class="sec-label"><span class="px">Dein Kurs</span><span class="px muted">${c.fin.length}/${PATH.length} sitzt</span></div>
        <div class="list">${c.order.map((t, i) => `${(i === 0 || statusOf(c.order[i - 1]) !== statusOf(t)) ? `<div class="grp"><span></span><span class="px muted">${{ Fokus: 'Fokus', Auffrischen: 'Zum Auffrischen', Sitzt: 'Sitzt' }[statusOf(t)]}</span><span></span></div>` : ''}<a href="#m-${t}"><span class="n px">${nn(t)}</span><span><span class="name">${esc(TOPIC[t].name)}</span><span class="sub ${done(t) ? 'okc' : ''}">${progLabel(t)}</span></span><span class="st">${done(t) ? '<span class="okc">✓</span>' : ring(progress(t))}</span></a>`).join('')}</div></section>
      ${canStore ? '' : '<p class="muted">Dein Browser speichert gerade nichts (privates Fenster?). Dein Fortschritt geht beim Schließen verloren.</p>'}
      <nav class="more"><a href="#einstufung">Einstufung wiederholen</a><a href="#pruefung">Prüfungssimulation</a><a href="#nachschlagen">Nachschlagen</a></nav>
    </div>`;
  }

  /* ---------- Thema ---------- */
  function moduleView(tid) {
    const t = TOPIC[tid]; if (!t) return home(); setFocus(false); killDock(); const m = view(); const md = S.mod[tid] || {};
    const primary = !md.learned && level(tid) < 0.7 ? ['l', 'Verstehen starten'] : ['p', md.rounds ? 'Noch eine Runde' : 'Üben starten'];
    m.innerHTML = `<div class="view"><div class="stack">
        <a class="textbtn" href="#start" style="justify-self:start;padding-left:0">← Kurs</a>
        <span class="px muted">${nn(tid)} · ${statusOf(tid)}</span><h1 class="h-l">${esc(t.name)}</h1><p class="lead">${esc(t.blurb)}</p></div>
      <div class="list">
        <a href="#l-${tid}"><span class="n px">01</span><span><span class="name">Verstehen</span><span class="sub">${t.cards.length} kurze Karten</span></span><span class="st">${md.learned ? '<span class="okc">✓</span>' : ''}</span></a>
        <a href="#p-${tid}"><span class="n px">02</span><span><span class="name">Üben</span><span class="sub">${ROUND} Aufgaben pro Runde · ${PASS} richtig, dann sitzt es</span></span><span class="st">${md.done ? '<span class="okc">✓</span>' : md.best ? md.best + '/' + ROUND : ''}</span></a>
      </div>
      <div class="stack"><a class="btn" href="#${primary[0]}-${tid}" style="justify-self:start">${primary[1]}</a>
        <details><summary class="textbtn" style="cursor:pointer;list-style:none;padding-left:0">Gezielt einen Aufgabentyp üben</summary>
          <div class="list" style="margin-top:8px">${t.gens.map((g) => { const st = S.gen[tid + '/' + g.id]; return `<a href="#p-${tid}--${g.id}"><span class="n px">›</span><span class="name" style="font-size:16px">${esc(g.name)}</span><span class="st px">${st ? st.ok + '/' + st.n : ''}</span></a>`; }).join('')}</div></details></div>
    </div>`;
  }

  /* ---------- Verstehen (Karte für Karte) ---------- */
  function learnView(tid) {
    const t = TOPIC[tid]; if (!t) return home(); setFocus(true); let i = 0; const n = t.cards.length;
    const draw = () => {
      const c = t.cards[i]; const m = view();
      m.innerHTML = fbar('#m-' + tid, progHTML(n, i), `${i + 1}/${n}`) + `<div class="wrap focus-main"><div class="screen">
        <span class="px muted">${esc(t.name)}</span><h1 class="h-m">${esc(c.title)}</h1><div class="lesson">${c.html}</div></div></div>`;
      const last = i === n - 1;
      dock(`<div class="acts">${i ? '<button class="textbtn" id="prev">Zurück</button>' : ''}<button class="btn" id="nxt">${last ? 'Jetzt üben' : 'Weiter'}</button></div>`);
      $('#prev', dockEl) && ($('#prev', dockEl).onclick = () => { i--; draw(); });
      $('#nxt', dockEl).onclick = () => { if (last) { mod(tid).learned = true; save(); location.hash = '#p-' + tid; } else { i++; draw(); window.scrollTo({ top: 0 }); } };
      typeset(m);
    };
    let tx = null, ty = null;
    const ts = (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; };
    const te = (e) => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null; if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.6 || e.target.closest('mjx-container, table, .mjx-wide, .dock')) return; if (dx < 0 && i < n - 1) { i++; draw(); } else if (dx > 0 && i > 0) { i--; draw(); } };
    const mm = view(); mm.ontouchstart = ts; mm.ontouchend = te;
    keyHandler = (e) => { if (e.key === 'ArrowRight' || e.key === 'Enter') $('#nxt', dockEl)?.click(); else if (e.key === 'ArrowLeft' && i > 0) { i--; draw(); } };
    draw();
  }

  /* ---------- Üben (Runde à 5) ---------- */
  function practiceView(arg) {
    const [scope, onlyGen] = arg.split('--');
    const mix = scope === 'mix';
    const tids = mix ? (PATH.filter((t) => S.hist[t]?.length).length ? PATH.filter((t) => S.hist[t]?.length) : course().order.slice(0, 3)) : [scope];
    if (!mix && !TOPIC[scope]) return home();
    setFocus(true); lastKeys = [];
    const back = mix ? '#start' : '#m-' + scope;
    const R0 = { items: [], marks: [], idx: 0 };
    const nextItem = () => { const c = chooseGen(tids, onlyGen); return makeItem(c.tid, c.g); };
    function draw() {
      const it = R0.items[R0.idx] || (R0.items[R0.idx] = nextItem()); let checked = false, hinted = false;
      const m = view();
      m.innerHTML = fbar(back, progHTML(ROUND, R0.idx, R0.marks), `${R0.idx + 1}/${ROUND}`) + `<div class="wrap focus-main"><div class="screen task" id="tk">
        <span class="px muted">${esc(mix ? TOPIC[it.tid].name : it.gname)}</span><div class="q">${it.p.q}</div><div class="slot"></div><div class="hintslot"></div></div></div>`;
      const ui = answerUI(it, { onEnter: () => (checked ? go() : check()), onChange: (has) => { const b = $('#chk', dockEl); if (b) b.disabled = !has; } });
      $('.slot', m).appendChild(ui);
      dock(`<div class="acts"><button class="textbtn" id="idk">Weiß nicht</button><button class="textbtn" id="hint">Tipp</button><button class="btn" id="chk" disabled>Prüfen</button></div>`);
      $('#chk', dockEl).onclick = check; $('#idk', dockEl).onclick = () => { it.input = ''; settle(false, true); };
      $('#hint', dockEl).onclick = (e) => { hinted = true; e.target.remove(); $('.hintslot', m).innerHTML = `<div class="hint">${it.p.hint || 'Schau dir die Karten unter „Verstehen“ an.'}</div>`; typeset($('.hintslot', m)); };
      typeset(m).then(() => ui.focusFirst());
      function check() {
        if (checked) return; const r = checkAnswer(it.p.ans, it.input);
        if (r.empty) return;
        if (r.parseError) { const pv = $('.preview', m); if (pv) { pv.innerHTML = ''; const s = document.createElement('span'); s.className = 'err'; s.textContent = r.msg; pv.appendChild(s); } return; }
        settle(!!r.ok, false, r.msg);
      }
      function settle(ok, gaveUp, msg) {
        checked = true; it.ok = ok; record(it.tid, it.gid, ok); R0.marks[R0.idx] = ok ? 'ok' : 'bad';
        ui.lock(); ui.mark(ok); $('.prog', m).outerHTML = progHTML(ROUND, R0.idx, R0.marks);
        if (ok) glitch($('.q', m)); else shake($('.slot', m));
        const last = R0.idx === ROUND - 1;
        dock(`<div class="verdict"><b>${ok ? (hinted ? 'Richtig.' : pick(['Richtig.', 'Sauber.', 'Genau.'])) : gaveUp ? 'Kein Problem.' : 'Nicht ganz.'}</b>${ok ? '' : `<span>Lösung: ${correctHTML(it.p)}</span>`}${!ok && msg ? `<span class="muted">${esc(msg)}</span>` : ''}</div>
          <div id="solbox" hidden>${solHTML(it.p)}</div><div class="tutor-out" id="tout"></div>
          <div class="acts"><button class="textbtn" id="showsol">Lösungsweg</button>${!ok && sample ? '<button class="textbtn" id="why">Erklären</button>' : ''}<button class="btn" id="nxt">${last ? 'Fertig' : 'Weiter'}</button></div>`, ok ? 'ok' : 'bad');
        typeset(dockEl);
        $('#showsol', dockEl).onclick = (e) => { const b = $('#solbox', dockEl); b.hidden = !b.hidden; e.target.textContent = b.hidden ? 'Lösungsweg' : 'Ausblenden'; };
        $('#why', dockEl) && ($('#why', dockEl).onclick = (e) => explain(it, $('#tout', dockEl), e.target));
        $('#nxt', dockEl).onclick = go;
        if (FINE) $('#nxt', dockEl).focus({ preventScroll: true }); else document.activeElement?.blur?.();
      }
      function go() { if (R0.idx === ROUND - 1) return summary(); R0.idx++; draw(); window.scrollTo({ top: 0 }); }
      keyHandler = (e) => {
        if (e.target.tagName === 'INPUT') return;
        if (it.p.ans.type === 'mc' && !checked && /^[1-4]$/.test(e.key)) m.querySelectorAll('.opt')[+e.key - 1]?.click();
        else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { if (checked) go(); else if (it.input !== '') check(); }
      };
    }
    function summary() {
      killDock(); keyHandler = null; const score = R0.items.filter((x) => x.ok).length; const m = view();
      let title = `${score} von ${ROUND}.`, line = score >= PASS ? 'Stark.' : score >= 2 ? 'Wird. Eine Runde noch, dann sitzt es.' : 'Schau dir die Karten nochmal an, dann klappt’s.';
      let newlyDone = false;
      if (!mix && !onlyGen) { const md = mod(scope); md.rounds++; md.best = Math.max(md.best, score); if (score >= PASS && !md.done) { md.done = true; md.learned = true; newlyDone = true; } save(); }
      if (newlyDone) line = `${TOPIC[scope].name} sitzt.`;
      const nx = nextUp();
      m.innerHTML = fbar(back, progHTML(ROUND, ROUND, R0.marks), '') + `<div class="wrap focus-main"><div class="screen">
        <div class="big">${score}/${ROUND}</div><h1 class="h-m">${esc(line)}</h1>
        <div class="list">${R0.items.map((x, i) => `<div><span class="n px">0${i + 1}</span><span><span class="name" style="font-size:16px">${esc(x.gname)}</span></span><span class="st ${x.ok ? 'okc' : 'badc'}">${x.ok ? '✓' : '✕'}</span></div>`).join('')}</div>
        <div class="actions">${newlyDone && nx ? `<a class="btn" href="#${nx.stage === 'learn' ? 'l' : 'p'}-${nx.tid}">Weiter: ${esc(TOPIC[nx.tid].name)}</a><a class="textbtn" href="#start">Zum Kurs</a>`
          : `<button class="btn" id="again">Noch eine Runde</button>${!mix && score < 2 ? `<a class="textbtn" href="#l-${scope}">Karten ansehen</a>` : ''}<a class="textbtn" href="#start">Zum Kurs</a>`}</div></div></div>`;
      if (newlyDone) { glitch($('.big', m)); toast(`${TOPIC[scope].name} ✓`); }
      $('#again', m) && ($('#again', m).onclick = () => { R0.items = []; R0.marks = []; R0.idx = 0; draw(); });
      drawTop();
    }
    draw();
  }

  /* ============================================================
     Prüfungssimulation (wie der Kontrolltest: 26 Aufgaben, 75 Min)
     ============================================================ */
  function examView() {
    clearInterval(timerInt);
    if (!S.run || S.run.done) {
      setFocus(false); killDock(); const last = S.tests.slice(-3).reverse();
      view().innerHTML = `<div class="view"><div class="stack">
        <a class="textbtn" href="#start" style="justify-self:start;padding-left:0">← Kurs</a>
        <h1 class="h-l">Prüfungssimulation</h1>
        <p class="lead">26 Aufgaben aus allen Themen, 75 Minuten am Stück, ohne Hilfsmittel. Wie der Mathe-Kontrolltest zum Studienstart. Auswertung erst am Ende.</p>
        <div class="row"><button class="btn" id="go">Starten</button></div></div>
        ${last.length ? `<div><div class="sec-label"><span class="px">Bisher</span></div><div class="kv">${last.map((x) => `<div><span>${new Date(x.date).toLocaleDateString('de-DE')}</span><span class="b ${x.pct < 50 ? 'lo' : x.pct >= 80 ? 'hi' : ''}"><i style="width:${x.pct}%"></i></span><span class="px">${x.pct} %</span></div>`).join('')}</div></div>` : ''}</div>`;
      $('#go').onclick = () => { const items = []; EXAM.forEach((t) => shuffle(TOPIC[t].gens).slice(0, 2).forEach((g) => items.push(makeItem(t, g)))); S.run = { items, idx: 0, start: Date.now(), dur: 75 * 60e3, done: false }; save(); examView(); };
      return;
    }
    setFocus(true); const run = S.run; const n = run.items.length;
    const draw = () => {
      const it = run.items[run.idx]; const m = view();
      m.innerHTML = fbar('#start', `<div class="qnav">${run.items.map((x, i) => `<button type="button" class="${i === run.idx ? 'cur' : ''} ${String(x.input).trim() ? 'done' : ''}" data-i="${i}" aria-label="Aufgabe ${i + 1}">${i + 1}</button>`).join('')}</div>`, '<span class="timer" id="tm"></span>') +
        `<div class="wrap focus-main"><div class="screen task"><span class="px muted">Aufgabe ${run.idx + 1} von ${n} · ${esc(TOPIC[it.tid].name)}</span><div class="q">${it.p.q}</div><div class="slot"></div><div id="conf"></div></div></div>`;
      const ui = answerUI(it, { onEnter: () => go(1), onChange: () => { save(); m.querySelector(`.qnav [data-i="${run.idx}"]`)?.classList.toggle('done', String(it.input).trim() !== ''); } });
      $('.slot', m).appendChild(ui);
      m.querySelectorAll('.qnav button').forEach((b) => (b.onclick = () => { run.idx = +b.dataset.i; save(); draw(); }));
      m.querySelector('.qnav .cur')?.scrollIntoView({ block: 'nearest', inline: 'center' });
      dock(`<div class="acts">${run.idx ? '<button class="textbtn" id="pv">Zurück</button>' : ''}<button class="textbtn" id="sub">Abgeben</button><button class="btn" id="nx">${run.idx === n - 1 ? 'Abgeben' : 'Weiter'}</button></div>`);
      $('#pv', dockEl) && ($('#pv', dockEl).onclick = () => go(-1)); $('#nx', dockEl).onclick = () => go(1); $('#sub', dockEl).onclick = ask;
      typeset(m).then(() => ui.focusFirst()); tick();
    };
    const go = (d) => { if (run.idx + d >= n) return ask(); run.idx = Math.max(0, run.idx + d); save(); draw(); window.scrollTo({ top: 0 }); };
    function ask() {
      const open = run.items.filter((x) => !String(x.input).trim()).length;
      dock(`<div class="verdict"><b>Abgeben?</b><span class="muted">${open ? `${open} Aufgabe${open > 1 ? 'n' : ''} noch leer.` : 'Alles beantwortet.'}</span></div><div class="acts"><button class="textbtn" id="no">Weiter bearbeiten</button><button class="btn" id="yes">Abgeben</button></div>`);
      $('#no', dockEl).onclick = draw; $('#yes', dockEl).onclick = finish;
    }
    function tick() { const el = $('#tm'); if (!el) return; const left = Math.max(0, run.dur - (Date.now() - run.start)); el.textContent = `${String(Math.floor(left / 60000)).padStart(2, '0')}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`; el.classList.toggle('low', left < 5 * 60e3); if (left <= 0) finish(); }
    timerInt = setInterval(tick, 1000);
    function finish() {
      clearInterval(timerInt); killDock(); const by = {};
      run.items.forEach((x) => { x.ok = !!checkAnswer(x.p.ans, x.input).ok; if (String(x.input).trim()) record(x.tid, x.gid, x.ok); (by[x.tid] = by[x.tid] || { n: 0, ok: 0 }).n++; if (x.ok) by[x.tid].ok++; });
      const okN = run.items.filter((x) => x.ok).length, pct = Math.round(okN / n * 100);
      run.done = true; S.tests.push({ date: Date.now(), pct, by }); save();
      const rows = Object.keys(by).map((t) => ({ t, v: by[t].ok / by[t].n, s: `${by[t].ok}/${by[t].n}` })).sort((a, b) => a.v - b.v);
      setFocus(false); const m = view();
      m.innerHTML = `<div class="view"><div class="stack"><span class="px muted">Prüfungssimulation · ${okN} von ${n} richtig</span><div class="big">${pct} %</div>
          <p class="lead">${pct >= 80 ? 'Das sitzt. Schließ die roten Lücken unten, dann bist du durch.' : pct >= 50 ? 'Solide Basis. Unten siehst du, wo es sich am meisten lohnt.' : 'Kein Grund zur Panik. Dein Kurs setzt genau bei den roten Themen an.'}</p>
          <div class="row"><a class="btn" href="#start">Zum Kurs</a></div></div>
        <div><div class="sec-label"><span class="px">Nach Thema</span></div><div class="kv">${rows.map((r) => `<a href="#m-${r.t}"><span>${esc(TOPIC[r.t].name)}</span><span class="b ${r.v < 0.5 ? 'lo' : r.v >= 1 ? 'hi' : ''}"><i style="width:${Math.max(4, r.v * 100)}%"></i></span><span class="px">${r.s}</span></a>`).join('')}</div></div>
        <div><div class="sec-label"><span class="px">Alle Aufgaben</span></div>${run.items.map((x, i) => `<details class="rev"><summary><span class="px ${x.ok ? 'okc' : 'badc'}">${x.ok ? '✓' : '✕'} ${String(i + 1).padStart(2, '0')}</span><span>${esc(TOPIC[x.tid].name)}</span></summary><div class="stack"><div class="q">${x.p.q}</div><p class="muted">Deine Antwort: ${x.p.ans.type === 'mc' ? (x.input !== '' ? x.p.ans.options[+x.input] : 'leer') : (String(x.input).trim() ? esc(x.input) : 'leer')} · Richtig: ${correctHTML(x.p)}</p>${solHTML(x.p)}</div></details>`).join('')}</div></div>`;
      m.querySelectorAll('details.rev').forEach((d) => d.addEventListener('toggle', () => d.open && typeset(d), { once: true }));
      drawTop();
    }
    draw();
  }

  /* ---------- Nachschlagen ---------- */
  function lookupView() {
    setFocus(false); killDock(); const m = view();
    m.innerHTML = `<div class="view"><div class="stack"><a class="textbtn" href="#start" style="justify-self:start;padding-left:0">← Kurs</a><h1 class="h-l">Nachschlagen</h1><p class="lead">Alle Regeln, Beispiele und Fallen.</p></div>
      <div class="list" style="border-top:1px solid var(--ink)">${PATH.map((t) => `<details class="topic"><summary><span class="px muted">${nn(t)}</span><span class="name">${esc(TOPIC[t].name)}</span></summary><div class="body">${TOPIC[t].cards.map((c) => `<div><h3>${esc(c.title)}</h3><div class="lesson">${c.html}</div></div>`).join('')}</div></details>`).join('')}</div></div>`;
    m.querySelectorAll('details.topic').forEach((d) => d.addEventListener('toggle', () => d.open && typeset(d), { once: true }));
  }

  /* ---------- Fortschritt sichern / übertragen ---------- */
  function backupView() {
    setFocus(false); killDock(); const m = view();
    m.innerHTML = `<div class="view"><div class="stack"><a class="textbtn" href="#start" style="justify-self:start;padding-left:0">← Kurs</a>
        <h1 class="h-l">Fortschritt sichern</h1><p class="lead">Dein Fortschritt bleibt automatisch in diesem Browser gespeichert. Mit dem Code kannst du ihn zusätzlich sichern oder auf ein anderes Gerät mitnehmen.</p></div>
      <div class="stack"><span class="px">Dein Code</span><textarea class="code" id="out" readonly rows="4">…</textarea><div class="row"><button class="btn" id="copy">Code kopieren</button></div></div>
      <div class="stack"><span class="px">Code von einem anderen Gerät laden</span><textarea class="code" id="in" rows="3" placeholder="Code hier einfügen"></textarea><div class="row"><button class="btn line" id="load" disabled>Laden</button><span class="muted" id="msg"></span></div></div></div>`;
    const out = $('#out', m), inp = $('#in', m), load = $('#load', m), msg = $('#msg', m);
    exportCode().then((c) => { out.value = c; });
    $('#copy', m).onclick = async () => { try { await navigator.clipboard.writeText(out.value); toast('Code kopiert'); } catch (e) { out.focus(); out.select(); toast('Markiert – jetzt kopieren'); } };
    let armed = null;
    inp.oninput = () => { load.disabled = !inp.value.trim(); armed = null; load.textContent = 'Laden'; msg.textContent = ''; };
    load.onclick = async () => {
      try {
        const data = armed || (await importCode(inp.value));
        if (!armed) { armed = data; load.textContent = `Ja, Stand von ${data.name || 'unbekannt'} laden`; msg.textContent = 'Das ersetzt den Fortschritt auf diesem Gerät.'; return; }
        S = data; save(); toast('Fortschritt geladen'); location.hash = '#start';
      } catch (e) { msg.textContent = e.message || 'Der Code passt nicht.'; armed = null; }
    };
  }

  /* ---------- Kopfzeile & Menü ---------- */
  function drawTop() {
    const st = streak(); $('#streak').innerHTML = st ? `<span class="dot"></span> ${st} ${st === 1 ? 'Tag' : 'Tage'}` : '';
    const a = $('#avatarBtn'); a.textContent = (S.name || '?').trim().charAt(0).toUpperCase() || '?'; a.hidden = !S.onboarded;
  }
  const menu = $('#menu');
  function openMenu(show) {
    menu.hidden = !show; $('#avatarBtn').setAttribute('aria-expanded', String(show)); if (!show) return;
    menu.innerHTML = `<div class="px muted" style="padding:10px 12px 6px">${esc(S.name)}</div>
      <a href="#einstufung">Einstufung wiederholen</a><a href="#pruefung">Prüfungssimulation</a><a href="#nachschlagen">Nachschlagen</a><a href="#name">Name ändern</a><a href="#sichern">Fortschritt sichern</a><hr>
      <button class="danger" id="reset" type="button">Fortschritt löschen</button>`;
    menu.querySelectorAll('a').forEach((x) => (x.onclick = () => openMenu(false)));
    const rb = $('#reset', menu); let armed = false;
    rb.onclick = () => { if (!armed) { armed = true; rb.textContent = 'Wirklich alles löschen?'; return; } S = fresh(); save(); openMenu(false); location.hash = '#hallo'; route(); };
  }
  $('#avatarBtn').onclick = (e) => { e.stopPropagation(); openMenu(menu.hidden); };
  document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target)) openMenu(false); });

  /* ---------- Routing ---------- */
  function route() {
    clearInterval(timerInt); keyHandler = null; openMenu(false); view().ontouchstart = null; view().ontouchend = null;
    const h = (location.hash || '#start').slice(1);
    if (!S.onboarded && !['pruefung', 'nachschlagen', 'sichern'].includes(h)) { startOnboarding(false); drawTop(); return; }
    if (h === 'einstufung') startOnboarding(true);
    else if (h === 'name') startOnboarding(false, true);
    else if (h === 'hallo') startOnboarding(false);
    else if (h === 'pruefung') examView();
    else if (h === 'nachschlagen') lookupView();
    else if (h === 'sichern') backupView();
    else if (h.startsWith('m-')) moduleView(h.slice(2));
    else if (h.startsWith('l-')) learnView(h.slice(2));
    else if (h.startsWith('p-')) practiceView(h.slice(2));
    else home();
    drawTop(); window.scrollTo({ top: 0 });
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) openMenu(false); else keyHandler && keyHandler(e); });
  window.addEventListener('hashchange', route);
  route();
})();
