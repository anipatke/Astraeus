---
id: I-225
title: The 0.14.6 changelog and release notes state a first-download size that the I-224 repair changed (1,862,137 recorded, 1,862,145 measured)
type: drift
status: resolved
source:
  kind: check
  check: C-242
  actor: {role: checker, session: recheck-o111-i224-20261206}
  at: '2026-12-06T05:06:19Z'
tasks: [T-510]
checks: [C-242, C-243]
guardrail_ids: [API-07]
severity: low
resolution:
  disposition: verified
  check: C-243
  actor: {role: checker, session: recheck-o111-i225-20261206}
  at: '2026-12-06T05:09:06Z'
  reason: 'C-243: measure:example at fe655e92 (repair commit; code equal to 0f7eb5a0) prints first-open 1862145 534580; CHANGELOG.md:9 and release-notes-0.14.6.md:7 both state 1,862,145 raw / 534,580 gzip, (-15 raw, +140 gzip) against 0.14.5; only those two lines changed since C-242, so C-242 gates and browser evidence are reused (metadata-only).'
history:
  - at: '2026-12-06T05:06:19Z'
    actor: {role: checker, session: recheck-o111-i224-20261206}
    kind: observed
    note: 'C-242 gates at HEAD 0f7eb5a0: `npm run measure:example` (04:53:06Z) and `npm run check:pack` (04:51:40Z) both give first-open 1,862,145 raw / 534,580 gzip. packages/astraeus/CHANGELOG.md:9 and docs/release-notes-0.14.6.md:7 still say 1,862,137 raw (-23 raw against 0.14.5), the 13f6c13f measurement. The I-224 repair (sceneFrame.ts condition) added 8 raw bytes and did not re-measure.'
    check: C-242
  - at: '2026-12-06T05:09:06Z'
    actor: {role: checker, session: recheck-o111-i225-20261206}
    kind: rechecked
    note: 'C-243: measure:example at fe655e92 (repair commit; code equal to 0f7eb5a0) prints first-open 1862145 534580; CHANGELOG.md:9 and release-notes-0.14.6.md:7 both state 1,862,145 raw / 534,580 gzip, (-15 raw, +140 gzip) against 0.14.5; only those two lines changed since C-242, so C-242 gates and browser evidence are reused (metadata-only).'
    check: C-243
---

# I-225: The 0.14.6 changelog and release notes state a first-download size that the I-224 repair changed

## Summary

`docs/RELEASING.md` step 5 (part of T-510's Done When, "Release per docs/RELEASING.md") says to put the `npm run measure:example` first-open total in the changelog section and the release notes. C-241 checked that the two lines matched the measurement at 13f6c13f. The I-224 repair (0f7eb5a0) changed `holdForFirstDraw`, which grew the first download by 8 raw bytes, and the size lines were not updated. The engine is still well under its cap (1,862,500 / 535,000). Only the stated number is wrong.

## Evidence

- `npm run measure:example` at 0f7eb5a0: `first-open total 1862145 534580`. `check:pack` gives `engine budget: 1862145 B raw (limit 1862500), 534580 B gzip (limit 535000)`.
- `packages/astraeus/CHANGELOG.md:9` and `docs/release-notes-0.14.6.md:7`: "1,862,137 bytes raw, 534,580 bytes gzip … (-23 raw, +140 gzip)".
- Expected: 1,862,145 raw, 534,580 gzip, and -15 raw / +140 gzip against 0.14.5 (1,862,160 / 534,440).

## Proof Needed

- Both lines state the size that `npm run measure:example` prints at the commit that will be released, with the deltas against 0.14.5 recomputed.
- This is a metadata-only correction. Under `docs/agents/verification.md`, the recheck may reuse C-242's full-gate and browser results if it shows that only those two text lines changed since 0f7eb5a0.
