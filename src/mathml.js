/* ============================================================
   mathml.js – Reserve-Darstellung ohne Internet: TeX → MathML
   Springt ein, wenn MathJax nicht (rechtzeitig) lädt, z. B. weil
   das Netz das CDN blockiert. Deckt die hier genutzten Befehle ab.
   ============================================================ */
const TexML = (() => {
  const OP = { cdot: '·', times: '×', pm: '±', mp: '∓', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠', lt: '<', gt: '>', approx: '≈', equiv: '≡', in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', cup: '∪', cap: '∩', setminus: '∖', to: '→', mapsto: '↦', Rightarrow: '⇒', Leftrightarrow: '⇔', iff: '⟺', implies: '⟹', wedge: '∧', vee: '∨', neg: '¬', perp: '⊥', parallel: '∥', mid: '∣', circ: '∘', int: '∫', sum: '∑', prod: '∏', colon: ':', '{': '{', '}': '}', '|': '‖', lbrace: '{', rbrace: '}', langle: '⟨', rangle: '⟩', vert: '|' };
  const ID = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ϵ', varepsilon: 'ε', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', varphi: 'φ', phi: 'ϕ', omega: 'ω', Omega: 'Ω', theta: 'θ', infty: '∞', emptyset: '∅', varnothing: '∅', triangle: '△', dots: '…', ldots: '…', cdots: '⋯', forall: '∀', exists: '∃', '%': '%', '$': '$', '#': '#', '&': '&amp;', _: '_' };
  const FN = new Set('sin cos tan cot arcsin arccos arctan ln lg log exp lim det max min gcd sup inf'.split(' '));
  const SP = { ',': 0.17, ':': 0.22, ';': 0.28, ' ': 0.3, quad: 1, qquad: 2, '!': -0.17 };
  const esc = (s) => s.replace(/&(?!amp;|lt;|gt;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const FENCE = new Set('()[]{}|‖⟨⟩'.split(''));
  const unknown = new Set();

  function tokens(s) {
    return s.match(/\\[a-zA-Z]+|\\[\s\S]|\d+(?:(?:\{,\}|\.)\d+)*|\s+|[\s\S]/g) || [];
  }
  function toMathML(tex, display) {
    const t = tokens(tex); let i = 0;
    const ws = () => { while (i < t.length && /^\s+$/.test(t[i])) i++; };
    const row = (a) => (a.length === 1 ? a[0] : `<mrow>${a.join('')}</mrow>`);
    const op = (c) => `<mo${FENCE.has(c) ? ' stretchy="false" lspace="0" rspace="0"' : ''}>${esc(c)}</mo>`;
    const raw = () => { // {…} als Rohtext
      ws(); if (t[i] !== '{') return t[i++] || ''; i++; let d = 1, s = '';
      while (i < t.length) { if (t[i] === '{') d++; else if (t[i] === '}' && --d === 0) { i++; break; } s += t[i++]; }
      return s;
    };
    const arg = () => { ws(); if (t[i] === '{') { i++; const r = seq((x) => x === '}'); i++; return row(r); } if (/^\d\d/.test(t[i] || '')) { const c = t[i][0]; t[i] = t[i].slice(1); return `<mn>${c}</mn>`; } const a = atom(); return a ? a.h : '<mrow></mrow>'; };
    const delim = () => { ws(); const x = t[i++] || '.'; return x === '.' ? '' : x[0] === '\\' ? OP[x.slice(1)] || x.slice(1) : x; };
    const stretch = (c) => (c ? `<mo stretchy="true" fence="true" lspace="0" rspace="0">${esc(c)}</mo>` : '');
    function env(name) {
      let cols = null; if (name === 'array') cols = raw();
      const rows = [[]];
      for (;;) {
        rows[rows.length - 1].push(row(seq((x) => x === '&' || x === '\\\\' || x === '\\end')));
        const x = t[i++]; if (x === '\\\\') rows.push([]); else if (x !== '&') break;
      }
      if (t[i - 1] === '\\end') raw();
      const bar = cols ? cols.indexOf('|') : -1;
      const align = (c) => (name === 'aligned' ? (c % 2 ? 'left' : 'right') : name === 'cases' ? 'left' : cols ? ({ r: 'right', l: 'left' }[cols.replace(/\|/g, '')[c]] || 'center') : 'center');
      const pad = name === 'aligned' ? '.2em 0' : '.15em .4em';
      const tab = `<mtable${name === 'aligned' ? ' displaystyle="true"' : ''}>${rows.filter((r) => !(r.length === 1 && r[0] === '<mrow></mrow>')).map((r) => `<mtr>${r.map((c, k) => `<mtd style="text-align:${align(k)};padding:${pad}${bar > 0 && k === bar ? ';border-left:1px solid' : ''}">${c}</mtd>`).join('')}</mtr>`).join('')}</mtable>`;
      const f = { pmatrix: ['(', ')'], bmatrix: ['[', ']'], vmatrix: ['|', '|'], cases: ['{', ''] }[name];
      return f ? `<mrow>${stretch(f[0])}${tab}${stretch(f[1])}</mrow>` : tab;
    }
    function atom() {
      const x = t[i++];
      if (x === undefined) return null;
      if (/^\s+$/.test(x)) return null;
      if (/^\d/.test(x)) return { h: `<mn>${x.replace('{,}', ',')}</mn>` };
      if (/^[a-zA-Z]$/.test(x)) return { h: `<mi>${x}</mi>` };
      if (x === '{') { const r = seq((y) => y === '}'); i++; return { h: row(r) }; }
      if (x === '-') return { h: '<mo>−</mo>' };
      if (x === '~') return { h: '<mspace width=".3em"></mspace>' };
      if (x[0] !== '\\') return { h: /^[äöüÄÖÜß]$/.test(x) ? `<mi>${x}</mi>` : op(x) };
      const c = x.slice(1);
      if (c in SP) return { h: `<mspace width="${SP[c]}em"></mspace>` };
      switch (c) {
        case 'frac': case 'tfrac': case 'dfrac': { const a = arg(), b = arg(); const f = `<mfrac>${a}${b}</mfrac>`; return { h: c === 'tfrac' ? `<mstyle displaystyle="false">${f}</mstyle>` : c === 'dfrac' ? `<mstyle displaystyle="true">${f}</mstyle>` : f }; }
        case 'binom': { const a = arg(), b = arg(); return { h: `<mrow>${stretch('(')}<mfrac linethickness="0">${a}${b}</mfrac>${stretch(')')}</mrow>` }; }
        case 'sqrt': { ws(); if (t[i] === '[') { i++; const n = row(seq((y) => y === ']')); i++; return { h: `<mroot>${arg()}${n}</mroot>` }; } return { h: `<msqrt>${arg()}</msqrt>` }; }
        case 'text': case 'mathrm': case 'operatorname': return { h: `<mtext>${esc(raw()).replace(/ /g, '\u00a0')}</mtext>` };
        case 'mathbb': { const r = raw(); return { h: `<mi mathvariant="normal">${{ R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ' }[r] || r}</mi>` }; }
        case 'vec': return { h: `<mover accent="true">${arg()}<mo stretchy="false">→</mo></mover>` };
        case 'overline': case 'bar': return { h: `<mover accent="true">${arg()}<mo stretchy="true">‾</mo></mover>` };
        case 'left': { const l = delim(); const r = seq((y) => y === '\\right'); i++; const e = delim(); return { h: `<mrow>${stretch(l)}${r.join('')}${stretch(e)}</mrow>` }; }
        case 'big': case 'Big': case 'bigl': case 'bigr': return { h: `<mo stretchy="false" lspace="0" rspace="0" style="font-size:1.2em">${esc(delim())}</mo>` };
        case 'begin': return { h: env(raw()) };
        case 'displaystyle': case 'limits': case 'nolimits': return null;
        case 'not': { const a = atom(); return { h: a ? a.h.replace(/<\/mo>/, '̸</mo>') : '' }; }
      }
      if (FN.has(c)) return { h: `<mi mathvariant="normal">${c}</mi>`, fn: true, under: /^(lim|max|min|sup|inf)$/.test(c) };
      if (c in OP) return { h: op(OP[c]), under: c === 'sum' || c === 'prod', fn: c === 'neg' ? false : undefined };
      if (c in ID) return { h: `<mi mathvariant="normal">${ID[c]}</mi>` };
      unknown.add(c); return { h: `<mtext>${esc(c)}</mtext>` };
    }
    function seq(stop) {
      const out = [];
      for (;;) {
        ws(); if (i >= t.length || stop(t[i])) break;
        let a = null;
        if (t[i] !== '^' && t[i] !== '_' && t[i] !== "'") { const n = i; a = atom(); if (!a) { if (i === n) i++; continue; } } else a = { h: '<mrow></mrow>' };
        let sub = null, sup = null, prime = '';
        for (;;) {
          ws();
          if (t[i] === "'") { i++; prime += '′'; } else if (t[i] === '^') { i++; sup = arg(); } else if (t[i] === '_') { i++; sub = arg(); } else break;
        }
        if (prime) sup = sup ? `<mrow><mo lspace="0" rspace="0">${prime}</mo>${sup}</mrow>` : `<mo lspace="0" rspace="0">${prime}</mo>`;
        const u = a.under && display;
        let h = a.h;
        if (sub && sup) h = u ? `<munderover>${h}${sub}${sup}</munderover>` : `<msubsup>${h}${sub}${sup}</msubsup>`;
        else if (sub) h = u || a.under && a.fn ? `<munder>${h}${sub}</munder>` : `<msub>${h}${sub}</msub>`;
        else if (sup) h = u ? `<mover>${h}${sup}</mover>` : `<msup>${h}${sup}</msup>`;
        // Minus/Plus am Anfang oder nach Operator ist ein Vorzeichen (ohne Abstand)
        const prev = out[out.length - 1];
        if (/^<mo>[−+±]<\/mo>$/.test(h) && (!prev || /^<mspace/.test(prev) || (/<\/mo>$/.test(prev) && !/>[)\]}|]<\/mo>$/.test(prev)))) h = h.replace('<mo>', '<mo form="prefix" lspace="0" rspace="0">');
        out.push(h);
        if (a.fn) { ws(); if (i < t.length && !/^[(\[^_)}&=+|;,\]]$/.test(t[i]) && t[i][0] !== '\\' || /^\\(frac|sqrt|pi|alpha|beta|gamma|varphi|left|sin|cos|tan|ln|lg|log)$/.test(t[i] || '')) out.push('<mspace width=".17em"></mspace>'); }
      }
      return out;
    }
    const body = seq(() => false).join('');
    return `<math${display ? ' display="block"' : ''}><mrow>${body}</mrow></math>`;
  }
  const RE = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g;
  function render(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const nodes = [];
    while (w.nextNode()) if (/\\[(\[]/.test(w.currentNode.data)) nodes.push(w.currentNode);
    nodes.forEach((n) => {
      const tpl = document.createElement('template'); let html = '', last = 0;
      n.data.replace(RE, (all, a, b, pos) => {
        html += esc(n.data.slice(last, pos)); last = pos + all.length;
        try { html += b === undefined ? toMathML(a, false) : `<span class="mml-block">${toMathML(b, true)}</span>`; } catch (e) { html += esc(all); }
      });
      tpl.innerHTML = html + esc(n.data.slice(last)); n.replaceWith(tpl.content);
    });
  }
  return { toMathML, render, unknown, RE };
})();
if (typeof module !== 'undefined') module.exports = TexML;
