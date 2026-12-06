---
id: T-505
title: Download a body's picture only once its disc shows
objective: O-110
status: planned
check_waiver: {task: T-505, reason: 'Owner brief 2026-12-06 "Please plan and release an Astraeus 0.14.5 patch" with the three item choices, running O-110 like O-109: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g034-20261206}, recorded_at: '2026-12-06T01:17:01Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g034-20261206}
---

# Download a body's picture only once its disc shows

## Outcome

Outcome 3 of O-110: a body's surface picture (base or desktop variant) is requested only the first time the body is drawn as a disc (above the marker swap size the draw already uses), and kept after. Owner: "Every body, as a fix (Recommended)".

## User Check

None.

## Done When

- Mount-level test (fails on 0.14.4): a scene whose Sun stays below the marker swap size makes no request for the Sun's texture URL (spy on the texture loader / fetch); moving the camera so the disc is drawn makes exactly one request; moving away again does not drop or re-request it.
- A body drawn as a disc at open (e.g. Earth in hello-scene-like setup) requests its picture at open, and first draw / `onFirstDraw` timing for such scenes is unchanged (existing tests stay green, unchanged setups).
- The disc/marker decision is the same one the draw uses (one source, STYLE-07); while not yet loaded the body draws as it does when sub-pixel (no flash of a white or black sphere: state what is drawn in the frame the disc first appears).
- Check the site browser driver (`packages/astraeus-site/tools/validate/driver.mjs`) and site tests for any step that waits on a texture request at open; record findings (no browser run).
- README (where pictures/desktop pictures are described) and CHANGELOG `## 0.14.5` Fixed line naming the ~822 kB sun-2k.jpg saving.

## Context Files

`packages/astraeus/src/app/BodyView.tsx`, `packages/astraeus/src/app/BodyMesh.tsx`, `packages/astraeus/src/app/bodyDraw.ts` (`describeBody`, marker swap), the texture material components (find with `grep -rn "TexturedMaterial" packages/astraeus/src/app`), existing body/texture tests (`grep -rln "textureUrl\|TexturedMaterial" packages/astraeus/tests`), `packages/astraeus-site/tools/validate/driver.mjs` (grep for texture/jpg only), `packages/astraeus/README.md` (pictures paragraph only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Asset architecture (O-014)" or the narrowest heading covering body drawing.

## Guardrails

API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Track per body whether its disc has been drawn (from the existing marker-swap decision).
2. Mount the textured material only after that; before it, the existing marker/untextured path.
3. Tests, README, CHANGELOG.

## Boundaries

No change to marker size rules, data packages, or desktop picture choice; no new option.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest on added/changed and covering tests plus `grep -rl "<changed module>" packages/*/tests` hits, `apiImports.test.ts`, `lookDrift.test.ts`, the API lock test and `packages/astraeus-site/tests`. No browser runs. Full gate at the Full Objective Check (`docs/agents/verification.md`; `agent-skills/references/check-method.md`).

## Technical Evidence

Pending execution.

## Drift Notes

Record for reconciliation before the Full Check.
