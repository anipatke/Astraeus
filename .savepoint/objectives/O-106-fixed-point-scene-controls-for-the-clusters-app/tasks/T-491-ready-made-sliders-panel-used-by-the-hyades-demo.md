---
id: T-491
title: Ready-made sliders panel, used by the Hyades demo
objective: O-106
status: planned
check_waiver: {task: T-491, reason: 'Owner said "Orchestrate 0106" (2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o106-20261205}, recorded_at: '2026-12-05T08:36:16Z'}
depends_on: [{task: T-486, requires: clear}]
lane: looks
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g030-20261205}
---

# Ready-made sliders panel, used by the Hyades demo

## Outcome

A new panel block `lookSliders({ id, sliders? })` (a shelf part like `explainer`, placed in a `panel`) draws live sliders bound to numeric looks. Without `sliders` it shows `pointMaxPx`, `pointMinPx` and `pointBrightness` with plain labels ("Largest point", "Smallest point", "Point brightness"). Each entry `{ look, label?, min?, max?, step? }` may rename or re-range one slider. A move calls the same path as `setLook`, live, no rebuild. The Hyades demo's Sizes panel is rebuilt from it ("Brightest star size", "Faintest star size", and now brightness), removing the hand-built `customBlock` sliders.

## User Check

On localhost:5490 (`npm run preview:owner`), open the Hyades demo, press Sizes: three sliders, each changes the stars at once; check at phone size (375x667) and desktop that nothing overlaps.

## Done When

- One table test: default block, renamed entries, re-ranged entries; a look that is not a numeric look, or min above max, throws a `SceneError` at the call (API-04, API-05).
- A slider move changes `handle.look` and the drawn size/brightness; a `setLook` from code moves the slider (both directions).
- Labels contain no dataset words (ARCH-01); styling uses the viewer's tokens under the part's own class (API-03 CSS scan).
- The Hyades demo uses `lookSliders`; its `sizeControls.ts` shrinks to labels and ranges (or is removed), and its tests follow without changing existing fixtures' setup.
- Docs: README shelf parts section, CHANGELOG, surface lock, API reference. If `packages/astraeus-site/tools/validate/driver.mjs` reads the Hyades Sizes panel, it follows in this Task.
- Owner look recorded.

## Context Files

`packages/astraeus/src/shelf/explainer/factory.ts`, `packages/astraeus/src/shelf/explainer/View.tsx`, `packages/astraeus/src/shelf/part.ts`, `packages/astraeus/src/api/index.ts` (shelf exports), `packages/astraeus/src/api/look.ts`, `packages/astraeus-demo-hyades/src/experiences/hyades/sizeControls.ts`, `packages/astraeus-demo-hyades/src/experiences/hyades/hyadesBar.ts`, `packages/astraeus/README.md` (shelf parts heading), `packages/astraeus/CHANGELOG.md` (top section only).

## Design References

`.savepoint/Design.md` under Interfaces and Data Flow (shelf parts and looks only).

## Guardrails

ARCH-01, ARCH-03, API-01, API-02, API-03, API-04, API-05, API-06, TEST-01..04, STYLE-07.

## Implementation Plan

1. Add the factory, its input check and its view in a new `src/shelf/lookSliders/` folder, following `explainer`.
2. Bind each slider to the viewer's live look (read and write) through the existing look path.
3. Export from the front door; regenerate the lock.
4. Move the Hyades Sizes panel onto it; keep the demo a public-API consumer.
5. Tests, docs, then owner look.

## Boundaries

Only numeric looks; no new look settings; no other demo changes.

## Technical Verification

Focused gates during the build: typecheck, eslint and prettier on changed files, vitest on added/changed and covering tests, plus any `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts` and `packages/astraeus-site/tests/packageBoundaries.test.ts`. The full gate runs once per wave and at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Pending execution.

## Drift Notes

Record architecture deltas for reconciliation before the Full Check.
