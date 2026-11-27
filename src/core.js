/* ============================================================
   core.js – Zufall, exakte Brüche, Formel-Parser, Antwortprüfung
   ============================================================ */

// ---------- Zufall ----------
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const Rnz = (a, b) => { let v; do { v = R(a, b); } while (v === 0); return v; };
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

// ---------- Exakte Brüche ----------
class Q {
  constructor(n, d = 1) {
    if (d === 0) throw new Error('Nenner 0');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.n = n / g; this.d = d / g;
  }
  static of(x) { return x instanceof Q ? x : new Q(x, 1); }
  add(o) { o = Q.of(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Q.of(o); return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Q.of(o); return new Q(this.n * o.n, this.d * o.d); }
  div(o) { o = Q.of(o); return new Q(this.n * o.d, this.d * o.n); }
  neg() { return new Q(-this.n, this.d); }
  abs() { return new Q(Math.abs(this.n), this.d); }
  get v() { return this.n / this.d; }
  get isInt() { return this.d === 1; }
  tex() { if (this.d === 1) return String(this.n); return (this.n < 0 ? '-' : '') + `\\frac{${Math.abs(this.n)}}{${this.d}}`; }
  str() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`; }
}
const qtex = (x) => (x instanceof Q ? x.tex() : String(x));

// ---------- TeX-Helfer ----------
// Baut eine Summe aus [koeff, symbol]-Paaren mit sauberen Vorzeichen: [[2,'x^2'],[-1,'x'],[3,'']] -> 2x^2 - x + 3
function sum(terms, opts = {}) {
  let out = '';
  for (const [cRaw, sym] of terms) {
    const c = Q.of(cRaw);
    if (c.n === 0) continue;
    const neg = c.n < 0; const a = c.abs();
    let coef;
    if (sym && a.n === 1 && a.d === 1) coef = '';
    else coef = a.tex();
    const body = coef + (sym || '');
    if (out === '') out = (neg ? '-' : '') + body;
    else out += (neg ? ' - ' : ' + ') + body;
  }
  return out === '' ? '0' : out;
}
// dasselbe für Parser-Syntax (Musterlösung als Eingabestring)
function sumStr(terms) {
  let out = '';
  for (const [cRaw, sym] of terms) {
    const c = Q.of(cRaw);
    if (c.n === 0) continue;
    const neg = c.n < 0; const a = c.abs();
    let coef = (sym && a.n === 1 && a.d === 1) ? '' : (a.d === 1 ? String(a.n) : `(${a.n}/${a.d})`);
    const body = coef + (coef && sym ? '*' : '') + (sym || '');
    if (out === '') out = (neg ? '-' : '') + body;
    else out += (neg ? '-' : '+') + body;
  }
  return out === '' ? '0' : out;
}
// Vorzeichen-Zahl für "x + b": sgn(3) -> "+ 3", sgn(-3) -> "- 3"
const sgn = (b) => (Q.of(b).n < 0 ? `- ${Q.of(b).abs().tex()}` : `+ ${Q.of(b).tex()}`);
// Zahl in Klammern, wenn negativ
const par = (b) => (Q.of(b).n < 0 ? `(${Q.of(b).tex()})` : Q.of(b).tex());
const vec = (arr) => `\\begin{pmatrix}${arr.map(qtex).join('\\\\')}\\end{pmatrix}`;
const fmtDe = (x, digits = 2) => {
  const r = Math.round(x * 10 ** digits) / 10 ** digits;
  return String(r).replace('.', ',');
};

// ============================================================
// Formel-Parser (Eingaben wie 3/4, 2sqrt(3), x^2-1, e^(2x), 3pi/4)
// ============================================================
const FUNCS = ['sqrt', 'wurzel', 'sin', 'cos', 'tan', 'ln', 'lg', 'log', 'exp', 'abs', 'arcsin', 'arccos', 'arctan'];
const CONSTS = { pi: Math.PI, e: Math.E };

function normalize(s) {
  return String(s)
    .replace(/\s+/g, ' ')
    .replace(/[·×∙⋅]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–—]/g, '-')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .replace(/∞/g, 'inf')
    .replace(/\*\*/g, '^')
    .trim();
}

function tokenize(src) {
  const s = normalize(src);
  const toks = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ') { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
      // wissenschaftliche Schreibweise 4e-7 / 2.5E3
      const sci = s.slice(j).match(/^[eE][+-]?\d+/);
      if (sci) { const num = parseFloat(s.slice(i, j) + sci[0]); toks.push({ k: 'num', v: num }); i = j + sci[0].length; continue; }
      const txt = s.slice(i, j);
      if ((txt.match(/\./g) || []).length > 1 || txt === '.') throw new Error('Zahl nicht lesbar: ' + txt);
      toks.push({ k: 'num', v: parseFloat(txt) }); i = j; continue;
    }
    if (/[a-zA-ZäöüÄÖÜ]/.test(c)) {
      let j = i; while (j < s.length && /[a-zA-ZäöüÄÖÜ]/.test(s[j])) j++;
      let word = s.slice(i, j).toLowerCase();
      i = j;
      // Wort in bekannte Namen + Einzelvariablen zerlegen
      while (word.length) {
        if (word.startsWith('unendlich')) { toks.push({ k: 'num', v: Infinity }); word = word.slice(9); continue; }
        if (word.startsWith('inf')) { toks.push({ k: 'num', v: Infinity }); word = word.slice(3); continue; }
        const f = FUNCS.slice().sort((a, b) => b.length - a.length).find((n) => word.startsWith(n));
        if (f) {
          const name = f === 'wurzel' ? 'sqrt' : f;
          const tok = { k: 'fn', v: name };
          word = word.slice(f.length);
          // log_2(...) Basis
          if (name === 'log' && !word.length && s[i] === '_') {
            let j2 = i + 1; while (j2 < s.length && /[0-9.]/.test(s[j2])) j2++;
            tok.base = parseFloat(s.slice(i + 1, j2)); i = j2;
          }
          toks.push(tok); continue;
        }
        if (word.startsWith('pi')) { toks.push({ k: 'const', v: 'pi' }); word = word.slice(2); continue; }
        const ch = word[0]; word = word.slice(1);
        if (ch === 'e') toks.push({ k: 'const', v: 'e' });
        else toks.push({ k: 'var', v: ch });
      }
      continue;
    }
    if ('+-*/^()|!'.includes(c)) { toks.push({ k: 'op', v: c }); i++; continue; }
    if (c === '[' ) { toks.push({ k: 'op', v: '(' }); i++; continue; }
    if (c === ']' ) { toks.push({ k: 'op', v: ')' }); i++; continue; }
    throw new Error('Unbekanntes Zeichen: ' + c);
  }
  return toks;
}

function parse(src) {
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v) => peek() && peek().k === 'op' && peek().v === v;
  const eat = (v) => { if (!isOp(v)) throw new Error(`„${v}“ erwartet`); p++; };

  function expr() {
    let a = term();
    while (isOp('+') || isOp('-')) { const op = toks[p++].v; a = { t: 'bin', op, a, b: term() }; }
    return a;
  }
  function startsPrimary(t) { return t && (t.k === 'num' || t.k === 'var' || t.k === 'const' || t.k === 'fn' || (t.k === 'op' && t.v === '(')); }
  function term() {
    let a = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) { const op = toks[p++].v; a = { t: 'bin', op, a, b: unary() }; }
      else if (startsPrimary(peek())) { a = { t: 'bin', op: '*', a, b: power(), imp: true }; }
      else break;
    }
    return a;
  }
  function unary() {
    if (isOp('-')) { p++; return { t: 'neg', a: unary() }; }
    if (isOp('+')) { p++; return unary(); }
    return power();
  }
  function power() {
    const base = postfix();
    if (isOp('^')) { p++; return { t: 'bin', op: '^', a: base, b: unary() }; }
    return base;
  }
  function postfix() {
    let a = primary();
    while (isOp('!')) { p++; a = { t: 'fact', a }; }
    return a;
  }
  function primary() {
    const t = peek();
    if (!t) throw new Error('Eingabe endet zu früh');
    if (t.k === 'num') { p++; return { t: 'num', v: t.v }; }
    if (t.k === 'var') { p++; return { t: 'var', n: t.v }; }
    if (t.k === 'const') { p++; return { t: 'const', n: t.v }; }
    if (t.k === 'fn') {
      p++;
      let exp = null;
      if (isOp('^')) { p++; exp = primary(); } // sin^2(x)
      let arg;
      if (isOp('(')) { p++; arg = expr(); eat(')'); }
      else arg = power();
      let node = { t: 'fn', f: t.v, a: arg, base: t.base };
      if (exp) node = { t: 'bin', op: '^', a: node, b: exp };
      return node;
    }
    if (t.k === 'op' && t.v === '(') { p++; const e = expr(); eat(')'); return { t: 'par', a: e }; }
    if (t.k === 'op' && t.v === '|') { p++; const e = expr(); eat('|'); return { t: 'fn', f: 'abs', a: e }; }
    throw new Error(`Unerwartetes „${t.v}“`);
  }
  const ast = expr();
  if (p < toks.length) throw new Error(`Unerwartetes „${toks[p].v}“`);
  return ast;
}

function fact(n) { if (n < 0 || !Number.isInteger(n)) return NaN; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }

function evaluate(ast, env = {}) {
  switch (ast.t) {
    case 'num': return ast.v;
    case 'par': return evaluate(ast.a, env);
    case 'const': return CONSTS[ast.n];
    case 'var': if (!(ast.n in env)) throw new Error(`Variable ${ast.n} gehört nicht in diese Antwort`); return env[ast.n];
    case 'neg': return -evaluate(ast.a, env);
    case 'fact': return fact(evaluate(ast.a, env));
    case 'bin': {
      const a = evaluate(ast.a, env), b = evaluate(ast.b, env);
      switch (ast.op) {
        case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return a / b;
        case '^': return Math.pow(a, b);
      }
      break;
    }
    case 'fn': {
      const x = evaluate(ast.a, env);
      switch (ast.f) {
        case 'sqrt': return Math.sqrt(x);
        case 'sin': return Math.sin(x); case 'cos': return Math.cos(x); case 'tan': return Math.tan(x);
        case 'arcsin': return Math.asin(x); case 'arccos': return Math.acos(x); case 'arctan': return Math.atan(x);
        case 'ln': return Math.log(x);
        case 'lg': return Math.log10(x);
        case 'log': return ast.base ? Math.log(x) / Math.log(ast.base) : Math.log10(x);
        case 'exp': return Math.exp(x);
        case 'abs': return Math.abs(x);
      }
    }
  }
  return NaN;
}

function usesVars(ast, set = new Set()) {
  if (!ast) return set;
  if (ast.t === 'var') set.add(ast.n);
  ['a', 'b'].forEach((k) => ast[k] && typeof ast[k] === 'object' && usesVars(ast[k], set));
  return set;
}

// AST -> TeX (für die Live-Vorschau der Eingabe)
function toTeX(ast) {
  const P = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 4 };
  function prec(n) { if (n.t === 'bin') return P[n.op]; if (n.t === 'neg') return 1.5; return 9; }
  function wrap(n, minP) { const s = go(n); return prec(n) < minP ? `\\left(${s}\\right)` : s; }
  function go(n) {
    switch (n.t) {
      case 'num': return n.v === Infinity ? '\\infty' : String(n.v).replace('.', '{,}');
      case 'var': return n.n;
      case 'const': return n.n === 'pi' ? '\\pi' : 'e';
      case 'par': return go(n.a);
      case 'neg': return '-' + wrap(n.a, 2);
      case 'fact': return wrap(n.a, 9) + '!';
      case 'fn': {
        const inner = go(n.a);
        if (n.f === 'sqrt') return `\\sqrt{${inner}}`;
        if (n.f === 'abs') return `\\left|${inner}\\right|`;
        if (n.f === 'exp') return `e^{${inner}}`;
        const name = n.f === 'log' && n.base ? `\\log_{${n.base}}` : (['sin', 'cos', 'tan', 'ln', 'lg', 'log', 'arcsin', 'arccos', 'arctan'].includes(n.f) ? `\\${n.f === 'lg' ? 'operatorname{lg}' : n.f}` : n.f);
        return `${name}\\left(${inner}\\right)`;
      }
      case 'bin': {
        if (n.op === '/') return `\\frac{${go(n.a)}}{${go(n.b)}}`;
        if (n.op === '^') return `{${wrap(n.a, 9)}}^{${go(n.b)}}`;
        if (n.op === '*') {
          const l = wrap(n.a, 2), r = wrap(n.b, 2);
          const implicit = (n.b.t === 'var' || n.b.t === 'const' || n.b.t === 'fn' || n.b.t === 'par' || (n.b.t === 'bin' && n.b.op === '^' && n.b.a.t !== 'num')) && n.a.t !== 'bin' || n.imp && n.b.t !== 'num';
          return implicit ? `${l}\\,${r}` : `${l}\\cdot ${r}`;
        }
        const r = n.op === '-' ? wrap(n.b, 2) : wrap(n.b, 1);
        return `${go(n.a)} ${n.op} ${r}`;
      }
    }
    return '?';
  }
  return go(ast);
}

// ============================================================
// Antwortprüfung
// ============================================================
const EMPTY_WORDS = /^(keine|keine lösung|leer|l\s*=\s*\{\s*\}|\{\s*\}|∅|ø|-)$/i;

function cleanItem(s) {
  return s.replace(/^\s*[a-zA-Z]\s*_?\d*\s*=\s*/, '').trim(); // "x1 = 3" -> "3"
}
function splitList(raw, n) {
  let s = String(raw).trim().replace(/^l\s*=\s*/i, '').replace(/^[{(\[]\s*/, '').replace(/\s*[})\]]$/, '');
  if (!s) return [];
  let parts;
  if (s.includes(';')) parts = s.split(';');
  else if (/\s+(und|oder)\s+/i.test(s)) parts = s.split(/\s+(?:und|oder)\s+/i);
  else if (n && (s.match(/,/g) || []).length === n - 1) parts = s.split(',');
  else if (!n && /,\s/.test(s)) parts = s.split(/,\s+/);
  else if (!n && (s.match(/,/g) || []).length >= 1 && !/\d,\d/.test(s)) parts = s.split(',');
  else parts = [s];
  return parts.map(cleanItem).filter((x) => x.length);
}

function numClose(u, v, tol) {
  if (!isFinite(v)) return u === v;
  // Ganze Zahlen exakt, sonst relative Toleranz (erlaubt sinnvolles Runden von Brüchen/Wurzeln)
  const relTol = tol ? (tol.rel ?? 0) : (Number.isInteger(v) ? 0 : 1e-3);
  const absTol = tol ? (tol.abs ?? 1e-9) : 1e-9;
  return Math.abs(u - v) <= Math.max(absTol, relTol * Math.abs(v));
}
function evalNumber(str) {
  const ast = parse(cleanItem(str));
  const vars = usesVars(ast);
  if (vars.size) throw new Error(`Hier ist eine Zahl gefragt, ohne Variable (${[...vars].join(', ')})`);
  const v = evaluate(ast);
  if (Number.isNaN(v)) throw new Error('Das ergibt keinen gültigen Zahlenwert');
  return v;
}

// Liefert {ok, msg?}. Wirft nie – Fehler werden als msg zurückgegeben.
function checkAnswer(ans, input) {
  try {
    const raw = String(input ?? '').trim();
    if (ans.type === 'mc') return String(input ?? '').trim() === '' ? { ok: false, empty: true, msg: 'Bitte wähle eine Antwort.' } : { ok: Number(input) === ans.correct };
    if (!raw) return { ok: false, empty: true, msg: 'Noch keine Eingabe.' };
    switch (ans.type) {
      case 'num': {
        if (ans.forbid && new RegExp(ans.forbid.re, 'i').test(normalize(raw))) return { ok: false, msg: ans.forbid.msg };
        const u = evalNumber(raw);
        if (ans.reduced) {
          const fm = normalize(raw).replace(/\s/g, '').match(/^\(?(-?\d+)\/(-?\d+)\)?$/);
          if (fm && numClose(u, ans.value, ans.tol) && gcd(+fm[1], +fm[2]) !== 1) return { ok: false, msg: 'Richtig gerechnet, aber noch nicht vollständig gekürzt.' };
        }
        return { ok: numClose(u, ans.value, ans.tol) };
      }
      case 'set': case 'tuple': {
        if (ans.type === 'set' && EMPTY_WORDS.test(raw)) return { ok: ans.values.length === 0 };
        const items = splitList(raw, ans.type === 'tuple' ? ans.values.length : 0).map(evalNumber);
        if (ans.type === 'tuple') {
          if (items.length !== ans.values.length) return { ok: false, msg: `Erwartet werden ${ans.values.length} Werte, getrennt mit „;“.` };
          return { ok: items.every((u, i) => numClose(u, ans.values[i], ans.tol)) };
        }
        // Menge: jeder erwartete Wert muss genau einmal vorkommen (Duplikate in Eingabe tolerieren)
        const uniq = [];
        items.forEach((u) => { if (!uniq.some((w) => numClose(w, u, { rel: 1e-9, abs: 1e-9 }))) uniq.push(u); });
        if (uniq.length !== ans.values.length) return { ok: false, msg: uniq.length < ans.values.length ? 'Es fehlen Lösungen.' : 'Da sind zu viele Lösungen dabei.' };
        const used = new Array(ans.values.length).fill(false);
        for (const u of uniq) {
          const k = ans.values.findIndex((v, i) => !used[i] && numClose(u, v, ans.tol));
          if (k < 0) return { ok: false };
          used[k] = true;
        }
        return { ok: true };
      }
      case 'expr': {
        if (ans.forbid && new RegExp(ans.forbid.re, 'i').test(normalize(raw))) return { ok: false, msg: ans.forbid.msg };
        if (ans.maxVarOcc) {
          const cnt = {}; tokenize(raw).forEach((t) => { if (t.k === 'var') cnt[t.v] = (cnt[t.v] || 0) + 1; });
          if (Object.values(cnt).some((c) => c > ans.maxVarOcc)) return { ok: false, msg: 'Fasse noch weiter zusammen: Jede Variable sollte nur einmal vorkommen.' };
        }
        const user = parse(raw.replace(/^\s*[a-zA-Z]('|’)?\s*(\([a-z]\))?\s*=\s*/, '').replace(/^\s*y\s*=\s*/i, ''));
        const ref = parse(ans.value);
        const vars = ans.vars || ['x'];
        const extra = [...usesVars(user)].filter((v) => !vars.includes(v));
        if (extra.length) return { ok: false, msg: `Unbekannte Variable: ${extra.join(', ')}` };
        const [lo, hi] = ans.domain || [-3, 3];
        let good = 0, tries = 0;
        let base = null;
        while (good < 7 && tries < 80) {
          tries++;
          const env = {};
          vars.forEach((v) => { env[v] = lo + Math.random() * (hi - lo); });
          let r, u;
          try { r = evaluate(ref, env); u = evaluate(user, env); } catch (e) { return { ok: false, msg: e.message }; }
          if (!isFinite(r) || Math.abs(r) > 1e7) continue;
          if (!isFinite(u)) return { ok: false };
          if (ans.mode === 'antideriv') {
            // Stammfunktionen dürfen sich um eine Konstante unterscheiden
            const d = u - r;
            if (base === null) { base = d; good++; continue; }
            if (Math.abs(d - base) > 1e-6 * Math.max(1, Math.abs(r), Math.abs(u))) return { ok: false };
          } else if (Math.abs(u - r) > 1e-6 * Math.max(1, Math.abs(r))) return { ok: false };
          good++;
        }
        if (good < 3) return { ok: false, msg: 'Konnte die Eingabe nicht sicher auswerten.' };
        return { ok: true };
      }
    }
    return { ok: false };
  } catch (e) {
    return { ok: false, msg: e.message, parseError: true };
  }
}

if (typeof module !== 'undefined') module.exports = { R, Rnz, pick, shuffle, gcd, lcm, Q, qtex, sum, sumStr, sgn, par, vec, fmtDe, parse, evaluate, toTeX, checkAnswer, splitList, tokenize };
