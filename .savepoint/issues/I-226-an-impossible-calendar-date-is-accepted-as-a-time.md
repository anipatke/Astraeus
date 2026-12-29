---
id: I-226
title: An impossible calendar date is accepted as a time
type: defect
status: resolved
source:
  kind: report
  actor: {role: executor, session: verify-npm-0146-20261206}
  at: '2026-12-06T05:24:31Z'
tasks: [T-548]
severity: low
checks: [C-264]
resolution:
  disposition: verified
  check: C-264
  actor: {role: checker, session: check-o123-c264-20261229}
  at: '2026-12-29T08:55:00Z'
history:
  - at: '2026-12-06T05:24:31Z'
    actor: {role: executor, session: verify-npm-0146-20261206}
    kind: observed
    note: 'Seen while verifying astraeus@0.14.6 from npm (O-111 T-510 post-publish check). Not introduced by 0.14.6.'
  - at: '2026-12-29T08:36:41Z'
    actor: {role: executor, session: check-o117-c254-20261229}
    kind: repair_attempted
    note: 'Repaired in core/timeInput.ts on branch o123-small-fixes; evidence in T-548 (timeInputDays.test.ts, 17 of 29 cases red before). The Issue names bad-time and bad-element; both are held.'
  - at: '2026-12-29T08:55:00Z'
    actor: {role: checker, session: check-o123-c264-20261229}
    kind: rechecked
    note: 'Own probes: every date text from 0000-00-00 to 9999-13-32 and 184,338 date-time forms against main and a separate calendar rule, 0 wrong; 22 calls each refuse four such texts with their own code and name the text. Removing the fix fails 17 cases of timeInputDays.test.ts.'
    check: C-264
---

# I-226: An impossible calendar date is accepted as a time

## Summary

A date-only text such as "2026-02-30" is accepted where a `TimeInput` is read (seen through `addBodyFromElements` validity moments; `core/timeInput.ts` reads through `Date.parse`, which rolls the day over to 2026-03-02). API-05 asks for a named refusal of malformed input.

## Proof Needed

A table test over impossible dates ("2026-02-30", "2026-13-01", "2026-04-31T00:00:00Z") on `setTime` and `addBodyFromElements` gives the time error codes (`bad-time` / `bad-element`) naming the field; valid edge dates (leap day 2028-02-29) are accepted.
