---
id: I-223
title: An elements validity moment past year 9999 (or before year 0) throws an uncoded error
type: defect
status: resolved
source:
  kind: check
  check: C-239
  actor: {role: checker, session: check-o111-20261206}
  at: '2026-12-06T03:11:29Z'
tasks: [T-507]
checks: [C-239, C-240]
guardrail_ids: [API-05]
severity: low
resolution:
  disposition: verified
  check: C-240
  actor: {role: checker, session: recheck-o111-20261206}
  at: '2026-12-06T03:19:36Z'
  reason: 'moment() refuses moments outside years 0000-9999 UTC with bad-element naming the field; public-API probe and the new table test pass; C-240 CLEAR.'
history:
  - at: '2026-12-06T03:11:29Z'
    actor: {role: checker, session: check-o111-20261206}
    kind: observed
    note: 'C-239 public-API probe of addBodyFromElements validity moments across the Date range (O-111 Outcome 1, row 1.5b).'
    check: C-239
  - at: '2026-12-06T04:00:00Z'
    actor: {role: executor, session: repair-i223-20261206}
    kind: repair_attempted
    note: 'Fix: core/elementsBody.ts moment() now refuses a moment outside years 0000-9999 UTC (outside Date.parse("0000-01-01T00:00:00Z")..Date.parse("9999-12-31T23:59:59.999Z")) with the field-naming ElementsBodyError, which parseRecord turns into SceneError bad-element naming addBodyFromElements.accuracy.valid.*; the message now says "falling in years 0000-9999 UTC". Every moment moment() returns is four-digit-year ISO text, so the second parse in buildElementsBody reads it. Red-first: new table test in publicErrorContract.test.ts failed 5 rows at HEAD (8.64e15, -8.64e15, year-10000 number, year -1 number, offset text 9999-12-31T23:30:00-01:00 landing in year 10000), all pass after; edge rows 9999-12-31T23:59:59.999Z and 0000-01-01T00:00:00Z as number and as Z text are accepted before and after. Gates (repo root): typecheck clean; eslint (TS6 shim) and prettier clean on elementsBody.ts, publicErrorContract.test.ts, CHANGELOG.md; vitest on the 19 tests naming addBodyFromElements/elementsBody plus apiImports, packages/astraeus-site/tests and packages/astraeus-demo-showers/tests: 77 files / 1,447 passed. No browser run (not needed). CHANGELOG 0.14.6 Fixed line added.'
  - at: '2026-12-06T03:19:36Z'
    actor: {role: checker, session: recheck-o111-20261206}
    kind: rechecked
    note: 'C-240 re-check: 8.64e15, -8.64e15, 2.6e14, -1e14, year-10000 and year -1 numbers, offset text past 9999 and before 0000, Dates past 9999 and expanded-year text all throw SceneError bad-element naming addBodyFromElements.accuracy.valid.*; edges 9999-12-31T23:59:59.999Z and 0000-01-01T00:00:00Z (number, text, Date) and 9999-12-31 work. Full gate green. Verified.'
    check: C-240
---

# I-223: An elements validity moment past year 9999 (or before year 0) throws an uncoded error

## Summary

O-111 Outcome 1 (1.5b) says a huge number given as an `addBodyFromElements` moment gives the element error code (`bad-element`), never a raw error. API-05 says every throw from `src/api/` is a `SceneError`. Both hold for numbers outside the Date range (`1e16`, `-1e16`, `8.64e15 + 1`). They do not hold for numbers inside the Date range whose year is above 9999 or below 0000, such as `8.64e15` (the largest Date, a value a host might pass to mean "no end"), `2.6e14` (year 10209) or `-1e14` (year -1199). Those throw a plain `ElementsBodyError` (a `TypeError`, no `code`), and the message names the field `body.accuracy.valid.end` instead of `addBodyFromElements.accuracy.valid.end`.

Cause: `moment()` (`packages/astraeus/src/core/elementsBody.ts:98-113`) accepts the number (`isUtcUnixMs` passes) and returns `new Date(ms).toISOString()` (line 112), which writes an expanded year (`"+275760-09-13T00:00:00.000Z"`). `buildElementsBody` (`elementsBody.ts:285`) then parses the already parsed record a second time with the default path `"body"`. `timeInputMs` only reads four-digit years, so that second read refuses the moment, and `planBodies.ts:218` does not convert that error the way `parseRecord` (`planBodies.ts:98-105`) does for the first read. The same output-then-reread happened on 0.14.5 (it used the same `toISOString` and a four-digit regex), but O-111 rewrote this function and promised the 1.5b rule.

## Evidence

C-239 probe (scratch Vite app on the engine source, public `Scene` only, `new Scene().addBody(sun).addBodyFromElements(record)` with `accuracy.valid` changed):

| `valid` | Thrown |
|---|---|
| `end: 8.64e15` | `ElementsBodyError`, no code: `body record body.accuracy.valid.end must be ... got "+275760-09-13T00:00:00.000Z"` |
| `end: 2.6e14` | `ElementsBodyError`, no code |
| `start: -1e14` | `ElementsBodyError`, no code |
| `end: 8.64e15 + 1`, `start: 1e16`, `start: -1e16` | `SceneError` `bad-element` (correct) |

The new tests in `packages/astraeus/tests/publicErrorContract.test.ts` cover `1e16` only (outside the Date range), so they miss these numbers.

## Proof Needed

- Every moment `moment()` accepts can be read again: either `moment()` refuses years outside 0000-9999 with `bad-element` naming the field, or it returns a form the second read accepts (or the record is not parsed twice).
- A table test in `publicErrorContract.test.ts` over `8.64e15`, `-8.64e15`, a year-10000 number and a year -1 number: each either works or throws `SceneError` `bad-element` naming `addBodyFromElements.accuracy.valid.*`, never another error type.
