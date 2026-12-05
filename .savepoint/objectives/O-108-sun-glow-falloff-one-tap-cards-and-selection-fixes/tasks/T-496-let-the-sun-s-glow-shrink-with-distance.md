---
id: T-496
title: Let the Sun's glow shrink with distance
objective: O-108
status: planned
check_waiver: {task: T-496, reason: 'Owner said "Yes, build and publish it (Recommended)" (2026-12-06), running O-108 like O-107: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g032-20261206}, recorded_at: '2026-12-05T20:34:51Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g032-20261206}
---

# Let the Sun's glow shrink with distance

## Outcome

Opt-in looks `sunGlow.falloff: "fixed" | "distance"` (default `"fixed"`) and `sunGlow.minPx` (default 4, range 0 to 400) make the Sun's halo shrink with camera distance past 1 pc to a floor; defaults unchanged. `lookSliders` can drive the Sun's numeric looks.

## User Check

None (the owner can try the drawer's "Shrink with distance" switch on localhost:5490 at the Full Check).

## Done When

- With `"distance"`: halo width = `max(minPx, sizePx × min(1, SUN_GLOW_FALLOFF_FROM_PC ÷ camera distance to the Sun in pc))` (constant 1 pc, one named source), and still at least `scale` × projected disc diameter. With `"fixed"` (default) behaviour and `minPx` have no effect: byte-identical sizes to today.
- Table test over distances 0.1, 1, 10, 30, 300 pc × both falloffs × a few `sizePx`/`minPx`, plus the disc rule close up; `glowSizePx`'s callers (draw, `bodyScreenReadouts` glow px) use the same number.
- `setLook({ sunGlow: { falloff: "distance", minPx: 3 } })` works live; `handle.look.sunGlow` reads `falloff` and `minPx`; bad values (`falloff: "far"`, `minPx: -1`, `minPx: NaN`) throw `bad-look` naming the field. No address parameter (param null).
- Developer drawer Sun fold: a "Shrink with distance" switch and a "Smallest Sun" px slider, tested.
- `lookSliders({ id, sliders: [{ look: "sunGlow.sizePx", label: "Sun size" }, { look: "sunGlow.minPx", label: "Smallest Sun" }] })` builds and moving a slider sets the look (test); `sunGlow.falloff` is refused as not a range look.
- README: `sunGlow` look table rows for `falloff`/`minPx` and one lookSliders Sun-size example line. API lock gains only these fields. CHANGELOG `## 0.14.3` (create at top if missing, with `### Breaking changes in 0.14.3` / `- None`) Added line.

## Context Files

`packages/astraeus/src/app/bodyDraw.ts` (glow section), `packages/astraeus/src/app/look.ts`, `packages/astraeus/src/api/look.ts`, `packages/astraeus/src/api/lookInput.ts`, `packages/astraeus/src/app/liveLook.ts`, `packages/astraeus/src/app/sceneBodies.ts` (glow px), `packages/astraeus/src/app/sceneFrame.ts` (where `applyGlowLook` is called), `packages/astraeus/src/app/DeveloperSettings.tsx` (Sun fold), `packages/astraeus/src/shelf/lookSliders/factory.ts`, `packages/astraeus/tests/lookSliders.test.ts`, `packages/astraeus/README.md` (look table `sunGlow` rows and the shelf/lookSliders mention only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under the heading covering looks / the Sun halo (narrowest found by `grep -n '^#' .savepoint/Design.md`).

## Guardrails

API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Add a `choice` LOOK_FIELDS entry `["sunGlow","falloff"]` and a range `["sunGlow","minPx"]` (0..400), param null; extend `GlowLook`, `glowLookOf`, `baseGlowOf` (defaults "fixed", 4), the public look types and `handle.look` read.
2. Pass the Sun distance (scene units → pc) into `glowSizePx`; keep one function deciding the width.
3. Drawer controls; lookSliders test; README; CHANGELOG.

## Boundaries

No address parameter, no change to default output, no magnitude scale, no clusters changes.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the repo root on added/changed and covering tests, plus `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts`, `lookDrift.test.ts`, the API lock test and `packages/astraeus-site/tests`. No browser runs. The full gate runs at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Pending execution.

## Drift Notes

Record for reconciliation before the Full Check (T-check-land step reconciles them).
