---
id: T-472
objective: O-103
title: Open the Hyades scene from Earth with plain dots
status: planned
check_waiver: {task: T-472, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: [{task: T-470, requires: clear}, {task: T-471, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Open the Hyades scene from Earth with plain dots

## Outcome

On localhost:5490 (dev and local builds only), `?experience=hyades` opens the 927 members as variant A: baseline points coloured from BP−RP and sized from G, with no added effects. It opens in the Earth view toward the cluster, and visitors can orbit away. The sky is off, time is frozen at J2016.0 with `setTimeline({ none: true, at: "2016-01-01T12:00:00Z" })`, and hand-picked cards and labels are shown for γ, δ, ε, θ¹ and θ² Tau and Aldebaran (foreground, non-member) in the usual Astraeus panel.

## User Check

None at this step; the owner looks once all three variants exist.

## Done When

- A scene file under `packages/astraeus-demo-hyades/src/experiences/hyades/` uses only the front door and the experimental layer. A magnitude-to-size and colour mapping lives in one place, shared by later variants (the same exposure everywhere).
- Site registration: a dev and local entry like the made-up scenes, left out of the public build (`publicBuild`/`checkPublicBuild` tests green). If any browser step lists entries, `driver.mjs` is updated here (lesson O-079).
- Tests: the scene builds and `scene.check` passes; rendered member count is 927 and Aldebaran is excluded from it; the opening is the Earth view; the timeline is frozen at J2016.0.

## Context Files

`packages/astraeus-site/src/main.tsx` (registration, `__PUBLIC_BUILD__`), `packages/astraeus-site/src/entryChoice.ts`, `packages/astraeus-demo-showers/src/experiences/showers/showerScene.ts` (as a pattern), `packages/astraeus/src/api/scene.ts` (`setTimeline` none mode, `setViews`), `packages/astraeus/src/api/look.ts` (`sky`), `docs/agents/browser-policy.md`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`, `The sky view`, `Views of one scene`.

## Guardrails

ARCH-01, API-01, API-06, TEST-01..03.

## Implementation Plan

1. Write the scene and the shared star mapping.
2. Register it locally in the site.
3. Add the tests.

## Boundaries

No change to Sun visuals, lighting, time controls or the public build.

## Technical Verification

Site and demo tests; configured gates at handoff.

## Technical Evidence

Pending execution.

## Drift Notes

Pending.
