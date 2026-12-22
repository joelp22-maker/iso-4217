'use strict';

const assert = require('assert');
const iso = require('./index.js');

let checks = 0;
function check(name, fn) {
  fn();
  checks += 1;
  console.log(`ok  ${name}`);
}

check('the list states its own publication date', () => {
  assert.match(iso.published, /^\d{4}-\d{2}-\d{2}$/);
});

check('the source is SIX Group, the maintenance agency', () => {
  assert.ok(iso.source.startsWith('https://www.six-group.com/'));
});

check('USD by code', () => {
  const row = iso.byCode('usd');
  assert.strictEqual(row.currency, 'US Dollar');
  assert.strictEqual(row.number, '840');
  assert.strictEqual(row.minor_units, '2');
  assert.ok(row.countries.includes('UNITED STATES OF AMERICA (THE)'));
});

check('USD by numeric code, in three spellings', () => {
  for (const n of [840, '840', '0840']) {
    assert.strictEqual(iso.byNumber(n).code, 'USD');
  }
});

check('a zero-decimal currency is 0 and a metal is null, not the same answer', () => {
  assert.strictEqual(iso.minorUnits('JPY'), 0);
  assert.strictEqual(iso.minorUnits('XAU'), null);
  assert.strictEqual(iso.minorUnits('BHD'), 3);
  assert.strictEqual(iso.minorUnits('CLF'), 4);
});

check('a fund is marked a fund', () => {
  assert.strictEqual(iso.isFund('CHE'), true);
  assert.strictEqual(iso.isFund('CHF'), false);
});

check('a country gives every code it uses', () => {
  const ch = iso.byCountry('switzerland').map((r) => r.code).sort();
  assert.deepStrictEqual(ch, ['CHE', 'CHF', 'CHW']);
});

check("the parenthetical article ISO prints is not required", () => {
  const withArticle = iso.byCountry('UNITED STATES OF AMERICA (THE)');
  const without = iso.byCountry('United States of America');
  assert.ok(withArticle.length > 0);
  assert.deepStrictEqual(without.map((r) => r.code), withArticle.map((r) => r.code));
});

check('a withdrawn code is not in the current list', () => {
  // ISO 4217 withdrew these; a table that still answers for them is out of date.
  for (const gone of ['DEM', 'FRF', 'ZWL', 'SLL', 'VEF']) {
    assert.strictEqual(iso.isCurrent(gone), false, `${gone} should not be current`);
  }
});

check('every code has a numeric code and a currency name', () => {
  for (const row of iso.all()) {
    assert.match(row.code, /^[A-Z]{3}$/);
    assert.match(row.number, /^\d{3}$/);
    assert.ok(row.currency.length > 0);
  }
});

check('codes are unique and sorted', () => {
  const codes = iso.codes();
  assert.deepStrictEqual(codes, [...codes].sort());
  assert.strictEqual(new Set(codes).size, codes.length);
});

check('the territories with no currency of their own are named', () => {
  const names = iso.territoriesWithNoCurrency().map((t) => t.country);
  assert.ok(names.includes('ANTARCTICA'));
});

check('an unknown code answers null rather than throwing', () => {
  assert.strictEqual(iso.byCode('ZZZ'), null);
  assert.strictEqual(iso.byCode(42), null);
  assert.strictEqual(iso.byNumber('nonsense'), null);
  assert.deepStrictEqual(iso.byCountry('Narnia'), []);
});

console.log(`\n${checks} checks, ${iso.codes().length} codes, list published ${iso.published}`);
