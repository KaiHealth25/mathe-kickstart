/* ============================================================
   topics3.js – Differential, Integral, Logik/Mengen/Kombinatorik,
                Folgen & Grenzwerte
   ============================================================ */

// Polynom-Helfer: Liste von [koeff, exponent]
const polyTeX = (P) => sum(P.map(([c, e]) => [c, e === 0 ? '' : e === 1 ? 'x' : `x^{${e}}`]));
const polyStr = (P) => sumStr(P.map(([c, e]) => [c, e === 0 ? '' : e === 1 ? 'x' : `x^(${e})`]));
const derivP = (P) => P.filter(([, e]) => e !== 0).map(([c, e]) => [Q.of(c).mul(e), e - 1]);
const integP = (P) => P.map(([c, e]) => [Q.of(c).div(e + 1), e + 1]);
const evalP = (P, x) => P.reduce((s, [c, e]) => s.add(Q.of(c).mul(Q.of(x).n ** e).div(Q.of(x).d ** e)), new Q(0));

TOPICS.push({
  id: 'diff', name: 'Differentialrechnung', cat: 'Aufbau',
  blurb: 'Ableitungsregeln (Potenz, Produkt, Quotient, Kette), Tangente, Extremstellen.',
  cards: [
    { title: 'Was die Ableitung ist', html: T`
      <p>${m("f'(x_0)")} ist die Steigung der Tangente im Punkt ${m('x_0')}, also der Grenzwert des Differenzenquotienten ${m(T`\lim_{h\to0}\frac{f(x_0+h)-f(x_0)}{h}`)}.</p>` },
    { title: 'Grundableitungen', html: T`
      <table class="mini"><tr><th>${m('f(x)')}</th><td>${m('x^n')}</td><td>${m('e^x')}</td><td>${m('\\ln x')}</td><td>${m('\\sin x')}</td><td>${m('\\cos x')}</td><td>${m('\\sqrt x')}</td><td>${m('\\frac1x')}</td><td>${m('a^x')}</td></tr>
      <tr><th>${m("f'(x)")}</th><td>${m('nx^{n-1}')}</td><td>${m('e^x')}</td><td>${m('\\frac1x')}</td><td>${m('\\cos x')}</td><td>${m('-\\sin x')}</td><td>${m('\\frac{1}{2\\sqrt x}')}</td><td>${m('-\\frac1{x^2}')}</td><td>${m('a^x\\ln a')}</td></tr></table>
      <p>Tipp: Schreib ${m('\\sqrt x=x^{1/2}')} und ${m('\\frac1{x^2}=x^{-2}')}. Dann reicht die Potenzregel.</p>` },
    { title: 'Ableitungsregeln', html: T`
      ${dm(T`\begin{aligned}&\text{Produkt:} && (uv)'=u'v+uv'\\ &\text{Quotient:} && \left(\tfrac uv\right)'=\tfrac{u'v-uv'}{v^2}\\ &\text{Kette:} && \big(f(g(x))\big)'=f'(g(x))\cdot g'(x)\end{aligned}`)}
      <p class="ex">${m("(e^{3x^2})'=e^{3x^2}\\cdot 6x")}, &nbsp; ${m("(x^2\\sin x)'=2x\\sin x+x^2\\cos x")}</p>
      <p class="trap">Bei der Kettenregel wird die <b>innere Ableitung</b> am häufigsten vergessen.</p>` },
    { title: 'Tangente', html: T`
      ${dm(T`t(x)=f'(x_0)\,(x-x_0)+f(x_0)`)}
      <p class="ex">${m('f(x)=x^2')}, ${m('x_0=3')}: ${m("f'(3)=6")}, ${m('f(3)=9')} ⇒ ${m('t(x)=6(x-3)+9=6x-9')}</p>` },
    { title: 'Extrem- & Wendepunkte', html: T`
      <p><b>Notwendig:</b> ${m("f'(x_E)=0")}. <b>Hinreichend:</b> ${m("f''(x_E)<0")} ergibt ein Maximum, ${m("f''(x_E)>0")} ein Minimum. Alternativ prüfst du den Vorzeichenwechsel von ${m("f'")}.</p>
      <p><b>Wendepunkt:</b> ${m("f''(x_W)=0")} und ${m("f'''(x_W)\\neq0")}. Den y-Wert berechnest du immer mit ${m('f')}, nicht mit ${m("f'")}.</p>` },
  ],
  gens: [
    { id: 'potenzregel', name: 'Potenz- & Summenregel', fn() {
      const P = [[Rnz(-5, 5), R(3, 5)], [Rnz(-6, 6), 2], [R(-9, 9), 1], [R(-9, 9), 0]];
      const extra = pick(['none', 'sqrt', 'inv']);
      let qT = polyTeX(P), dT = polyTeX(derivP(P)), dS = polyStr(derivP(P)); let dom;
      const k = R(1, 6);
      if (extra === 'sqrt') { qT += T` + ${k * 2}\sqrt{x}`; dT += T` + \frac{${k}}{\sqrt{x}}`; dS += `+${k}/sqrt(x)`; dom = [0.3, 4]; }
      if (extra === 'inv') { qT += T` + \frac{${k}}{x}`; dT += T` - \frac{${k}}{x^2}`; dS += `-${k}/x^2`; dom = [0.3, 4]; }
      return { q: T`Bilde die Ableitung ${m("f'(x)")}: ${dm('f(x)=' + qT)}`, ans: exprA(dS, "f'(x)=" + dT, { domain: dom }), input: 'term', hint: '(xⁿ)′ = n·xⁿ⁻¹, Konstanten fallen weg.',
        sol: [T`Jeden Summanden einzeln ableiten.${extra === 'sqrt' ? T` ${m(T`\sqrt x=x^{1/2}\Rightarrow\frac{1}{2\sqrt x}`)}` : ''}${extra === 'inv' ? T` ${m(T`\frac1x=x^{-1}\Rightarrow -\frac{1}{x^2}`)}` : ''}`, T`${m("f'(x)=" + dT)}`] };
    } },
    { id: 'produktregel', name: 'Produktregel', fn() {
      const v = pick(['linexp', 'xsin', 'xln', 'x2exp']);
      const a = Rnz(-4, 4), b = R(-5, 5), c = Rnz(-3, 3);
      if (v === 'linexp') return { q: T`Leite ab: ${dm(T`f(x)=(${sum([[a, 'x'], [b, '']])})\,e^{${c === 1 ? '' : c === -1 ? '-' : c}x}`)}`, input: 'term',
        ans: exprA(`(${a})*e^((${c})*x)+(${c})*((${a})*x+(${b}))*e^((${c})*x)`, T`f'(x)=\left(${sum([[a * c, 'x'], [a + b * c, '']])}\right)e^{${c === 1 ? '' : c === -1 ? '-' : c}x}`, { domain: [-1.5, 1.5] }),
        hint: "u = linearer Term, v = Exponentialfunktion (Kettenregel für v).",
        sol: [T`${m(`u=${sum([[a, 'x'], [b, '']])},\\ u'=${a}`)}; ${m(`v=e^{${c}x},\\ v'=${c}e^{${c}x}`)}`, T`${m(T`f'=${a}e^{${c}x}+${par(c)}(${sum([[a, 'x'], [b, '']])})e^{${c}x}=\left(${sum([[a * c, 'x'], [a + b * c, '']])}\right)e^{${c}x}`)}`] };
      if (v === 'xsin') { const fn = pick(['sin', 'cos']); const n = R(1, 3); const xn = n === 1 ? 'x' : `x^${n}`;
        const d = fn === 'sin' ? `${n}*x^(${n - 1})*sin(x)+x^${n}*cos(x)` : `${n}*x^(${n - 1})*cos(x)-x^${n}*sin(x)`;
        const dT = fn === 'sin' ? T`${n === 1 ? '' : n}${n - 1 >= 1 ? (n - 1 === 1 ? 'x' : `x^${n - 1}`) : ''}\sin x + ${xn}\cos x` : T`${n === 1 ? '' : n}${n - 1 >= 1 ? (n - 1 === 1 ? 'x' : `x^${n - 1}`) : ''}\cos x - ${xn}\sin x`;
        return { q: T`Leite ab: ${dm(T`f(x)=${xn}\,${'\\' + fn} x`)}`, ans: exprA(d, "f'(x)=" + dT), input: 'term', hint: "(uv)' = u'v + uv'", sol: [T`${m("f'(x)=" + dT)}`] }; }
      if (v === 'xln') return { q: T`Leite ab: ${dm(T`f(x)=x^2\ln x`)}`, ans: exprA('2x*ln(x)+x', "f'(x)=2x\\ln x + x", { domain: [0.3, 4] }), input: 'term', hint: "(ln x)' = 1/x",
        sol: [T`${m(T`f'(x)=2x\ln x + x^2\cdot\frac1x = 2x\ln x + x`)}`] };
      return { q: T`Leite ab: ${dm(T`f(x)=x^2e^{${c}x}`)}`, ans: exprA(`2x*e^((${c})x)+(${c})x^2*e^((${c})x)`, T`f'(x)=(${sum([[c, 'x^2'], [2, 'x']])})e^{${c}x}`, { domain: [-1.5, 1.5] }), input: 'term', hint: "(uv)' = u'v + uv', und für v die Kettenregel.",
        sol: [T`${m(T`f'(x)=2x\,e^{${c}x}+x^2\cdot ${c}e^{${c}x}=(${sum([[c, 'x^2'], [2, 'x']])})e^{${c}x}`)}`] };
    } },
    { id: 'kettenregel', name: 'Kettenregel', fn() {
      const v = pick(['pot', 'exp', 'sin', 'ln', 'wurzel']);
      const a = Rnz(-4, 4), b = R(1, 6), n = R(2, 6);
      if (v === 'pot') return { q: T`Leite ab: ${dm(T`f(x)=(${sum([[a, 'x'], [b, '']])})^{${n}}`)}`, input: 'term',
        ans: exprA(`${n}*(${a})*((${a})x+${b})^(${n - 1})`, T`f'(x)=${n * a}(${sum([[a, 'x'], [b, '']])})^{${n - 1}}`), hint: 'äußere Ableitung · innere Ableitung',
        sol: [T`Außen ${m(`u^{${n}}\\to ${n}u^{${n - 1}}`)}, innen ${m(`(${sum([[a, 'x'], [b, '']])})'=${a}`)}`, T`${m(T`f'(x)=${n}\cdot ${par(a)}\,(${sum([[a, 'x'], [b, '']])})^{${n - 1}}=${n * a}(${sum([[a, 'x'], [b, '']])})^{${n - 1}}`)}`] };
      if (v === 'exp') return { q: T`Leite ab: ${dm(T`f(x)=e^{${sum([[a, 'x^2'], [b, '']])}}`)}`, input: 'term',
        ans: exprA(`${2 * a}x*e^((${a})x^2+${b})`, T`f'(x)=${2 * a}x\,e^{${sum([[a, 'x^2'], [b, '']])}}`, { domain: [-1, 1] }), hint: "(e^g)' = e^g · g'",
        sol: [T`${m(T`f'(x)=e^{${sum([[a, 'x^2'], [b, '']])}}\cdot ${2 * a}x`)}`] };
      if (v === 'sin') { const fn = pick(['sin', 'cos']); const s = fn === 'sin' ? 'cos' : 'sin';
        return { q: T`Leite ab: ${dm(T`f(x)=${'\\' + fn}(${sum([[a, 'x'], [b, '']])})`)}`, input: 'term',
          ans: exprA(fn === 'sin' ? `${a}*cos(${a}x+${b})` : `${-a}*sin(${a}x+${b})`, T`f'(x)=${fn === 'sin' ? a : -a}\,${'\\' + s}(${sum([[a, 'x'], [b, '']])})`), hint: "(sin u)' = cos u · u'",
          sol: [T`${m(T`f'(x)=${fn === 'sin' ? '' : '-'}${'\\' + s}(${sum([[a, 'x'], [b, '']])})\cdot ${par(a)}`)}`] }; }
      if (v === 'ln') return { q: T`Leite ab: ${dm(T`f(x)=\ln(${sum([[Math.abs(a), 'x^2'], [b, '']])})`)}`, input: 'term',
        ans: exprA(`${2 * Math.abs(a)}x/(${Math.abs(a)}x^2+${b})`, T`f'(x)=\frac{${2 * Math.abs(a)}x}{${sum([[Math.abs(a), 'x^2'], [b, '']])}}`), hint: "(ln u)' = u'/u",
        sol: [T`${m(T`f'(x)=\frac{1}{${sum([[Math.abs(a), 'x^2'], [b, '']])}}\cdot ${2 * Math.abs(a)}x`)}`] };
      const A = Math.abs(a);
      return { q: T`Leite ab: ${dm(T`f(x)=\sqrt{${sum([[A, 'x'], [b, '']])}}`)}`, input: 'term',
        ans: exprA(`${A}/(2*sqrt(${A}x+${b}))`, T`f'(x)=\frac{${A}}{2\sqrt{${sum([[A, 'x'], [b, '']])}}}`, { domain: [0.1, 4] }), hint: '√u = u^(1/2), innere Ableitung nicht vergessen.',
        sol: [T`${m(T`f'(x)=\frac{1}{2\sqrt{${sum([[A, 'x'], [b, '']])}}}\cdot ${A}`)}`] };
    } },
    { id: 'quotientenregel', name: 'Quotientenregel', fn() {
      let a, b, c, d; do { a = Rnz(-4, 4); b = R(-5, 5); c = Rnz(-3, 3); d = R(-5, 5); } while (a * d - b * c === 0);
      const den = sum([[c, 'x'], [d, '']]);
      return { q: T`Leite ab und vereinfache den Zähler: ${dm(T`f(x)=\frac{${sum([[a, 'x'], [b, '']])}}{${den}}`)}`, input: 'term',
        ans: exprA(`(${a * d - b * c})/((${c})x+(${d}))^2`, T`f'(x)=\frac{${a * d - b * c}}{(${den})^2}`), hint: "(u/v)' = (u'v − uv')/v²",
        sol: [T`${m(T`f'(x)=\frac{${a}(${den}) - (${sum([[a, 'x'], [b, '']])})\cdot ${par(c)}}{(${den})^2}`)}`, T`Zähler: ${m(`${a * d} - ${par(b * c)} = ${a * d - b * c}`)} (die x-Terme heben sich auf) ⇒ ${m(T`f'(x)=\frac{${a * d - b * c}}{(${den})^2}`)}`] };
    } },
    { id: 'tangente', name: 'Tangentengleichung', fn() {
      const P = [[Rnz(-3, 3), 2], [R(-5, 5), 1], [R(-6, 6), 0]]; if (Math.random() < 0.4) P.unshift([Rnz(-1, 1), 3]);
      const x0 = R(-3, 3); const mm = evalP(derivP(P), x0), y0 = evalP(P, x0); const n = y0.sub(mm.mul(x0));
      return { q: T`Bestimme die Gleichung der Tangente an ${m('f(x)=' + polyTeX(P))} im Punkt ${m('x_0=' + x0)}. <span class="muted">Eingabe als mx+b</span>`, input: 'term',
        ans: exprA(sumStr([[mm, 'x'], [n, '']]), 't(x)=' + sum([[mm, 'x'], [n, '']])), hint: "t(x) = f'(x₀)(x − x₀) + f(x₀)",
        sol: [T`${m("f'(x)=" + polyTeX(derivP(P)))}, ${m(`f'(${x0})=${mm.tex()}`)}, ${m(`f(${x0})=${y0.tex()}`)}`, T`${m(T`t(x)=${mm.tex()}(x ${sgn(-x0)}) ${sgn(y0)} = ${sum([[mm, 'x'], [n, '']])}`.replace('x + 0)', 'x)'))}`] };
    } },
    { id: 'extrem', name: 'Extremstellen', fn() {
      let r1, r2; do { r1 = R(-4, 3); r2 = R(r1 + 1, 5); } while ((r1 + r2) % 2 !== 0);
      const a = pick([1, 1, 2, -1]); const d = R(-5, 5);
      const P = [[a, 3], [new Q(-3 * a * (r1 + r2), 2), 2], [3 * a * r1 * r2, 1], [d, 0]];
      const hoch = a > 0 ? r1 : r2, tief = a > 0 ? r2 : r1;
      return { q: T`Bestimme die x-Koordinaten aller Extremstellen von ${dm('f(x)=' + polyTeX(P))}`, ans: setA([r1, r2], setShow([r1, r2])), input: 'liste', hint: "f'(x) = 0 setzen und dann mit f'' prüfen.",
        sol: [T`${m("f'(x)=" + polyTeX(derivP(P)) + ' = ' + T`${3 * a}(x ${sgn(-r1)})(x ${sgn(-r2)})`.replace(/x [+-] 0\)/g, 'x)'))}`, T`⇒ ${m(`x=${r1}`)} und ${m(`x=${r2}`)}`, T`Mit ${m("f''")}: Hochpunkt bei ${m('x=' + hoch)}, Tiefpunkt bei ${m('x=' + tief)}.`] };
    } },
    { id: 'ableitungswert', name: 'Ableitung an einer Stelle', fn() {
      const x0 = pick([1, 4, 9, 16]); const a = R(1, 6) * 2, b = Rnz(-6, 6);
      const res = new Q(a, 2 * Math.sqrt(x0)).sub(new Q(b, x0 * x0));
      return { q: T`Berechne ${m(`f'(${x0})`)} für ${dm(T`f(x)=${a}\sqrt{x}${b < 0 ? '-' : '+'}\frac{${Math.abs(b)}}{x}`)}`, ans: numA(res, res.tex()), hint: "√x = x^(1/2), 1/x = x⁻¹, Potenzregel.",
        sol: [T`${m(T`f'(x)=\frac{${a / 2}}{\sqrt x} ${b < 0 ? '+' : '-'} \frac{${Math.abs(b)}}{x^2}`)}`, T`${m(T`f'(${x0})=\frac{${a / 2}}{${Math.sqrt(x0)}} ${b < 0 ? '+' : '-'} \frac{${Math.abs(b)}}{${x0 * x0}} = ${res.tex()}`)}`] };
    } },
  ],
});

/* ------------------------------------------------------------ */
TOPICS.push({
  id: 'int', name: 'Integralrechnung', cat: 'Aufbau',
  blurb: 'Stammfunktionen, bestimmte Integrale, Flächen, Substitution, partielle Integration.',
  cards: [
    { title: 'Stammfunktion', html: T`
      <p>${m('F')} ist eine Stammfunktion von ${m('f')}, wenn ${m("F'=f")} gilt. Alle Stammfunktionen unterscheiden sich nur um eine Konstante ${m('C')}.</p>
      <table class="mini"><tr><th>${m('f')}</th><td>${m('x^n\\ (n\\neq-1)')}</td><td>${m('\\frac1x')}</td><td>${m('e^{x}')}</td><td>${m('e^{ax}')}</td><td>${m('\\sin x')}</td><td>${m('\\cos x')}</td></tr>
      <tr><th>${m('F')}</th><td>${m('\\frac{x^{n+1}}{n+1}')}</td><td>${m('\\ln|x|')}</td><td>${m('e^{x}')}</td><td>${m('\\frac1a e^{ax}')}</td><td>${m('-\\cos x')}</td><td>${m('\\sin x')}</td></tr></table>
      <p class="trap">Probe durch Ableiten. ${m('\\int\\sin x\\,dx=-\\cos x')}: Das Minus wird oft vergessen.</p>` },
    { title: 'Bestimmtes Integral', html: T`
      ${dm(T`\int_a^b f(x)\,dx=\big[F(x)\big]_a^b=F(b)-F(a)`)}
      <p class="ex">${m(T`\int_0^2 3x^2\,dx=\big[x^3\big]_0^2=8`)}</p>` },
    { title: 'Flächen', html: T`
      <p>Das Integral zählt Flächen <b>unter</b> der x-Achse negativ. Für die echte Fläche suchst du zuerst die Nullstellen im Intervall, integrierst stückweise und addierst die <b>Beträge</b>.</p>
      <p>Fläche zwischen zwei Graphen: ${m(T`A=\int_a^b |f(x)-g(x)|\,dx`)}</p>` },
    { title: 'Substitution', html: T`
      <p>Lineare Substitution: ${m(T`\int f(ax+b)\,dx=\frac1a F(ax+b)`)}. Allgemein: Steht die innere Ableitung als Faktor da, gilt ${m(T`\int g'(x)\,f(g(x))\,dx = F(g(x))`)}.</p>
      <p class="ex">${m(T`\int 2x\,(x^2+1)^3\,dx=\tfrac14(x^2+1)^4+C`)}</p>` },
    { title: 'Partielle Integration', html: T`
      ${dm(T`\int u\,v'\,dx=u\,v-\int u'\,v\,dx`)}
      <p>Als ${m('u')} wählst du den Teil, der beim Ableiten einfacher wird (z. B. ${m('x')}, ${m('\\ln x')}).</p>
      <p class="ex">${m(T`\int x e^x\,dx = xe^x-\int e^x\,dx=(x-1)e^x+C`)}</p>` },
  ],
  gens: [
    { id: 'stamm', name: 'Stammfunktion', fn() {
      const P = [[Rnz(-4, 4) * 3, 2], [Rnz(-5, 5) * 2, 1], [R(-6, 6), 0]];
      let qT = polyTeX(P), FT = polyTeX(integP(P)), FS = polyStr(integP(P)); let dom;
      const k = R(1, 4), c = Rnz(-3, 3), v = pick(['none', 'exp', 'cos', 'inv']);
      if (v === 'exp') { qT += T` + ${k * Math.abs(c)}e^{${c}x}`; FT += T` ${c < 0 ? '-' : '+'} ${k}e^{${c}x}`; FS += `+(${c < 0 ? -k : k})*e^((${c})x)`; dom = [-1, 1]; }
      if (v === 'cos') { qT += T` + ${k}\cos x`; FT += T` + ${k}\sin x`; FS += `+${k}sin(x)`; }
      if (v === 'inv') { qT += T` + \frac{${k}}{x^2}`; FT += T` - \frac{${k}}{x}`; FS += `-${k}/x`; dom = [0.3, 4]; }
      return { q: T`Bestimme eine Stammfunktion ${m('F(x)')} von ${dm('f(x)=' + qT)} <span class="muted">Die Konstante + C darfst du weglassen.</span>`, input: 'term',
        ans: exprA(FS, 'F(x)=' + FT + ' + C', { mode: 'antideriv', domain: dom }), hint: 'xⁿ → xⁿ⁺¹/(n+1). Probe durch Ableiten.', sol: [T`Summandenweise integrieren: ${m('F(x)=' + FT + '+C')}`] };
    } },
    { id: 'bestimmt', name: 'Bestimmtes Integral', fn() {
      const P = [[Rnz(-3, 3) * 3, 2], [R(-4, 4) * 2, 1], [R(-5, 5), 0]]; const a = R(-2, 1), b = R(a + 1, 3);
      const F = integP(P); const res = evalP(F, b).sub(evalP(F, a));
      return { q: T`Berechne ${dm(T`\int_{${a}}^{${b}} \left(${polyTeX(P)}\right)dx`)}`, ans: numA(res, res.tex()), hint: 'Stammfunktion bilden, dann F(b) − F(a).',
        sol: [T`${m('F(x)=' + polyTeX(F))}`, T`${m(T`F(${b})-F(${a})=${evalP(F, b).tex()}-${par(evalP(F, a))}=${res.tex()}`)}`] };
    } },
    { id: 'spezial', name: 'Integrale mit e, ln, sin', fn() {
      const v = pick(['inv', 'sin', 'cos', 'exp']); const a = R(1, 6), k = R(1, 4);
      if (v === 'inv') return { q: T`Berechne ${dm(T`\int_1^{e^{${k}}}\frac{${a}}{x}\,dx`)}`, ans: numA(a * k, String(a * k)), hint: '∫ 1/x dx = ln|x|', sol: [T`${m(T`\big[${a}\ln x\big]_1^{e^{${k}}}=${a}\cdot ${k}-${a}\cdot 0=${a * k}`)}`] };
      if (v === 'sin') return { q: T`Berechne ${dm(T`\int_0^{\pi}${a === 1 ? '' : a}\sin x\,dx`)}`, ans: numA(2 * a, String(2 * a)), hint: '∫ sin x dx = −cos x', sol: [T`${m(T`\big[-${a === 1 ? '' : a}\cos x\big]_0^{\pi}=${a}-(-${a})=${2 * a}`)}`] };
      if (v === 'cos') return { q: T`Berechne ${dm(T`\int_0^{\pi/2}${a === 1 ? '' : a}\cos x\,dx`)}`, ans: numA(a, String(a)), hint: '∫ cos x dx = sin x', sol: [T`${m(T`\big[${a === 1 ? '' : a}\sin x\big]_0^{\pi/2}=${a}-0=${a}`)}`] };
      const kk = R(2, 6);
      return { q: T`Berechne ${dm(T`\int_0^{\ln ${kk}} e^{x}\,dx`)}`, ans: numA(kk - 1, String(kk - 1)), hint: 'e^(ln k) = k', sol: [T`${m(T`\big[e^x\big]_0^{\ln ${kk}}=${kk}-1=${kk - 1}`)}`] };
    } },
    { id: 'flaeche', name: 'Fläche mit Vorzeichenwechsel', fn() {
      const c = R(1, 3), b = R(c + 1, c + 2);
      const P = [[1, 2], [-c * c, 0]]; const F = integP(P);
      const A1 = evalP(F, c).sub(evalP(F, 0)).abs(), A2 = evalP(F, b).sub(evalP(F, c)).abs(); const A = A1.add(A2);
      const naive = evalP(F, b).sub(evalP(F, 0));
      return { q: T`Berechne die Fläche, die der Graph von ${m(`f(x)=x^2-${c * c}`)} im Intervall ${m(`[0;\\,${b}]`)} mit der x-Achse einschließt.`, ans: numA(A, A.tex()),
        hint: 'Nullstelle im Intervall suchen, stückweise integrieren, Beträge addieren.',
        sol: [T`Nullstelle bei ${m('x=' + c)}. Darunter ist ${m('f<0')}.`, T`${m(T`A=\left|\int_0^{${c}} f\,dx\right|+\left|\int_{${c}}^{${b}} f\,dx\right|=${A1.tex()}+${A2.tex()}=${A.tex()}`)}`, T`Vorsicht: ${m(T`\int_0^{${b}}f\,dx=${naive.tex()}`)} wäre die falsche Antwort.`] };
    } },
    { id: 'partiell', name: 'Partielle Integration', fn() {
      const v = pick(['xexp', 'xcos', 'xsin', 'ln']);
      if (v === 'xexp') { const a = Rnz(-3, 3); const aq = new Q(1, a), a2 = new Q(1, a * a);
        return { q: T`Bestimme eine Stammfunktion: ${dm(T`\int x\,e^{${a === 1 ? '' : a === -1 ? '-' : a}x}\,dx`)}`, input: 'term',
          ans: exprA(`e^((${a})x)*(x/(${a})-1/(${a * a}))`, T`F(x)=\left(${sum([[aq, 'x'], [a2.neg(), '']])}\right)e^{${a}x}+C`, { mode: 'antideriv', domain: [-1, 1] }), hint: 'u = x, v′ = e^(ax)',
          sol: [T`${m(T`u=x,\ v'=e^{${a}x}\Rightarrow u'=1,\ v=${aq.tex()}e^{${a}x}`)}`, T`${m(T`F=${aq.tex()}xe^{${a}x}-\int ${aq.tex()}e^{${a}x}dx = \left(${sum([[aq, 'x'], [a2.neg(), '']])}\right)e^{${a}x}`)}`] }; }
      if (v === 'xcos') return { q: T`Bestimme eine Stammfunktion: ${dm(T`\int x\cos x\,dx`)}`, input: 'term', ans: exprA('x*sin(x)+cos(x)', 'F(x)=x\\sin x+\\cos x+C', { mode: 'antideriv' }), hint: 'u = x, v′ = cos x',
        sol: [T`${m(T`x\sin x-\int\sin x\,dx = x\sin x+\cos x`)}`] };
      if (v === 'xsin') return { q: T`Bestimme eine Stammfunktion: ${dm(T`\int x\sin x\,dx`)}`, input: 'term', ans: exprA('sin(x)-x*cos(x)', 'F(x)=\\sin x-x\\cos x+C', { mode: 'antideriv' }), hint: 'u = x, v′ = sin x',
        sol: [T`${m(T`-x\cos x-\int(-\cos x)\,dx = -x\cos x+\sin x`)}`] };
      return { q: T`Bestimme eine Stammfunktion: ${dm(T`\int \ln x\,dx`)} <span class="muted">Trick: ${m('\\ln x = 1\\cdot\\ln x')}</span>`, input: 'term', ans: exprA('x*ln(x)-x', 'F(x)=x\\ln x-x+C', { mode: 'antideriv', domain: [0.3, 4] }), hint: 'u = ln x, v′ = 1',
        sol: [T`${m(T`u=\ln x,\ v'=1 \Rightarrow x\ln x-\int x\cdot\frac1x\,dx = x\ln x - x`)}`] };
    } },
    { id: 'substitution', name: 'Substitution', fn() {
      const v = pick(['innen', 'linear', 'exp']); const a = R(1, 3), b = R(1, 5), n = R(2, 4);
      if (v === 'innen') return { q: T`Bestimme eine Stammfunktion: ${dm(T`\int ${2 * a}x\,(${sum([[a, 'x^2'], [b, '']])})^{${n}}\,dx`)}`, input: 'term',
        ans: exprA(`(${a}x^2+${b})^${n + 1}/${n + 1}`, T`F(x)=\frac{1}{${n + 1}}(${sum([[a, 'x^2'], [b, '']])})^{${n + 1}}+C`, { mode: 'antideriv', domain: [-1.2, 1.2] }), hint: 'Die Ableitung der Klammer steht schon als Faktor davor.',
        sol: [T`${m(T`z=${sum([[a, 'x^2'], [b, '']])},\ dz=${2 * a}x\,dx`)} ⇒ ${m(T`\int z^{${n}}dz=\frac{z^{${n + 1}}}{${n + 1}}`)}`] };
      if (v === 'linear') { const c = Rnz(-4, 4); const den = c * (n + 1);
        return { q: T`Bestimme eine Stammfunktion: ${dm(T`\int (${sum([[c, 'x'], [b, '']])})^{${n}}\,dx`)}`, input: 'term',
          ans: exprA(`((${c})x+${b})^${n + 1}/(${den})`, T`F(x)=\frac{(${sum([[c, 'x'], [b, '']])})^{${n + 1}}}{${den}}+C`, { mode: 'antideriv', domain: [-1, 1] }), hint: 'Lineare Substitution: durch die innere Ableitung teilen.',
          sol: [T`${m(T`\frac{1}{${c}}\cdot\frac{(${sum([[c, 'x'], [b, '']])})^{${n + 1}}}{${n + 1}}`)}`] }; }
      const c = Rnz(-4, 4); const cq = new Q(a, c);
      return { q: T`Bestimme eine Stammfunktion: ${dm(T`\int ${a === 1 ? '' : a}e^{${sum([[c, 'x'], [b, '']])}}\,dx`)}`, input: 'term',
        ans: exprA(`(${a}/(${c}))*e^((${c})x+${b})`, T`F(x)=${cq.tex()}\,e^{${sum([[c, 'x'], [b, '']])}}+C`, { mode: 'antideriv', domain: [-1, 1] }), hint: '∫ e^(cx+b) dx = (1/c)·e^(cx+b)',
        sol: [T`${m(T`${a}\cdot\frac{1}{${c}}e^{${sum([[c, 'x'], [b, '']])}}`)}`] };
    } },
  ],
});

/* ------------------------------------------------------------ */
const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
TOPICS.push({
  id: 'logik', name: 'Logik, Mengen & Kombinatorik', cat: 'Aufbau',
  blurb: 'Aussagenlogik, Wahrheitstafeln, De Morgan, Mengenoperationen, Fakultät, Binomialkoeffizient, Abzählen.',
  cards: [
    { title: 'Aussagenlogik', html: T`
      <table class="mini"><tr><th>${m('A')}</th><th>${m('B')}</th><th>${m('\\neg A')}</th><th>${m('A\\wedge B')}</th><th>${m('A\\vee B')}</th><th>${m('A\\Rightarrow B')}</th><th>${m('A\\Leftrightarrow B')}</th></tr>
      <tr><td>w</td><td>w</td><td>f</td><td>w</td><td>w</td><td>w</td><td>w</td></tr>
      <tr><td>w</td><td>f</td><td>f</td><td>f</td><td>w</td><td>f</td><td>f</td></tr>
      <tr><td>f</td><td>w</td><td>w</td><td>f</td><td>w</td><td>w</td><td>f</td></tr>
      <tr><td>f</td><td>f</td><td>w</td><td>f</td><td>f</td><td>w</td><td>w</td></tr></table>
      <p class="trap">Die Implikation ${m('A\\Rightarrow B')} ist nur falsch, wenn ${m('A')} wahr und ${m('B')} falsch ist. „Aus Falschem folgt Beliebiges.“</p>` },
    { title: 'Umformungsregeln', html: T`
      ${dm(T`\neg(A\wedge B)\equiv\neg A\vee\neg B\qquad \neg(A\vee B)\equiv\neg A\wedge\neg B\qquad A\Rightarrow B\equiv\neg A\vee B\equiv \neg B\Rightarrow\neg A`)}
      <p>Die letzte Äquivalenz ist die <b>Kontraposition</b>, die Grundlage des indirekten Beweises.</p>` },
    { title: 'Mengen', html: T`
      <p>${m('A\\cap B')} (Schnitt: in beiden), ${m('A\\cup B')} (Vereinigung: in mindestens einer), ${m('A\\setminus B')} (in A, aber nicht in B), ${m('\\overline A')} (Komplement).</p>
      ${dm(T`|A\cup B|=|A|+|B|-|A\cap B|\qquad \mathbb N\subset\mathbb Z\subset\mathbb Q\subset\mathbb R\subset\mathbb C`)}` },
    { title: 'Kombinatorik', html: T`
      <table class="mini"><tr><th></th><th>mit Reihenfolge</th><th>ohne Reihenfolge</th></tr>
      <tr><th>mit Wiederholung</th><td>${m('n^k')}</td><td>${m('\\binom{n+k-1}{k}')}</td></tr>
      <tr><th>ohne Wiederholung</th><td>${m(T`\frac{n!}{(n-k)!}`)}</td><td>${m(T`\binom nk=\frac{n!}{k!(n-k)!}`)}</td></tr></table>
      <p class="ex">4-stellige PIN: ${m('10^4')}. Podium (3 aus 8): ${m('8\\cdot7\\cdot6=336')}. 2 aus 5 auswählen: ${m('\\binom52=10')}.</p>` },
  ],
  gens: [
    { id: 'wahrheit', name: 'Wahrheitswerte', fn() {
      const A = Math.random() < 0.5, B = Math.random() < 0.5, C = Math.random() < 0.5;
      const imp = (x, y) => !x || y;
      const forms = [
        [T`\neg A\vee B`, !A || B], [T`(A\wedge B)\Rightarrow C`, imp(A && B, C)], [T`\neg(A\vee B)\Leftrightarrow C`, (!(A || B)) === C],
        [T`A\Rightarrow(B\vee\neg C)`, imp(A, B || !C)], [T`(A\Rightarrow B)\wedge(B\Rightarrow C)`, imp(A, B) && imp(B, C)], [T`\neg A\wedge(B\vee C)`, !A && (B || C)],
      ];
      const [f, val] = pick(forms); const w = (x) => (x ? 'wahr' : 'falsch');
      return { q: T`Es sei ${m('A')} ${w(A)}, ${m('B')} ${w(B)} und ${m('C')} ${w(C)}. Welchen Wahrheitswert hat ${dm(f)}`, ans: mcA(val ? ['wahr', 'falsch'] : ['falsch', 'wahr']),
        hint: 'Von innen nach außen auswerten. A ⇒ B ist nur bei „w ⇒ f“ falsch.', sol: [T`Einsetzen und schrittweise auswerten ergibt: <b>${w(val)}</b>.`] };
    } },
    { id: 'aequiv', name: 'Äquivalente Aussagen', fn() {
      const sets = [
        [T`\neg(A\wedge B)`, [T`\neg A\vee\neg B`, T`\neg A\wedge\neg B`, T`A\vee B`, T`\neg A\wedge B`]],
        [T`\neg(A\vee B)`, [T`\neg A\wedge\neg B`, T`\neg A\vee\neg B`, T`A\wedge B`, T`\neg A\vee B`]],
        [T`A\Rightarrow B`, [T`\neg A\vee B`, T`A\vee\neg B`, T`B\Rightarrow A`, T`\neg A\Rightarrow\neg B`]],
        [T`\neg(A\Rightarrow B)`, [T`A\wedge\neg B`, T`\neg A\Rightarrow\neg B`, T`\neg A\wedge B`, T`\neg A\vee\neg B`]],
        [T`A\Rightarrow B`, [T`\neg B\Rightarrow\neg A`, T`B\Rightarrow A`, T`\neg A\Rightarrow\neg B`, T`A\wedge B`]],
      ];
      const [f, opts] = pick(sets);
      return { q: T`Welche Aussage ist äquivalent zu ${m(f)}?`, ans: mcA(opts.map(m)), hint: 'De Morgan und A ⇒ B ≡ ¬A ∨ B.', sol: [T`${m(f + T`\equiv ` + opts[0])}`] };
    } },
    { id: 'mengen', name: 'Mengenoperationen', fn() {
      const U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const A = shuffle(U).slice(0, R(3, 6)).sort((x, y) => x - y), B = shuffle(U).slice(0, R(3, 6)).sort((x, y) => x - y);
      const op = pick(['cap', 'cup', 'minus']);
      const res = op === 'cap' ? A.filter((x) => B.includes(x)) : op === 'cup' ? [...new Set([...A, ...B])].sort((x, y) => x - y) : A.filter((x) => !B.includes(x));
      const sym = { cap: '\\cap', cup: '\\cup', minus: '\\setminus' }[op];
      return { q: T`${m(`A=\\{${A.join(';')}\\}`)}, ${m(`B=\\{${B.join(';')}\\}`)}. Bestimme ${m(`A ${sym} B`)}. <span class="muted">Elemente mit ; trennen, leere Menge: {}</span>`,
        ans: setA(res, setShow(res)), input: 'liste', hint: { cap: 'In beiden Mengen.', cup: 'In mindestens einer Menge.', minus: 'In A, aber nicht in B.' }[op], sol: [T`${m(`A ${sym} B=` + setShow(res))}`] };
    } },
    { id: 'kombi', name: 'Abzählen', fn() {
      const v = pick(['pin', 'reihe', 'podium', 'auswahl', 'lotto']);
      if (v === 'pin') { const n = pick([2, 10, 26]), k = R(3, 5); const what = { 2: 'Bit-Muster (0/1)', 10: 'PINs aus Ziffern 0–9', 26: 'Codes aus Buchstaben A–Z' }[n];
        return { q: T`Wie viele ${what} der Länge ${k} gibt es?`, ans: numA(n ** k, `${n}^{${k}}=${n ** k}`), hint: 'Mit Reihenfolge, mit Wiederholung.', sol: [T`Jede Stelle hat ${n} Möglichkeiten: ${m(`${n}^{${k}}=${n ** k}`)}`] }; }
      if (v === 'reihe') { const n = R(4, 7); return { q: T`Auf wie viele Arten können sich ${n} Personen in eine Reihe stellen?`, ans: numA(factorial(n), `${n}!=${factorial(n)}`), hint: 'Permutation: n!', sol: [T`${m(`${n}!=${factorial(n)}`)}`] }; }
      if (v === 'podium') { const n = R(6, 12); const r = n * (n - 1) * (n - 2); return { q: T`Bei einem Rennen mit ${n} Teilnehmenden: Wie viele mögliche Podestplatzierungen (Platz 1–3) gibt es?`, ans: numA(r, `${n}\\cdot${n - 1}\\cdot${n - 2}=${r}`), hint: 'Mit Reihenfolge, ohne Wiederholung.', sol: [T`${m(`${n}\\cdot${n - 1}\\cdot${n - 2}=${r}`)}`] }; }
      if (v === 'auswahl') { const n = R(5, 12), k = R(2, 4); return { q: T`Aus ${n} Studierenden soll ein Team aus ${k} Personen gebildet werden. Wie viele Möglichkeiten gibt es?`, ans: numA(binom(n, k), T`\binom{${n}}{${k}}=${binom(n, k)}`), hint: 'Ohne Reihenfolge, ohne Wiederholung: Binomialkoeffizient.', sol: [T`${m(T`\binom{${n}}{${k}}=\frac{${n}!}{${k}!\,${n - k}!}=${binom(n, k)}`)}`] }; }
      const n = pick([10, 20, 49]), k = n === 49 ? 6 : R(2, 3);
      return { q: T`Wie viele Möglichkeiten gibt es, ${k} von ${n} Zahlen anzukreuzen (Reihenfolge egal)?`, ans: numA(binom(n, k), T`\binom{${n}}{${k}}=${binom(n, k)}`, { tol: { abs: 0.5 } }), hint: 'Binomialkoeffizient.', sol: [T`${m(T`\binom{${n}}{${k}}=${binom(n, k)}`)}`] };
    } },
    { id: 'fakultaet', name: 'Fakultät & Binomialkoeffizient', fn() {
      const n = R(5, 12); const v = pick(['quot', 'binom2', 'binomn1']);
      if (v === 'quot') return { q: T`Berechne ohne Taschenrechner: ${dm(T`\frac{${n}!}{${n - 2}!}`)}`, ans: numA(n * (n - 1), String(n * (n - 1))), hint: 'n! = n·(n−1)·(n−2)!', sol: [T`${m(T`\frac{${n}\cdot${n - 1}\cdot${n - 2}!}{${n - 2}!}=${n * (n - 1)}`)}`] };
      if (v === 'binom2') return { q: T`Berechne ${dm(T`\binom{${n}}{2}`)}`, ans: numA(binom(n, 2), String(binom(n, 2))), hint: 'n(n−1)/2', sol: [T`${m(T`\frac{${n}\cdot ${n - 1}}{2}=${binom(n, 2)}`)}`] };
      return { q: T`Berechne ${dm(T`\binom{${n}}{${n - 1}}`)}`, ans: numA(n, String(n)), hint: 'Symmetrie: C(n,k) = C(n, n−k).', sol: [T`${m(T`\binom{${n}}{${n - 1}}=\binom{${n}}{1}=${n}`)}`] };
    } },
  ],
});

/* ------------------------------------------------------------ */
TOPICS.push({
  id: 'folg', name: 'Folgen & Grenzwerte', cat: 'Aufbau',
  blurb: 'Arithmetische und geometrische Folgen/Reihen, Grenzwerte von Brüchen, hebbare Lücken.',
  cards: [
    { title: 'Arithmetische & geometrische Folgen', html: T`
      <p><b>Arithmetisch</b> (konstante Differenz ${m('d')}): ${m('a_n=a_1+(n-1)d')}, Summe ${m(T`s_n=\frac{n}{2}(a_1+a_n)`)}.</p>
      <p><b>Geometrisch</b> (konstanter Quotient ${m('q')}): ${m('a_n=a_1q^{n-1}')}, Summe ${m(T`s_n=a_1\frac{q^n-1}{q-1}`)}.</p>
      <p><b>Unendliche geometrische Reihe</b> für ${m('|q|<1')}: ${m(T`\sum_{k=0}^{\infty}a_1q^k=\frac{a_1}{1-q}`)}</p>` },
    { title: 'Grenzwerte für n → ∞', html: T`
      <p>Bei Brüchen klammerst du die <b>höchste Potenz des Nenners</b> aus. Dabei hilft ${m(T`\frac1n\to0`)}.</p>
      ${dm(T`\lim_{n\to\infty}\frac{3n^2+1}{2n^2-n}=\lim\frac{3+\frac1{n^2}}{2-\frac1n}=\frac32`)}
      <p>Faustregel: Zählergrad < Nennergrad → 0. Gleicher Grad → Quotient der Leitkoeffizienten. Zählergrad > Nennergrad → ±∞.</p>
      <p>Merken: ${m(T`\lim\left(1+\frac1n\right)^n=e`)}, und ${m('q^n\\to0')} für ${m('|q|<1')}.</p>` },
    { title: 'Grenzwerte für x → a', html: T`
      <p>Kommt beim Einsetzen ${m(T`\frac00`)} heraus, faktorisierst du und kürzt. Das ist eine hebbare Lücke.</p>
      <p class="ex">${m(T`\lim_{x\to3}\frac{x^2-9}{x-3}=\lim_{x\to3}(x+3)=6`)}</p>` },
  ],
  gens: [
    { id: 'limn', name: 'Grenzwert n → ∞', fn() {
      const v = pick(['gleich', 'gleich', 'klein']);
      const a = Rnz(-6, 6), c = R(1, 6), b = R(-9, 9), d = R(-9, 9), e = R(1, 9);
      if (v === 'gleich') { const deg = pick([1, 2, 3]); const res = new Q(a, c);
        const num = sum([[a, deg === 1 ? 'n' : `n^${deg}`], [b, deg > 1 ? 'n' : ''], [deg > 1 ? e : 0, '']]); const den = sum([[c, deg === 1 ? 'n' : `n^${deg}`], [d, '']]);
        return { q: T`Berechne ${dm(T`\lim_{n\to\infty}\frac{${num}}{${den}}`)}`, ans: numA(res, res.tex()), hint: 'Höchste Potenz ausklammern.', sol: [T`Gleicher Grad ⇒ Quotient der Leitkoeffizienten: ${m(T`\frac{${a}}{${c}}=${res.tex()}`)}`] }; }
      return { q: T`Berechne ${dm(T`\lim_{n\to\infty}\frac{${sum([[a, 'n'], [b, '']])}}{${sum([[c, 'n^2'], [e, '']])}}`)}`, ans: numA(0, '0'), hint: 'Zählergrad < Nennergrad.', sol: ['Der Nenner wächst schneller ⇒ Grenzwert 0.'] };
    } },
    { id: 'arith', name: 'Arithmetische Folge', fn() {
      const a1 = R(-10, 10), d = Rnz(-5, 6), n = R(8, 30); const an = a1 + (n - 1) * d;
      if (Math.random() < 0.5) return { q: T`Eine arithmetische Folge hat ${m(`a_1=${a1}`)} und ${m(`d=${d}`)}. Berechne ${m(`a_{${n}}`)}.`, ans: numA(an, String(an)), hint: 'aₙ = a₁ + (n−1)d', sol: [T`${m(T`a_{${n}}=${a1}+${n - 1}\cdot${par(d)}=${an}`)}`] };
      const s = n * (a1 + an) / 2;
      return { q: T`Berechne die Summe der ersten ${n} Glieder der arithmetischen Folge mit ${m(`a_1=${a1}`)} und ${m(`d=${d}`)}.`, ans: numA(s, String(s)), hint: 'sₙ = n/2 · (a₁ + aₙ)', sol: [T`${m(`a_{${n}}=${an}`)}`, T`${m(T`s_{${n}}=\frac{${n}}{2}(${a1}+${par(an)})=${s}`)}`] };
    } },
    { id: 'georeihe', name: 'Geometrische Reihe', fn() {
      const a = Rnz(-6, 8), q = pick([new Q(1, 2), new Q(-1, 2), new Q(1, 3), new Q(2, 3), new Q(-1, 3), new Q(1, 4), new Q(3, 4)]);
      const res = new Q(a).div(new Q(1).sub(q));
      return { q: T`Berechne ${dm(T`\sum_{k=0}^{\infty} ${a}\cdot\left(${q.tex()}\right)^k`)}`, ans: numA(res, res.tex()), hint: 'a/(1 − q) für |q| < 1', sol: [T`${m(T`\frac{${a}}{1-\left(${q.tex()}\right)}=${res.tex()}`)}`] };
    } },
    { id: 'limx', name: 'Hebbare Lücke', fn() {
      const r = Rnz(-5, 5), s = R(-6, 6);
      const b = -(r + s), c = r * s;
      return { q: T`Berechne ${dm(T`\lim_{x\to${r}}\frac{${sum([[1, 'x^2'], [b, 'x'], [c, '']])}}{x ${sgn(-r)}}`)}`, ans: numA(r - s, String(r - s)), hint: 'Zähler faktorisieren, dann kürzen.',
        sol: [T`${m(T`${sum([[1, 'x^2'], [b, 'x'], [c, '']])}=(x ${sgn(-r)})(x ${sgn(-s)})`.replace('x + 0)', 'x)').replace('x - 0)', 'x)'))}`, T`Kürzen und einsetzen: ${m(T`${r} ${sgn(-s)} = ${r - s}`)}`] };
    } },
    { id: 'rekursiv', name: 'Rekursive Folge', fn() {
      const p = pick([2, 3, -1, -2]), qq = R(-3, 3), a1 = R(-2, 3), n = R(4, 5);
      let a = a1; const seq = [a1]; for (let i = 2; i <= n; i++) { a = p * a + qq; seq.push(a); }
      return { q: T`Gegeben ist ${m(T`a_1=${a1}`)} und ${m(T`a_{n+1}=${p}\,a_n ${sgn(qq)}`.replace(' + 0', ''))}. Berechne ${m(`a_${n}`)}.`, ans: numA(a, String(a)), hint: 'Einfach Schritt für Schritt einsetzen.', sol: [T`${m(seq.map((v, i) => `a_${i + 1}=${v}`).join(',\\ '))}`] };
    } },
  ],
});

if (typeof module !== 'undefined') module.exports = { TOPICS };
