/* ============================================================
   topics0.js – Sektor 0: Rechen-Basics (Einstieg bei null)
   wird nach topics1–3 geladen und an den Anfang gestellt
   ============================================================ */
TOPICS.unshift({
  id: 'basis', name: 'Rechen-Basics', cat: 'Basics',
  blurb: 'Vorrangregeln, Vorzeichen, Brüche kürzen, Terme zusammenfassen, Klammern, Formeln umstellen.',
  cards: [
    { title: 'Reihenfolge beim Rechnen', html: T`
      <p>Es gilt immer: <b>Klammern</b> → <b>Potenzen</b> → <b>Punkt</b> (· und :) → <b>Strich</b> (+ und −). Bei gleicher Stufe rechnest du von links nach rechts.</p>
      <p class="ex"><b>Beispiel:</b> ${m(T`20-3\cdot(4-2)^2 = 20-3\cdot 4 = 20-12 = 8`)}</p>
      <p class="trap">${m(T`12:4\cdot3`)} ist ${m('9')}, nicht ${m('1')}: Bei gleicher Stufe geht es von links nach rechts.</p>` },
    { title: 'Vorzeichen', html: T`
      <p>Minus mal Minus ergibt Plus, Minus mal Plus ergibt Minus. Ein Minus vor einer Klammer dreht <b>jedes</b> Vorzeichen in der Klammer um.</p>
      ${dm(T`-(a-b+c)=-a+b-c \qquad (-3)^2=9 \qquad -3^2=-9`)}
      <p class="trap">${m('-3^2')} heißt ${m('-(3^2)=-9')}. Die Potenz gehört nur zur 3. Willst du das Minus mitquadrieren, brauchst du Klammern: ${m('(-3)^2=9')}.</p>` },
    { title: 'Brüche kürzen & erweitern', html: T`
      <p><b>Kürzen</b> heißt, Zähler und Nenner durch dieselbe Zahl zu teilen. <b>Vollständig gekürzt</b> ist der Bruch, wenn du durch den größten gemeinsamen Teiler (ggT) geteilt hast. <b>Erweitern</b> heißt, beide mit derselben Zahl zu multiplizieren.</p>
      <p class="ex">${m(T`\frac{84}{126}`)}: ggT ist 42 ⇒ ${m(T`\frac{2}{3}`)}. &nbsp; ${m(T`0{,}375=\frac{375}{1000}=\frac38`)} &nbsp; ${m(T`\frac38=37{,}5\,\%`)}</p>` },
    { title: 'Terme zusammenfassen', html: T`
      <p>Zusammenfassen darfst du nur <b>gleichartige</b> Terme, also gleiche Variable mit gleicher Potenz: ${m('3a+5b-a+2b=2a+7b')}.</p>
      <p><b>Ausmultiplizieren</b> (Distributivgesetz): ${m('a(b+c)=ab+ac')}. Den Faktor bekommt <b>jeder</b> Summand in der Klammer.</p>
      <p class="trap">${m('3x+2x^2')} lässt sich nicht weiter zusammenfassen, denn ${m('x')} und ${m('x^2')} sind verschiedene Terme.</p>` },
    { title: 'Formeln umstellen', html: T`
      <p>Du machst die Rechenoperation rückgängig, die an deiner gesuchten Größe hängt, und zwar <b>auf beiden Seiten</b>. Aus „mal“ wird „geteilt“, aus „plus“ wird „minus“, aus „hoch 2“ wird „Wurzel“.</p>
      <p class="ex">${m(T`P=\frac{U^2}{R}`)} nach ${m('R')}: mal ${m('R')} ergibt ${m('PR=U^2')}, geteilt durch ${m('P')} ergibt ${m(T`R=\frac{U^2}{P}`)}</p>
      <p>Das brauchst du im Studium ständig: Elektrotechnik, Mechanik, Thermodynamik.</p>` },
  ],
  gens: [
    { id: 'vorrang', name: 'Punkt vor Strich & Klammern', fn() {
      const v = pick(['a', 'b', 'c']);
      if (v === 'a') { const a = R(10, 40), b = R(2, 5), c = R(3, 7), d = R(1, c - 1); const res = a - b * (c - d) ** 2;
        return { q: T`Berechne ohne Taschenrechner: ${dm(T`${a}-${b}\cdot(${c}-${d})^2`)}`, ans: numA(res, String(res)), hint: 'Klammer, dann Potenz, dann Punkt, dann Strich.',
          sol: [T`Klammer: ${m(`${c}-${d}=${c - d}`)}`, T`Potenz: ${m(`${c - d}^2=${(c - d) ** 2}`)}`, T`Punkt: ${m(`${b}\\cdot ${(c - d) ** 2}=${b * (c - d) ** 2}`)}`, T`Strich: ${m(`${a}-${b * (c - d) ** 2}=${res}`)}`] }; }
      if (v === 'b') { const c = R(2, 6), b = R(2, 5), a = b * c * R(1, 4), e = R(1, 9); const res = a / b * c + e;
        return { q: T`Berechne: ${dm(T`${a}:${b}\cdot ${c}+${e}`)}`, ans: numA(res, String(res)), hint: 'Gleiche Stufe (: und ·) von links nach rechts.',
          sol: [T`Von links: ${m(`${a}:${b}=${a / b}`)}, dann ${m(`${a / b}\\cdot ${c}=${a / b * c}`)}`, T`${m(`${a / b * c}+${e}=${res}`)}`] }; }
      const a = R(2, 6), b = R(2, 9), c = R(2, 9), d = R(1, 5); const res = a * (b + c) - d * d;
      return { q: T`Berechne: ${dm(T`${a}\cdot(${b}+${c})-${d}^2`)}`, ans: numA(res, String(res)), hint: 'Klammer zuerst, Potenz vor Punkt.',
        sol: [T`${m(`${a}\\cdot ${b + c} - ${d * d} = ${a * (b + c)} - ${d * d} = ${res}`)}`] };
    } },
    { id: 'vorzeichen', name: 'Vorzeichenregeln', fn() {
      const v = pick(['quad', 'klammer', 'mult']);
      if (v === 'quad') { const a = R(2, 9), b = R(2, 6); const res = -(a * a) + (-b) * (-b);
        return { q: T`Berechne: ${dm(T`-${a}^2+(-${b})^2`)}`, ans: numA(res, String(res)), hint: '−a² ist −(a²), aber (−b)² ist +b².',
          sol: [T`${m(`-${a}^2=-${a * a}`)}, ${m(`(-${b})^2=${b * b}`)}`, T`${m(`-${a * a}+${b * b}=${res}`)}`] }; }
      if (v === 'klammer') { const a = R(5, 20), b = R(2, 9), c = R(2, 9), d = R(1, 9); const res = a - (b - c + d);
        return { q: T`Berechne: ${dm(T`${a}-(${b}-${c}+${d})`)}`, ans: numA(res, String(res)), hint: 'Minus vor der Klammer dreht jedes Vorzeichen darin um.',
          sol: [T`${m(`${a}-${b}+${c}-${d}=${res}`)}`] }; }
      const a = Rnz(-6, 6), b = Rnz(-6, 6), c = Rnz(-5, 5); const res = a * b - c * c;
      return { q: T`Berechne: ${dm(T`${par(a)}\cdot${par(b)}-${par(c)}^2`)}`, ans: numA(res, String(res)), hint: 'Erst Punkt und Potenz, dann auf die Vorzeichen achten.',
        sol: [T`${m(`${par(a)}\\cdot${par(b)}=${a * b}`)}, ${m(`${par(c)}^2=${c * c}`)}`, T`${m(`${a * b}-${c * c}=${res}`)}`] };
    } },
    { id: 'kuerzen', name: 'Brüche kürzen & umwandeln', fn() {
      const v = pick(['kuerz', 'kuerz', 'dez', 'proz']);
      if (v === 'kuerz') { let p, q; do { p = R(1, 9); q = R(2, 12); } while (gcd(p, q) !== 1 || p >= q * 2); const g = R(3, 14); const res = new Q(p, q);
        return { q: T`Kürze vollständig: ${dm(T`\frac{${p * g}}{${q * g}}`)} <span class="muted">Eingabe als Bruch, z. B. 2/3</span>`, ans: numA(res, res.tex(), { reduced: true }), hint: 'Teile Zähler und Nenner durch ihren größten gemeinsamen Teiler.',
          sol: [T`${m(T`\text{ggT}(${p * g},${q * g})=${g}`)}`, T`${m(T`\frac{${p * g}:${g}}{${q * g}:${g}}=${res.tex()}`)}`] }; }
      if (v === 'dez') { const [n, d] = pick([[1, 8], [3, 8], [5, 8], [7, 8], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 20], [7, 20], [3, 25], [9, 40], [5, 16]]); const dec = n / d;
        return { q: T`Schreib ${m(String(dec).replace('.', '{,}'))} als vollständig gekürzten Bruch.`, ans: numA(dec, new Q(n, d).tex(), { reduced: true, forbid: { re: '^\\s*-?\\d*\\.\\d+\\s*$', msg: 'Gesucht ist ein Bruch, keine Dezimalzahl.' } }), hint: 'Hinter das Komma schauen: 0,375 = 375/1000, dann kürzen.',
          sol: [T`${m(T`${String(dec).replace('.', '{,}')}=\frac{${Math.round(dec * 10 ** (String(dec).length - 2))}}{${10 ** (String(dec).length - 2)}}=${new Q(n, d).tex()}`)}`] }; }
      const [n, d] = pick([[1, 8], [3, 8], [1, 4], [3, 4], [2, 5], [7, 20], [3, 25], [1, 16], [5, 8], [7, 40]]);
      return { q: T`Wie viel Prozent sind ${m(T`\frac{${n}}{${d}}`)}? <span class="muted">nur die Zahl</span>`, ans: numA(n / d * 100, fmtDe(n / d * 100, 3) + T`\,\%`), hint: 'Bruch als Dezimalzahl, dann mal 100.',
        sol: [T`${m(T`\frac{${n}}{${d}}=${fmtDe(n / d, 4)}=${fmtDe(n / d * 100, 3)}\,\%`)}`] };
    } },
    { id: 'terme', name: 'Terme zusammenfassen', fn() {
      const a1 = Rnz(-6, 8), a2 = Rnz(-6, 6), b1 = Rnz(-6, 8), b2 = Rnz(-6, 6), c = R(-9, 9);
      const A = a1 + a2, B = b1 + b2; if (A === 0 || B === 0) return this.fn();
      const qT = sum([[a1, 'a'], [b1, 'b'], [a2, 'a'], [b2, 'b'], [c, '']]);
      return { q: T`Fasse so weit wie möglich zusammen: ${dm(qT)}`, input: 'term', ans: exprA(sumStr([[A, 'a'], [B, 'b'], [c, '']]), sum([[A, 'a'], [B, 'b'], [c, '']]), { vars: ['a', 'b'], maxVarOcc: 1 }),
        hint: 'Nur a mit a und b mit b zusammenfassen.', sol: [T`a-Terme: ${m(`${a1} ${sgn(a2)} = ${A}`)}, b-Terme: ${m(`${b1} ${sgn(b2)} = ${B}`)}`, T`${m(sum([[A, 'a'], [B, 'b'], [c, '']]))}`] };
    } },
    { id: 'klammern', name: 'Klammern auflösen', fn() {
      const a = R(2, 6), b = Rnz(-5, 5), c = Rnz(-5, 5), d = R(1, 5), e = Rnz(-5, 5); const sg = pick([1, -1]);
      // a(bx + c) ± d(x + e)
      const cx = a * b + sg * d, cc = a * c + sg * d * e;
      if (cx === 0) return this.fn();
      return { q: T`Löse die Klammern auf und fasse zusammen: ${dm(T`${a}(${sum([[b, 'x'], [c, '']])}) ${sg > 0 ? '+' : '-'} ${d === 1 ? '' : d}(x ${sgn(e)})`)}`, input: 'term',
        ans: exprA(sumStr([[cx, 'x'], [cc, '']]), sum([[cx, 'x'], [cc, '']]), { maxVarOcc: 1, forbid: { re: '\\(', msg: 'Bitte ohne Klammern eingeben.' } }), hint: 'Der Faktor vor der Klammer wird mit jedem Summanden darin multipliziert, auch das Vorzeichen.',
        sol: [T`${m(T`${sum([[a * b, 'x'], [a * c, '']])} ${sg > 0 ? '+' : '-'} ${sum([[d, 'x'], [d * e, '']]).replace(/^-/, '')}`)}`.replace(/\+ -/g, '- '), T`${m(T`= ${sum([[a * b, 'x'], [a * c, '']])} ${sgn(sg * d)}x ${sgn(sg * d * e)}`)}`, T`${m(T`= ${sum([[cx, 'x'], [cc, '']])}`)}`] };
    } },
    { id: 'umstellen', name: 'Formeln umstellen', fn() {
      const F = pick([
        ['U=R\\cdot I', 'I', ['I=\\frac{U}{R}', 'I=U\\cdot R', 'I=\\frac{R}{U}', 'I=U-R'], 'Elektrotechnik: Ohmsches Gesetz'],
        ['P=\\frac{U^2}{R}', 'R', ['R=\\frac{U^2}{P}', 'R=P\\cdot U^2', 'R=\\frac{P}{U^2}', 'R=\\sqrt{\\frac{U}{P}}'], 'Elektrische Leistung'],
        ['v=\\frac{s}{t}', 't', ['t=\\frac{s}{v}', 't=s\\cdot v', 't=\\frac{v}{s}', 't=s-v'], 'Geschwindigkeit'],
        ['E=\\tfrac12 m v^2', 'v', ['v=\\sqrt{\\frac{2E}{m}}', 'v=\\frac{2E}{m}', 'v=\\sqrt{\\frac{E}{2m}}', 'v=\\sqrt{2Em}'], 'Kinetische Energie'],
        ['A=\\tfrac12 g\\,h', 'h', ['h=\\frac{2A}{g}', 'h=\\frac{A}{2g}', 'h=2Ag', 'h=\\frac{g}{2A}'], 'Dreiecksfläche'],
        ['F=m\\cdot a', 'a', ['a=\\frac{F}{m}', 'a=F\\cdot m', 'a=\\frac{m}{F}', 'a=F-m'], 'Newton: Kraft'],
        ['\\rho=\\frac{m}{V}', 'V', ['V=\\frac{m}{\\rho}', 'V=m\\cdot\\rho', 'V=\\frac{\\rho}{m}', 'V=m-\\rho'], 'Dichte'],
        ['T=2\\pi\\sqrt{\\frac{l}{g}}', 'l', ['l=g\\left(\\frac{T}{2\\pi}\\right)^2', 'l=\\frac{T^2}{2\\pi g}', 'l=\\frac{g\\,T}{2\\pi}', 'l=\\sqrt{\\frac{T g}{2\\pi}}'], 'Pendel-Periodendauer'],
      ]);
      return { q: T`${F[3]}: Stelle ${m(F[0])} nach ${m(F[1])} um.`, ans: mcA(F[2].map(m)), hint: 'Rechenoperationen an der gesuchten Größe von außen nach innen rückgängig machen.',
        sol: [T`${m(F[0])} ⇒ ${m(F[2][0])}`, 'Probe: Setz die umgestellte Formel in die Originalformel ein, dann muss eine wahre Aussage herauskommen.'] };
    } },
    { id: 'einfachgl', name: 'Einfache Gleichungen', fn() {
      const a = Rnz(-7, 9), x = R(-9, 9), b = R(-15, 15); const c = a * x + b;
      return { q: T`Löse nach ${m('x')} auf: ${dm(T`${sum([[a, 'x'], [b, '']])} = ${c}`)}`, ans: numA(x, String(x)), hint: 'Erst die Zahl auf die andere Seite bringen, dann durch den Faktor vor x teilen.',
        sol: [T`${m(T`${sum([[a, 'x']])} = ${c} ${sgn(-b)} = ${c - b}`)}`, T`${m(`x = ${c - b} : ${par(a)} = ${x}`)}`] };
    } },
  ],
});
