---
id: T-480
objective: O-104
title: Trim the Hyades demo to C on the new API
status: planned
check_waiver: {task: T-480, reason: 'Owner said "orchestrate 104" (G-029, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o104-20261205}, recorded_at: '2026-12-04T20:55:09Z'}
depends_on: [{task: T-479, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-o104-20261205}
---

# Trim the Hyades demo to C on the new API

## Outcome

The Hyades demo (local-only, `?experience=hyades`) uses the lean `addFixedPoints` and the size look settings. Its C look is unchanged, and the defaults are 6 px / 1 px. The bar keeps Main/All, Fly to core, Fly to Earth, Sizes and Moon, and the Earth marker and the six cards stay. Removed: the A/B variants and `&variant`, the bench page and `&bench` / `&cells` / `&pose`, the scale view and `&scale`, and their tests and `tools/capture-bench.mjs`. `docs/evidence` keeps their outputs, and `BENCH.md` is removed or reduced to a note naming the commit that had the bench. `owner-preview --lan` stays.

## User Check

The owner opens `http://localhost:5490/app.html?experience=hyades` on desktop and phone. It should look as approved in O-103, with live size sliders and twinkle. The owner judges the look.

## Done When

- Code: `grep` finds no variant, bench or scale code left. Demo and site tests are green, with tests removed alongside the features. publicBuild, packageBoundaries and demoAbout stay green.
- Sizes: the demo's own slider block is replaced by the engine look settings, so the Sizes button opens the engine's controls or the demo maps onto them (state which).
- Owner validation is recorded after the look.

## Context Files

`packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts`, `hyadesBar.ts`, `sizeControls.ts`, `variantSwitch.ts`, `benchPage.ts`, `scaleCheck.ts`, `moonToggle.ts` and `packages/astraeus-demo-hyades/src/starGlow.ts`, `src/bench.ts`, `src/starMapping.ts`; `packages/astraeus-site/src/main.tsx` (the hyades entry); the T-473 and T-476 evidence in `.savepoint/objectives/O-103-hyades-renderer-comparison-to-a-review/tasks/`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`.

## Guardrails

ARCH-01, API-01, TEST-01..03, STYLE-10.

## Implementation Plan

1. Move the scene to the lean API and the look settings.
2. Remove the variant, bench and scale code and their tests.
3. Hold the owner look.

## Boundaries

No engine change. If one is needed, return REPLAN REQUIRED. The public build stays unchanged.

## Technical Verification

Demo and site tests. A check:browser step only if a browser driver step lists the removed addresses (lesson O-079).

## Technical Evidence

Pending execution.

## Drift Notes

Pending.
