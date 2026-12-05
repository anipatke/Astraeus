---
id: T-496
title: Let the Sun's glow shrink with distance
objective: O-108
status: done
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

### Done When -> evidence

| Done When | Evidence |
|---|---|
| Width formula, disc rule, fixed byte-identical | `packages/astraeus/tests/sunGlowFalloff.test.ts` "glowSizePx" table (0.1/1/10/30/300 pc x both falloffs x sizePx/minPx, undefined falloff) and the disc rule rows; existing `glowAndHooksDom.test.ts`, `sunLook.test.ts`, `sceneBodies.test.ts` pass unchanged |
| Draw and readout use one number | "is the same number in the draw and in the readout" (applyGlowLook vs bodyScreenReadouts at 0.5/10/300 pc); both call `glowSizePx` with `glowDistancePc` |
| setLook live, handle.look reads, bad values throw bad-look, no address param | `sunGlowFalloff.test.ts` "the falloff and minPx looks" (far, -1, NaN, 401, read defaults, address ignored); `look.test.ts` two new CASES rows (param null) |
| Drawer switch and slider | `developerSettingsDom.test.ts` "switches the halo to shrink with distance and sets its smallest size" |
| lookSliders builds and moves; falloff refused | `lookSliders.test.ts` two new ROWS (Sun size/minPx build; falloff refused) and "a Sun slider reads the glow and moving it sets sunGlow.minPx" |
| README, lock, CHANGELOG | README (address-table note + lookSliders example), `packages/astraeus/CHANGELOG.md` `## 0.14.3`, `api-surface.lock.json` via `npm run api:lock` (only LookRead.sunGlow signature + SunGlowLook falloff/minPx); `astraeus-site/tests/releaseBreaks.test.ts` NOT_BREAKING gains `LookRead.sunGlow` |

### Commands run

- `npm run typecheck`: clean. eslint (TS6 wrapper) and prettier on changed files: clean.
- `npx vitest run` on every `packages/*/tests` file matching bodyDraw|sceneBodies|liveLook|app/look|DeveloperSettings|lookValues|core/constants|lookInput, plus `packages/astraeus-site/tests`, `apiImports.test.ts`, `lookDrift.test.ts`: 82 files, 1098 tests passed.
- Not run: engine size measurement (`npm run build`/measure:example), browser checks.

### Files changed

src: `core/constants.ts` (KM_PER_PC), `presentation/lookValues.ts` (GLOW_FALLOFFS), `app/bodyDraw.ts` (GlowLook.falloff?/minPx?, SUN_GLOW_FALLOFF_FROM_PC, DEFAULT_GLOW_MIN_PX, recordGlowOf, glowDistancePc, glowSizePx third arg, GlowView.distancePc?, GLOW_LIMITS.minPx), `app/BodyView.tsx`, `app/sceneBodies.ts`, `app/look.ts`, `app/liveLook.ts`, `app/DeveloperSettings.tsx`, `api/look.ts`. Tests: new `sunGlowFalloff.test.ts`; added cases in `look.test.ts`, `lookSliders.test.ts`, `developerSettingsDom.test.ts`; one expected-object edit in `sceneLookReads.test.ts` (added falloff/minPx to the expected sunGlow so the new read type compiles); `releaseBreaks.test.ts`. README, CHANGELOG, api-surface.lock.json.

### Limitations

GlowLook.falloff/minPx are optional internally (existing tests build GlowLook literals and `toEqual` base glow without them); defaults are filled when read. Sun distance in pc uses the active scale policy's `linearUnitsPerKm` (0 pc, so no shrink, for a policy without one). Engine gzip headroom not measured.


## Drift Notes

Record for reconciliation before the Full Check (T-check-land step reconciles them).

- Design.md looks/Sun halo section: `sunGlow.falloff`/`minPx` (no address parameter), width formula in `glowSizePx`, pc from scale policy `linearUnitsPerKm` and `KM_PER_PC`.

Coordinator, 2026-12-06: full gate on all four steps: lint 0, typecheck 0, npm test 391 files (one expectation in sceneLookReads.test.ts "reads defaults/set values" gained falloff/minPx, missed by T-496), then 5/5 on rerun. Design reconciled from the drift notes. Marked done under the standing orchestration rule (owner: "Yes, build and publish it (Recommended)").
