'use strict';

const data = require('./data.json');

const byCodeIndex = new Map();
const byNumberIndex = new Map();
const byCountryIndex = new Map();

for (const row of data.currencies) {
  byCodeIndex.set(row.code, row);
  if (row.number) byNumberIndex.set(String(Number(row.number)), row);
  for (const country of row.countries) {
    const key = country.toUpperCase();
    if (!byCountryIndex.has(key)) byCountryIndex.set(key, []);
    byCountryIndex.get(key).push(row);
  }
}

/** The date SIX Group's list states for itself, e.g. '2026-09-17'. */
const published = data.published;

/** The address the list was read from. */
const source = data.source;

/** Every alphabetic code in the list, sorted. */
function codes() {
  return data.currencies.map((row) => row.code);
}

/** Every entry. */
function all() {
  return data.currencies.slice();
}

/** One entry by alphabetic code, case-insensitive. Null if the list has no such code. */
function byCode(code) {
  if (typeof code !== 'string') return null;
  return byCodeIndex.get(code.trim().toUpperCase()) || null;
}

/** One entry by numeric code. Accepts 840, '840' and '0840'. */
function byNumber(number) {
  if (number === null || number === undefined || number === '') return null;
  const n = Number(String(number).trim());
  if (!Number.isFinite(n)) return null;
  return byNumberIndex.get(String(n)) || null;
}

/**
 * Every entry for a country, by the name ISO 4217 prints, case-insensitive.
 * ISO prints 'UNITED STATES OF AMERICA (THE)', so a bare 'United States of
 * America' matches too: the parenthetical article is ignored.
 */
function byCountry(country) {
  if (typeof country !== 'string') return [];
  const wanted = country.trim().toUpperCase();
  if (byCountryIndex.has(wanted)) return byCountryIndex.get(wanted).slice();
  const loose = wanted.replace(/\s*\(THE\)\s*$/, '');
  for (const [key, rows] of byCountryIndex) {
    if (key.replace(/\s*\(THE\)\s*$/, '') === loose) return rows.slice();
  }
  return [];
}

/**
 * The number of digits after the decimal point, as a number.
 * Null where the list prints 'N.A.' (the metals and the testing code),
 * which is not the same answer as 0.
 */
function minorUnits(code) {
  const row = byCode(code);
  if (!row) return null;
  if (row.minor_units === 'N.A.' || row.minor_units === '') return null;
  return Number(row.minor_units);
}

/** Whether the list marks the code a fund rather than a country's money. */
function isFund(code) {
  const row = byCode(code);
  return row ? Boolean(row.is_fund) : false;
}

/** Whether the code is in the current list at all. */
function isCurrent(code) {
  return byCode(code) !== null;
}

/** The territories the list names as having no currency of their own. */
function territoriesWithNoCurrency() {
  return data.territories_with_no_currency_of_their_own.slice();
}

module.exports = {
  published,
  source,
  sourceName: data.source_name,
  built: data.built,
  codes,
  all,
  byCode,
  byNumber,
  byCountry,
  minorUnits,
  isFund,
  isCurrent,
  territoriesWithNoCurrency,
};
