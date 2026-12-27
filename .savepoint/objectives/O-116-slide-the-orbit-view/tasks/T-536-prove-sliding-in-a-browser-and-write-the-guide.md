---
id: T-536
title: Prove sliding in a browser and write the guide
objective: O-116
status: planned
depends_on: [{task: T-538, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g039-20261228}
---

# Prove sliding in a browser and write the guide

## Outcome

Sliding is proved in a real browser on a made-up scene, documented, and ready for the owner's look and the Full Objective Check.

## User Check

Open the demo scene on `localhost:5490` and try every control in the owner's table, near a body and far away; repeat the touch ones on a real phone.

## Done When

- A made-up scene with `panning: true`, with a moving body and points thousands of light-years away, and a browser step that slides, turns, zooms, returns and reopens a copied link, reading the scene's own readouts (no screenshots).
- README (option, controls for PC and mobile, pose, address), API reference and the top of the CHANGELOG (0.15.3) updated; behaviour with the option off stated.
- Download size measured; the limit is kept or taken to the owner with the numbers.
- `.savepoint/Design.md` and `docs/architecture/viewer-interface.md` account for every drift note of the Objective.
- Owner has tried it. A real phone was tried, or its absence is recorded.

## Context Files

`packages/astraeus-site/src/synthetic/syntheticLookOutScene.ts`, `packages/astraeus-site/tools/validate/journey-look-out.mjs`, `packages/astraeus-site/tools/validate/driver.mjs`, `packages/astraeus-site/tools/validate/browser-steps.mjs`, `docs/agents/browser-policy.md`, `docs/agents/build.md`, `packages/astraeus/README.md` under "The handle: lifecycle, time and events" and "Page address", `packages/astraeus/CHANGELOG.md` (top), `.savepoint/Design.md` under "Viewer interface".

## Design References

`.savepoint/objectives/O-116-slide-the-orbit-view/Objective.md` under "Architectural Considerations"; `.savepoint/Design.md` under "Viewer interface".

## Guardrails

ARCH-02, ARCH-03, ARCH-06, API-01..07, TEST-01..04, CODE-02, STYLE-01, STYLE-05, STYLE-07, STYLE-10.

## Implementation Plan

1. Build the scene and the browser step through the shared driver; add the step's paths to the browser policy.
2. Write the docs and measure the size.
3. Reconcile the architecture notes.
4. Start a fresh `npm run preview:owner` and ask the owner to try it.

## Boundaries

As O-116. No version bump or publishing.

## Technical Verification

`quality_gates`; the new browser step alone; `npm run check:pack`. For the Full Check, the browser policy decides the steps: at least the quick tier with `look-out`, `views`, `two-viewers` and the new step, and the packed examples (public API change).

## Technical Evidence

Pending execution.

## Drift Notes

None yet. Architecture changes are reconciled in the Objective's last Task.
