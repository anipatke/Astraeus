---
id: I-221
title: lookSliders entries take low/high and no step, unlike the Objective text
type: drift
status: resolved
source:
  kind: check
  check: C-233
  actor: {role: checker, session: check-o106-20261205}
  at: '2026-12-05T09:51:41Z'
tasks: [T-491]
checks: [C-233]
guardrail_ids: [API-04]
severity: low
resolution:
  disposition: accepted
  actor: {role: owner, session: orchestrate-o106-20261205}
  at: '2026-12-05T10:01:18Z'
  reason: 'Owner chose "Keep as built (Recommended)" when asked whether lookSliders keeps low/high ranges and the look''s own step instead of min/max/step.'
history:
  - at: '2026-12-05T09:51:41Z'
    actor: {role: checker, session: check-o106-20261205}
    kind: observed
    note: 'C-233 review of the public input of lookSliders against O-106 Outcome 3b, which the owner confirmed in the plan ("Confirm the plan (Recommended)").'
    check: C-233
  - at: '2026-12-05T10:01:18Z'
    actor: {role: owner, session: orchestrate-o106-20261205}
    kind: owner_decision
    note: 'Asked by the coordinator: keep lookSliders entries as { look, label?, low?, high? } with the look''s own step? Owner: "Keep as built (Recommended)". O-106 Outcome 3b updated to match.'
---

# I-221: lookSliders entries take low/high and no step, unlike the Objective text

## Summary

O-106 Outcome 3b (owner-confirmed plan) says each `lookSliders` entry is `{ look, label?, min?, max?, step? }` and "may rename or re-range one". What was built is `{ look, label?, low?, high? }` (`packages/astraeus/src/shelf/lookSliders/factory.ts:9-18`). Each slider uses the look's own step: `POINT_LOOK_STEPS` for the three point looks, and `(max - min) / 100` for any other look (`factory.ts:79`).

The coordinator changed the shape under the owner's O-081 naming decision. That decision was about the chart and readout tile (O-081 T-337: "low / high / value for both (Recommended)"). The coordinator also rewrote T-491's Outcome and Done When to match. Using `low`/`high` follows the house word under API-04 and is defensible. Dropping `step` is a different matter: it removes something the owner-confirmed plan offers a host. No owner decision on this part is recorded. The Hyades sliders now move by 0.25 px, where they used to move by 0.5 px (the owner looked at the panel and said "Looks good, carry on", but was not asked about the API shape).

## Evidence

- `factory.ts:65-90` (`checkedSlider`) reads only `look`, `label`, `low` and `high`. An entry in the Objective's shape, `lookSliders({ id: "s", sliders: [{ look: "pointMaxPx", min: 4, max: 16, step: 0.5 }] })`, is accepted with no error. All three fields are silently ignored, and the slider spans 0 to 32 with step 0.25. A TypeScript host gets an excess-property error. A JavaScript host gets no error at all. Other shelf parts also ignore unknown keys, so the silent ignore is house behaviour, not new.
- CHANGELOG 0.14.1, README and the API reference all document `{ look, label?, low?, high? }`, so the docs match the code. Only the Objective text differs.
- The T-491 Technical Evidence still lists a "zero step" table row. `tests/lookSliders.test.ts` has 11 rows and none of them is about a step.

## Proof Needed

An owner decision, recorded on this Issue, chooses one of these:
- (a) Accept `{ look, label?, low?, high? }` with the look's own step. Resolve this Issue as `accepted` and bring the O-106 Outcome 3b text into line.
- (b) Add an optional `step?` (with its unit rule under API-04). Prove it with a `lookSliders.test.ts` row for an accepted step, a zero or negative step, and a step larger than the range, then rerun the CHANGELOG, README, API reference and lock checks.
