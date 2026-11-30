// Prüft, dass die Reserve-Darstellung jede Formel (Lernkarten + Generatoren) versteht und kein „<“ als HTML-Tag verschluckt wird.
const fs = require('fs'), vm = require('vm'), path = require('path');
const read = (f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8').replace(/if \(typeof module[^\n]*/g, '');
const ctx = { console, Math }; vm.createContext(ctx);
vm.runInContext(['core.js', 'mathml.js', 'topics1.js', 'topics2.js', 'topics3.js', 'topics0.js'].map(read).join('\n;\n') + '\n;this.TOPICS=TOPICS;this.TexML=TexML;this.m=m;', ctx);
const { TOPICS, TexML, m } = ctx; let n = 0, fails = 0; const seen = new Set();
const fail = (where, msg) => { fails++; if (fails < 30) console.log('✗', where, msg); };
function check(where, html) {
  html = String(html);
  for (const [all, a, b] of html.matchAll(new RegExp(TexML.RE))) {
    if (seen.has(all)) continue; seen.add(all); n++;
    if (/<[a-zA-Z/!]/.test(all)) fail(where, 'HTML-Tag in Formel: ' + all);
    const tex = (a ?? b).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const ml = TexML.toMathML(tex, b !== undefined);
    const st = []; for (const [, close, tag] of ml.matchAll(/<(\/?)([a-z]+)[^>]*>/g)) { if (!close) st.push(tag); else if (st.pop() !== tag) { fail(where, 'kaputtes MathML: ' + all); break; } }
    if (st.length) fail(where, 'offenes MathML: ' + all);
    const txt = ml.replace(/<[^>]+>/g, ''); if (/[\\{}^]/.test(txt.replace(/[{}]/g, (c) => (/\\[{}]|cases/.test(tex) ? '' : c)))) fail(where, 'Rohtext übrig: ' + all + ' → ' + txt);
  }
  if (/\\[(\[]/.test(html.replace(new RegExp(TexML.RE), ''))) fail(where, 'offene Formel: ' + html.slice(0, 120));
}
for (const t of TOPICS) {
  t.cards.forEach((c) => check(t.id + '/' + c.title, c.html));
  for (const g of t.gens) for (let k = 0; k < (+process.argv[2] || 200); k++) { const p = g.fn(); [p.q, ...(p.sol || []), p.hint || '', ...(p.ans.options || []), p.ans.show ? m(p.ans.show) : ''].forEach((x) => check(t.id + '/' + g.id, x)); }
}
if (TexML.unknown.size) fail('unbekannte Befehle', [...TexML.unknown].join(' '));
console.log(`${n} Formeln geprüft, ${fails} Fehler`); process.exit(fails ? 1 : 0);
