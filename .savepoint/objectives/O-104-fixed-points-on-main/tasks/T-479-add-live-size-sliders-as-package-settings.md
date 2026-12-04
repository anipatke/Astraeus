---
id: T-479
objective: O-104
title: Add live size sliders as package settings
status: done
check_waiver: {task: T-479, reason: 'Owner said "orchestrate 104" (G-029, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o104-20261205}, recorded_at: '2026-12-04T20:55:09Z'}
depends_on: [{task: T-478, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-o104-20261205}
---

# Add live size sliders as package settings

## Outcome

A host gives each fixed point a generic per-point size weight from 0 to 1, in place of fixed px, or another generic per-point form recorded in Drift Notes with its reason. Two look settings set the px for weight 1 and weight 0: the largest and smallest point sizes. Each has a Developer-drawer slider and a page-address override, and a change applies live without rebuilding the scene. A host can also set them in code through `setLook`. This resolves I-213.

## User Check

None at this step. The owner uses the sliders in the Hyades demo at T-480.

## Done When

- `LookInput` has the two settings, with named units, ranges and defaults (API-04). They are in the one look table (`app/look.ts`) with precedence address > `setLook` > drawer > default, and the API-06 mapping test passes.
- A live change updates the drawn sizes in the next frame with no rebuild. A test proves it through the frame stage. A made-up configuration proves the generic shape (ARCH-03).
- The README look table, lock and CHANGELOG are updated.
- The size cost is measured and recorded.
- I-213 gets a `repair_attempted` history entry.

## Context Files

`packages/astraeus/src/api/look.ts`, `packages/astraeus/src/app/look.ts`, `packages/astraeus/src/api/fixedPoints.ts`, `packages/astraeus/src/app/FixedPointsView.ts`, `.savepoint/issues/I-213-star-size-sliders-as-a-package-setting.md`, `packages/astraeus-demo-hyades/src/starMapping.ts` (the demo's mapping, as the use case only).

## Design References

`.savepoint/Design.md` under `Headless use and looks as settings`.

## Guardrails

API-04, API-06, ARCH-01, ARCH-03, TEST-01..03.

## Implementation Plan

1. Decide the per-point form and the setting names, and record them in Drift Notes.
2. Add the look entries and the shader uniforms.
3. Wire the drawer sliders and the address keys, then add the tests and docs.

## Boundaries

No star words. No demo change (T-480).

## Technical Verification

Focused tests, `measure:example` and `check:pack`.

## Technical Evidence

Builder session build-t479-20261205 (orchestrated, step check waived). Stage `audit`. Owner decisions relayed by the coordinator (orchestrate-o104-20261205, 2026-12-05) after the first handoff: (1) "Add the multiplier (Recommended)": a per-set size multiplier; (2) "Fold into the step-5 raise (Recommended)": the engine cap is not touched here and `check:pack` stays red on engine gzip for T-481; (3) "Raise it by 0.5 KB (Recommended)": API reference page gzip limit 48,000 -> 48,500. The coordinator also accepted the type-only test edits listed below.

**Chosen per-point form (Drift Note 1).** `FixedPointsInput.sizeWeights` (0 to 1 per point) drawn between the looks `pointMinPx` (weight 0) and `pointMaxPx` (weight 1); `sizesPx` stays as the alternative for fixed-px sets (exactly one of the two; both or neither throws `bad-fixed-points`). Per-set `sizeScale` (number above 0, default 1) multiplies every point's size, so a layer over another set (a glow) follows the same sliders; it applies to a `sizesPx` set too (a plain multiplier). Shader: `gl_PointSize = size * (uSize.x + uSize.y * pointSize)`, `uSize` = sizeScale x (min, max - min) for a weighted set, sizeScale x (0, 1) for a px set, written by `FixedPointsView.place` from the live controls each frame; a change asks for one frame (`state.steps`).

**Setting names.** `LookInput.pointMaxPx` / `pointMinPx` (CSS px, 0 to 32, defaults 6 and 1, no star words), `LookRead` the same, address `pointmax` / `pointmin`, drawer sliders "Largest point (px)" / "Smallest point (px)" (Camera and view fold, only when the scene has fixed points; step 0.25). Mirrors `markerSwapRadiusPx`: one look table entry each (`app/look.ts`), `pointPxOf` resolver shared by `lookReadOf`, `lookReadFrom`, `applyLook`, the initial controls and the view; App keeps the drawer state and sets it in the host `setLook` path, and the visitor-change publish effect lists it.

### Done When -> evidence

| Done When | Evidence |
|---|---|
| `LookInput` has the two settings with units, ranges, defaults (API-04); in the one look table with address > setLook > drawer > default; API-06 mapping test passes | `src/api/look.ts` (`pointMaxPx`, `pointMinPx`, "Px ... 0 to 32. Default 6/1"); `src/app/look.ts` `LOOK_FIELDS` entries with params `pointmax`/`pointmin`; `tests/look.test.ts` two new CASES (default, setLook, address over it) pass; `astraeus-site/tests/apiRules.test.ts` "settings mapping (API-06)" passes after mapping `pointmax`/`pointmin` to `LookInput.pointMaxPx`/`pointMinPx` in `apiSettings.allowlist.json` `public`; API-04 type lint passes with the owner-approved `sizeScale` `unitless` entry in `apiTypeLint.allowlist.json` |
| Live change updates drawn sizes next frame, no rebuild, proven through the frame stage; made-up configuration (ARCH-03) | `tests/fixedPointsSizes.test.ts` (new, 11 tests): made-up weighted set, a `sizeScale: 5` layer over it and a px set; `placeFixedPoints` writes `uSize` [1, 5], radii 3 / 15 / 1.5 at defaults; after `pointMaxPx: 10, pointMinPx: 2` on the controls the next `placeFixedPoints` asks two frames (the weighted sets only), `uSize` [2, 8], radii 5 / 25 / 1.5, the same view objects; `applyLook` -> controls -> `lookReadOf` carries the values; call checks (neither/both forms, weight >1, <0, text, too few, sizeScale 0 or text) throw `bad-fixed-points`; weights copied once and sizeScale kept |
| README look table, lock and CHANGELOG updated | README: addFixedPoints row (`sizesPx?, sizeWeights?, sizeScale?` and the looks), setLook row ("fixed-point sizes"), page-address table row `pointmax`, `pointmin`; `api-surface.lock.json` regenerated (`npm run api:lock`); CHANGELOG 0.14.0 "Added (O-104 T-479, I-213)" entry with the measured sizes; `fixedPointsCards.test.ts` README-fields test, apiSurface, releaseBreaks pass |
| Size cost measured and recorded | `npm run measure:example` (final): first download **1,854,690 raw / 531,993 gzip** (T-478: 1,854,133 / 531,738; **+557 raw, +255 gzip**). Branch cap 1,854,800 / 531,820: raw under by 110, gzip over by 173: left red for T-481 by owner decision. On demand: FixedPointsView 3,695 / 1,806, DeveloperDrawer 25,256 / 7,963. API reference page: **48,105 B gzip**, 217,763 raw (47,941 gzip before; +164) under the raised 48,500 limit (`packages/astraeus-site/tools/validate/load-budget.mjs`, comment quotes the owner) |
| I-213 `repair_attempted` history entry | Two entries appended to `.savepoint/issues/I-213-star-size-sliders-as-a-package-setting.md` (first handoff, then the multiplier and budget decisions); `savepoint resume` loads |

### Commands run (final)

- `npm run typecheck`: clean.
- eslint (`node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js` on the 18 changed .ts/.tsx/.mjs files): clean. `npx prettier --check` on those plus README and the two allowlists: clean.
- `npx vitest run` on 141 focused files: every test file under `packages/*/tests` that imports `api/look`, `app/look`, `api/fixedPoints`, `FixedPointsView`, `liveLook`, `AstraeusScene`, `DeveloperDrawer`, `experienceDefinition`, `sceneFrame` or `app/App`, plus `apiImports`, site `packageBoundaries`, `apiSurface`, `apiRules`, `apiReference`, `releaseBreaks`, all `astraeus-demo-hyades/tests/*.test.ts`, all `fixedPoints*.test.ts`, `skyLooks`. Result: **141 files passed; 2,354 tests passed, 1 skipped, 0 failed**.
- `npm run measure:example`: numbers above.
- `npm run check:pack`: **FAIL (1 problem), by owner decision**: "the plain example's first download is 531993 bytes gzipped, over the engine limit of 531820"; raw 1,854,690 within 1,854,800. For T-481.
- `npm run api:lock`: lock rewritten.

### Files changed

- Engine: `packages/astraeus/src/api/look.ts`, `src/api/fixedPoints.ts`, `src/app/look.ts`, `src/app/liveLook.ts`, `src/app/App.tsx`, `src/app/AstraeusScene.tsx` (SceneControls fields), `src/app/DeveloperDrawer.tsx`, `src/app/FixedPointsView.ts`, `src/app/experienceDefinition.ts` (layer type), `src/app/sceneFrame.ts` (stage 5c passes the controls).
- Docs, lock and budgets: `packages/astraeus/README.md`, `packages/astraeus/CHANGELOG.md`, `packages/astraeus/api-surface.lock.json`, `packages/astraeus-site/tests/apiSettings.allowlist.json` (`public` gains `pointmax`, `pointmin`), `packages/astraeus-site/tests/apiTypeLint.allowlist.json` (`unitless` gains `sizeScale`, owner-approved), `packages/astraeus-site/tools/validate/load-budget.mjs` (api/index.html gzip 48,000 -> 48,500, owner quote).
- Tests (new): `packages/astraeus/tests/fixedPointsSizes.test.ts`; new cases in `packages/astraeus/tests/look.test.ts` (two CASES, one import).
- Tests (type-only adaptation, accepted by the coordinator; setup, inputs and expected values unchanged): `packages/astraeus/tests/helpers/viewerPresentation.ts` (`FAKE_LOOK` gains `pointMaxPx: 6, pointMinPx: 1` so it satisfies `LookRead`); demo `packages/astraeus-demo-hyades/tests/hyadesScale.test.ts`, `hyadesScene.test.ts`, `hyadesSizesAndEarth.test.ts`, `hyadesVariants.test.ts`: a non-null `!` after each read of `.sizesPx` (now optional in `FixedPointsInput`), 20 sites.
- Demo source: no change (T-480).
- Issue: `.savepoint/issues/I-213-star-size-sliders-as-a-package-setting.md` (history appended).

### Reads

Context Files read. Extra reads, each for the sibling-setting pattern or the wiring the plan names: `src/app/liveLook.ts` (whole, live look path), `src/app/App.tsx` (initial controls ~L290-350, drawer state ~L540-560, setLook/publish/drawer props ~L980-1070), `src/app/DeveloperDrawer.tsx` (props and camera fold ~L1-330), `src/app/sceneFrame.ts` (stages 2b/5c ~L255-300), `src/app/AstraeusScene.tsx` (SceneControls ~L95-235), `src/app/experienceDefinition.ts` (FixedPointsLayer), `packages/astraeus/README.md` (sections "Sky, camera, looks and views" and "Page address"), CHANGELOG top section, `tools/api-rules.mjs` (unit rule ~L15-30), `packages/astraeus-site/tests/apiTypeLint.allowlist.json` (head), `apiSettings.allowlist.json` (head), `packages/astraeus-site/tools/validate/load-budget.mjs` (api/index.html entry), `packages/astraeus-site/tests/apiReference.test.ts` (head, page measure), tests `look.test.ts`, `fixedPoints.test.ts`, `sceneFrame.test.ts` (fixed-point stages), `storyPanelClose.test.ts` (applyLook pattern), `helpers/frameContext.ts`, T-480 Task and O-104 Objective (scope), `agent-skills/references/issue-capture.md` (History).

### Limitations

- Not run in a browser: the drawer sliders and the visible size change (owner looks at T-480; no browser runs per builder rules).
- `check:pack` red on engine gzip (+173 over the branch cap) by owner decision, for T-481.
- The full `npm test` / `npm run lint` were not run (coordinator's wave gate).

## Drift Notes

1. **Per-point form: `sizeWeights` alongside `sizesPx`, not in place of it.** Reason: fixed-px sets are a real generic need (markers, rulers, the Hyades Earth marker) that should not move with the point-size sliders, and removing `sizesPx` would have forced value changes in about ten existing test fixtures (builder rule 5). Exactly one of the two is given. Design.md "Headless use and looks as settings" (and the fixed-points architecture note) should record the two forms and that only weighted sets follow `pointMaxPx`/`pointMinPx`; deferred to T-481's Design reconciliation.
2. **Per-set `sizeScale` (owner: "Add the multiplier (Recommended)").** A set's points are drawn `sizeScale` times their size (default 1), for a weighted or a px set, so a glow or halo layer over another weighted set follows the sliders (T-480 can give the C halo `sizeScale: 5` and the spikes `5 * 1.8` with the core's weights). It is a unitless field, approved by the owner as an API-04 `unitless` entry. Design.md should mention it with Note 1 (T-481).
3. **Budgets.** Engine first download 531,993 gzip vs the branch cap 531,820 (+173), left red for T-481 by owner decision ("Fold into the step-5 raise"). API reference page limit raised to 48,500 gzip by the owner ("Raise it by 0.5 KB"); measured 48,105.

Coordinator wave gate (orchestrate-o104-20261205): `npm run typecheck && npm run lint && npm test` exit 0; 379 files, 5970 passed, 2 skipped. `check:pack` stays red on engine gzip (531,993 > 531,820) by owner decision "Fold into the step-5 raise (Recommended)" (2026-12-05), settled at T-481. Owner decisions this step: "Add the multiplier (Recommended)" (sizeScale, unitless entry); "Raise it by 0.5 KB (Recommended)" (apiReference gzip cap 48,000 → 48,500). Marked done by the coordinator under the owner's "orchestrate 104".
