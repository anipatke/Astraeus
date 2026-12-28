---
id: T-536
title: Prove sliding in a browser and write the guide
objective: O-116
status: done
check_waiver: {task: T-536, reason: 'Owner said "Works well, done and commit (Recommended)" (2026-12-28), told that this task skips its own separate review; the Full Objective Check still covers it.', actor: {role: owner, session: plan-g039-20261228}, recorded_at: '2026-12-27T21:51:04Z'}
depends_on: [{task: T-538, requires: clear}]
owner_validation: {required: true, accepted_check: C-253, accepted_by: {role: owner, session: plan-g039-20261228}}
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

Executor session plan-g039-20261228, 2026-12-28, branch o116-slide-the-view, uncommitted on 00dab588.

Per criterion:

- Scene and browser step: `synthetic-slide` (Sun, Earth, the moving Moon, 400 made-up stars up to 4,000 light-years out) and `slide` (`journey-slide.mjs`), 1280x800 mouse and keys with reduced motion, 390x844 touch with glides. Run alone: exit 0, 47 s, `docs/evidence/browser-steps-20261227T213540Z/`. It covers drags by each button and two fingers (Earth within 2 px of the pointer, a star thousands of light-years away within 3 px), slide and pinch in one gesture, clicks, the browser menu, a name tapped after a slide, turning and zooming, playback, a saved pose, the Copy view link address reopened (within 1 px), Tab, arrows, Home, the button and its fit. Broken on purpose, both red: the menu guard removed, the slide 5% short.
- README "Sliding the view", pose row and address table; API reference comments; CHANGELOG 0.15.3 (unreleased).
- Size: 1,875,128 B raw / 539,468 B gzip against 1,868,410 / 537,274 at 0.15.2. Limit raised by the owner to 1,875,500 / 539,900 ("Raise to 539,900 / 1,875,500 (Recommended)"), also in `publicBuild.test.ts`. `npm run check:pack`: pass.
- Drift notes of T-534, T-535, T-537 and T-538 are reconciled in `.savepoint/Design.md` "Sliding the view (O-116)" and the `recentre` row of `viewer-interface.md` section 2.
- Owner's try: accepted on `localhost:5490`, 2026-12-28 ("Works well, done and commit (Recommended)"). Real phone: not tried.

Commands: `npm run lint`, `npm run typecheck`, `npm run build`: exit 0. `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml`: 418 files, 6503 passed, 2 skipped. `npm run check:public-build`: exit 0, before the limit change. `npm run check:pack`: exit 0.

Changed: `packages/astraeus-site/src/main.tsx`, `src/synthetic/syntheticSlideScene.ts` (new), `tools/validate/journey-slide.mjs` (new), `driver.mjs`, `browser-steps.mjs`, `public-build-assets.mjs`, `engine-budget.mjs`, `tests/demoAbout.test.ts`, `tests/publicBuild.test.ts`, `tools/gate-limits.json` (`slide` 60 s), `docs/BROWSER_CHECKS.md`, `docs/agents/browser-policy.md`, `docs/architecture/viewer-interface.md`, `.savepoint/Design.md`, engine README and CHANGELOG.

Extra reads: `packages/astraeus-site/src/main.tsx` (how a scene is mounted), `journey-two-viewers.mjs`, `journey-group-labels.mjs` (step pattern), `harness.mjs`, `tools/owner-preview.mjs`.

Limits: Chromium with software drawing only; not Firefox, Safari, a real mouse, a real phone or a screen reader. The headless browser cannot show middle-button scrolling, so that it is stopped is proved by the event only (`slideGestures.test.ts`). The full browser tier and the packed examples were not run (the Full Check's choice).

## Drift Notes

All reconciled here; none left.
