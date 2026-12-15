// Автотесты расчётного модуля по контрольным примерам из ТЗ (таблица 2.1 отчёта)
const assert = require('assert');
const c = require('../prototype/calc.js');

const base = { months: 12, rate: 0.145, otherIncome: 0, inflation: 0.068 };
const cases = [
  { amount: 500000, capitalization: false, maxKeyRate: 0.16, gross: 72500, tax: 0, net: 72500 },
  { amount: 500000, capitalization: true, maxKeyRate: 0.16, gross: 77518, tax: 0, net: 77518 },
  { amount: 1500000, capitalization: true, maxKeyRate: 0.16, gross: 232553, tax: 9432, net: 223121 },
  { amount: 1500000, capitalization: true, maxKeyRate: 0.21, gross: 232553, tax: 2932, net: 229621 },
];

for (const t of cases) {
  const r = c.calculate({ ...base, ...t });
  assert.strictEqual(r.gross, t.gross, `проценты для ${t.amount}`);
  assert.strictEqual(r.tax, t.tax, `НДФЛ для ${t.amount}`);
  assert.strictEqual(r.net, t.net, `чистый доход для ${t.amount}`);
}
assert.throws(() => c.grossIncome({ amount: -1, rate: 0.1, months: 12 }), RangeError);
assert.strictEqual(c.taxFreeLimit(0.16), 160000);
console.log(`OK: ${cases.length + 2} проверок пройдено`);
