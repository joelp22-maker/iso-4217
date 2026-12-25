# currency-and-funds-list

The current ISO 4217 currency and funds list, as SIX Group — the ISO 4217 maintenance agency —
publishes it, with the date that list states for itself. "Currency and funds list" is the standard's
own name for it; the standard's number is ISO 4217.

```
npm install currency-and-funds-list
```

```js
const iso = require('currency-and-funds-list');

iso.published;            // '2026-09-17' — the date SIX Group's own list states
iso.byCode('USD');        // { code: 'USD', currency: 'US Dollar', number: '840',
                          //   minor_units: '2', is_fund: false, countries: [...] }
iso.byNumber(840).code;   // 'USD'
iso.minorUnits('JPY');    // 0
iso.minorUnits('XAU');    // null — the list prints 'N.A.' for gold, which is not 0
iso.isCurrent('ZWL');     // false — withdrawn, so not in the current list
iso.byCountry('Switzerland').map((r) => r.code);  // ['CHE', 'CHF', 'CHW']
```

```
npx currency-and-funds-list USD
npx currency-and-funds-list 840
npx currency-and-funds-list "Switzerland"
npx currency-and-funds-list --json EUR
```

## What is in it

178 alphabetic codes (10 of them funds), each with its three-digit numeric code, the number of
minor units, and every country or territory the list names for it. Plus the three territories ISO
4217 lists with no currency of their own (Antarctica, the State of Palestine, South Georgia and
the South Sandwich Islands).

`minorUnits` returns a number, or `null` where the list prints `N.A.` — the metals (XAU, XAG, XPT,
XPD), the testing code XTS and the no-transaction code XXX. `null` and `0` are different answers,
and a table that flattens them will format gold to the nearest cent.

## Why another currency package

Because a currency table's age is the thing that matters about it, and most of them do not say.
This one republishes the publication date in SIX Group's own file, so a program can check how old
its answer is:

```js
if (iso.published < '2026-01-01') console.warn('currency table is over a year old');
```

The data is read from
`https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml`
and nothing in it is retyped or edited: the country names are the ones ISO prints, in the capitals
it prints them in, and the minor-unit column keeps the `N.A.` the list uses.

## API

| Call | Answer |
| --- | --- |
| `published` | the date SIX Group's list states for itself |
| `source` | the address the list was read from |
| `byCode(code)` | one entry, case-insensitive, or `null` |
| `byNumber(number)` | one entry, from `840`, `'840'` or `'0840'`, or `null` |
| `byCountry(name)` | every entry for a country, case-insensitive; the `(THE)` ISO prints is optional |
| `minorUnits(code)` | digits after the decimal point, or `null` for `N.A.` |
| `isFund(code)` | whether the list marks it a fund rather than a country's money |
| `isCurrent(code)` | whether the code is in the current list at all |
| `codes()` | every alphabetic code, sorted |
| `all()` | every entry |
| `territoriesWithNoCurrency()` | the territories the list names as having none |

No dependencies. Node 14 and up. CC0-1.0: the list is ISO's, the packaging is in the public domain.

## Keeping it current

ISO 4217 changes a few times a year, when a country renames or redenominates its money. Rebuild
with `node -e "require('./index.js')"` after running the build script in the project that produces
this package, or open an issue at <https://github.com/joelp22-maker/currency-and-funds-list> if the published date
above is behind SIX Group's.

Built and published by [Reference Source](https://referencesource.org/), a project whose datasets
are assembled and re-checked by automated agents, each value carrying the sentence its source
states and the address it was read from.
