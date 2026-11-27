/* ============================================================
   topics2.js – Funktionen, Geometrie, Trigonometrie, Vektoren
   ============================================================ */

TOPICS.push({
  id: 'fkt', name: 'Funktionen', cat: 'Grundlagen',
  blurb: 'Definitionsmenge, Geraden, Parabeln, Polynome, gebrochenrationale Funktionen, Umkehrfunktion, Transformationen.',
  cards: [
    { title: 'Definitionsmenge & Nullstellen', html: T`
      <p>Die Definitionsmenge ${m('D')} ist eingeschränkt durch: <b>Nenner ≠ 0</b>, <b>Radikand ≥ 0</b> (unter der Wurzel) und <b>Argument > 0</b> beim Logarithmus.</p>
      <p class="ex">${m(T`f(x)=\frac{\ln(x)}{x-3}`)} ⇒ ${m(T`D=\,]0;\infty[\,\setminus\{3\}`)}</p>
      <p>Nullstellen: ${m('f(x)=0')} lösen. Den y-Achsenabschnitt bekommst du mit ${m('f(0)')}.</p>` },
    { title: 'Geraden & Parabeln', html: T`
      <p><b>Gerade:</b> ${m('y=mx+b')} mit ${m(T`m=\frac{y_2-y_1}{x_2-x_1}`)}. Die Punkt-Steigungs-Form lautet ${m('y=m(x-x_1)+y_1')}.</p>
      <p><b>Parabel:</b> ${m('f(x)=ax^2+bx+c')}. Der Scheitel liegt bei ${m(T`x_S=-\frac{b}{2a}`)}, ${m('y_S=f(x_S)')}. In Scheitelpunktform: ${m('f(x)=a(x-x_S)^2+y_S')} (über die quadratische Ergänzung).</p>
      <p class="ex">${m('x^2-6x+5=(x-3)^2-9+5=(x-3)^2-4')} ⇒ ${m('S(3\\,|\\,-4)')}</p>` },
    { title: 'Polynome & Polynomdivision', html: T`
      <p>Ein Polynom vom Grad ${m('n')} hat höchstens ${m('n')} Nullstellen. Kennst du eine Nullstelle ${m('x_1')}, dann teilst du durch ${m('(x-x_1)')} (Polynomdivision oder Horner-Schema). Ganzzahlige Nullstellen sind immer Teiler des absoluten Glieds.</p>
      <p class="ex">${m('x^3-2x^2-5x+6')}: Probe mit ${m('x=1')} ergibt 0 ⇒ ${m(T`(x^3-2x^2-5x+6):(x-1)=x^2-x-6=(x-3)(x+2)`)}</p>` },
    { title: 'Gebrochenrationale Funktionen', html: T`
      <p>${m(T`f(x)=\frac{Z(x)}{N(x)}`)}: Nullstellen des Nenners sind <b>Polstellen</b>, außer der Faktor kürzt sich weg (dann ist es eine hebbare Lücke).</p>
      <p><b>Waagerechte Asymptote</b> (für ${m('x\\to\\pm\\infty')}): Ist der Zählergrad kleiner als der Nennergrad, ist es ${m('y=0')}. Sind die Grade gleich, ist es ${m(T`y=\frac{\text{Leitkoeff. Zähler}}{\text{Leitkoeff. Nenner}}`)}. Ist der Zählergrad größer, gibt es keine waagerechte Asymptote.</p>` },
    { title: 'Umkehrfunktion', html: T`
      <p>${m('y=f(x)')} nach ${m('x')} auflösen, dann ${m('x')} und ${m('y')} vertauschen. Das geht nur, wenn ${m('f')} umkehrbar (streng monoton) ist. Der Graph wird an ${m('y=x')} gespiegelt.</p>
      <p class="ex">${m('y=2e^{x}+1 \\Rightarrow e^x=\\frac{y-1}{2} \\Rightarrow x=\\ln\\frac{y-1}{2}')} ⇒ ${m(T`f^{-1}(x)=\ln\frac{x-1}{2}`)}</p>` },
    { title: 'Verschieben, Strecken, Spiegeln', html: T`
      <p>${m('f(x-c)')}: um ${m('c')} nach <b>rechts</b>. ${m('f(x)+d')}: um ${m('d')} nach oben. ${m('a\\cdot f(x)')}: Streckung in y-Richtung. ${m('-f(x)')}: Spiegelung an der x-Achse. ${m('f(-x)')}: Spiegelung an der y-Achse.</p>
      <p><b>Symmetrie:</b> ${m('f(-x)=f(x)')} heißt achsensymmetrisch zur y-Achse (nur gerade Exponenten). ${m('f(-x)=-f(x)')} heißt punktsymmetrisch zum Ursprung (nur ungerade Exponenten).</p>
      <p class="trap">${m('(x-2)^2')} ist um 2 nach <b>rechts</b> verschoben, nicht nach links.</p>` },
  ],
  gens: [
    { id: 'defmenge', name: 'Definitionsmenge', fn() {
      const k = R(1, 6), a = R(1, 4), b = R(-8, 8); const v = pick(['wurzel', 'nenner', 'ln', 'wurzelnenner']);
      const pool = {
        wurzel: [T`f(x)=\sqrt{${sum([[a, 'x'], [-b, '']])}}`, m(T`D=[${new Q(b, a).tex()};\,\infty[`)],
        nenner: [T`f(x)=\frac{1}{x^2-${k * k}}`, m(T`D=\mathbb{R}\setminus\{-${k};\,${k}\}`)],
        ln: [T`f(x)=\ln(${k}-x)`, m(T`D=\,]-\infty;\,${k}[`)],
        wurzelnenner: [T`f(x)=\frac{1}{\sqrt{x+${k}}}`, m(T`D=\,]-${k};\,\infty[`)],
      };
      const distract = [m(T`D=\mathbb{R}`), m(T`D=\mathbb{R}\setminus\{${k}\}`), m(T`D=[${k};\,\infty[`), m(T`D=\,]-\infty;\,${k}]`), m(T`D=\,]${k};\,\infty[`), m(T`D=[-${k};\,\infty[`)].filter((d) => d !== pool[v][1]);
      return { q: T`Bestimme die maximale Definitionsmenge: ${dm(pool[v][0])}`, ans: mcA([pool[v][1], ...shuffle(distract).slice(0, 3)]),
        hint: 'Achte auf Nenner ≠ 0, Radikand ≥ 0 und ln-Argument > 0.',
        sol: [{ wurzel: T`Radikand ${m(T`${sum([[a, 'x'], [-b, '']])}\ge 0`)} ⇒ ${m(T`x\ge ${new Q(b, a).tex()}`)}`, nenner: T`${m(T`x^2-${k * k}\neq0`)} ⇒ ${m(T`x\neq\pm${k}`)}`, ln: T`${m(`${k}-x>0`)} ⇒ ${m(`x<${k}`)}`, wurzelnenner: T`Radikand ${m('>0')} (die Wurzel steht im Nenner, darf also nicht 0 sein) ⇒ ${m(`x>-${k}`)}` }[v], pool[v][1]] };
    } },
    { id: 'nullstellen3', name: 'Nullstellen (Polynomdivision)', fn() {
      const r = [R(-4, 4), R(-4, 4), R(-4, 4)]; const [r1, r2, r3] = r;
      const c2 = -(r1 + r2 + r3), c1 = r1 * r2 + r1 * r3 + r2 * r3, c0 = -r1 * r2 * r3;
      const roots = uniqQ(r);
      const known = r1;
      const qa = -(r2 + r3), qb = r2 * r3;
      return { q: T`Bestimme alle Nullstellen von ${dm(T`f(x)=${sum([[1, 'x^3'], [c2, 'x^2'], [c1, 'x'], [c0, '']])}`)}${Math.random() < 0.6 ? T`Tipp: ${m(`x=${known}`)} ist eine Nullstelle.` : ''}`,
        ans: setA(roots, setShow(roots)), input: 'liste', hint: 'Eine Nullstelle raten (Teiler des absoluten Glieds), dann Polynomdivision.',
        sol: [T`${m(`f(${known})=0`)} ⇒ ${m(T`f(x):(x ${sgn(-known)})`.replace('x + 0', 'x').replace('x - 0', 'x'))} ${m(T`= ${sum([[1, 'x^2'], [qa, 'x'], [qb, '']])}`)}`, T`Den Rest mit pq-Formel oder Vieta lösen: ${m(`x=${r2}`)}, ${m(`x=${r3}`)}`, T`${m('N=' + setShow(roots))}`] };
    } },
    { id: 'scheitel', name: 'Scheitelpunkt', fn() {
      const a = pick([-2, -1, 1, 2, 3]); const xs = Math.random() < 0.25 ? new Q(R(-7, 7) * 2 + 1, 2) : new Q(R(-5, 5)); const ys = new Q(R(-8, 8));
      const b = xs.mul(-2 * a), c = xs.mul(xs).mul(a).add(ys);
      if (!c.isInt || !b.isInt) return this.fn();
      return { q: T`Bestimme den Scheitelpunkt ${m('S(x_S;\\,y_S)')} von ${dm(T`f(x)=${sum([[a, 'x^2'], [b, 'x'], [c, '']])}`)}`,
        ans: tupA([xs, ys], T`(${xs.tex()};\,${ys.tex()})`), input: 'tupel', hint: 'x_S = −b/(2a), dann y_S = f(x_S).',
        sol: [T`${m(T`x_S = -\frac{${b.tex()}}{2\cdot ${par(a)}} = ${xs.tex()}`)}`, T`${m(T`y_S = f(${xs.tex()}) = ${ys.tex()}`)}`, T`${m(T`S(${xs.tex()}\,|\,${ys.tex()})`)}`] };
    } },
    { id: 'gerade', name: 'Gerade durch zwei Punkte', fn() {
      let x1, x2; do { x1 = R(-5, 5); x2 = R(-5, 5); } while (x1 === x2);
      const y1 = R(-6, 6), y2 = R(-6, 6);
      const mm = new Q(y2 - y1, x2 - x1); const n = new Q(y1).sub(mm.mul(x1));
      return { q: T`Bestimme die Geradengleichung ${m('y=mx+b')} durch ${m(T`P(${x1}\,|\,${y1})`)} und ${m(T`Q(${x2}\,|\,${y2})`)}. <span class="muted">Eingabe z. B. 2x-3 oder (1/2)x+1</span>`,
        ans: exprA(sumStr([[mm, 'x'], [n, '']]), 'y=' + sum([[mm, 'x'], [n, '']])), input: 'term', hint: 'm = (y₂ − y₁)/(x₂ − x₁), dann einen Punkt einsetzen.',
        sol: [T`${m(T`m=\frac{${y2}-${par(y1)}}{${x2}-${par(x1)}} = ${mm.tex()}`)}`, T`${m(T`${y1} = ${mm.tex()}\cdot ${par(x1)} + b`)} ⇒ ${m('b=' + n.tex())}`, T`${m('y=' + sum([[mm, 'x'], [n, '']]))}`] };
    } },
    { id: 'umkehr', name: 'Umkehrfunktion', fn() {
      const v = pick(['lin', 'exp', 'aexp', 'wurzel']);
      if (v === 'lin') {
        const a = pick([-4, -3, -2, 2, 3, 4, 5]), b = R(-6, 6);
        const inv = sumStr([[new Q(1, a), 'x'], [new Q(-b, a), '']]);
        return { q: T`Bestimme die Umkehrfunktion von ${m(T`f(x)=${sum([[a, 'x'], [b, '']])}`)}.`, input: 'term',
          ans: exprA(inv, T`f^{-1}(x)=\frac{x ${sgn(-b)}}{${a}}`.replace('x + 0', 'x').replace('x - 0', 'x')), hint: 'y = … nach x auflösen, dann x und y tauschen.',
          sol: [T`${m(T`y=${sum([[a, 'x'], [b, '']])}`)} ⇒ ${m(T`x=\frac{y ${sgn(-b)}}{${a}}`)}`, T`Tauschen: ${m(T`f^{-1}(x)=\frac{x ${sgn(-b)}}{${a}}`)}`] };
      }
      if (v === 'exp') {
        const k = R(-4, 4);
        return { q: T`Bestimme die Umkehrfunktion von ${m(T`f(x)=e^{x} ${sgn(k)}`.replace(' + 0', ''))}. <span class="muted">Eingabe z. B. ln(x-2)</span>`, input: 'term',
          ans: exprA(`ln(x-(${k}))`, T`f^{-1}(x)=\ln(x ${sgn(-k)})`.replace('x + 0', 'x').replace('x - 0', 'x'), { domain: [k + 0.2, k + 5] }), hint: 'Nach eˣ auflösen, dann ln anwenden.',
          sol: [T`${m(T`y = e^x ${sgn(k)}`)} ⇒ ${m(T`e^x = y ${sgn(-k)}`)} ⇒ ${m(T`x=\ln(y ${sgn(-k)})`)}`, T`${m(T`f^{-1}(x)=\ln(x ${sgn(-k)})`)}`] };
      }
      if (v === 'aexp') {
        const a = R(2, 5), b = R(2, 4);
        return { q: T`Bestimme die Umkehrfunktion von ${m(T`f(x)=${a}\,e^{${b}x}`)}. <span class="muted">Eingabe z. B. ln(x/3)/2</span>`, input: 'term',
          ans: exprA(`ln(x/${a})/${b}`, T`f^{-1}(x)=\frac{1}{${b}}\ln\frac{x}{${a}}`, { domain: [0.2, 8] }), hint: 'Durch a teilen, ln anwenden, durch b teilen.',
          sol: [T`${m(T`\frac{y}{${a}}=e^{${b}x}`)} ⇒ ${m(T`${b}x=\ln\frac{y}{${a}}`)}`, T`${m(T`f^{-1}(x)=\frac{1}{${b}}\ln\frac{x}{${a}}`)}`] };
      }
      const k = R(-4, 4);
      return { q: T`Bestimme die Umkehrfunktion von ${m(T`f(x)=\sqrt{x ${sgn(-k)}}`.replace('x + 0', 'x').replace('x - 0', 'x'))} für ${m(`x\\ge ${k}`)}. <span class="muted">Eingabe z. B. x^2+3</span>`, input: 'term',
        ans: exprA(sumStr([[1, 'x^2'], [k, '']]), T`f^{-1}(x)=${sum([[1, 'x^2'], [k, '']])},\ x\ge0`, { domain: [0.1, 4] }), hint: 'Quadrieren und nach x auflösen.',
        sol: [T`${m(T`y^2 = x ${sgn(-k)}`)} ⇒ ${m(T`x = ${sum([[1, 'y^2'], [k, '']])}`)}`, T`${m(T`f^{-1}(x)=${sum([[1, 'x^2'], [k, '']])}`)} (für ${m('x\\ge0')})`] };
    } },
    { id: 'transform', name: 'Verschieben & Strecken', fn() {
      const c = Rnz(-4, 4), d = R(-5, 5), a = pick([1, 1, 2, 3, -1, -2]);
      const base = pick(['x^2', 'e^x', 'sqrt']);
      const right = c > 0 ? `${c} nach rechts` : `${-c} nach links`;
      const up = d === 0 ? '' : (d > 0 ? `, um ${d} nach oben` : `, um ${-d} nach unten`);
      const str = a === 1 ? '' : (a === -1 ? 'an der x-Achse gespiegelt, dann ' : `mit dem Faktor ${a} in y-Richtung gestreckt${a < 0 ? ' (inklusive Spiegelung)' : ''}, dann `);
      const fTeX = { 'x^2': 'x^2', 'e^x': 'e^x', sqrt: '\\sqrt{x}' }[base];
      const inner = { 'x^2': `(x-(${c}))^2`, 'e^x': `e^(x-(${c}))`, sqrt: `sqrt(x-(${c}))` }[base];
      const innerT = { 'x^2': T`(x ${sgn(-c)})^2`, 'e^x': T`e^{x ${sgn(-c)}}`, sqrt: T`\sqrt{x ${sgn(-c)}}` }[base];
      const show = `${a === 1 ? '' : a === -1 ? '-' : a}${innerT}${d ? ' ' + sgn(d) : ''}`;
      return { q: T`Der Graph von ${m(T`f(x)=${fTeX}`)} wird ${str}um ${right} verschoben${up}. Wie lautet die neue Funktion ${m('g(x)')}?`, input: 'term',
        ans: exprA(`${a}*${inner}+(${d})`, 'g(x)=' + show, { domain: base === 'sqrt' ? [c + 0.1, c + 4] : [-3, 3] }),
        hint: 'Nach rechts um c bedeutet: x durch (x − c) ersetzen.', sol: [T`Rechts um ${m('c')}: ${m('x\\to x-c')}; oben um ${m('d')}: ${m('+d')}; Streckung: Faktor vor die Funktion.`, T`${m('g(x)=' + show)}`] };
    } },
    { id: 'gebrochen', name: 'Polstellen & Asymptoten', fn() {
      const v = pick(['lin', 'quad', 'klein']);
      if (v === 'lin') {
        const a = Rnz(-5, 5), c = R(-5, 5); let b; do { b = R(-6, 6); } while (b === -a * c);
        return { q: T`Gib die Polstelle ${m('x_P')} und die waagerechte Asymptote ${m('y=a')} als ${m('(x_P;\\,a)')} an: ${dm(T`f(x)=\frac{${sum([[a, 'x'], [b, '']])}}{x ${sgn(-c)}}`.replace('x + 0}', 'x}').replace('x - 0}', 'x}'))}`,
          ans: tupA([c, a], `(${c};\\,${a})`), input: 'tupel', hint: 'Polstelle: Nenner = 0. Bei gleichem Grad ist die Asymptote der Quotient der Leitkoeffizienten.',
          sol: [T`Nenner ${m('=0')} bei ${m('x=' + c)} (der Zähler ist dort ${m('\\neq0')}) ⇒ Polstelle.`, T`Gleicher Grad: ${m(T`y=\frac{${a}}{1}=${a}`)}`] };
      }
      if (v === 'quad') {
        const a = Rnz(-6, 6), b = pick([1, 2, 3, 4]), k = R(1, 4);
        const res = new Q(a, b);
        return { q: T`Bestimme die waagerechte Asymptote ${m('y=a')} und gib ${m('a')} an: ${dm(T`f(x)=\frac{${a}x^2+1}{${b === 1 ? '' : b}x^2-${b * k * k}}`)}`,
          ans: numA(res, res.tex()), hint: 'Zählergrad = Nennergrad ⇒ Quotient der Leitkoeffizienten.',
          sol: [T`Für ${m('x\\to\\infty')} dominieren die ${m('x^2')}-Terme: ${m(T`y=\frac{${a}}{${b}}=${res.tex()}`)}`] };
      }
      const a = Rnz(-6, 6), k = R(1, 5);
      return { q: T`Bestimme die waagerechte Asymptote ${m('y=a')} und gib ${m('a')} an: ${dm(T`f(x)=\frac{${a}x+1}{x^2+${k}}`)}`,
        ans: numA(0, '0'), hint: 'Zählergrad < Nennergrad.', sol: [T`Der Zählergrad 1 ist kleiner als der Nennergrad 2 ⇒ ${m('y=0')}`] };
    } },
    { id: 'symmetrie', name: 'Symmetrie', fn() {
      const kind = pick(['gerade', 'ungerade', 'keine']);
      let terms;
      if (kind === 'gerade') terms = [[Rnz(-4, 4), 'x^4'], [Rnz(-5, 5), 'x^2'], [R(-6, 6), '']];
      else if (kind === 'ungerade') terms = [[Rnz(-4, 4), 'x^5'], [Rnz(-5, 5), 'x^3'], [Rnz(-6, 6), 'x']];
      else terms = [[Rnz(-4, 4), 'x^3'], [Rnz(-5, 5), 'x^2'], [Rnz(-6, 6), 'x']];
      const opts = { gerade: 'achsensymmetrisch zur y-Achse', ungerade: 'punktsymmetrisch zum Ursprung', keine: 'keine dieser Symmetrien' };
      return { q: T`Welche Symmetrie hat der Graph von ${m('f(x)=' + sum(terms))}?`, ans: mcA([opts[kind], ...Object.keys(opts).filter((k) => k !== kind).map((k) => opts[k])]),
        hint: 'Schau auf die Exponenten (die Konstante zählt als x⁰, also gerade).',
        sol: [kind === 'gerade' ? 'Nur gerade Exponenten ⇒ f(−x) = f(x).' : kind === 'ungerade' ? 'Nur ungerade Exponenten ⇒ f(−x) = −f(x).' : 'Gerade und ungerade Exponenten gemischt ⇒ keine dieser Symmetrien.'] };
    } },
    { id: 'verkettung', name: 'Verkettung', fn() {
      const a = Rnz(-4, 4), b = R(-5, 5), c = R(-5, 5), k = R(-3, 3);
      const f = (x) => a * x + b, g = (x) => x * x + c;
      const fg = Math.random() < 0.5;
      const res = fg ? f(g(k)) : g(f(k));
      return { q: T`Gegeben: ${m('f(x)=' + sum([[a, 'x'], [b, '']]))} und ${m('g(x)=' + sum([[1, 'x^2'], [c, '']]))}. Berechne ${m(fg ? `f(g(${k}))` : `g(f(${k}))`)}.`,
        ans: numA(res, String(res)), hint: 'Von innen nach außen rechnen.',
        sol: fg ? [T`${m(`g(${k})=${g(k)}`)}`, T`${m(`f(${g(k)})=${res}`)}`] : [T`${m(`f(${k})=${f(k)}`)}`, T`${m(`g(${f(k)})=${res}`)}`] };
    } },
  ],
});

/* ------------------------------------------------------------ */
const PITRIP = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]];
TOPICS.push({
  id: 'geo', name: 'Geometrie', cat: 'Grundlagen',
  blurb: 'Pythagoras, Flächen, Kreis, Körper, Strahlensatz, Winkel.',
  cards: [
    { title: 'Satz des Pythagoras', html: T`
      <p>Im rechtwinkligen Dreieck gilt ${m('a^2+b^2=c^2')}. Dabei ist ${m('c')} die <b>Hypotenuse</b>, also die Seite gegenüber dem rechten Winkel.</p>
      <p class="ex">Katheten 6 und 8 ⇒ ${m('c=\\sqrt{36+64}=10')}</p>
      <p>Höhensatz: ${m('h^2=pq')}. Kathetensatz: ${m('a^2=cp')}.</p>` },
    { title: 'Flächen & Kreis', html: T`
      ${dm(T`A_\triangle=\tfrac12 g h\quad A_\text{Trapez}=\tfrac{a+c}{2}h\quad A_\circ=\pi r^2\quad U_\circ=2\pi r\quad A_\text{Sektor}=\tfrac{\alpha}{360^\circ}\pi r^2`)}
      <p class="trap">Durchmesser ≠ Radius. Steht ${m('d')} in der Aufgabe, rechnest du mit ${m('r=d/2')}.</p>` },
    { title: 'Körper', html: T`
      ${dm(T`V_\text{Zyl}=\pi r^2h\quad V_\text{Kegel}=\tfrac13\pi r^2h\quad V_\text{Kugel}=\tfrac43\pi r^3\quad O_\text{Kugel}=4\pi r^2\quad V_\text{Pyr}=\tfrac13 G h`)}` },
    { title: 'Strahlensatz & Ähnlichkeit', html: T`
      <p>Zwei Strahlen von einem Punkt ${m('Z')} werden von zwei <b>parallelen</b> Geraden geschnitten. Dann stehen die Abschnitte im gleichen Verhältnis: ${m(T`\frac{ZA}{ZA'}=\frac{ZB}{ZB'}=\frac{AB}{A'B'}`)}</p>
      <p>Bei ähnlichen Figuren mit Streckfaktor ${m('k')} werden Längen ×${m('k')}, Flächen ×${m('k^2')} und Volumen ×${m('k^3')}.</p>` },
    { title: 'Winkel', html: T`
      <p>Winkelsumme im Dreieck ist ${m('180^\\circ')}, im Viereck ${m('360^\\circ')}. Nebenwinkel ergänzen sich zu ${m('180^\\circ')}. Stufen- und Wechselwinkel an Parallelen sind gleich groß. Im gleichschenkligen Dreieck sind die Basiswinkel gleich.</p>` },
  ],
  gens: [
    { id: 'pyth', name: 'Pythagoras', fn() {
      const [a, b, c] = pick(PITRIP); const k = pick([1, 1, 2, 3]); const ask = pick(['c', 'a']);
      if (ask === 'c') return { q: T`Ein rechtwinkliges Dreieck hat die Katheten ${m(`a=${a * k}`)} und ${m(`b=${b * k}`)}. Wie lang ist die Hypotenuse?`, ans: numA(c * k, String(c * k)), hint: 'c² = a² + b²',
        sol: [T`${m(T`c=\sqrt{${(a * k) ** 2}+${(b * k) ** 2}}=\sqrt{${(c * k) ** 2}}=${c * k}`)}`] };
      return { q: T`In einem rechtwinkligen Dreieck ist die Hypotenuse ${m(`c=${c * k}`)} und eine Kathete ${m(`b=${b * k}`)}. Wie lang ist die andere Kathete ${m('a')}?`, ans: numA(a * k, String(a * k)), hint: 'a² = c² − b²',
        sol: [T`${m(T`a=\sqrt{${(c * k) ** 2}-${(b * k) ** 2}}=\sqrt{${(a * k) ** 2}}=${a * k}`)}`] };
    } },
    { id: 'kreis', name: 'Kreis & Sektor', fn() {
      const r = R(2, 12); const v = pick(['A', 'U', 'sektor', 'd']);
      const piHint = '<span class="muted">Exakt mit pi (z. B. 9pi) oder auf 2 Nachkommastellen</span>';
      if (v === 'A') return { q: T`Berechne die Fläche eines Kreises mit Radius ${m('r=' + r)}. ${piHint}`, ans: numA(Math.PI * r * r, T`${r * r}\pi\approx ${fmtDe(Math.PI * r * r)}`, { tol: { abs: 0.006 } }), hint: 'A = πr²', sol: [T`${m(T`A=\pi\cdot ${r}^2=${r * r}\pi\approx ${fmtDe(Math.PI * r * r)}`)}`] };
      if (v === 'd') return { q: T`Ein Kreis hat den <b>Durchmesser</b> ${m('d=' + 2 * r)}. Wie groß ist seine Fläche? ${piHint}`, ans: numA(Math.PI * r * r, T`${r * r}\pi\approx ${fmtDe(Math.PI * r * r)}`, { tol: { abs: 0.006 } }), hint: 'Zuerst den Radius bestimmen.', sol: [T`${m(`r=d/2=${r}`)}`, T`${m(T`A=\pi r^2=${r * r}\pi`)}`] };
      if (v === 'U') return { q: T`Berechne den Umfang eines Kreises mit Radius ${m('r=' + r)}. ${piHint}`, ans: numA(2 * Math.PI * r, T`${2 * r}\pi\approx ${fmtDe(2 * Math.PI * r)}`, { tol: { abs: 0.006 } }), hint: 'U = 2πr', sol: [T`${m(T`U=2\pi\cdot ${r}=${2 * r}\pi`)}`] };
      const al = pick([30, 45, 60, 90, 120, 135, 180, 270]); const A = new Q(al, 360).mul(r * r);
      return { q: T`Berechne die Fläche eines Kreissektors mit ${m('r=' + r)} und Mittelpunktswinkel ${m(`\\alpha=${al}^\\circ`)}. ${piHint}`, ans: numA(A.v * Math.PI, T`${A.tex()}\pi`, { tol: { abs: 0.006 } }), hint: 'Anteil α/360° vom ganzen Kreis.', sol: [T`${m(T`A=\frac{${al}}{360}\cdot\pi\cdot ${r * r} = ${A.tex()}\pi`)}`] };
    } },
    { id: 'koerper', name: 'Volumen von Körpern', fn() {
      const r = R(1, 6), h = R(2, 10); const v = pick(['zyl', 'kegel', 'kugel']);
      const piHint = '<span class="muted">Exakt mit pi oder auf 2 Nachkommastellen</span>';
      if (v === 'zyl') return { q: T`Volumen eines Zylinders mit ${m(`r=${r}`)} und ${m(`h=${h}`)}? ${piHint}`, ans: numA(Math.PI * r * r * h, T`${r * r * h}\pi`, { tol: { abs: 0.006 } }), hint: 'V = πr²h', sol: [T`${m(T`V=\pi\cdot ${r}^2\cdot ${h}=${r * r * h}\pi`)}`] };
      if (v === 'kegel') { const V = new Q(r * r * h, 3); return { q: T`Volumen eines Kegels mit ${m(`r=${r}`)} und ${m(`h=${h}`)}? ${piHint}`, ans: numA(V.v * Math.PI, T`${V.tex()}\pi`, { tol: { abs: 0.006 } }), hint: 'V = ⅓πr²h', sol: [T`${m(T`V=\tfrac13\pi\cdot ${r}^2\cdot ${h}=${V.tex()}\pi`)}`] }; }
      const V = new Q(4 * r ** 3, 3); return { q: T`Volumen einer Kugel mit Radius ${m(`r=${r}`)}? ${piHint}`, ans: numA(V.v * Math.PI, T`${V.tex()}\pi`, { tol: { abs: 0.006 } }), hint: 'V = 4/3·πr³', sol: [T`${m(T`V=\tfrac43\pi\cdot ${r}^3=${V.tex()}\pi`)}`] };
    } },
    { id: 'strahlensatz', name: 'Strahlensatz', fn() {
      const za = R(2, 6), k = pick([new Q(3, 2), new Q(2), new Q(5, 2), new Q(3)]); const ab = R(2, 8);
      const zaa = k.mul(za), abb = k.mul(ab);
      if (!zaa.isInt) return this.fn();
      return { q: T`Zwei Strahlen von ${m('Z')} werden von zwei parallelen Geraden geschnitten. Es gilt ${m(`\\overline{ZA}=${za}`)}, ${m(`\\overline{ZA'}=${zaa.tex()}`)} und ${m(`\\overline{AB}=${ab}`)}. Wie lang ist ${m("\\overline{A'B'}")}?`,
        ans: numA(abb, abb.tex()), hint: "A'B' / AB = ZA' / ZA",
        sol: [T`${m(T`\frac{A'B'}{${ab}}=\frac{${zaa.tex()}}{${za}}`)} ⇒ ${m(T`A'B'=${ab}\cdot\frac{${zaa.tex()}}{${za}}=${abb.tex()}`)}`] };
    } },
    { id: 'winkel', name: 'Winkel & Dreiecksfläche', fn() {
      if (Math.random() < 0.5) {
        const al = R(20, 80), be = R(20, 150 - al);
        return { q: T`In einem Dreieck ist ${m(`\\alpha=${al}^\\circ`)} und ${m(`\\beta=${be}^\\circ`)}. Wie groß ist ${m('\\gamma')} (in Grad)?`, ans: numA(180 - al - be, `${180 - al - be}^\\circ`), hint: 'Winkelsumme 180°.', sol: [T`${m(T`\gamma=180^\circ-${al}^\circ-${be}^\circ=${180 - al - be}^\circ`)}`] };
      }
      const a = R(3, 12), c = R(3, 10), h = R(2, 8); const A = new Q((a + c) * h, 2);
      return { q: T`Ein Trapez hat die parallelen Seiten ${m(`a=${a}`)} und ${m(`c=${c}`)} und die Höhe ${m(`h=${h}`)}. Wie groß ist seine Fläche?`, ans: numA(A, A.tex()), hint: 'A = (a + c)/2 · h',
        sol: [T`${m(T`A=\frac{${a}+${c}}{2}\cdot ${h}=${A.tex()}`)}`] };
    } },
  ],
});

/* ------------------------------------------------------------ */
// exakte trigonometrische Werte, Winkel in Vielfachen von pi/12
const TRIGVAL = {
  sin: { 0: ['0', 0], 30: [T`\tfrac12`, 0.5], 45: [T`\tfrac{\sqrt2}{2}`, Math.SQRT1_2], 60: [T`\tfrac{\sqrt3}{2}`, Math.sqrt(3) / 2], 90: ['1', 1] },
};
function trigExact(fn, deg) {
  // auf Grundwinkel zurückführen
  const d = ((deg % 360) + 360) % 360;
  const ref = d <= 90 ? d : d <= 180 ? 180 - d : d <= 270 ? d - 180 : 360 - d;
  const sinS = d < 180 ? 1 : (d === 180 ? 1 : -1), cosS = (d <= 90 || d >= 270) ? 1 : -1;
  const sv = TRIGVAL.sin[ref], cv = TRIGVAL.sin[90 - ref];
  if (fn === 'sin') return { tex: (sinS < 0 && sv[1] !== 0 ? '-' : '') + sv[0], v: sinS * sv[1] };
  if (fn === 'cos') return { tex: (cosS < 0 && cv[1] !== 0 ? '-' : '') + cv[0], v: cosS * cv[1] };
  const v = Math.tan(d * Math.PI / 180); const s = v < 0 ? '-' : '';
  const map = { 0: '0', 30: T`\tfrac{\sqrt3}{3}`, 45: '1', 60: T`\sqrt3` };
  return { tex: (ref === 0 ? '' : s) + map[ref], v: ref === 0 ? 0 : v };
}
TOPICS.push({
  id: 'trig', name: 'Trigonometrie', cat: 'Grundlagen',
  blurb: 'sin/cos/tan, Bogenmaß, Einheitskreis, exakte Werte, Identitäten, Sinus-/Kosinussatz, Schwingungen.',
  studie: 'Laut DHBW-Studie nur ca. 45 % richtig',
  cards: [
    { title: 'Rechtwinkliges Dreieck', html: T`
      ${dm(T`\sin\alpha=\frac{\text{Gegenkathete}}{\text{Hypotenuse}}\qquad \cos\alpha=\frac{\text{Ankathete}}{\text{Hypotenuse}}\qquad \tan\alpha=\frac{\text{Gegenkathete}}{\text{Ankathete}}`)}
      <p class="ex">Hypotenuse 10, ${m('\\alpha=30^\\circ')} ⇒ Gegenkathete ${m('=10\\sin30^\\circ=5')}</p>` },
    { title: 'Bogenmaß', html: T`
      <p>${m(T`x=\alpha\cdot\frac{\pi}{180^\circ}`)}. In der Analysis rechnest du <b>immer</b> im Bogenmaß.</p>
      <table class="mini"><tr><td>${m('30^\\circ')}</td><td>${m('45^\\circ')}</td><td>${m('60^\\circ')}</td><td>${m('90^\\circ')}</td><td>${m('180^\\circ')}</td><td>${m('270^\\circ')}</td><td>${m('360^\\circ')}</td></tr>
      <tr><td>${m('\\frac\\pi6')}</td><td>${m('\\frac\\pi4')}</td><td>${m('\\frac\\pi3')}</td><td>${m('\\frac\\pi2')}</td><td>${m('\\pi')}</td><td>${m('\\frac{3\\pi}2')}</td><td>${m('2\\pi')}</td></tr></table>` },
    { title: 'Exakte Werte & Einheitskreis', html: T`
      <table class="mini"><tr><th></th><th>${m('0')}</th><th>${m('\\frac\\pi6')}</th><th>${m('\\frac\\pi4')}</th><th>${m('\\frac\\pi3')}</th><th>${m('\\frac\\pi2')}</th></tr>
      <tr><th>${m('\\sin')}</th><td>${m('0')}</td><td>${m('\\frac12')}</td><td>${m('\\frac{\\sqrt2}2')}</td><td>${m('\\frac{\\sqrt3}2')}</td><td>${m('1')}</td></tr>
      <tr><th>${m('\\cos')}</th><td>${m('1')}</td><td>${m('\\frac{\\sqrt3}2')}</td><td>${m('\\frac{\\sqrt2}2')}</td><td>${m('\\frac12')}</td><td>${m('0')}</td></tr></table>
      <p>Merkhilfe: ${m('\\sin = \\frac{\\sqrt{0}}2,\\frac{\\sqrt1}2,\\frac{\\sqrt2}2,\\frac{\\sqrt3}2,\\frac{\\sqrt4}2')}. Beim Kosinus läuft die Reihe rückwärts.</p>
      <p>Auf dem Einheitskreis ist ${m('\\cos')} die x-Koordinate und ${m('\\sin')} die y-Koordinate. Vorzeichen im Quadranten II: sin +, cos −. III: beide −. IV: sin −, cos +.</p>
      <p>${m('\\sin(\\pi-x)=\\sin x')}, ${m('\\cos(\\pi-x)=-\\cos x')}, ${m('\\sin(-x)=-\\sin x')}, ${m('\\cos(-x)=\\cos x')}</p>` },
    { title: 'Identitäten', html: T`
      ${dm(T`\sin^2x+\cos^2x=1\qquad \tan x=\frac{\sin x}{\cos x}\qquad \sin(2x)=2\sin x\cos x\qquad \cos(2x)=\cos^2x-\sin^2x`)}
      <p class="ex">${m('\\cos x=\\frac35')}, ${m('x')} im 1. Quadranten ⇒ ${m('\\sin x=\\sqrt{1-\\frac{9}{25}}=\\frac45')}</p>` },
    { title: 'Allgemeine Dreiecke', html: T`
      <p><b>Sinussatz:</b> ${m(T`\frac{a}{\sin\alpha}=\frac{b}{\sin\beta}=\frac{c}{\sin\gamma}`)} &nbsp; <b>Kosinussatz:</b> ${m('c^2=a^2+b^2-2ab\\cos\\gamma')}</p>
      <p>Der Kosinussatz ist Pythagoras mit Korrekturterm. Für ${m('\\gamma=90^\\circ')} wird er genau zu Pythagoras.</p>` },
    { title: 'Sinusschwingungen', html: T`
      <p>${m('f(x)=a\\sin(b(x-c))+d')}: Amplitude ${m('|a|')}, Periode ${m(T`p=\frac{2\pi}{|b|}`)}, Verschiebung um ${m('c')} nach rechts und ${m('d')} nach oben.</p>
      <p>${m('\\sin x=k')} hat in ${m('[0;2\\pi[')} meist <b>zwei</b> Lösungen: ${m('x_1=\\arcsin k')} und ${m('x_2=\\pi-x_1')}.</p>` },
  ],
  gens: [
    { id: 'bogen', name: 'Grad- & Bogenmaß', fn() {
      const deg = pick([30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360]);
      const q = new Q(deg, 180); const show = q.isInt ? `${q.n === 1 ? '' : q.n}\\pi` : `\\frac{${q.n === 1 ? '' : q.n}\\pi}{${q.d}}`;
      if (Math.random() < 0.5) return { q: T`Wandle ins Bogenmaß um: ${m(`${deg}^\\circ`)} <span class="muted">Eingabe z. B. 3pi/4</span>`, ans: numA(deg * Math.PI / 180, show), hint: 'x = α · π / 180°',
        sol: [T`${m(T`${deg}^\circ\cdot\frac{\pi}{180^\circ}=${show}`)}`] };
      return { q: T`Wandle ins Gradmaß um: ${m(show)}`, ans: numA(deg, `${deg}^\\circ`), hint: 'α = x · 180° / π', sol: [T`${m(T`${show}\cdot\frac{180^\circ}{\pi}=${deg}^\circ`)}`] };
    } },
    { id: 'exakt', name: 'Exakte Werte', fn() {
      const fn = pick(['sin', 'cos', 'tan']);
      let deg; do { deg = pick([0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]); } while (fn === 'tan' && (deg === 90 || deg === 270));
      const r = trigExact(fn, deg); const q = new Q(deg, 180);
      const ang = q.n === 0 ? '0' : q.isInt ? `${q.n === 1 ? '' : q.n}\\pi` : `\\frac{${q.n === 1 ? '' : q.n}\\pi}{${q.d}}`;
      return { q: T`Bestimme den exakten Wert: ${dm(T`${'\\'+(fn)}\left(${ang}\right)`)} <span class="muted">Eingabe z. B. sqrt(3)/2 oder -1/2</span>`, ans: numA(r.v, r.tex, { tol: { abs: 1e-6 } }),
        hint: 'Auf den Grundwinkel im 1. Quadranten zurückführen, dann das Vorzeichen über den Quadranten bestimmen.',
        sol: [T`${m(ang)} entspricht ${m(deg + '^\\circ')}. Zugehöriger Grundwinkel: ${m(([0, 90, 180, 270, 360].includes(deg) ? deg : (deg % 90 === 0 ? deg : (deg < 90 ? deg : deg < 180 ? 180 - deg : deg < 270 ? deg - 180 : 360 - deg))) + '^\\circ')}`, T`${m(T`${'\\'+(fn)}(${ang}) = ${r.tex}`)}`] };
    } },
    { id: 'rechtwinklig', name: 'Seiten im rechtwinkligen Dreieck', fn() {
      const al = pick([30, 45, 60]); const c = pick([2, 4, 6, 8, 10, 12]); const fn = pick(['sin', 'cos']);
      const r = trigExact(fn, al);
      const side = fn === 'sin' ? 'Gegenkathete' : 'Ankathete';
      const valTeX = { 0.5: `${c / 2}`, [Math.SQRT1_2]: `${c / 2 === 1 ? '' : c / 2}\\sqrt2`, [Math.sqrt(3) / 2]: `${c / 2 === 1 ? '' : c / 2}\\sqrt3` }[r.v];
      return { q: T`In einem rechtwinkligen Dreieck ist die Hypotenuse ${m(`c=${c}`)} und ${m(`\\alpha=${al}^\\circ`)}. Wie lang ist die ${side} von ${m('\\alpha')}? <span class="muted">exakt, z. B. 3sqrt(3)</span>`,
        ans: numA(c * r.v, valTeX), hint: fn === 'sin' ? 'sin α = Gegenkathete / Hypotenuse' : 'cos α = Ankathete / Hypotenuse',
        sol: [T`${m(T`${side === 'Gegenkathete' ? 'a' : 'b'}=c\cdot${'\\'+(fn)}(${al}^\circ)=${c}\cdot ${r.tex}=${valTeX}`)}`] };
    } },
    { id: 'kosinussatz', name: 'Kosinussatz', fn() {
      const [a, b, c, g] = pick([[3, 8, 7, 60], [5, 8, 7, 60], [5, 21, 19, 60], [7, 15, 13, 60], [8, 15, 13, 60], [3, 5, 7, 120], [5, 16, 19, 120], [7, 8, 13, 120]]);
      const cg = g === 60 ? T`\tfrac12` : T`-\tfrac12`;
      return { q: T`In einem Dreieck ist ${m(`a=${a}`)}, ${m(`b=${b}`)} und ${m(`\\gamma=${g}^\\circ`)}. Berechne ${m('c')}.`, ans: numA(c, String(c)), hint: 'c² = a² + b² − 2ab·cos γ',
        sol: [T`${m(T`c^2=${a * a}+${b * b}-2\cdot ${a}\cdot ${b}\cdot\left(${cg}\right)=${c * c}`)}`, T`${m(`c=${c}`)}`] };
    } },
    { id: 'schwingung', name: 'Amplitude & Periode', fn() {
      const a = pick([-3, -2, 2, 3, 4, 5, 0.5]), b = pick([1, 2, 3, 4, 0.5, Math.PI, 2 * Math.PI]); const c = R(-3, 3), d = R(-3, 3);
      const bT = b === Math.PI ? '\\pi' : b === 2 * Math.PI ? '2\\pi' : b === 0.5 ? '\\tfrac12' : String(b);
      const per = 2 * Math.PI / b; const perT = b === Math.PI ? '2' : b === 2 * Math.PI ? '1' : b === 0.5 ? '4\\pi' : b === 1 ? '2\\pi' : b === 2 ? '\\pi' : `\\tfrac{2\\pi}{${b}}`;
      const fn = pick(['sin', 'cos']);
      return { q: T`Gib Amplitude und Periode von ${m(T`f(x)=${a === 0.5 ? '\\tfrac12' : a}${'\\'+(fn)}({${bT}}x ${sgn(c)}) ${sgn(d)}`.replace(' + 0)', ')').replace(' - 0)', ')').replace(/ [+-] 0$/, ''))} als ${m('(A;\\,p)')} an. <span class="muted">Eingabe z. B. 3; pi</span>`,
        ans: tupA([Math.abs(a), per], T`(${Math.abs(a) === 0.5 ? '\\tfrac12' : Math.abs(a)};\,${perT})`), input: 'tupel', hint: 'Amplitude |a|, Periode 2π/|b|. Die Verschiebungen c und d ändern daran nichts.',
        sol: [T`Amplitude ${m(`|${a === 0.5 ? '\\tfrac12' : a}|`)}, Periode ${m(T`\frac{2\pi}{${bT}}=${perT}`)}`] };
    } },
    { id: 'triggl', name: 'Trigonometrische Gleichung', fn() {
      const fn = pick(['sin', 'cos']); const vals = [[T`\tfrac12`, 30], [T`\tfrac{\sqrt2}{2}`, 45], [T`\tfrac{\sqrt3}{2}`, 60], [T`-\tfrac12`, -30], ['0', 0], ['1', 90], ['-1', -90]];
      const [kT, base] = pick(vals);
      let sols;
      if (fn === 'sin') { const x1 = base; sols = [x1, 180 - x1]; }
      else { const x1 = 90 - base; sols = [x1, -x1]; } // cos x = sin(90-x)
      sols = [...new Set(sols.map((s) => ((s % 360) + 360) % 360))].sort((x, y) => x - y);
      const tex = sols.map((d) => { const q = new Q(d, 180); return q.n === 0 ? '0' : q.isInt ? `${q.n === 1 ? '' : q.n}\\pi` : `\\frac{${q.n === 1 ? '' : q.n}\\pi}{${q.d}}`; });
      return { q: T`Bestimme alle Lösungen im Intervall ${m('[0;\\,2\\pi[')}: ${dm(T`${'\\'+(fn)}(x)=${kT}`)} <span class="muted">Eingabe z. B. pi/6; 5pi/6</span>`,
        ans: setA(sols.map((d) => d * Math.PI / 180), T`\{${tex.join(';\\ ')}\}`, { tol: { abs: 1e-4 } }), input: 'liste', hint: fn === 'sin' ? 'sin x = sin(π − x)' : 'cos x = cos(2π − x)',
        sol: [T`Grundlösung aus der Wertetabelle, zweite Lösung über die Symmetrie ${fn === 'sin' ? m('\\pi-x') : m('2\\pi-x')}.`, T`${m(T`L=\{${tex.join(';\\ ')}\}`)}`] };
    } },
    { id: 'identitaet', name: 'sin² + cos² = 1', fn() {
      const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]); const quad = pick([1, 1, 2, 4]); const giveCos = Math.random() < 0.5;
      const cosS = quad === 1 || quad === 4 ? 1 : -1, sinS = quad === 1 || quad === 2 ? 1 : -1;
      const known = giveCos ? new Q(cosS * a, c) : new Q(sinS * a, c); const want = giveCos ? new Q(sinS * b, c) : new Q(cosS * b, c);
      return { q: T`Es gilt ${m(T`${'\\'+(giveCos ? 'cos' : 'sin')}\,x=${known.tex()}`)} und ${m('x')} liegt im ${quad}. Quadranten. Bestimme ${m(T`${'\\'+(giveCos ? 'sin' : 'cos')}\,x`)}.`, ans: numA(want, want.tex()),
        hint: 'sin²x + cos²x = 1, und das Vorzeichen kommt aus dem Quadranten.',
        sol: [T`${m(T`${'\\'+(giveCos ? 'sin' : 'cos')}^2x=1-\left(${known.tex()}\right)^2=\frac{${b * b}}{${c * c}}`)}`, T`Im ${quad}. Quadranten ist ${giveCos ? 'sin' : 'cos'} ${(giveCos ? sinS : cosS) > 0 ? 'positiv' : 'negativ'}: ${m(want.tex())}`] };
    } },
  ],
});

/* ------------------------------------------------------------ */
const QUADS = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [2, 2, 1, 3], [3, 4, 12, 13], [2, 10, 11, 15]];
const sgnRand = (v) => v * pick([1, -1]);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
TOPICS.push({
  id: 'vek', name: 'Vektorrechnung', cat: 'Aufbau',
  blurb: 'Betrag, Linearkombination, Skalarprodukt, Winkel, Kreuzprodukt, Geraden.',
  studie: 'Laut DHBW-Studie nur 36 % richtig, das schwächste Gebiet',
  cards: [
    { title: 'Vektoren & Betrag', html: T`
      <p>Ein Vektor beschreibt eine Verschiebung. Den Vektor von ${m('A')} nach ${m('B')} bekommst du als ${m(T`\vec{AB}=B-A`)} („Spitze minus Fuß“).</p>
      ${dm(T`\left|\vec a\right|=\sqrt{a_1^2+a_2^2+a_3^2}\qquad \text{Abstand}(A,B)=\left|\vec{AB}\right|\qquad M_{AB}=\tfrac12(A+B)`)}
      <p class="ex">${m(T`\left|${vec([2, -3, 6])}\right|=\sqrt{4+9+36}=7`)}</p>` },
    { title: 'Rechnen mit Vektoren', html: T`
      <p>Addition und Vielfache rechnest du komponentenweise: ${m(T`2${vec([1, 0, 3])}-${vec([2, 1, 1])}=${vec([0, -1, 5])}`)}. Zwei Vektoren sind <b>kollinear</b> (parallel), wenn der eine ein Vielfaches des anderen ist.</p>` },
    { title: 'Skalarprodukt & Winkel', html: T`
      ${dm(T`\vec a\cdot\vec b=a_1b_1+a_2b_2+a_3b_3=|\vec a|\,|\vec b|\cos\varphi`)}
      <p>Das Ergebnis ist eine <b>Zahl</b>. Es gilt ${m('\\vec a\\perp\\vec b \\iff \\vec a\\cdot\\vec b=0')}. Den Winkel bekommst du mit ${m(T`\cos\varphi=\frac{\vec a\cdot\vec b}{|\vec a|\,|\vec b|}`)}.</p>` },
    { title: 'Kreuzprodukt', html: T`
      ${dm(T`\vec a\times\vec b=\begin{pmatrix}a_2b_3-a_3b_2\\a_3b_1-a_1b_3\\a_1b_2-a_2b_1\end{pmatrix}`)}
      <p>Das Ergebnis ist ein <b>Vektor</b>, der senkrecht auf ${m('\\vec a')} und ${m('\\vec b')} steht. Sein Betrag ist die Fläche des aufgespannten Parallelogramms. Es gilt ${m('\\vec b\\times\\vec a=-\\vec a\\times\\vec b')}.</p>
      <p class="trap">Bei der mittleren Komponente vertauscht man leicht die Reihenfolge. Mach am Ende die Probe: ${m('(\\vec a\\times\\vec b)\\cdot\\vec a = 0')}.</p>` },
    { title: 'Geraden', html: T`
      <p>${m(T`g:\ \vec x=\vec p+t\cdot\vec u`)} mit Stützvektor ${m('\\vec p')} und Richtungsvektor ${m('\\vec u')}. Ein Punkt ${m('P')} liegt auf ${m('g')}, wenn es <b>ein</b> ${m('t')} gibt, das alle drei Zeilen gleichzeitig erfüllt.</p>` },
  ],
  gens: [
    { id: 'betrag', name: 'Betrag & Abstand', fn() {
      const qd = pick(QUADS); const comps = shuffle(qd.slice(0, 3)).map(sgnRand);
      if (Math.random() < 0.5) return { q: T`Berechne den Betrag von ${m(T`\vec a=${vec(comps)}`)}.`, ans: numA(qd[3], String(qd[3])), hint: '|a| = √(a₁² + a₂² + a₃²)',
        sol: [T`${m(T`|\vec a|=\sqrt{${comps.map((c) => c * c).join('+')}}=\sqrt{${qd[3] ** 2}}=${qd[3]}`)}`] };
      const A = [R(-4, 4), R(-4, 4), R(-4, 4)]; const B = A.map((x, i) => x + comps[i]);
      return { q: T`Wie weit sind ${m(`A(${A.join('|')})`)} und ${m(`B(${B.join('|')})`)} voneinander entfernt?`, ans: numA(qd[3], String(qd[3])), hint: 'Abstand = |B − A|',
        sol: [T`${m(T`\vec{AB}=${vec(comps)}`)}`, T`${m(T`|\vec{AB}|=\sqrt{${comps.map((c) => c * c).join('+')}}=${qd[3]}`)}`] };
    } },
    { id: 'linkomb', name: 'Linearkombination', fn() {
      const a = [R(-4, 4), R(-4, 4), R(-4, 4)], b = [R(-4, 4), R(-4, 4), R(-4, 4)], r = Rnz(-3, 3), s = Rnz(-3, 3);
      const res = a.map((x, i) => r * x + s * b[i]);
      return { q: T`Berechne ${m(T`${r}\vec a ${s < 0 ? '-' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}\vec b`)} für ${m(T`\vec a=${vec(a)}`)}, ${m(T`\vec b=${vec(b)}`)}. <span class="muted">Eingabe z. B. 1; -2; 3</span>`,
        ans: tupA(res, vec(res)), input: 'tupel', hint: 'Komponentenweise rechnen.', sol: [T`${m(T`${vec(a.map((x) => r * x))}+${vec(b.map((x) => s * x))}=${vec(res)}`)}`] };
    } },
    { id: 'skalar', name: 'Skalarprodukt & Orthogonalität', fn() {
      const a = [Rnz(-4, 4), R(-4, 4), Rnz(-4, 4)];
      if (Math.random() < 0.5) { const b = [R(-4, 4), R(-4, 4), R(-4, 4)]; const d = dot(a, b);
        return { q: T`Berechne das Skalarprodukt ${m(T`${vec(a)}\cdot${vec(b)}`)}.`, ans: numA(d, String(d)), hint: 'Komponenten multiplizieren und addieren.',
          sol: [T`${m(a.map((x, i) => `${par(x)}\\cdot ${par(b[i])}`).join('+') + ' = ' + d)}`] }; }
      // b = (b1, b2, t), finde t mit a·b = 0
      const b1 = R(-4, 4), b2 = R(-4, 4); const t = new Q(-(a[0] * b1 + a[1] * b2), a[2]);
      return { q: T`Für welches ${m('t')} stehen ${m(T`\vec a=${vec(a)}`)} und ${m(T`\vec b=\begin{pmatrix}${b1}\${'\\'+(b2)}\\t\end{pmatrix}`)} senkrecht aufeinander?`, ans: numA(t, t.tex()), hint: 'Senkrecht ⇔ Skalarprodukt = 0',
        sol: [T`${m(T`${par(a[0])}\cdot${par(b1)} + ${par(a[1])}\cdot${par(b2)} + ${par(a[2])}\,t = 0`)}`, T`${m(T`${a[0] * b1 + a[1] * b2} ${sgn(a[2])}t=0`)} ⇒ ${m('t=' + t.tex())}`] };
    } },
    { id: 'winkelvek', name: 'Winkel zwischen Vektoren', fn() {
      const pairs = [[[1, 0, 0], [1, 1, 0], 45], [[1, 1, 0], [0, 1, 1], 60], [[1, 0, 1], [0, 1, 1], 60], [[1, 1, 0], [-1, 0, 1], 120], [[1, 2, 2], [2, 1, -2], 90], [[1, 0, 0], [-1, 1, 0], 135], [[2, 0, 0], [1, 1, Math.SQRT2], 60]];
      if (Math.random() < 0.6) {
        const [a, b, ang] = pick(pairs.slice(0, 6)); const k1 = R(1, 3), k2 = R(1, 3); const A = a.map((x) => x * k1), B = b.map((x) => x * k2);
        const d = dot(A, B), na = Math.sqrt(dot(A, A)), nb = Math.sqrt(dot(B, B));
        return { q: T`Bestimme den Winkel zwischen ${m(vec(A))} und ${m(vec(B))} in Grad.`, ans: numA(ang, ang + '^\\circ', { tol: { abs: 0.1 } }), hint: 'cos φ = a·b / (|a|·|b|)',
          sol: [T`${m(T`\cos\varphi=\frac{${d}}{\sqrt{${dot(A, A)}}\cdot\sqrt{${dot(B, B)}}}=${fmtDe(d / (na * nb), 4)}`)}`, T`${m(`\\varphi=${ang}^\\circ`)}`] };
      }
      const A = [R(-3, 3), R(-3, 3), Rnz(-3, 3)], B = [Rnz(-3, 3), R(-3, 3), R(-3, 3)];
      const ang = Math.acos(dot(A, B) / Math.sqrt(dot(A, A) * dot(B, B))) * 180 / Math.PI;
      return { q: T`Bestimme den Winkel zwischen ${m(vec(A))} und ${m(vec(B))} in Grad, auf eine Nachkommastelle. <span class="muted">Hier darfst du einen Taschenrechner nehmen.</span>`, ans: numA(ang, fmtDe(ang, 1) + '^\\circ', { tol: { abs: 0.06 } }),
        hint: 'cos φ = a·b / (|a|·|b|), dann arccos.', sol: [T`${m(T`\cos\varphi=\frac{${dot(A, B)}}{\sqrt{${dot(A, A)}}\cdot\sqrt{${dot(B, B)}}}`)}`, T`${m(`\\varphi\\approx ${fmtDe(ang, 1)}^\\circ`)}`] };
    } },
    { id: 'kreuz', name: 'Kreuzprodukt', fn() {
      const a = [R(-3, 3), R(-3, 3), R(-3, 3)], b = [R(-3, 3), R(-3, 3), R(-3, 3)];
      const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      return { q: T`Berechne ${m(T`${vec(a)}\times${vec(b)}`)}. <span class="muted">Eingabe z. B. 1; -2; 3</span>`, ans: tupA(c, vec(c)), input: 'tupel', hint: 'Formel: (a₂b₃ − a₃b₂ ; a₃b₁ − a₁b₃ ; a₁b₂ − a₂b₁)',
        sol: [T`${m(T`\begin{pmatrix}${par(a[1])}\cdot${par(b[2])}-${par(a[2])}\cdot${par(b[1])}\${'\\'+(par(a[2]))}\cdot${par(b[0])}-${par(a[0])}\cdot${par(b[2])}\${'\\'+(par(a[0]))}\cdot${par(b[1])}-${par(a[1])}\cdot${par(b[0])}\end{pmatrix}=${vec(c)}`)}`] };
    } },
    { id: 'gerade3d', name: 'Punkt auf Gerade', fn() {
      const p = [R(-3, 3), R(-3, 3), R(-3, 3)], u = [Rnz(-3, 3), R(-3, 3), Rnz(-3, 3)], t = Rnz(-3, 4);
      const P = p.map((x, i) => x + t * u[i]);
      if (Math.random() < 0.5) return { q: T`Der Punkt ${m(`P(${P.join('|')})`)} liegt auf ${m(T`g:\ \vec x=${vec(p)}+t\cdot${vec(u)}`)}. Für welchen Parameter ${m('t')}?`, ans: numA(t, String(t)), hint: 'Eine Zeile nach t auflösen und mit den anderen prüfen.',
        sol: [T`1. Zeile: ${m(T`${P[0]}=${p[0]} ${sgn(u[0])}t`)} ⇒ ${m('t=' + t)}. Die anderen Zeilen bestätigen das.`] };
      const off = [0, 0, 0]; off[R(0, 2)] = Rnz(-2, 2); const P2 = P.map((x, i) => x + off[i]); const on = off.every((x) => x === 0);
      return { q: T`Liegt ${m(`P(${P2.join('|')})`)} auf der Geraden ${m(T`g:\ \vec x=${vec(p)}+t\cdot${vec(u)}`)}?`,
        ans: mcA(on ? ['Ja', 'Nein'] : ['Nein', 'Ja']), hint: 'Ein t muss alle drei Zeilen erfüllen.',
        sol: [T`Aus der 1. Zeile: ${m(`t=${new Q(P2[0] - p[0], u[0]).tex()}`)}. Einsetzen in die anderen Zeilen ${on ? 'passt' : 'ergibt einen Widerspruch'} ⇒ ${on ? 'Ja' : 'Nein'}.`] };
    } },
  ],
});
