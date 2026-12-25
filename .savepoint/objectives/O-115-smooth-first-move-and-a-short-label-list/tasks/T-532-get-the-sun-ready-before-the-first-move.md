---
id: T-532
title: Get the Sun ready before the first move
objective: O-115
status: done
check_waiver: {task: T-532, reason: 'Owner said "Close and save them (Recommended)" (2026-12-25), told that this closes both on the full review alone; C-250 Full Objective Check is CLEAR.', actor: {role: owner, session: plan-g038-20261225}, recorded_at: '2026-12-25T06:59:23Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g038-20261225}
---

# Get the Sun ready before the first move

## Outcome

O-115 outcome 1.

## User Check

In an app that opens looking out from the Sun, move away: no visible hitch on the first move.

## Done When

- O-115 success conditions 1 and 2 met.

## Context Files

`packages/astraeus/src/app/useBodyTexture.ts`, `packages/astraeus/src/app/BodyMesh.tsx`, `packages/astraeus/tests/bodyTextureOwnedDom.test.ts`, `packages/astraeus/CHANGELOG.md` (top).

## Design References

`.savepoint/Design.md` under "Viewer interface".

## Guardrails

API-03, ARCH-03, TEST-01..04, STYLE-05, STYLE-10.

## Implementation Plan

1. Upload the texture in a layout effect of `useBodyTexture`, so it is done in the commit that lands the picture.
2. Measure; look at the shader build only if a freeze is left that it explains.

## Boundaries

As O-115.

## Technical Verification

Focused tests red on 34e6deef and green after; `quality_gates`; `check:pack`.

## Technical Evidence

Executor session plan-g038-20261225, 2026-12-25, branch o114-tappable-stars, uncommitted on 34e6deef.

- Condition 1: `tests/bodyTextureOwnedDom.test.ts` "puts a picture on the graphics card when it lands ...": green; red on 34e6deef source.
- Condition 2: visible app copy, 8,714 tappable, 800x500, headless, no graphics card, slowed 4x, pictures in the first 600 ms of the first drag (script `docs/evidence/o114-tappable-points/first-move.mjs.txt`): before, 167 and 117 ms; after (two runs), 33 and 67, 33 and 83. The 2048x1024 `texSubImage2D` (106 to 128 ms) is gone from the drag. Start-up unchanged (1,217 to 1,246 ms before and after).
- Left: one picture of 67 to 83 ms. Two shader programs are still linked in the first move; they are the likely cause, not proven, and were left alone.
- Size: 1,868,410 / 537,273; raw limit raised by the owner to 1,868,900 ("Raise to 1,868,900 (Recommended)").
- Limits: no real graphics card or phone. A disc behind the camera now takes its graphics memory when its picture lands instead of when first seen.

## Drift Notes

Reflected in `docs/architecture/viewer-interface.md` section 4 (O-114 paragraph).
