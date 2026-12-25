#!/usr/bin/env node
'use strict';

const iso = require('./index.js');

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const terms = args.filter((a) => !a.startsWith('--'));

function describe(row) {
  const units = row.minor_units === 'N.A.' ? 'not applicable' : row.minor_units;
  const lines = [
    `${row.code}  ${row.currency}`,
    `  numeric code: ${row.number}`,
    `  minor units:  ${units}`,
    `  ${row.is_fund ? 'a fund, not a country currency' : 'countries: ' + row.countries.join(', ')}`,
  ];
  return lines.join('\n');
}

if (args.includes('--help') || args.includes('-h')) {
  console.log('currency-and-funds-list — the current ISO 4217 currency and funds list, as SIX Group publishes it');
  console.log('');
  console.log('  npx currency-and-funds-list USD            one code');
  console.log('  npx currency-and-funds-list 840            one numeric code');
  console.log('  npx currency-and-funds-list "Switzerland"  every code for a country');
  console.log('  npx currency-and-funds-list --json USD     the same as JSON');
  console.log('  npx currency-and-funds-list                the list as a whole');
  process.exit(0);
}

if (terms.length === 0) {
  const out = {
    published: iso.published,
    codes: iso.codes().length,
    source: iso.source,
  };
  if (asJson) {
    console.log(JSON.stringify(out, null, 1));
  } else {
    console.log(`ISO 4217, list published ${iso.published}: ${out.codes} codes.`);
    console.log(`Source: ${iso.source}`);
  }
  process.exit(0);
}

let missing = 0;
const found = [];
for (const term of terms) {
  const row = /^\d+$/.test(term) ? iso.byNumber(term) : iso.byCode(term);
  if (row) {
    found.push(row);
    continue;
  }
  const rows = iso.byCountry(term);
  if (rows.length) {
    found.push(...rows);
    continue;
  }
  missing += 1;
  if (!asJson) console.log(`${term}: not in the list published ${iso.published}`);
}

if (asJson) {
  console.log(JSON.stringify({ published: iso.published, source: iso.source, found }, null, 1));
} else {
  for (const row of found) console.log(describe(row));
}

process.exit(missing && !found.length ? 1 : 0);
