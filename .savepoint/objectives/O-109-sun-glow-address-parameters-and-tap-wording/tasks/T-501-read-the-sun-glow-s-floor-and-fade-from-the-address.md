---
id: T-501
title: Read the Sun glow's floor and fade from the address
objective: O-109
status: planned
check_waiver: {task: T-501, reason: 'Owner said "Yes: sunglowmin / sunglowfalloff, 0.14.4 (Recommended)" (2026-12-06), running O-109 like O-108: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g033-20261206}, recorded_at: '2026-12-05T23:29:03Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g033-20261206}
---

# Read the Sun glow's floor and fade from the address

## Outcome

With `address` on, `?sunglowmin=` sets `sunGlow.minPx` and `?sunglowfalloff=` sets `sunGlow.falloff`, like `?sunglow=`; README and CHANGELOG list them and correct the 0.14.3 tap wording (a shown name stays a tap target).

## User Check

None.

## Done When

- Parser table test over both params (good, edge and bad values handled exactly as the existing `sunglow` range param and an existing word-valued param are); the look table mapping test includes them.
- Mount-level test: `address: true` at `?sunglowmin=8&sunglowfalloff=distance` → `handle.look.sunGlow` has `falloff: "distance"`, `minPx: 8`.
- If the viewer writes look params back into the address or a copied view link, the two params round-trip like `sunglow` (test); if it does not, say so in evidence.
- README "Page address" table: `sunglowmin`, `sunglowfalloff` rows (or in the `sunglow` row family); remove "two looks with no address parameter"; wherever the README describes the Sun's tap area or name taps, state that a drawn glow caps the reach around the Sun while a shown name stays a tap target. CHANGELOG `## 0.14.4` (new top section, `### Breaking changes in 0.14.4` / `- None`) with an Added line and a Changed/Docs line correcting the 0.14.3 wording.
- `npm run api:lock` if `LookParam` is public (additions only).

## Context Files

`packages/astraeus/src/app/look.ts`, the address reader that consumes `LookParam` (find with `grep -rn "LOOK_FIELDS" packages/astraeus/src/app`), `packages/astraeus/tests/look.test.ts`, existing address tests (`grep -rln "sunglow" packages/astraeus/tests`), `packages/astraeus/README.md` ("Page address" section, and the paragraph found by `grep -n "tap" packages/astraeus/README.md` about taps/labels only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Headless use and looks as settings".

## Guardrails

API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Add the two names to `LookParam` and set `param` on the two `LOOK_FIELDS` entries.
2. Make the address reader accept a `choice` look's values if it does not already (general, not a special case).
3. Tests, README, CHANGELOG.

## Boundaries

No change to defaults, label tapping or `setLook` semantics.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest on added/changed and covering tests plus `grep -rl "<changed module>" packages/*/tests` hits, `apiImports.test.ts`, `lookDrift.test.ts`, the API lock test, `packages/astraeus-site/tests`. No browser runs. Full gate at the Full Objective Check (`docs/agents/verification.md`; `agent-skills/references/check-method.md`).

## Technical Evidence

Pending execution.

## Drift Notes

Record for reconciliation before the Full Check.
