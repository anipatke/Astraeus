---
id: T-527
title: Let an app hide the bar's Info button and object list
objective: O-113
status: done
check_waiver: {task: T-527, reason: 'Owner said "Approve and orchestrate (Recommended)" (2026-12-07): standing orchestration rules waive the optional step check; the Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g037-20261207}, recorded_at: '2026-12-07T08:52:35Z'}
depends_on: [{task: T-526, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g037-20261207}
---

# Let an app hide the bar's Info button and object list

## Outcome

`mount(el, scene, { bar: { hide: ["info", "picker"] } })` and the same `bar` prop on `AstraeusScene` hide the bar's Info button and/or "Select object" picker. Unknown names are refused with a named error listing the known names (as `developerTools.hide`). Absent or `[]`: today. Also exports `KM_PER_LY` (beside `KM_PER_PC`) and `formatDistance(km, units)` from the engine entry.

## User Check

None beyond the Full Check; the owner sees it in the 0.15.1 notes.

## Done When

- Tests (red first): one table test over `[]`, `["info"]`, `["picker"]`, both, and an unknown name, on the mount and React drivers; hidden items absent from bar and Menu at 375x667 and 1280x720; the fit rule does not reserve space for them.
- `formatDistance` test: equals the text a boundarySphere shows for the same radius; `KM_PER_LY` value pinned.
- API lock additions only; README rows (mount options, constants); CHANGELOG `## 0.15.1` Added lines.

## Context Files

`packages/astraeus/src/api/mount.ts`, `packages/astraeus/src/api/developerTools.ts`, `packages/astraeus/src/api/index.ts`, `packages/astraeus/src/shell/ObjectControls.tsx`, `packages/astraeus/src/shell/bar/barEntries.tsx`, `packages/astraeus/src/shell/AstraeusShell.tsx` (props and bar input only), the React scene component's props (`grep -rn "developerTools" packages/astraeus/src/react`), `packages/astraeus/src/shelf/aidPart.ts`, `packages/astraeus/src/core/constants.ts`, `packages/astraeus/README.md` (mount options and constants rows only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface" and "Interfaces and Data Flow" (public API).

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Follow the `developerTools` path for the option and its check; filter parts in `objectControlParts`/`barEntries`; export the two helpers; tests; docs.

## Boundaries

No hiding of other bar items (camera buttons, scale, display) in this step; no label-text read.

## Technical Verification

Focused gates; check:pack; api:lock.

## Technical Evidence

### Done When -> evidence

| Done When | Evidence |
|---|---|
| Table test over `[]`, `["info"]`, `["picker"]`, both, unknown name, on mount and React drivers; absent from bar and Menu at 375 and 1280; fit rule reserves nothing | `packages/astraeus/tests/barHide.test.ts` (36 tests). Red first: with the filter in `objectControlParts` turned into a no-op, 15 tests failed; restored, all pass. Layouts via `pretendScreen({phone})` (phone puts picker/Info in the Menu drawer; the test queries the whole host so bar and Menu are both covered). Fit: ghosts are made from the parts (`barEntries` maps `objectControlParts`), so the parts test (`objectControlParts` with `hidden`) shows no picker/info part and so no ghost. Real widths 375x667 / 1280x720 not run (no browser per rules). |
| `formatDistance` equals a boundarySphere's text; `KM_PER_LY` pinned | same file: label of `edge-label` equals `L \u00b7 formatDistance(r, units)` for ly and pc; `KM_PER_LY` equals `299792.458*86400*365.25` and about 9.4607e12 |
| API lock additions only; README rows; CHANGELOG | `npm run api:lock`: adds KM_PER_LY, formatDistance, BAR_HIDEABLE, BarItemName, BarOptions; the one changed line is `AstraeusScene`'s destructured-props signature (gains `bar`). README mount row, component row and constants sentence updated. CHANGELOG Added line plus Breaking entry (`releaseBreaks.test.ts` demanded naming `AstraeusScene`) |

Error code: `bad-look`, by the `developerTools.hide` precedent (both are lists of names to leave out of the viewer); no new code added.

Commands: `npm run typecheck` clean; eslint (TS6 shim) and prettier --check on changed files clean; `npx vitest run` on barHide, releaseBreaks, barDom, developerToolsHide, developerToolsOption, apiImports, boundarySphere, distanceLine, domShell, menuPanelsInFlow, fitBar: 11 files, 180 tests pass.

SIZE: `npm run check:pack` FAILS: engine 1,866,504 B raw (limit 1,865,500, +1,004) and 536,345 B gzip (limit 536,300, +45). Not raised; reported to coordinator.

Follow-up (coordinator): apiReference api/index.html gzip was 50333 > 50200 (not raised); shortened my doc comments and README to bring it under, test passes. apiRules README-table test needed the mount row's `bar?` placed before `onChange?, address?, developerTools? })` (the test replaces that exact text); fixed in README, test untouched. Both pass with the focused set.

Files changed: src/api/barOptions.ts (new), mount.ts, AstraeusScene.tsx, index.ts, src/app/App.tsx, src/shell/AstraeusShell.tsx, src/shell/ObjectControls.tsx, tests/barHide.test.ts (new), README.md, CHANGELOG.md, api-surface.lock.json.
Extra reads: none beyond Context Files (plus tests/developerToolsHide.test.ts, tests/domSetup.ts, src/api/errors.ts as patterns).

## Drift Notes

Design "Viewer interface" gains `bar.hide` (`BarOptions`, names `info` and `picker`, refused with `bad-look`).

Coordinator, 2026-12-07: full `npm test` 411 files, 6338 passed; check:pack engine over its limit (1,866,504 / 536,345 vs 1,865,500 / 536,300; most from T-525) — owner chose "One raise after step 4 (Recommended)", measured after T-528. Status set to done under the owner's "Approve and orchestrate (Recommended)".
