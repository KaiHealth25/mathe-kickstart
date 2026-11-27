// Prüft alle Generatoren: Musterlösung wird akzeptiert, falsche Antwort abgelehnt, keine kaputten Strings.
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'topics1.js', 'topics2.js', 'topics3.js', 'topics0.js'].map((f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8').replace(/if \(typeof module[^\n]*\n/g, '')).join('\n;\n');
const ctx = { console, Math }; vm.createContext(ctx);
vm.runInContext(src + '\n;this.TOPICS=TOPICS;this.checkAnswer=checkAnswer;this.parse=parse;this.toTeX=toTeX;', ctx);
const { TOPICS, checkAnswer } = ctx;
const N = +process.argv[2] || 400;
let fails = 0, total = 0;
const bad = (s) => /undefined|NaN|\[object|Infinity(?!\})/.test(s);
for (const t of TOPICS) for (const g of t.gens) {
  const errs = new Map();
  for (let i = 0; i < N; i++) {
    total++;
    let p; try { p = g.fn(); } catch (e) { errs.set('throw: ' + e.message, (errs.get('throw: ' + e.message) || 0) + 1); continue; }
    const a = p.ans; const txt = [p.q, ...(p.sol || []), p.hint || '', a.show || '', ...(a.options || [])].join(' ');
    const add = (k) => errs.set(k, (errs.get(k) || 0) + 1);
    if (bad(txt)) add('bad text: ' + txt.match(/.{0,40}(undefined|NaN|\[object|Infinity).{0,40}/)?.[0]);
    if (!p.sol || !p.sol.length) add('no solution');
    let input;
    const frac = (v) => { for (let d = 1; d <= 2000; d++) { const n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-9) { const g = (x, y) => (y ? g(y, x % y) : Math.abs(x)); const k = g(n, d); return `${n / k}/${d / k}`; } } return String(v); };
    if (a.type === 'num') input = a.reduced ? frac(a.value) : String(a.value);
    else if (a.type === 'set') input = a.values.length ? a.values.join('; ') : 'keine';
    else if (a.type === 'tuple') input = a.values.join('; ');
    else if (a.type === 'expr') input = a.value;
    else if (a.type === 'mc') { input = '0'; if (new Set(a.options).size !== a.options.length) add('mc duplicate options: ' + a.options.join(' | ')); if (a.options.length < 2) add('mc too few'); }
    if (a.type !== 'mc' && a.type !== 'expr' && (a.values || [a.value]).some((v) => typeof v !== 'number' || !isFinite(v))) add('non-finite value');
    const r = checkAnswer(a, input);
    if (!r.ok) add(`correct rejected (${a.type}): "${input}" ${r.msg || ''}`);
    // falsche Antworten
    let wrong;
    if (a.type === 'num') wrong = String(a.value + 1);
    else if (a.type === 'tuple') wrong = a.values.map((v, i) => (i === 0 ? v + 1 : v)).join(';');
    else if (a.type === 'set' && a.values.length) wrong = a.values.map((v, i) => (i === 0 ? v + 1.5 : v)).join(';');
    else if (a.type === 'expr') wrong = `(${a.value})+1.3*x`;
    else if (a.type === 'mc') wrong = '1';
    if (wrong !== undefined && a.type === 'expr' && a.mode === 'antideriv') wrong = `(${a.value})+x^2`;
    if (wrong !== undefined && checkAnswer(a, wrong).ok) add(`wrong accepted (${a.type}): "${wrong}"`);
  }
  if (errs.size) { fails++; console.log(`✗ ${t.id}/${g.id}`); for (const [k, v] of errs) console.log(`    ${v}× ${k}`); }
}
console.log(`\n${TOPICS.length} Themen, ${TOPICS.reduce((s, t) => s + t.gens.length, 0)} Generatoren, ${total} Aufgaben getestet, ${fails} Generatoren mit Problemen.`);
process.exit(fails ? 1 : 0);
