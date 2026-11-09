import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calcTotals,
  divRoundHalfUp,
  formatMoney,
  formatPercent,
  formatQuantity,
  lineAmountCents,
  parseMoney,
  parsePercent,
  parseQuantity,
  parseScaled,
  percentOfCents,
} from '../src/domain/money';

test('divRoundHalfUp rounds halves away from zero and rejects bad operands', () => {
  assert.equal(divRoundHalfUp(5n, 2n), 3n); // 2.5 -> 3
  assert.equal(divRoundHalfUp(7n, 2n), 4n); // 3.5 -> 4
  assert.equal(divRoundHalfUp(4n, 2n), 2n);
  assert.equal(divRoundHalfUp(1n, 3n), 0n);
  assert.equal(divRoundHalfUp(2n, 3n), 1n);
  assert.throws(() => divRoundHalfUp(1n, 0n), RangeError);
  assert.throws(() => divRoundHalfUp(-1n, 2n), RangeError);
});

test('lineAmountCents keeps exact precision beyond 2^53', () => {
  // 100,000.000 units x 1,000,000.00 each = 100,000,000,000.00 -> 1e13 cents.
  // Done in Number this product (1e16) is already at the edge of exact integers.
  assert.equal(lineAmountCents(100_000_000, 100_000_000), 10_000_000_000_000);
  assert.equal(lineAmountCents(1500, 1000), 1500); // 1.5 x 10.00 = 15.00
  assert.equal(lineAmountCents(333, 1000), 333); // 0.333 x 10.00 = 3.33
  assert.equal(lineAmountCents(1, 1), 0); // 0.001 x 0.01 = 0.00001 -> 0
  assert.equal(lineAmountCents(500, 1), 1); // 0.5 x 0.01 = 0.005 -> 0.01 half-up
});

test('percentOfCents rounds half-up at the cent', () => {
  assert.equal(percentOfCents(1000, 1050), 105); // 10.50% of 10.00 = 1.05
  assert.equal(percentOfCents(1, 5000), 1); // 50% of 0.01 = 0.005 -> 0.01
  assert.equal(percentOfCents(3, 5000), 2); // 50% of 0.03 = 0.015 -> 0.02
  assert.equal(percentOfCents(1000, 0), 0);
});

test('calcTotals applies the discount before the tax', () => {
  const lines = [
    { quantityMilli: 2000, unitPriceCents: 10_000 }, // 200.00
    { quantityMilli: 1000, unitPriceCents: 5_000 }, //   50.00
  ];
  const totals = calcTotals(lines, 1000, 1000); // 10% tax, 10% discount
  assert.equal(totals.subtotalCents, 25_000);
  assert.equal(totals.discountCents, 2_500);
  assert.equal(totals.taxableCents, 22_500);
  assert.equal(totals.taxCents, 2_250);
  assert.equal(totals.totalCents, 24_750);
});

test('calcTotals: discount-before-tax differs from tax-before-discount, and we pick the former', () => {
  const lines = [{ quantityMilli: 1000, unitPriceCents: 10_000 }];
  const totals = calcTotals(lines, 2000, 5000); // 20% tax, 50% discount
  assert.equal(totals.taxableCents, 5_000);
  assert.equal(totals.taxCents, 1_000);
  assert.equal(totals.totalCents, 6_000);
  // Tax-before-discount would have produced 12000 tax base and a 6000 total only by
  // coincidence of the rates; assert the intermediate instead, which cannot coincide.
  assert.notEqual(totals.taxableCents, totals.subtotalCents);
});

test('calcTotals rounds each line before summing so printed figures add up', () => {
  // 3 x 0.333 units at 10.00 -> each line rounds to 3.33, sum 9.99 (not 9.99/10.00 drift)
  const lines = [
    { quantityMilli: 333, unitPriceCents: 1000 },
    { quantityMilli: 333, unitPriceCents: 1000 },
    { quantityMilli: 333, unitPriceCents: 1000 },
  ];
  const totals = calcTotals(lines, 0, 0);
  assert.equal(totals.subtotalCents, 999);
});

test('calcTotals of an empty document is all zeroes', () => {
  const totals = calcTotals([], 1800, 500);
  assert.deepEqual(totals, { subtotalCents: 0, discountCents: 0, taxableCents: 0, taxCents: 0, totalCents: 0 });
});

test('parseScaled rejects anything that is not a plain decimal', () => {
  assert.equal(parseScaled('12.34', 2), 1234);
  assert.equal(parseScaled(' 1,234.5 ', 2), 123_450);
  assert.equal(parseScaled('7', 2), 700);
  assert.equal(parseScaled('', 2), null);
  assert.equal(parseScaled('-1', 2), null);
  assert.equal(parseScaled('1e3', 2), null);
  assert.equal(parseScaled('1.005', 2), null, 'more precision than the scale allows');
  assert.equal(parseScaled('.5', 2), null);
  assert.equal(parseScaled('abc', 2), null);
  assert.equal(parseScaled('NaN', 2), null);
  assert.equal(parseScaled('Infinity', 2), null);
});

test('parseQuantity supports 3 decimals and requires a positive value', () => {
  assert.equal(parseQuantity('1.5'), 1500);
  assert.equal(parseQuantity('0.001'), 1);
  assert.equal(parseQuantity('0'), null);
  assert.equal(parseQuantity('0.0001'), null);
  assert.equal(parseQuantity('100000.001'), null, 'above MAX_QTY_MILLI');
});

test('parseMoney allows zero and 2 decimals only', () => {
  assert.equal(parseMoney('0'), 0);
  assert.equal(parseMoney('0.00'), 0);
  assert.equal(parseMoney('19.99'), 1999);
  assert.equal(parseMoney('19.999'), null);
  assert.equal(parseMoney('1000000.01'), null, 'above MAX_PRICE_CENTS');
});

test('parsePercent treats blank as zero and caps at 100', () => {
  assert.equal(parsePercent(''), 0);
  assert.equal(parsePercent('   '), 0);
  assert.equal(parsePercent('12.5'), 1250);
  assert.equal(parsePercent('100'), 10_000);
  assert.equal(parsePercent('100.01'), null);
  assert.equal(parsePercent('12.555'), null);
});

test('formatters round-trip the editor values', () => {
  assert.equal(formatQuantity(1500), '1.5');
  assert.equal(formatQuantity(1000), '1');
  assert.equal(formatQuantity(1), '0.001');
  assert.equal(formatPercent(0), '');
  assert.equal(formatPercent(1850), '18.5');
  assert.equal(parseQuantity(formatQuantity(1234)), 1234);
  assert.equal(parsePercent(formatPercent(1850)), 1850);
});

test('formatMoney produces a currency-marked string for every supported currency', () => {
  for (const currency of ['USD', 'INR', 'EUR'] as const) {
    const out = formatMoney(123_456, currency);
    assert.ok(out.length > 0);
    assert.ok(/[\d]/.test(out), `expected digits in ${out}`);
  }
  assert.ok(formatMoney(0, 'USD').includes('0'));
});
