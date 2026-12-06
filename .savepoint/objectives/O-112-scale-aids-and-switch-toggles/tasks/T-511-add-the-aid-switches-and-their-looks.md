---
id: T-511
title: Add the aid switches and their looks
objective: O-112
status: done
check_waiver: {task: T-511, reason: 'Owner said "Yes, build it as recommended (Recommended)" for 0.15.0 (2026-12-06), running O-112 like O-111: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T04:03:45Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Add the aid switches and their looks

## Outcome

scale-aids.md "Switch ids" and "Looks": four switch ids (closed list, labels, applies-when-added rule, start on), the look rows with params and ranges, `LOOK_STEPS` (renamed from `POINT_LOOK_STEPS`, kept exported name compatible internally), `LookRead` groups, start precedence like `milkyWay`, the `"developer"` place doc reword. The switches show nowhere until an aid of that kind exists (no aid parts yet in this step, so tests use the applies rule directly).

## User Check

None.

## Done When

- Tests: `displaySwitches` (ids, labels, applies only when an aid kind is present, start on / `on: false`), `look.test.ts` table rows + params (good/bad values per kind), `sceneLookReads` (defaults filled in), `lookSliders` accepts `distanceShells.opacity` and `floorGrid.spacing` (step 0.25), address `?shells=off&gridopacity=0.5` read with `address: true`.
- README "Page address" table rows; CHANGELOG: create `## 0.15.0` at the top with `### Breaking changes in 0.15.0` / `- None` and an Added line.
- Record `npm run measure:example` before/after in evidence (first-open cost of this step).

## Context Files

`docs/architecture/scale-aids.md` (the sections named in Outcome — the contract and file:line pointers), `packages/astraeus/src/app/displaySwitches.ts`, `packages/astraeus/src/api/switches.ts`, `packages/astraeus/src/app/look.ts`, `packages/astraeus/src/api/look.ts`, `packages/astraeus/src/app/liveLook.ts`, `packages/astraeus/src/app/App.tsx` (switch bindings only), `packages/astraeus/README.md` ("Page address" section), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Headless use and looks as settings" and "Viewer interface" (narrowest needed).

## Guardrails

API-01..07, ARCH-02, ARCH-04, TEST-01..04, STYLE-05, STYLE-07, STYLE-10.

## Implementation Plan

Follow the design note for this part; measure `npm run measure:example` at the end and record first-open bytes.

## Boundaries

Only this part; existing scenes unchanged; no new error codes; no new CSS file unless the design note says.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the REPO ROOT on added/changed and covering tests plus `grep -rl "<changed module>" packages/*/tests` hits, `apiImports.test.ts`, `lookDrift.test.ts`, `npm run api:lock` + the API lock test when public types change, and `packages/astraeus-site/tests`. No browser runs unless the Task says. Full gate at the Full Objective Check (`docs/agents/verification.md`; `agent-skills/references/check-method.md`).

## Technical Evidence

Done When -> evidence:

| Done When | Evidence |
|---|---|
| `displaySwitches`: ids, labels, applies only with an aid kind present, start on / `on: false` | `tests/displaySwitches.test.ts` "aid switches" (4 cases: nowhere without aids, labels/on/press, only present kinds with `on: false`, `setSwitches` accepts the four ids) |
| `look.test.ts` table rows + params, good/bad values | 8 new CASES rows (table-order, appended: `distanceShells.on/.opacity`, `boundarySpheres.on/.opacity`, `distanceReadout.on`, `floorGrid.on/.opacity/.spacing`); bad-value cases for `gridspacing`/`gridopacity`; start-precedence case (`aidLookOf`) |
| `sceneLookReads` defaults filled in | new case "aid looks, defaults filled in" in `tests/sceneLookReads.test.ts` |
| `lookSliders` accepts `distanceShells.opacity`, `floorGrid.spacing` (step 0.25) | new ROWS row in `tests/lookSliders.test.ts` |
| Address `?shells=off&gridopacity=0.5` with `address: true` | new test in `tests/addressDom.test.ts` (mount, reads `handle.look`) |
| README "Page address" rows; CHANGELOG `## 0.15.0` | `packages/astraeus/README.md` three rows; CHANGELOG top section with Added line, `### Breaking changes in 0.15.0` / `- None` |
| `measure:example` before/after | before 1,862,145 raw / 534,580 gzip; after 1,863,483 raw / 535,004 gzip (+1,338 raw, +424 gzip). Local is now 4 B over the 535,000 cap and ~212 B more on the publish server; cap NOT raised. |

Commands: `npm run typecheck` (clean); eslint (use-typescript6) on all changed src/tests files (clean); prettier --write on changed files; `npx vitest run` from root on tests/{addressDom,sceneLookReads,lookSliders,look,displaySwitches,lookDrift,apiImports,cameraChoices,pointsFold,pointBrightness,developerSettingsDom,fixedPointsCards}.test.ts + packages/astraeus-site/tests: all astraeus tests pass; site tests: 2 failures (below). `npm run api:lock` run (lock updated).

Files changed: src/app/look.ts (8 LOOK_FIELDS rows, `LOOK_STEPS` renamed from `POINT_LOOK_STEPS` with `"floorGrid.spacing": 0.25`, `AID_LOOK_DEFAULTS`/`AID_IDS`/`aidLookOf`), src/app/displaySwitches.ts (4 ids derived from `AID_IDS`, labels, `aids` binding, "developer" doc reword), src/app/liveLook.ts, src/app/AstraeusScene.tsx (`aidLook?` control), src/app/App.tsx (aidLook control, aids binding, state), src/api/look.ts (types, LookRead groups), src/api/index.ts (export 4 types), src/app/DeveloperDrawer.tsx and src/shelf/lookSliders/factory.ts (rename), README, CHANGELOG, api-surface.lock.json, packages/astraeus-site/tests/apiSettings.allowlist.json (8 address mappings), tests above, tests/helpers/viewerPresentation.ts (FAKE_LOOK gains `...aidLookOf({}, undefined)`, needed because `LookRead` gained required groups; no behaviour change).

Limitations / needs coordinator or owner:
1. First-open gzip 535,004 local, over the 535,000 cap (cap untouched). Needs trim or owner raise.
2. `apiRules` API-04 fails: new unitless number fields `opacity` and `spacing` (8 sites) need owner-approved `unitless` entries in `packages/astraeus-site/tests/apiTypeLint.allowlist.json` (I did not add them; approval is the owner's).
3. `apiReference` test: generated api/index.html 49,331 > 48,800 limit (was 49,067 before the type exports; limit in load-budget.mjs).
4. Added `aids?` optional in `SwitchBindings` and `aidLook?` in `SceneControls` so existing test literals stay unchanged.
5. Not run: full test, build, browser.

## Drift Notes

Design.md: add the four switch ids, the eight look rows and `AID_LOOK_DEFAULTS`/`aidLookOf` (aid looks live in `controls.aidLook`); `LOOK_STEPS` rename. Plan note: the design's `opacity`/`spacing` names trip API-04 unitless lint (owner approval needed).

Coordinator, 2026-12-06: full gate (after the coordinator repair noted in T-517) lint 0, typecheck 0, npm test 406 files / 6,318 tests twice. Design reconciled ("Viewer interface", docs/architecture/scale-aids.md as built). Marked done under the standing orchestration rule (owner: "Yes, build it as recommended (Recommended)").
