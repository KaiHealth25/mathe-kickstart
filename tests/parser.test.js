// Prüft typische Schreibweisen von Studierenden
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console, Math }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/core.js'), 'utf8') + ';this.C={checkAnswer,parse,evaluate,toTeX};', ctx);
const { checkAnswer, toTeX, parse } = ctx.C;
const cases = [
  [{ type: 'num', value: 0.75 }, ['3/4', '0,75', '0.75', ' 3 / 4 ', '6/8'], ['4/3', '0,7']],
  [{ type: 'num', value: 2 * Math.sqrt(3) }, ['2sqrt(3)', '2√3', '2*wurzel(3)', 'sqrt(12)', '12^(1/2)', '2·√(3)'], ['3sqrt(2)']],
  [{ type: 'num', value: 3 * Math.PI / 4 }, ['3pi/4', '3π/4', '0.75pi', '2,356'], ['3/4']],
  [{ type: 'num', value: -0.5 }, ['-1/2', '-0,5', '−1/2'], ['1/2']],
  [{ type: 'num', value: 4e-7 }, ['4*10^(-7)', '4·10^-7', '4e-7', '0,0000004'], ['4*10^7']],
  [{ type: 'num', value: Math.log(3) / 2, tol: { abs: 6e-4 } }, ['ln(3)/2', '0,549', '1/2 ln 3'], ['0,55']],
  [{ type: 'set', values: [2, -3] }, ['2; -3', '-3;2', 'x1=2; x2=-3', 'L={-3;2}', '2 und -3', '2, -3'], ['2', '2;3', '2;-3;4']],
  [{ type: 'set', values: [] }, ['keine', '{}', 'L={}', 'leer'], ['0']],
  [{ type: 'set', values: [0.5, 2.5] }, ['0,5; 2,5', '1/2; 5/2'], ['0,5']],
  [{ type: 'tuple', values: [1, -2, 3] }, ['1; -2; 3', '(1;-2;3)', '1,-2,3', '(1, -2, 3)'], ['3;-2;1', '1;2;3']],
  [{ type: 'expr', value: '4x^2+12x*y+9y^2', vars: ['x', 'y'] }, ['4x^2+12xy+9y^2', '9y²+12yx+4x²'], ['4x^2+9y^2']],
  [{ type: 'expr', value: '2x*e^(3x)+3x^2*e^(3x)', domain: [-1, 1] }, ["f'(x)=(3x^2+2x)e^(3x)", 'e^(3x)(2x+3x^2)', 'x(3x+2)exp(3x)'], ['2x e^(3x)']],
  [{ type: 'expr', value: 'x*sin(x)+cos(x)', mode: 'antideriv' }, ['x sin(x) + cos(x)', 'xsin(x)+cos(x)+5', 'F(x)=x*sinx+cosx'], ['x sin(x) - cos(x)']],
  [{ type: 'expr', value: 'ln(x-2)', domain: [2.2, 7] }, ['ln(x-2)', 'ln(x - 2)'], ['ln(x)-2', 'ln(x+2)']],
  [{ type: 'expr', value: '(1/2)x+1' }, ['0.5x+1', 'x/2+1', '1/2x+1', 'y = 0,5x + 1'], ['2x+1']],
];
let bad = 0;
for (const v of ['', null, undefined, '  ']) if (checkAnswer({ type: 'mc', correct: 0 }, v).ok) { bad++; console.log('✗ leere MC-Antwort als richtig gewertet:', JSON.stringify(v)); }
if (!checkAnswer({ type: 'mc', correct: 0 }, '0').ok || checkAnswer({ type: 'mc', correct: 0 }, '2').ok) { bad++; console.log('✗ MC-Auswertung falsch'); }
for (const [ans, good, wrong] of cases) {
  for (const g of good) { const r = checkAnswer(ans, g); if (!r.ok) { bad++; console.log('✗ sollte stimmen:', JSON.stringify(g), '→', ans.value ?? ans.values, r.msg || ''); } }
  for (const w of wrong) { const r = checkAnswer(ans, w); if (r.ok) { bad++; console.log('✗ sollte falsch sein:', JSON.stringify(w), '→', ans.value ?? ans.values); } }
}
for (const s of ['2sqrt(3)', '3pi/4', 'e^(2x)', '(x+1)/(x-1)', '-x^2', 'sin^2(x)', 'ln(x/3)/2', '|x-2|']) console.log('  TeX', s.padEnd(14), '→', toTeX(parse(s)));
console.log(bad ? `${bad} Parser-Fälle falsch` : 'Alle Parser-Fälle ok');
process.exit(bad ? 1 : 0);
