/* ============================================================
   topics1.js – Arithmetik, Potenzen/Logarithmen, Gleichungen,
                Ungleichungen, Lineare Gleichungssysteme
   ============================================================ */
const T = String.raw;
// „<“ maskieren, sonst hält der Browser z. B. „<x“ für ein HTML-Tag und verschluckt die Formel
const m = (s) => '\\(' + String(s).replace(/</g, '&lt;') + '\\)';
const dm = (s) => '\\[' + String(s).replace(/</g, '&lt;') + '\\]';
const numA = (value, show, extra = {}) => ({ type: 'num', value: value instanceof Q ? value.v : value, show, ...extra });
const setA = (values, show, extra = {}) => ({ type: 'set', values: values.map((v) => (v instanceof Q ? v.v : v)), show, ...extra });
const tupA = (values, show, extra = {}) => ({ type: 'tuple', values: values.map((v) => (v instanceof Q ? v.v : v)), show, ...extra });
const exprA = (value, show, extra = {}) => ({ type: 'expr', value, show, ...extra });
const mcA = (options) => ({ type: 'mc', options, correct: 0 });
const setShow = (vals) => (vals.length ? T`\{\,${vals.map(qtex).join(';\ ')}\,\}` : T`\{\,\}`);
const uniqQ = (arr) => { const out = []; arr.forEach((q) => { if (!out.some((o) => Q.of(o).v === Q.of(q).v)) out.push(q); }); return out.sort((a, b) => Q.of(a).v - Q.of(b).v); };

const TOPICS = [];

/* ------------------------------------------------------------ */
TOPICS.push({
  id: 'arith', name: 'Arithmetik & Terme', cat: 'Grundlagen',
  blurb: 'Brüche, Prozent, binomische Formeln, Faktorisieren, Bruchterme, Summenzeichen.',
  cards: [
    { title: 'Bruchrechnung', html: T`
      <p>Addieren und Subtrahieren geht nur mit <b>gleichem Nenner</b> (Hauptnenner = kgV der Nenner). Beim Multiplizieren rechnest du Zähler mal Zähler und Nenner mal Nenner. Beim Dividieren multiplizierst du mit dem <b>Kehrwert</b>.</p>
      ${dm(T`\frac{a}{b}+\frac{c}{d}=\frac{ad+bc}{bd}\qquad \frac{a}{b}\cdot\frac{c}{d}=\frac{ac}{bd}\qquad \frac{a}{b}:\frac{c}{d}=\frac{a}{b}\cdot\frac{d}{c}`)}
      <p class="ex"><b>Beispiel:</b> ${m(T`\frac{3}{4}-\frac{5}{6}=\frac{9}{12}-\frac{10}{12}=-\frac{1}{12}`)}</p>
      <p class="trap">${m(T`\frac{a}{b}+\frac{c}{d}\neq\frac{a+c}{b+d}`)}: Nenner werden nie einfach addiert.</p>` },
    { title: 'Prozentrechnung', html: T`
      <p>Prozentwert = Grundwert · ${m(T`\frac{p}{100}`)}. Eine Änderung um ${m('p\\,\\%')} ist eine Multiplikation mit dem <b>Wachstumsfaktor</b> ${m(T`q = 1 \pm \frac{p}{100}`)}. Bei mehreren Änderungen nacheinander multiplizierst du die Faktoren.</p>
      <p class="ex"><b>Beispiel:</b> +20 % und danach −20 %: ${m(T`1{,}2\cdot 0{,}8 = 0{,}96`)}, insgesamt also <b>−4 %</b>.</p>
      <p class="trap">Prozente darfst du nicht einfach addieren. Auch „+20 % dann −20 %“ ergibt nicht 0 %.</p>` },
    { title: 'Binomische Formeln & Ausklammern', html: T`
      ${dm(T`(a+b)^2=a^2+2ab+b^2\qquad (a-b)^2=a^2-2ab+b^2\qquad (a+b)(a-b)=a^2-b^2`)}
      <p>Rückwärts gelesen sind sie dein wichtigstes Werkzeug zum <b>Faktorisieren</b>: ${m('x^2-9=(x-3)(x+3)')}. Außerdem klammerst du immer zuerst den größten gemeinsamen Faktor aus.</p>
      <p class="trap">${m('(a+b)^2\\neq a^2+b^2')}. Der Mischterm ${m('2ab')} fehlt am häufigsten.</p>` },
    { title: 'Bruchterme kürzen & addieren', html: T`
      <p>Kürzen darfst du nur <b>Faktoren</b>, also Dinge, die mit „·“ verbunden sind. Deshalb faktorisierst du Zähler und Nenner zuerst.</p>
      ${dm(T`\frac{x^2-4}{x+2}=\frac{(x-2)(x+2)}{x+2}=x-2\quad(x\neq-2)`)}
      <p>Zum Addieren bringst du die Terme auf den Hauptnenner: ${m(T`\frac{1}{x-1}+\frac{1}{x+1}=\frac{(x+1)+(x-1)}{(x-1)(x+1)}=\frac{2x}{x^2-1}`)}</p>
      <p class="trap">Aus Summen wird nicht gekürzt: ${m(T`\frac{x+3}{3}\neq x`)}.</p>` },
    { title: 'Summenzeichen', html: T`
      ${dm(T`\sum_{k=1}^{n} a_k = a_1+a_2+\dots+a_n \qquad \sum_{k=1}^{n} k=\frac{n(n+1)}{2}\qquad \sum_{k=1}^{n} c = n\cdot c`)}
      <p>Konstante Faktoren und Summen darfst du aufteilen: ${m(T`\sum (3k+2) = 3\sum k + \sum 2`)}.</p>
      <p class="trap">Zähl die Summanden: von ${m('k=0')} bis ${m('n')} sind es ${m('n+1')} Stück.</p>` },
  ],
  gens: [
    { id: 'bruch', name: 'Bruchrechnung', fn() {
      const v = pick(['add', 'add', 'muldiv']);
      if (v === 'add') {
        const b = R(2, 9), d = pick([2, 3, 4, 5, 6, 8, 9, 10, 12].filter((x) => x !== b));
        const a = Rnz(-9, 9), c = R(1, 11); const op = pick(['+', '-']);
        const A = new Q(a, b), C = new Q(c, d); const res = op === '+' ? A.add(C) : A.sub(C);
        const hn = lcm(b, d);
        return {
          q: T`Berechne und kürze vollständig: ${dm(T`${a < 0 ? '-' : ''}\frac{${Math.abs(a)}}{${b}} ${op} \frac{${c}}{${d}}`)}`,
          ans: numA(res, res.tex()),
          hint: 'Hauptnenner = kleinstes gemeinsames Vielfaches der Nenner.',
          sol: [T`Hauptnenner: ${m(T`\text{kgV}(${b},${d}) = ${hn}`)}`,
            T`Erweitern: ${m(T`${a < 0 ? '-' : ''}\frac{${Math.abs(a) * hn / b}}{${hn}} ${op} \frac{${c * hn / d}}{${hn}} = \frac{${a * hn / b} ${op} ${c * hn / d}}{${hn}}`)}`,
            T`Ergebnis (gekürzt): ${m(res.tex())}`],
        };
      }
      const a = R(1, 9), b = R(2, 9), c = R(1, 9), d = R(2, 9), e = R(1, 9), f = R(2, 9);
      const res = new Q(a, b).mul(new Q(c, d)).div(new Q(e, f));
      return {
        q: T`Berechne und kürze vollständig: ${dm(T`\frac{${a}}{${b}}\cdot\frac{${c}}{${d}} : \frac{${e}}{${f}}`)}`,
        ans: numA(res, res.tex()), hint: 'Teilen durch einen Bruch = mal Kehrwert.',
        sol: [T`Division als Multiplikation mit dem Kehrwert: ${m(T`\frac{${a}}{${b}}\cdot\frac{${c}}{${d}}\cdot\frac{${f}}{${e}}`)}`,
          T`${m(T`=\frac{${a * c * f}}{${b * d * e}} = ${res.tex()}`)}`],
      };
    } },
    { id: 'doppelbruch', name: 'Doppelbrüche', fn() {
      const a = R(1, 5), b = R(1, 7), c = pick([2, 3, 4, 5]), d = R(1, 9), e = pick([2, 3, 4, 5, 7]);
      const top = new Q(a).add(new Q(b, c)); const res = top.div(new Q(d, e));
      return {
        q: T`Vereinfache den Doppelbruch: ${dm(T`\frac{${a}+\frac{${b}}{${c}}}{\frac{${d}}{${e}}}`)}`,
        ans: numA(res, res.tex()), hint: 'Erst Zähler zu einem Bruch zusammenfassen, dann durch den Nennerbruch teilen.',
        sol: [T`Zähler: ${m(T`${a}+\frac{${b}}{${c}} = \frac{${a * c + b}}{${c}}`)}`,
          T`Durch ${m(T`\frac{${d}}{${e}}`)} teilen heißt mal ${m(T`\frac{${e}}{${d}}`)}: ${m(T`\frac{${a * c + b}}{${c}}\cdot\frac{${e}}{${d}} = ${res.tex()}`)}`],
      };
    } },
    { id: 'prozent', name: 'Prozentrechnung', fn() {
      const v = pick(['kette', 'grund', 'wert']);
      if (v === 'kette') {
        const p = pick([10, 20, 25, 30, 50]), q = pick([10, 20, 25, 40, 50]);
        const tot = (1 + p / 100) * (1 - q / 100) - 1;
        const show = fmtDe(tot * 100, 2);
        return {
          q: T`Ein Preis wird erst um ${p}&nbsp;% erhöht und danach um ${q}&nbsp;% gesenkt. Um wie viel Prozent hat er sich insgesamt verändert? <span class="muted">(Abnahme negativ angeben, nur die Zahl)</span>`,
          ans: numA(tot * 100, show + T`\,\%`, { tol: { abs: 0.01 } }), hint: 'Wachstumsfaktoren multiplizieren, nicht Prozente addieren.',
          sol: [T`Faktoren: ${m(T`${fmtDe(1 + p / 100)}\cdot ${fmtDe(1 - q / 100)} = ${fmtDe((1 + p / 100) * (1 - q / 100), 4)}`)}`, T`Änderung: ${m(T`(${fmtDe((1 + p / 100) * (1 - q / 100), 4)} - 1)\cdot 100\,\% = ${show}\,\%`)}`],
        };
      }
      if (v === 'grund') {
        const G = R(2, 30) * 20, p = pick([5, 10, 20, 25, 30, 40]); const W = G * (1 + p / 100);
        return {
          q: T`Nach einer Preiserhöhung um ${p}&nbsp;% kostet ein Bauteil ${fmtDe(W)}&nbsp;€. Wie viel hat es vorher gekostet (in €)?`,
          ans: numA(G, String(G)), hint: 'Neuer Preis = alter Preis · Wachstumsfaktor. Also teilst du, statt einfach p % abzuziehen.',
          sol: [T`${m(T`G\cdot ${fmtDe(1 + p / 100)} = ${fmtDe(W)}`)}`, T`${m(T`G = ${fmtDe(W)} : ${fmtDe(1 + p / 100)} = ${G}`)} €`],
        };
      }
      const p = pick([2, 4, 5, 8, 12, 15, 35, 60, 75]), G = R(1, 40) * 20;
      return {
        q: T`Wie viel sind ${p}&nbsp;% von ${G}?`,
        ans: numA(G * p / 100, fmtDe(G * p / 100)), hint: 'Prozentwert = Grundwert · p/100.',
        sol: [T`${m(T`${G}\cdot\frac{${p}}{100} = ${fmtDe(G * p / 100)}`)}`],
      };
    } },
    { id: 'binom', name: 'Binomische Formeln', fn() {
      const v = pick(['plus', 'minus', 'diff']);
      const a = R(1, 5), b = R(1, 7);
      const [u, w] = pick([['x', 'y'], ['a', 'b'], ['x', '']]);
      const tw = w || '';
      let q, ansS, show, steps;
      const A = a === 1 ? '' : String(a);
      const Bv = w ? `${b === 1 ? '' : b}${w}` : String(b);
      if (v === 'plus' || v === 'minus') {
        const s = v === 'plus' ? '+' : '-';
        q = T`(${A}${u} ${s} ${Bv})^2`;
        show = sum([[a * a, `${u}^2`], [(s === '+' ? 2 : -2) * a * b, `${u}${tw}`], [b * b, w ? `${w}^2` : '']]);
        ansS = sumStr([[a * a, `${u}^2`], [(s === '+' ? 2 : -2) * a * b, w ? `${u}*${w}` : u], [b * b, w ? `${w}^2` : '']]);
        steps = [T`${s === '+' ? '1.' : '2.'} binomische Formel: ${m(T`(p ${s} q)^2 = p^2 ${s} 2pq + q^2`)} mit ${m(T`p=${A}${u},\ q=${Bv}`)}`, T`${m(T`= ${show}`)}`];
      } else {
        q = T`(${A}${u} + ${Bv})(${A}${u} - ${Bv})`;
        show = sum([[a * a, `${u}^2`], [-b * b, w ? `${w}^2` : '']]);
        ansS = sumStr([[a * a, `${u}^2`], [-b * b, w ? `${w}^2` : '']]);
        steps = [T`3. binomische Formel: ${m('(p+q)(p-q)=p^2-q^2')}`, T`${m(T`= ${show}`)}`];
      }
      return {
        q: T`Multipliziere aus: ${dm(q)}`, ans: exprA(ansS, show, { vars: w ? [u, w] : [u], forbid: { re: '\\(', msg: 'Bitte ganz ausmultipliziert eingeben, ohne Klammern.' } }),
        hint: 'Den Mischterm 2pq nicht vergessen.', sol: steps, input: 'term',
      };
    } },
    { id: 'faktor', name: 'Faktorisieren & Kürzen', fn() {
      const k = R(2, 9); const v = pick(['diff', 'quad', 'aus']);
      if (v === 'diff') return {
        q: T`Kürze so weit wie möglich: ${dm(T`\frac{x^2-${k * k}}{x+${k}}`)}`,
        ans: mcA([m(`x-${k}`), m(`x+${k}`), m(`x^2-${k}`), m(`x-${k * k}`)]),
        hint: 'Zähler mit der 3. binomischen Formel faktorisieren.',
        sol: [T`${m(T`x^2-${k * k} = (x-${k})(x+${k})`)}`, T`Den Faktor ${m(`(x+${k})`)} kürzen: ${m(`x-${k}`)} (für ${m(`x\\neq -${k}`)})`],
      };
      if (v === 'quad') return {
        q: T`Kürze so weit wie möglich: ${dm(T`\frac{x^2+${2 * k}x+${k * k}}{x^2-${k * k}}`)}`,
        ans: mcA([m(T`\frac{x+${k}}{x-${k}}`), m(T`\frac{x-${k}}{x+${k}}`), m(T`-1-\frac{${2 * k}x}{${k * k}}`), m('1')]),
        hint: 'Zähler: 1. binomische Formel. Nenner: 3. binomische Formel.',
        sol: [T`Zähler ${m(T`=(x+${k})^2`)}, Nenner ${m(T`=(x+${k})(x-${k})`)}`, T`Einmal ${m(`(x+${k})`)} kürzen: ${m(T`\frac{x+${k}}{x-${k}}`)}`],
      };
      const g = R(2, 4); let a, b; do { a = R(2, 5); b = R(1, 5); } while (gcd(a, b) !== 1);
      const A = g * a, B = g * b;
      return {
        q: T`Klammere den größten gemeinsamen Faktor aus: ${dm(T`${A}x^2y - ${B}xy^2`)}`,
        ans: mcA([m(T`${g}xy\,(${a}x - ${b === 1 ? '' : b}y)`), m(T`${g}x\,(${a}xy - ${b}y^2)`), m(T`${g}xy\,(${a}x - ${B}y)`), m(T`xy\,(${A}x - ${B}y^2)`)]),
        hint: 'Gemeinsam sind: der ggT der Zahlen, ein x und ein y.',
        sol: [T`ggT${m(`(${A},${B}) = ${g}`)}; beide Terme enthalten ${m('x')} und ${m('y')}.`, T`${m(T`${A}x^2y - ${B}xy^2 = ${g}xy\,(${a}x - ${b}y)`)}`],
      };
    } },
    { id: 'bruchterm', name: 'Bruchterme addieren', fn() {
      const k = R(1, 6);
      if (Math.random() < 0.5) return {
        q: T`Fasse zu einem Bruch zusammen: ${dm(T`\frac{1}{x-${k}}+\frac{1}{x+${k}}`)}`,
        ans: mcA([m(T`\frac{2x}{x^2-${k * k}}`), m(T`\frac{2}{2x}`), m(T`\frac{2}{x^2-${k * k}}`), m(T`\frac{2x}{x^2+${k * k}}`)]),
        hint: 'Hauptnenner ist das Produkt der beiden Nenner.',
        sol: [T`${m(T`\frac{(x+${k}) + (x-${k})}{(x-${k})(x+${k})}`)}`, T`${m(T`=\frac{2x}{x^2-${k * k}}`)}`],
      };
      const a = R(2, 7); let b; do { b = R(1, 7); } while (b === a);
      const num = sum([[a - b, 'x'], [a, '']]);
      return {
        q: T`Fasse zu einem Bruch zusammen: ${dm(T`\frac{${a}}{x}-\frac{${b}}{x+1}`)}`,
        ans: mcA([m(T`\frac{${num}}{x(x+1)}`), m(T`\frac{${a - b}}{x(x+1)}`), m(T`\frac{${a - b}}{-1}`), m(T`\frac{${sum([[a + b, 'x'], [a, '']])}}{x(x+1)}`)]),
        hint: 'Hauptnenner x(x+1). Achte beim Minus auf die Klammer.',
        sol: [T`${m(T`\frac{${a}(x+1) - ${b}x}{x(x+1)}`)}`, T`${m(T`=\frac{${num}}{x(x+1)}`)}`],
      };
    } },
    { id: 'summe', name: 'Summenzeichen', fn() {
      const v = pick(['lin', 'quad', 'alt']);
      if (v === 'lin') {
        const a = R(1, 5), b = R(-5, 5), n = R(5, 20);
        const res = a * n * (n + 1) / 2 + b * n;
        return { q: T`Berechne ${dm(T`\sum_{k=1}^{${n}} (${sum([[a, 'k'], [b, '']])})`)}`, ans: numA(res, String(res)),
          hint: 'Aufteilen: a·Σk + Σb, und dann Σk = n(n+1)/2 verwenden.',
          sol: [T`${m(T`${a}\sum_{k=1}^{${n}} k + \sum_{k=1}^{${n}} (${b})`)}`, T`${m(T`= ${a}\cdot\frac{${n}\cdot ${n + 1}}{2} + ${n}\cdot(${b}) = ${a * n * (n + 1) / 2} ${sgn(b * n)} = ${res}`)}`] };
      }
      if (v === 'quad') {
        const n = R(3, 6), c = R(-3, 3); let res = 0; const parts = [];
        for (let k = 1; k <= n; k++) { res += k * k + c; parts.push(String(k * k + c)); }
        return { q: T`Berechne ${dm(T`\sum_{k=1}^{${n}} (${sum([[1, 'k^2'], [c, '']])})`)}`, ans: numA(res, String(res)),
          hint: 'Einfach alle Summanden für k = 1, 2, … ausschreiben.',
          sol: [T`${m(parts.join(' + ').replace(/\+ -/g, '- '))} ${m('= ' + res)}`] };
      }
      const n = R(4, 9); let res = 0; const parts = [];
      for (let k = 2; k <= n; k++) { res += (k % 2 ? -1 : 1) * k; parts.push((k % 2 ? '-' : '+') + k); }
      return { q: T`Berechne ${dm(T`\sum_{k=2}^{${n}} (-1)^k\cdot k`)}`, ans: numA(res, String(res)),
        hint: '(−1)^k ist +1 für gerade und −1 für ungerade k.',
        sol: [T`${m(parts.join(' ').replace(/^\+/, ''))} ${m('= ' + res)}`] };
    } },
  ],
});

/* ------------------------------------------------------------ */
TOPICS.push({
  id: 'pot', name: 'Potenzen, Wurzeln, Logarithmen', cat: 'Grundlagen',
  blurb: 'Potenzgesetze, Wurzeln als Potenzen, Logarithmus-Definition und -Gesetze, Zehnerpotenzen.',
  cards: [
    { title: 'Potenzgesetze', html: T`
      ${dm(T`a^m\cdot a^n=a^{m+n}\quad \frac{a^m}{a^n}=a^{m-n}\quad (a^m)^n=a^{mn}\quad a^n b^n=(ab)^n\quad a^0=1\quad a^{-n}=\frac{1}{a^n}`)}
      <p class="ex"><b>Beispiel:</b> ${m(T`\frac{x^5\cdot x^{-2}}{(x^2)^3}=x^{5-2-6}=x^{-3}=\frac{1}{x^3}`)}</p>
      <p class="trap">${m('(a+b)^2\\neq a^2+b^2')} und ${m('a^m+a^n')} lässt sich nicht zusammenfassen.</p>` },
    { title: 'Wurzeln sind Potenzen', html: T`
      ${dm(T`\sqrt[n]{a^m}=a^{\frac{m}{n}}\qquad \sqrt{a}\cdot\sqrt{b}=\sqrt{ab}\qquad \frac{1}{\sqrt{a}}=\frac{\sqrt{a}}{a}`)}
      <p>Mit Wurzeln rechnest du am sichersten, wenn du sie erst in Potenzen umschreibst. Danach gelten die Potenzgesetze.</p>
      <p class="ex"><b>Beispiel:</b> ${m(T`8^{\frac{2}{3}}=(\sqrt[3]{8})^2=2^2=4`)}, ${m(T`\sqrt{50}=\sqrt{25\cdot 2}=5\sqrt{2}`)}</p>
      <p class="trap">${m('\\sqrt{a+b}\\neq\\sqrt a+\\sqrt b')}. Außerdem gilt ${m('\\sqrt{x^2}=|x|')}, nicht einfach ${m('x')}.</p>` },
    { title: 'Logarithmus – was er bedeutet', html: T`
      ${dm(T`\log_b(x)=y \iff b^y=x \qquad \ln = \log_e,\quad \lg=\log_{10}`)}
      <p>Der Logarithmus beantwortet die Frage: <i>Mit welcher Hochzahl muss ich b potenzieren, um x zu bekommen?</i></p>
      <p class="ex">${m(T`\log_2 8=3`)}, ${m(T`\log_3\frac19=-2`)}, ${m(T`\lg 0{,}001=-3`)}, ${m(T`\log_4 8=\frac32`)} (denn ${m(T`4^{3/2}=8`)}), ${m(T`\ln 1 = 0`)}, ${m(T`\ln e = 1`)}</p>` },
    { title: 'Logarithmengesetze', html: T`
      ${dm(T`\log(uv)=\log u+\log v\quad \log\frac{u}{v}=\log u-\log v\quad \log(u^r)=r\log u\quad \log_b x=\frac{\ln x}{\ln b}`)}
      <p class="trap">${m('\\ln(a+b)\\neq\\ln a+\\ln b')} und ${m(T`\frac{\ln a}{\ln b}\neq\ln\frac ab`)}.</p>` },
    { title: 'Zehnerpotenzen & Einheiten', html: T`
      <p>Im Ingenieurstudium ständig gebraucht: k = ${m('10^3')}, M = ${m('10^6')}, G = ${m('10^9')}, m = ${m('10^{-3}')}, µ = ${m('10^{-6}')}, n = ${m('10^{-9}')}.</p>
      <p class="ex"><b>Beispiel:</b> ${m(T`4{,}7\,\text{k}\Omega\cdot 2\,\text{mA}=4{,}7\cdot10^{3}\cdot 2\cdot 10^{-3}\,\text{V}=9{,}4\,\text{V}`)}</p>` },
  ],
  gens: [
    { id: 'potgesetz', name: 'Potenzgesetze', fn() {
      const a = R(2, 9), b = Rnz(-5, 5), c = R(2, 4), d = R(2, 3);
      const k = a + b - c * d;
      return {
        q: T`Vereinfache zu ${m('x^k')}. Gib ${m('k')} an: ${dm(T`\frac{x^{${a}}\cdot x^{${b}}}{(x^{${c}})^{${d}}}`)}`,
        ans: numA(k, String(k)), hint: 'Exponenten: Multiplizieren → addieren, Teilen → subtrahieren, Potenz der Potenz → multiplizieren.',
        sol: [T`Zähler: ${m(T`x^{${a}+(${b})}=x^{${a + b}}`)}, Nenner: ${m(T`x^{${c}\cdot ${d}}=x^{${c * d}}`)}`, T`${m(T`x^{${a + b}-${c * d}} = x^{${k}}`)}, also ${m('k=' + k)}`],
      };
    } },
    { id: 'wurzelpot', name: 'Wurzeln als Potenzen', fn() {
      const n = R(2, 5), mm = R(1, 7), p = R(-2, 3);
      const k = new Q(mm, n).sub(p);
      const root = n === 2 ? T`\sqrt{x^{${mm}}}` : T`\sqrt[${n}]{x^{${mm}}}`;
      const tail = p === 0 ? '' : (p > 0 ? T`\cdot\frac{1}{x^{${p}}}` : T`\cdot x^{${-p}}`);
      return {
        q: T`Schreibe als ${m('x^k')} und gib ${m('k')} an (${m('x>0')}): ${dm(root + tail)}`,
        ans: numA(k, k.tex()), hint: 'n-te Wurzel aus x^m = x^(m/n).', input: 'Bruch wie 3/4 ist erlaubt',
        sol: [T`${m(T`${root} = x^{\frac{${mm}}{${n}}}`)}`, p !== 0 ? T`${m(T`x^{\frac{${mm}}{${n}}}\cdot x^{${-p}} = x^{${k.tex()}}`)}` : T`${m(T`k = ${k.tex()}`)}`],
      };
    } },
    { id: 'potwert', name: 'Potenzen mit Bruch-Exponent', fn() {
      const r = R(2, 5), qq = r <= 3 ? R(2, 3) : 2; let p; do { p = Rnz(-3, 3); } while (gcd(p, qq) !== 1);
      const base = r ** qq; const val = p > 0 ? new Q(r ** p) : new Q(1, r ** (-p));
      const inv = Math.random() < 0.3;
      const shownBase = inv ? T`\left(\frac{1}{${base}}\right)` : String(base);
      const res = inv ? new Q(1).div(val) : val;
      return {
        q: T`Berechne ohne Taschenrechner: ${dm(T`${shownBase}^{${new Q(p, qq).tex()}}`)}`,
        ans: numA(res, res.tex()), hint: 'Erst die Wurzel ziehen (Nenner des Exponenten), dann potenzieren. Ein negatives Vorzeichen bedeutet Kehrwert.',
        sol: [T`${m(T`\sqrt[${qq}]{${base}} = ${r}`)}`, T`${m(T`${inv ? '(1/' + r + ')' : r}^{${new Q(p, qq).n}} = ${res.tex()}`)}`],
      };
    } },
    { id: 'logwert', name: 'Logarithmen berechnen', fn() {
      const v = pick(['int', 'int', 'half', 'ln']);
      if (v === 'int') {
        const b = pick([2, 3, 5, 10]); const k = b === 10 ? R(-4, 4) : R(-3, b === 2 ? 6 : 4);
        const arg = k >= 0 ? String(b ** k) : (b === 10 ? fmtDe(10 ** k, 6) : T`\frac{1}{${b ** -k}}`);
        const name = b === 10 ? T`\lg` : T`\log_{${b}}`;
        return { q: T`Berechne: ${dm(T`${name}\left(${arg}\right)`)}`, ans: numA(k, String(k)),
          hint: 'Frage dich: b hoch WAS ergibt das Argument?', sol: [T`${m(T`${b}^{${k}} = ${arg}`)}, also ist das Ergebnis ${m(String(k))}.`] };
      }
      if (v === 'half') {
        const s = pick([2, 3, 5]); const b = s * s; const j = Rnz(-3, 5);
        const arg = j >= 0 ? String(s ** j) : T`\frac{1}{${s ** -j}}`; const res = new Q(j, 2);
        return { q: T`Berechne: ${dm(T`\log_{${b}}\left(${arg}\right)`)}`, ans: numA(res, res.tex()),
          hint: `${b} = ${s}². Welche Hochzahl macht aus ${b} die Zahl im Argument?`,
          sol: [T`${m(T`${arg} = ${s}^{${j}} = (${b}^{1/2})^{${j}} = ${b}^{${res.tex()}}`)}`, T`Ergebnis: ${m(res.tex())}`] };
      }
      const k = Rnz(-4, 5), r = pick([1, 2, 3]);
      const arg = r === 1 ? T`e^{${k}}` : T`\sqrt[${r}]{e^{${k}}}`; const res = new Q(k, r);
      return { q: T`Berechne: ${dm(T`\ln\left(${arg}\right)`)}`, ans: numA(res, res.tex()), hint: 'ln und e^x heben sich auf.',
        sol: [T`${m(T`${arg} = e^{${res.tex()}}`)}, also ${m(T`\ln(\ldots) = ${res.tex()}`)}`] };
    } },
    { id: 'loggesetz', name: 'Logarithmengesetze', fn() {
      const a = R(2, 3), b = R(1, 3); const half = Math.random() < 0.5;
      const L = pick(['\\ln', '\\lg']);
      const cf = half ? T`\tfrac{1}{2}` : '';
      const cpart = half ? T`\sqrt{c}` : 'c';
      const A = a === 1 ? 'a' : `a^{${a}}`, B = b === 1 ? 'b' : `b^{${b}}`;
      return {
        q: T`Fasse zu einem einzigen Logarithmus zusammen: ${dm(T`${a}\,${L}(a) + ${b === 1 ? '' : b + '\\,'}${L}(b) - ${cf}${L}(c)`)}`,
        ans: mcA([m(T`${L}\left(\frac{${A}${B}}{${cpart}}\right)`), m(T`${L}\left(${A}+${B}-${cpart}\right)`), m(T`${L}\left(${A}${B}${cpart}\right)`), m(T`${L}\left(\frac{${a}a\cdot ${b}b}{${half ? '\\frac12 c' : 'c'}}\right)`)]),
        hint: 'Vorfaktor wird zum Exponenten, + wird zu ·, − wird zu :.',
        sol: [T`${m(T`r\,\log u = \log u^r`)}: ${m(T`${L}(${A}) + ${L}(${B}) - ${L}(${cpart})`)}`, T`${m(T`= ${L}\left(\frac{${A}${B}}{${cpart}}\right)`)}`],
      };
    } },
    { id: 'wurzelvereinf', name: 'Wurzeln vereinfachen', fn() {
      if (Math.random() < 0.5) {
        const p = pick([2, 3, 5, 6, 7]), s = R(2, 6); let t; do { t = R(1, 5); } while (t === s); const op = pick(['+', '-']);
        const k = op === '+' ? s + t : s - t;
        return { q: T`Vereinfache zu ${m(T`k\sqrt{${p}}`)} und gib ${m('k')} an: ${dm(T`\sqrt{${p * s * s}} ${op} \sqrt{${p * t * t}}`)}`,
          ans: numA(k, String(k)), hint: 'Quadratzahl unter der Wurzel herausziehen.',
          sol: [T`${m(T`\sqrt{${p * s * s}}=\sqrt{${s * s}\cdot ${p}}=${s}\sqrt{${p}}`)}, ${m(T`\sqrt{${p * t * t}}=${t === 1 ? '' : t}\sqrt{${p}}`)}`, T`${m(T`${s}\sqrt{${p}} ${op} ${t}\sqrt{${p}} = ${k}\sqrt{${p}}`)}`] };
      }
      const b = pick([2, 3, 5, 6, 7]), a = b * R(1, 4) * pick([1, 2]);
      const res = new Q(a, b);
      const show = (res.isInt ? (res.n === 1 ? '' : res.n) : res.tex()) + T`\sqrt{${b}}`;
      return { q: T`Mache den Nenner rational (ohne Wurzel im Nenner): ${dm(T`\frac{${a}}{\sqrt{${b}}}`)} <span class="muted">Eingabe z. B. als 2sqrt(3)</span>`,
        ans: numA(a / Math.sqrt(b), show, { forbid: { re: '/\\s*\\(?\\s*sqrt', msg: 'Im Nenner soll keine Wurzel mehr stehen.' } }),
        hint: 'Mit √b erweitern: √b·√b = b.',
        sol: [T`${m(T`\frac{${a}}{\sqrt{${b}}}\cdot\frac{\sqrt{${b}}}{\sqrt{${b}}} = \frac{${a}\sqrt{${b}}}{${b}} = ${show}`)}`] };
    } },
    { id: 'zehner', name: 'Zehnerpotenzen & Einheiten', fn() {
      const v = pick(['ohm', 'freq', 'power']);
      if (v === 'ohm') {
        const Rk = pick([1.2, 2.2, 3.3, 4.7, 6.8, 10]), ImA = pick([0.5, 2, 3, 5, 15, 20]);
        const U = Math.round(Rk * ImA * 1000) / 1000;
        return { q: T`Ein Widerstand ${m(T`R=${fmtDe(Rk)}\,\text{k}\Omega`)} wird von ${m(T`I=${fmtDe(ImA)}\,\text{mA}`)} durchflossen. Wie groß ist die Spannung ${m('U=R\\cdot I')} in Volt?`,
          ans: numA(U, fmtDe(U, 3) + T`\,\text{V}`), hint: 'k = 10³ und m = 10⁻³ heben sich gegenseitig auf.',
          sol: [T`${m(T`U = ${fmtDe(Rk)}\cdot 10^{3}\,\Omega\cdot ${fmtDe(ImA)}\cdot 10^{-3}\,\text{A} = ${fmtDe(U, 3)}\,\text{V}`)}`] };
      }
      if (v === 'freq') {
        const Tms = pick([0.5, 1, 2, 4, 5, 8, 20, 25, 40]); const f = 1000 / Tms;
        return { q: T`Ein Signal hat die Periodendauer ${m(T`T=${fmtDe(Tms)}\,\text{ms}`)}. Wie groß ist die Frequenz ${m('f=1/T')} in Hz?`,
          ans: numA(f, fmtDe(f) + T`\,\text{Hz}`), hint: '1 ms = 10⁻³ s.', sol: [T`${m(T`f = \frac{1}{${fmtDe(Tms)}\cdot 10^{-3}\,\text{s}} = ${fmtDe(f)}\,\text{Hz}`)}`] };
      }
      const a = R(2, 9), e1 = R(2, 6), b = R(2, 5), e2 = -R(3, 9);
      const res = a * b * 10 ** (e1 + e2);
      return { q: T`Berechne und gib das Ergebnis als Dezimalzahl oder in der Form ${m('a\\cdot 10^n')} an: ${dm(T`(${a}\cdot 10^{${e1}})\cdot(${b}\cdot 10^{${e2}})`)} <span class="muted">Eingabe z. B. 3*10^(-2)</span>`,
        ans: numA(res, T`${a * b}\cdot 10^{${e1 + e2}}`, { tol: { rel: 1e-6 } }), hint: 'Zahlen multiplizieren, Exponenten addieren.',
        sol: [T`${m(T`${a}\cdot ${b} = ${a * b}`)}, ${m(T`10^{${e1}}\cdot 10^{${e2}} = 10^{${e1 + e2}}`)}`, T`${m(T`= ${a * b}\cdot 10^{${e1 + e2}}`)}`] };
    } },
  ],
});

/* ------------------------------------------------------------ */
TOPICS.push({
  id: 'gl', name: 'Gleichungen', cat: 'Grundlagen',
  blurb: 'Lineare, quadratische, Bruch-, Wurzel-, Exponential- und biquadratische Gleichungen.',
  cards: [
    { title: 'Lineare Gleichungen', html: T`
      <p>Auf beiden Seiten das Gleiche tun (Äquivalenzumformungen): Klammern auflösen, x-Terme auf eine Seite bringen, durch den Koeffizienten teilen.</p>
      <p class="ex">${m(T`3(x-2)=x+4 \Rightarrow 3x-6=x+4 \Rightarrow 2x=10 \Rightarrow x=5`)}</p>` },
    { title: 'Quadratische Gleichungen', html: T`
      <p><b>pq-Formel</b> für ${m('x^2+px+q=0')} (vorher durch den Faktor vor ${m('x^2')} teilen!):</p>
      ${dm(T`x_{1,2}=-\frac p2\pm\sqrt{\left(\frac p2\right)^2-q}`)}
      <p><b>abc-Formel</b> für ${m('ax^2+bx+c=0')}: ${m(T`x_{1,2}=\frac{-b\pm\sqrt{b^2-4ac}}{2a}`)}. Die Diskriminante ${m('D=b^2-4ac')} sagt dir: ${m('D>0')} zwei Lösungen, ${m('D=0')} eine, ${m('D<0')} keine reelle Lösung.</p>
      <p><b>Satz von Vieta:</b> ${m('x_1+x_2=-p')}, ${m('x_1x_2=q')}. Damit kannst du schnell raten und prüfen.</p>
      <p class="trap">Bei ${m('x^2=5x')} nicht durch ${m('x')} teilen, sonst verlierst du ${m('x=0')}. Besser ausklammern: ${m('x(x-5)=0')}.</p>` },
    { title: 'Bruchgleichungen', html: T`
      <p>1. Definitionsmenge bestimmen (Nenner ≠ 0). 2. Mit dem Hauptnenner multiplizieren. 3. Lösen. 4. Prüfen, ob die Lösung in D liegt.</p>
      <p class="ex">${m(T`\frac{2}{x-1}=\frac{3}{x+1}`)} ⇒ ${m('2(x+1)=3(x-1)')} ⇒ ${m('x=5')} ✓ (${m('D=\\mathbb R\\setminus\\{\\pm1\\}')})</p>` },
    { title: 'Wurzelgleichungen', html: T`
      <p>Wurzel isolieren, dann quadrieren. Quadrieren ist <b>keine</b> Äquivalenzumformung, deshalb ist die <b>Probe Pflicht</b>.</p>
      <p class="ex">${m('\\sqrt{x+3}=x-3')} ⇒ ${m('x+3=x^2-6x+9')} ⇒ ${m('x^2-7x+6=0')} ⇒ ${m('x=6')} oder ${m('x=1')}. Probe: ${m('x=1')} ergibt ${m('2=-2')}, ist also eine <b>Scheinlösung</b>. Es bleibt ${m('L=\\{6\\}')}.</p>` },
    { title: 'Exponential- & Log-Gleichungen', html: T`
      <p>Gleiche Basis herstellen und Exponenten vergleichen, oder beide Seiten logarithmieren:</p>
      ${dm(T`a\cdot e^{kx}=c \;\Rightarrow\; x=\frac{1}{k}\ln\frac{c}{a}\qquad \log_b(x)=k\Rightarrow x=b^k`)}
      <p><b>Substitution</b>: Bei ${m('e^{2x}-5e^x+6=0')} setzt du ${m('z=e^x')} und erhältst ${m('z^2-5z+6=0')}, also ${m('z=2;3')} und damit ${m('x=\\ln2;\\ \\ln3')}. Ein negatives ${m('z')} fällt weg, weil ${m('e^x>0')}.</p>` },
    { title: 'Biquadratische Gleichungen', html: T`
      <p>${m('x^4+px^2+q=0')}: Mit ${m('z=x^2')} wird daraus eine quadratische Gleichung. Aus jedem ${m('z>0')} bekommst du zwei Lösungen ${m('x=\\pm\\sqrt z')}, aus ${m('z<0')} keine.</p>` },
  ],
  gens: [
    { id: 'linear', name: 'Lineare Gleichung', fn() {
      let a, d; do { a = R(2, 6); d = R(-5, 5); } while (a === d);
      const s = R(-9, 9), b = Rnz(-6, 6), c = R(-9, 9); const e = a * (s + b) - c - d * s;
      const left = T`${a}(x ${sgn(b)}) ${sgn(-c)}`.replace(' + 0', '').replace(' - 0', '');
      const right = sum([[d, 'x'], [e, '']]);
      return { q: T`Löse nach ${m('x')} auf: ${dm(T`${left} = ${right}`)}`, ans: numA(s, String(s)),
        hint: 'Klammer auflösen, alle x nach links und alle Zahlen nach rechts.',
        sol: [T`${m(T`${sum([[a, 'x'], [a * b - c, '']])} = ${right}`)}`, T`${m(T`${sum([[a - d, 'x']])} = ${e - a * b + c}`)}`, T`${m(T`x = ${s}`)}`] };
    } },
    { id: 'pq', name: 'Quadratische Gleichung (pq)', fn() {
      const none = Math.random() < 0.15;
      let p, q, roots;
      if (none) { p = 2 * R(-4, 4); q = (p / 2) ** 2 + R(1, 9); roots = []; }
      else { const r1 = R(-9, 9), r2 = R(-9, 9); p = -(r1 + r2); q = r1 * r2; roots = uniqQ([r1, r2]); }
      const k = R(1, 3); // manchmal mit Vorfaktor
      const eq = sum([[k, 'x^2'], [k * p, 'x'], [k * q, '']]) + ' = 0';
      const P2 = new Q(-p, 2); const D = P2.mul(P2).sub(q);
      const sol = [];
      if (k !== 1) sol.push(T`Durch ${k} teilen: ${m(sum([[1, 'x^2'], [p, 'x'], [q, '']]) + ' = 0')}`);
      sol.push(T`pq-Formel mit ${m(`p=${p},\\ q=${q}`)}: ${m(T`x_{1,2} = ${P2.tex()} \pm\sqrt{${par(P2)}^2 - ${par(q)}} = ${P2.tex()}\pm\sqrt{${D.tex()}}`)}`);
      sol.push(none ? T`Der Radikand ist negativ, also gibt es keine reelle Lösung: ${m('L=\\{\\}')}` : T`${m('L=' + setShow(roots))}`);
      return { q: T`Bestimme alle reellen Lösungen: ${dm(eq)}`, ans: setA(roots, setShow(roots)), hint: 'Erst auf die Form x² + px + q = 0 bringen.', sol, input: 'liste' };
    } },
    { id: 'abc', name: 'Quadratische Gleichung (abc)', fn() {
      let mm, n; do { mm = R(2, 4); n = Rnz(-7, 7); } while (gcd(mm, n) !== 1);
      const r = R(-5, 5);
      const a = mm, b = -(mm * r + n), c = n * r;
      const roots = uniqQ([new Q(n, mm), new Q(r)]); const sD = Math.abs(mm * r - n);
      return { q: T`Bestimme alle Lösungen: ${dm(sum([[a, 'x^2'], [b, 'x'], [c, '']]) + ' = 0')}`, ans: setA(roots, setShow(roots)),
        hint: 'abc-Formel: x = (−b ± √(b²−4ac)) / 2a', input: 'liste',
        sol: [T`${m(T`D = b^2-4ac = ${par(b)}^2 - 4\cdot ${a}\cdot ${par(c)} = ${sD * sD}`)}`, T`${m(T`x_{1,2} = \frac{${-b} \pm ${sD}}{${2 * a}}`)}`, T`${m('L=' + setShow(roots))}`] };
    } },
    { id: 'bruchgl', name: 'Bruchgleichung', fn() {
      let s, b, d; do { s = R(-6, 8); b = R(-5, 5); d = R(-5, 5); } while (s === b || s === d || b === d);
      let a = s - b, c = s - d; const g = gcd(a, c); a /= g; c /= g;
      return { q: T`Löse die Gleichung: ${dm(T`\frac{${a}}{x ${sgn(-b)}} = \frac{${c}}{x ${sgn(-d)}}`.replace(/x \+ 0/g, 'x').replace(/x - 0/g, 'x'))}`,
        ans: numA(s, String(s)), hint: 'Über Kreuz multiplizieren (mal beide Nenner) und D beachten.',
        sol: [T`${m(T`D = \mathbb{R}\setminus\{${[b, d].sort((x, y) => x - y).join(';')}\}`)}`, T`${m(T`${a}(x ${sgn(-d)}) = ${c}(x ${sgn(-b)})`)}`, T`${m(T`${sum([[a - c, 'x']])} = ${a * d - c * b}`)} ⇒ ${m('x=' + s)} ✓`] };
    } },
    { id: 'wurzelgl', name: 'Wurzelgleichung', fn() {
      let s, b, t, a, s2;
      do { b = R(-3, 4); t = R(1, 5); s = b + t; a = t * t - s; s2 = 2 * b + 1 - s; } while (s2 === s);
      const valid = [s]; if (s2 - b >= 0) valid.push(s2);
      const roots = uniqQ(valid);
      return { q: T`Bestimme die Lösungsmenge: ${dm(T`\sqrt{x ${sgn(a)}} = x ${sgn(-b)}`.replace(/x \+ 0/g, 'x').replace(/x - 0/g, 'x'))}`,
        ans: setA(roots, setShow(roots)), hint: 'Quadrieren, lösen und dann unbedingt die Probe machen.', input: 'liste',
        sol: [T`Quadrieren: ${m(T`x ${sgn(a)} = (x ${sgn(-b)})^2 = ${sum([[1, 'x^2'], [-2 * b, 'x'], [b * b, '']])}`)}`,
          T`${m(sum([[1, 'x^2'], [-(2 * b + 1), 'x'], [b * b - a, '']]) + ' = 0')} ⇒ ${m(`x=${Math.min(s, s2)}`)} oder ${m(`x=${Math.max(s, s2)}`)}`,
          T`Probe: Die rechte Seite ${m(`x ${sgn(-b)}`)} darf nicht negativ sein. ${s2 - b < 0 ? T`${m('x=' + s2)} ist eine Scheinlösung.` : 'Beide Lösungen passen.'}`, T`${m('L=' + setShow(roots))}`] };
    } },
    { id: 'expgl', name: 'Exponentialgleichung', fn() {
      const v = pick(['basis', 'ln', 'subst']);
      if (v === 'basis') {
        const b = pick([2, 3, 5]); const k = R(1, b === 2 ? 7 : 4); const c = Rnz(-3, 3);
        return { q: T`Löse: ${dm(T`${b}^{x ${sgn(c)}} = ${b ** k}`)}`, ans: numA(k - c, String(k - c)), hint: 'Rechte Seite als Potenz derselben Basis schreiben.',
          sol: [T`${m(T`${b ** k} = ${b}^{${k}}`)} ⇒ ${m(T`x ${sgn(c)} = ${k}`)} ⇒ ${m('x=' + (k - c))}`] };
      }
      if (v === 'ln') {
        const a = R(2, 5), k = R(2, 4), c = a * R(2, 9);
        const x = Math.log(c / a) / k;
        return { q: T`Löse und gib ${m('x')} exakt oder auf 3 Nachkommastellen an: ${dm(T`${a}\,e^{${k}x} = ${c}`)}`,
          ans: numA(x, T`\frac{1}{${k}}\ln(${c / a}) \approx ${fmtDe(x, 3)}`, { tol: { abs: 6e-4 } }), hint: 'Durch den Vorfaktor teilen, dann ln auf beide Seiten.',
          sol: [T`${m(T`e^{${k}x} = ${c / a}`)}`, T`${m(T`${k}x = \ln(${c / a})`)} ⇒ ${m(T`x = \frac{\ln(${c / a})}{${k}} \approx ${fmtDe(x, 3)}`)}`] };
      }
      let p = R(1, 6), q = pick([R(1, 6), -R(1, 4)]); if (p === q) q = p + 1;
      const roots = [p, q].filter((z) => z > 0).map((z) => Math.log(z));
      const shown = [p, q].filter((z) => z > 0).map((z) => (z === 1 ? '0' : T`\ln ${z}`));
      return { q: T`Löse mit Substitution ${m('z=e^x')}: ${dm(sum([[1, 'e^{2x}'], [-(p + q), 'e^{x}'], [p * q, '']]) + ' = 0')} <span class="muted">Eingabe z. B. ln(2); ln(3)</span>`,
        ans: setA(roots, T`\{${shown.join(';\\ ')}\}`), hint: 'z = eˣ führt auf eine quadratische Gleichung, und z muss positiv sein.', input: 'liste',
        sol: [T`${m(sum([[1, 'z^2'], [-(p + q), 'z'], [p * q, '']]) + ' = 0')} ⇒ ${m(`z=${p}`)} oder ${m(`z=${q}`)}`, T`${m('e^x=z')} ist nur für ${m('z>0')} lösbar: ${m(T`L = \{${shown.join(';\\ ')}\}`)}`] };
    } },
    { id: 'loggl', name: 'Logarithmusgleichung', fn() {
      const b = pick([2, 3, 10]), k = R(1, b === 2 ? 6 : 3), a = R(-9, 9);
      const name = b === 10 ? T`\lg` : T`\log_{${b}}`;
      return { q: T`Löse: ${dm(T`${name}(x ${sgn(a)}) = ${k}`.replace('x + 0', 'x'))}`, ans: numA(b ** k - a, String(b ** k - a)), hint: 'Definition: log_b(y) = k ⇔ y = b^k.',
        sol: [T`${m(T`x ${sgn(a)} = ${b}^{${k}} = ${b ** k}`)} ⇒ ${m(`x = ${b ** k - a}`)}`] };
    } },
    { id: 'biquad', name: 'Biquadratische Gleichung', fn() {
      let p = R(1, 5), q = R(1, 5); if (p === q) q = p === 5 ? 1 : p + 1;
      const both = Math.random() < 0.7;
      let eq, roots;
      if (both) { eq = sum([[1, 'x^4'], [-(p * p + q * q), 'x^2'], [p * p * q * q, '']]); roots = [-p, p, -q, q]; }
      else { eq = sum([[1, 'x^4'], [q * q - p * p, 'x^2'], [-p * p * q * q, '']]); roots = [-p, p]; }
      roots = uniqQ(roots);
      return { q: T`Bestimme alle reellen Lösungen: ${dm(eq + ' = 0')}`, ans: setA(roots, setShow(roots)), hint: 'Mit z = x² wird daraus eine quadratische Gleichung.', input: 'liste',
        sol: [T`${m('z=x^2')}: ${m(eq.replace('x^4', 'z^2').replace('x^2', 'z') + ' = 0')} ⇒ ${both ? m(`z=${p * p}`) + ' oder ' + m(`z=${q * q}`) : m(`z=${p * p}`) + ' oder ' + m(`z=-${q * q}`)}`,
          T`${both ? '' : m(`z=-${q * q}`) + ' fällt weg, weil x² ≥ 0. '}${m('x=\\pm\\sqrt z')}: ${m('L=' + setShow(roots))}`] };
    } },
  ],
});

/* ------------------------------------------------------------ */
const ivl = (a, b, la, rb) => `${la ? '[' : ']'}${a};\\,${b}${rb ? ']' : '['}`;
TOPICS.push({
  id: 'ungl', name: 'Ungleichungen & Beträge', cat: 'Grundlagen',
  blurb: 'Lineare und quadratische Ungleichungen, Betragsgleichungen, Intervalle.',
  cards: [
    { title: 'Regeln für Ungleichungen', html: T`
      <p>Du formst wie bei Gleichungen um, mit einer Ausnahme: <b>Multiplizieren oder Dividieren mit einer negativen Zahl dreht das Zeichen um.</b></p>
      <p class="ex">${m('-2x+3<7 \\Rightarrow -2x<4 \\Rightarrow x>-2')}</p>
      <p class="trap">Multiplizierst du mit einem Term wie ${m('x-1')}, kennst du das Vorzeichen nicht. Dann brauchst du eine Fallunterscheidung.</p>` },
    { title: 'Intervalle', html: T`
      <p>${m('[a;b]')}: beide Ränder gehören dazu. ${m(']a;b[')}: beide Ränder gehören nicht dazu (in manchen Büchern steht dafür ${m('(a,b)')}). Bei ${m('\\pm\\infty')} ist die Klammer immer offen.</p>
      <p class="ex">${m('x\\ge 2')} ⇔ ${m('x\\in[2;\\infty[')}; &nbsp; ${m('-1<x\\le 3')} ⇔ ${m('x\\in\\,]-1;3]')}</p>` },
    { title: 'Betrag', html: T`
      ${dm(T`|x|=\begin{cases}x & x\ge0\\-x & x<0\end{cases}\qquad |x-a|=\text{Abstand von }x\text{ zu }a`)}
      <p>${m('|x-a|=b')} ⇒ ${m('x=a\\pm b')} (nur für ${m('b\\ge 0')}). &nbsp; ${m('|x-a|<b')} ⇔ ${m('a-b<x<a+b')}. &nbsp; ${m('|x-a|>b')} ⇔ ${m('x<a-b')} oder ${m('x>a+b')}.</p>` },
    { title: 'Quadratische Ungleichungen', html: T`
      <p>Nullstellen bestimmen und die Parabel skizzieren. Bei nach oben geöffneter Parabel (${m('a>0')}) gilt: zwischen den Nullstellen ist sie ${m('<0')}, außerhalb ${m('>0')}.</p>
      <p class="ex">${m('x^2-x-6\\le 0')} ⇔ ${m('(x-3)(x+2)\\le0')} ⇔ ${m('x\\in[-2;3]')}</p>` },
  ],
  gens: [
    { id: 'linungl', name: 'Lineare Ungleichung', fn() {
      let a, c; do { a = Rnz(-6, 6); c = R(-4, 4); } while (a === c);
      const s = R(-6, 6), b = R(-9, 9); const d = (a - c) * s + b; const ops = ['<', '>', '\\le', '\\ge'];
      const op = pick(ops); const flip = { '<': '>', '>': '<', '\\le': '\\ge', '\\ge': '\\le' };
      const fin = a - c < 0 ? flip[op] : op;
      const opts = [fin, ...ops.filter((o) => o !== fin)].map((o) => m(`x ${o} ${s}`));
      return { q: T`Löse die Ungleichung: ${dm(T`${sum([[a, 'x'], [b, '']])} ${op} ${sum([[c, 'x'], [d, '']])}`)}`, ans: mcA(opts),
        hint: 'Beim Teilen durch eine negative Zahl dreht sich das Zeichen um.',
        sol: [T`${m(T`${sum([[a - c, 'x']])} ${op} ${d - b}`)}`, T`Durch ${m(par(a - c))} teilen${a - c < 0 ? ', das ist negativ, also Zeichen umdrehen' : ''}: ${m(`x ${fin} ${s}`)}`] };
    } },
    { id: 'betraggl', name: 'Betragsgleichung', fn() {
      const k = pick([1, 1, 2]), a = R(-6, 6), b = pick([R(1, 8), R(1, 8), -R(1, 4)]);
      const roots = b < 0 ? [] : uniqQ([new Q(a - b, k), new Q(a + b, k)]);
      const inner = sum([[k, 'x'], [-a, '']]);
      return { q: T`Bestimme die Lösungsmenge: ${dm(T`\left|${inner}\right| = ${b}`)}`, ans: setA(roots, setShow(roots)), input: 'liste',
        hint: 'Zwei Fälle: Der Inhalt ist +b oder −b. Ein Betrag ist nie negativ.',
        sol: b < 0 ? [T`Ein Betrag ist immer ${m('\\ge 0')}, also gibt es keine Lösung: ${m('L=\\{\\}')}`]
          : [T`${m(T`${inner} = ${b}`)} oder ${m(T`${inner} = ${-b}`)}`, T`${m('L=' + setShow(roots))}`] };
    } },
    { id: 'betragungl', name: 'Betragsungleichung', fn() {
      const a = R(-5, 5), b = R(1, 6); const less = Math.random() < 0.5; const strict = Math.random() < 0.5;
      const op = less ? (strict ? '<' : '\\le') : (strict ? '>' : '\\ge');
      const L = a - b, U = a + b;
      const inside = m(`x\\in ${ivl(L, U, !strict, !strict)}`);
      const outside = m(`x\\in\\,]-\\infty;\\,${L}${strict ? '[' : ']'}\\cup${strict ? ']' : '['}${U};\\,\\infty[`);
      const wrong1 = a !== 0 ? m(`x\\in ${ivl(-b - a, b - a, !strict, !strict)}`) : m(`x\\in ${ivl(0, 2 * b, !strict, !strict)}`);
      const wrong2 = m(`x\\in ${ivl(L, U, strict, strict)}`);
      return { q: T`Löse: ${dm(T`|x ${sgn(-a)}| ${op} ${b}`.replace('x + 0', 'x').replace('x - 0', 'x'))}`,
        ans: mcA(less ? [inside, outside, wrong1, wrong2] : [outside, inside, wrong1, wrong2]),
        hint: '|x − a| ist der Abstand von x zu a.',
        sol: [T`Abstand von ${m('x')} zu ${m(String(a))} ist ${less ? 'höchstens/kleiner' : 'mindestens/größer'} als ${b}.`, T`${less ? inside : outside}`] };
    } },
    { id: 'quadungl', name: 'Quadratische Ungleichung', fn() {
      let r1 = R(-6, 5), r2 = R(r1 + 1, 7);
      const p = -(r1 + r2), q = r1 * r2; const below = Math.random() < 0.5; const strict = Math.random() < 0.5;
      const op = below ? (strict ? '<' : '\\le') : (strict ? '>' : '\\ge');
      const inside = m(`x\\in ${ivl(r1, r2, !strict, !strict)}`);
      const outside = m(`x\\in\\,]-\\infty;\\,${r1}${strict ? '[' : ']'}\\cup${strict ? ']' : '['}${r2};\\,\\infty[`);
      const w1 = r1 !== -r2 ? m(`x\\in ${ivl(-r2, -r1, !strict, !strict)}`) : m(`x\\in ${ivl(0, r2, !strict, !strict)}`); const w2 = m(`x ${op} ${r2}`);
      return { q: T`Löse: ${dm(sum([[1, 'x^2'], [p, 'x'], [q, '']]) + ` ${op} 0`)}`, ans: mcA(below ? [inside, outside, w1, w2] : [outside, inside, w1, w2]),
        hint: 'Nullstellen bestimmen, dann: Die Parabel ist nach oben geöffnet.',
        sol: [T`Nullstellen: ${m(`x_1=${r1},\\ x_2=${r2}`)}`, T`Die Parabel ist nach oben geöffnet, also ${below ? 'unter' : 'über'} der x-Achse ${below ? 'zwischen' : 'außerhalb'} den Nullstellen: ${below ? inside : outside}`] };
    } },
  ],
});

/* ------------------------------------------------------------ */
function augTeX(M) {
  const n = M[0].length - 1;
  const rows = M.map((r) => r.map((x, i) => (i === n ? '' : '') + qtex(x)).join(' & ')).join(T`\\`);
  return T`\left(\begin{array}{${'r'.repeat(n)}|r}${rows}\end{array}\right)`;
}
TOPICS.push({
  id: 'lgs', name: 'Lineare Gleichungssysteme', cat: 'Aufbau',
  blurb: 'Additions-/Einsetzungsverfahren, Gauß-Algorithmus, Lösbarkeit. Gehört zur Linearen Algebra.',
  cards: [
    { title: 'Zwei Gleichungen, zwei Unbekannte', html: T`
      <p><b>Additionsverfahren:</b> Du multiplizierst die Gleichungen so, dass beim Addieren eine Variable wegfällt. <b>Einsetzungsverfahren:</b> Eine Gleichung nach einer Variablen auflösen und in die andere einsetzen.</p>
      <p class="ex">${m('\\text{I: } x+y=5,\\ \\text{II: } 2x-y=1')} ⇒ I + II: ${m('3x=6')} ⇒ ${m('x=2,\\ y=3')}</p>` },
    { title: 'Gauß-Algorithmus', html: T`
      <p>Schreib das LGS als erweiterte Matrix und erzeuge mit Zeilenoperationen Nullen unter der Diagonalen (<b>Stufenform</b>). Dann löst du von unten nach oben.</p>
      ${dm(T`\left(\begin{array}{rrr|r}1&1&1&6\\0&1&2&8\\0&0&1&3\end{array}\right)\Rightarrow z=3,\ y=2,\ x=1`)}
      <p>Erlaubt sind: Zeilen tauschen, eine Zeile mit einer Zahl ≠ 0 multiplizieren, ein Vielfaches einer Zeile zu einer anderen addieren.</p>` },
    { title: 'Lösbarkeit', html: T`
      <p>Eine Nullzeile ${m('(0\\ 0\\ 0\\,|\\,0)')} bedeutet unendlich viele Lösungen (eine Variable ist frei wählbar). Ein Widerspruch ${m('(0\\ 0\\ 0\\,|\\,c),\\ c\\neq0')} bedeutet keine Lösung. Sonst gibt es genau eine Lösung.</p>
      <p>Für 2×2-Systeme gilt: Genau eine Lösung gibt es, wenn ${m('\\det = a_1b_2-a_2b_1\\neq0')}.</p>` },
  ],
  gens: [
    { id: 'lgs2', name: 'LGS 2×2', fn() {
      let a1, b1, a2, b2; do { a1 = Rnz(-5, 5); b1 = Rnz(-5, 5); a2 = Rnz(-5, 5); b2 = Rnz(-5, 5); } while (a1 * b2 - a2 * b1 === 0);
      const x = R(-6, 6), y = R(-6, 6); const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      return { q: T`Löse das Gleichungssystem und gib ${m('(x;\\,y)')} an: ${dm(T`\begin{aligned}\text{I:}\ & ${sum([[a1, 'x'], [b1, 'y']])} = ${c1}\\ \text{II:}\ & ${sum([[a2, 'x'], [b2, 'y']])} = ${c2}\end{aligned}`)}`,
        ans: tupA([x, y], `(${x};\\,${y})`), input: 'tupel', hint: 'Additionsverfahren: Eine Variable durch geschicktes Multiplizieren eliminieren.',
        sol: [T`${m(`${a2}\\cdot\\text{I} - ${par(a1)}\\cdot\\text{II}`)}: ${m(T`${sum([[a2 * b1 - a1 * b2, 'y']])} = ${a2 * c1 - a1 * c2}`)} ⇒ ${m('y=' + y)}`, T`In I einsetzen: ${m(T`${a1}x ${sgn(b1 * y)} = ${c1}`)} ⇒ ${m('x=' + x)}`] };
    } },
    { id: 'lgs3', name: 'LGS 3×3 (Gauß)', fn() {
      let A, det;
      do {
        A = [[R(1, 2), R(-2, 2), R(-2, 2)], [R(-2, 3), R(-2, 2), R(-2, 2)], [R(-2, 2), R(-2, 3), R(-2, 3)]];
        det = A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
      } while (det === 0);
      const s = [R(-4, 4), R(-4, 4), R(-4, 4)]; const b = A.map((r) => r[0] * s[0] + r[1] * s[1] + r[2] * s[2]);
      const M = A.map((r, i) => [...r.map((v) => new Q(v)), new Q(b[i])]);
      const steps = [T`${m(augTeX(M))}`];
      // Gauß mit exakten Brüchen
      for (let col = 0; col < 2; col++) {
        let piv = col; while (M[piv][col].n === 0) piv++;
        if (piv !== col) { [M[piv], M[col]] = [M[col], M[piv]]; steps.push(T`Zeilen ${col + 1} und ${piv + 1} tauschen.`); }
        for (let r = col + 1; r < 3; r++) {
          const f = M[r][col].div(M[col][col]);
          if (f.n === 0) continue;
          M[r] = M[r].map((v, j) => v.sub(f.mul(M[col][j])));
        }
        steps.push(T`Spalte ${col + 1} unterhalb der Diagonalen eliminieren: ${m(augTeX(M))}`);
      }
      steps.push(T`Rückwärts einsetzen: ${m(`z=${s[2]}`)}, ${m(`y=${s[1]}`)}, ${m(`x=${s[0]}`)}`);
      const row = (r, i) => T`${sum([[r[0], 'x'], [r[1], 'y'], [r[2], 'z']])} = ${b[i]}`;
      return { q: T`Löse mit dem Gauß-Algorithmus und gib ${m('(x;\\,y;\\,z)')} an: ${dm(T`\begin{aligned}${A.map((r, i) => row(r, i)).join(T`\\`)}\end{aligned}`)}`,
        ans: tupA(s, `(${s.join(';\\,')})`), input: 'tupel', hint: 'Erst x aus Zeile 2 und 3 eliminieren, dann y aus Zeile 3.', sol: steps };
    } },
    { id: 'loesbar', name: 'Lösbarkeit & Parameter', fn() {
      if (Math.random() < 0.4) {
        const a = pick([1, 2, 3, 4, 6]);
        const tt = new Q(6, a);
        return { q: T`Für welchen Wert von ${m('t')} hat das LGS <b>keine eindeutige</b> Lösung? ${dm(T`\begin{aligned}${a}x + 2y &= 1\\ 3x + t\,y &= 5\end{aligned}`)}`,
          ans: numA(tt, tt.tex()), hint: 'Keine eindeutige Lösung gibt es, wenn die Determinante a₁b₂ − a₂b₁ = 0 ist.',
          sol: [T`${m(T`\det = ${a}\cdot t - 2\cdot 3 = ${a}t - 6`)}`, T`${m(`${a}t-6=0`)} ⇒ ${m('t=' + tt.tex())}`] };
      }
      const kind = pick(['eins', 'keine', 'unendlich']);
      const a = Rnz(-4, 4), b = Rnz(-4, 4), c = R(-6, 6), k = pick([-3, -2, 2, 3]);
      let a2, b2, c2;
      if (kind === 'eins') { do { a2 = Rnz(-4, 4); b2 = Rnz(-4, 4); } while (a * b2 - a2 * b === 0); c2 = R(-6, 6); }
      else { a2 = k * a; b2 = k * b; c2 = kind === 'unendlich' ? k * c : k * c + pick([-2, -1, 1, 2]); }
      const opts = { eins: 'genau eine Lösung', keine: 'keine Lösung', unendlich: 'unendlich viele Lösungen' };
      return { q: T`Wie viele Lösungen hat das LGS? ${dm(T`\begin{aligned}${sum([[a, 'x'], [b, 'y']])} &= ${c}\\ ${sum([[a2, 'x'], [b2, 'y']])} &= ${c2}\end{aligned}`)}`,
        ans: mcA([opts[kind], ...Object.keys(opts).filter((x) => x !== kind).map((x) => opts[x])]),
        hint: 'Ist die linke Seite von II ein Vielfaches von I? Und die rechte Seite auch?',
        sol: [kind === 'eins' ? T`${m(T`\det = ${a}\cdot ${par(b2)} - ${par(a2)}\cdot ${par(b)} = ${a * b2 - a2 * b}\neq 0`)} ⇒ genau eine Lösung.`
          : T`Die linke Seite von II ist das ${k}-Fache von I. Rechts: ${m(`${k}\\cdot ${par(c)} = ${k * c}`)} ${kind === 'unendlich' ? '= ' + c2 + ', die Gleichungen sind also identisch ⇒ unendlich viele Lösungen.' : '≠ ' + c2 + ', das ist ein Widerspruch ⇒ keine Lösung.'}`] };
    } },
  ],
});

if (typeof module !== 'undefined') module.exports = { TOPICS, T, m, dm, numA, setA, tupA, exprA, mcA, setShow, uniqQ };
