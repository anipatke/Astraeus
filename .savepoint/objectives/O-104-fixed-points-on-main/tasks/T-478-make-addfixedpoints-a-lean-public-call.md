---
id: T-478
objective: O-104
title: Make addFixedPoints a lean public call
status: done
check_waiver: {task: T-478, reason: 'Owner said "orchestrate 104" (G-029, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o104-20261205}, recorded_at: '2026-12-04T20:55:09Z'}
depends_on: [{task: T-477, requires: clear}]
owner_validation: {required: false}
planned_by: {role: planner, session: plan-o104-20261205}
---

# Make addFixedPoints a lean public call

## Outcome

`scene.addFixedPoints` is a documented public call that is no longer marked experimental, with the input set in O-104 Success Condition 2:
- Selectable points take the body-set member card fields.
- The extra array copy is gone.
- `PickFrame.bodySetViews` is renamed for what it holds.
- The copied `TRACK_LAYER` and EQJ swap become leaf imports, provided a re-measure shows no size cost. The O-103 measurement that argued against this also pulled in the non-leaf `TrackedBodyView`.

Twinkle (`flicker`) stays, with an idle rule: an otherwise still scene does not draw at full rate indefinitely.

## User Check

None at this step. The owner sees twinkle in the Hyades demo at T-480.

## Done When

- Card fields: a made-up contract test shows `facts`, `knownLimitations` and `provenance` on a fixed point's card, matching a body-set member's card (ARCH-03).
- Twinkle idle rule: choose it by measuring frames drawn per second for an otherwise still scene with `flicker`, before and after. Candidates are a reduced twinkle rate, pausing when the camera, clock and input are still, and pausing when the tab is hidden. Record the numbers and the choice in Drift Notes. A node test covers the rule through the draw decision (`decideDraw`). Reduced motion still turns it off.
- README: an `addFixedPoints` section within the README's API tables, checked against the types (API-07). The API lock and CHANGELOG are updated, and "experimental" is removed.
- The size of the leaf-import change is recorded. Without it, the copy is kept with the reason.
- `fixedPoints.test.ts` and the must-stay-unchanged suites listed in T-470's evidence stay green. Also green: apiImports, packageBoundaries, api surface, rules and reference, allowlistGrowth, releaseBreaks, sceneInputCopies and viewDisposal.

## Context Files

`packages/astraeus/src/api/fixedPoints.ts`, `packages/astraeus/src/app/FixedPointsView.ts`, `packages/astraeus/src/app/sceneFrame.ts` (stages 2b, 5c and the draw rule), `packages/astraeus/src/app/sceneTargets.ts`, `packages/astraeus/src/api/bodySetInput.ts` (member card fields); `packages/astraeus/README.md` (the API section for scene calls, by heading); the T-470 Drift Notes in `.savepoint/objectives/O-103-hyades-renderer-comparison-to-a-review/tasks/`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`, `A lighter frame loop (O-087)`, `Size budgets are split`.

## Guardrails

ARCH-01..06, API-01..07, CODE-02, TEST-01..03, STYLE-07.

## Implementation Plan

1. Align the selectable input with the body-set member card fields, sharing T-477's checks.
2. Remove the double copy, rename the pick field, and re-measure the leaf imports.
3. Design and measure the twinkle idle rule, then test it.
4. Update the README, lock and CHANGELOG.

## Boundaries

No size settings (T-479). No change to existing paths beyond the rename. No label overrides or stats.

## Technical Verification

Focused tests. Then `measure:example` and `check:pack` against the branch cap, and `check:public-build`.

## Technical Evidence

Builder session 2026-12-05 (orchestrated, step check waived; branch o103-hyades-renderer-spike, no commit).

Extra reads (beyond Context Files; targeted, logged here): `src/app/renderCoordinates.ts` and `src/app/TrackedBodyView.ts` (the copied `TRACK_LAYER` and EQJ swap), `src/api/bodySetChecks.ts` and `src/api/inputChecks.ts` (member card check, T-477 helpers), `src/app/scenePicking.ts` (`PickFrame`), `src/api/frozenCopy.ts` and `src/api/scene.ts` `addFixedPoints` (the array copies), `src/app/experienceDefinition.ts` `FixedPointsLayer`, `src/app/skyFigures.ts` `prefersReducedMotion`; tests `fixedPoints`, `sceneFrame` (stage 8 and fixed-point stages), `sceneInputCopies` (row mechanism), `helpers/frameContext.ts`; `packages/astraeus-site/tests/apiRules.test.ts` "README API tables (API-07)" and `apiReference.test.ts` (page budget); `tools/api-surface.mjs` header and `tools/api-rules.mjs` `readmeApiBreaks`; `packages/astraeus/CHANGELOG.md` top section; README `## The public API` / `### Bodies and paths`. Design.md sections were not read (no architecture question arose; see Drift Notes).

### What changed

- Card fields: `FixedPointInput` now `extends Pick<BodySetMemberInput, "description" | "facts" | "knownLimitations" | "provenance">` (one source for the card types). The facts/known-limits check moved out of `checkMemberCard` into an exported `cardFault` in `api/bodySetChecks.ts`, used by body-set members and selectable fixed points (same messages; body-set errors unchanged). A point's own `provenance` must be an object; its card shows `facts`, `knownLimitations` and `provenance ?? set provenance`.
- One copy: `scene.addFixedPoints` no longer `frozenCopy`s the whole input before the plan; `FixedPointsPlan.add` copies the three number lists once into typed arrays and `frozenCopy`s the rest (as `addBodySet` does through its plan). `FixedPointsView` uses `layer.sizesPx` directly instead of `Float32Array.from` (third copy gone).
- Rename: `PickFrame.bodySetViews` -> `PickFrame.pointSets` (it holds body sets and fixed-point sets). `SceneTargets.bodySetViews` is unchanged (it holds only body sets).
- Leaf imports: `TRACK_LAYER` now lives in the leaf `app/renderCoordinates.ts` (re-exported from `TrackedBodyView` so its nine importers are untouched); `FixedPointsView` imports `TRACK_LAYER` and `eqjToRenderVector` from there.
- Twinkle idle rule: `FixedPointsView.place` reports a change on a rewrite, a change of wobble amount, or a wobble step at most `TWINKLE_STEPS_PER_SECOND` (12). Stage 5c bumps a new `FrameState.steps` (not `wakes`); `readDrawInputs` turns it into `DrawInputs.stepped`, and `shouldDrawFrame` draws a stepped frame without restarting the idle grace. Reduced motion sets the amount to 0, so no steps.
- Not experimental: `@experimental` removed from `addFixedPoints`; `experimental` removed from the type docs and the `bad-fixed-points` code doc; README error table regenerated (`npm run api:errors`); README row `scene.addFixedPoints(set)` in "Bodies and paths"; API lock regenerated (`npm run api:lock`: `FixedPointInput` gains facts, knownLimitations, provenance; error-code doc text); CHANGELOG top section updated.
- `sizesPx` untouched (T-479).

### Done When -> evidence

| Done When | Evidence |
|---|---|
| Card fields: made-up contract test shows facts, knownLimitations, provenance on a fixed point's card matching a body-set member's (ARCH-03) | `tests/fixedPointsCards.test.ts` "shows facts, knownLimitations and its own provenance, matching a body-set member's card from the same words" (both cards equal the same words) and "without card words of its own ... keeps the set's provenance"; one table across both kinds: 3 bad-card rows refused by `addFixedPoints` (`bad-fixed-points`) and `addBodySet` (`bad-body-set`) with the same message tail; non-object point provenance throws. 7/7 pass. |
| Twinkle idle rule measured, chosen, node-tested through `decideDraw`; reduced motion still off | `tests/fixedPointsTwinkle.test.ts` (4 cases, through `placeFixedPoints` + `decideDraw` on a 60 Hz loop): still scene with flicker 60 frames drawn/s before (old code, same test) -> 12/s after; moving camera 60/s; no flicker 0/s; reduced motion 0/s; `shouldDrawFrame({ stepped: true, quietFrames: 999 })` draws. `sceneFrame.test.ts` stage 5c case updated to the step rule. Choice in Drift Notes. |
| README section checked against the types (API-07); lock and CHANGELOG updated; "experimental" removed | README row `scene.addFixedPoints(set)`; `tests/fixedPointsCards.test.ts` "lists every FixedPointsInput and FixedPointInput field, and no other" compares the row's two field lists with the lock; `apiSurface`, `apiRules` (error table, README tables), `apiReference`, `releaseBreaks` green; `grep -rni experimental` on fixed-point code: none. |
| Size of the leaf-import change recorded | Leaf imports alone: first-open 1,853,685 / 531,624 -> 1,853,663 / 531,600 (-22 raw, -24 gzip). Kept. |
| fixedPoints and T-470's unchanged suites green; apiImports, packageBoundaries, api surface, rules and reference, allowlistGrowth, releaseBreaks, sceneInputCopies, viewDisposal green | Focused run below: 109 files / 1,912 tests pass; T-470 regression set (group*, logDepth, sky*, *oints*, bodySet*, lookOut, sceneTargets, sceneHooksDom, publicBuild) 25 files / 404 tests pass. |

### Commands run

- `npm run typecheck`: pass.
- `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js` on the 16 changed/added .ts files: clean. `npx prettier --check` on them plus README, CHANGELOG, lock: clean.
- `npx vitest run` over 109 files: every test file under `packages/*/tests` that imports a changed module (`api/bodySetChecks|errors|fixedPoints|scene`, `app/FixedPointsView|TrackedBodyView|renderCoordinates|sceneFrame|scenePicking`), plus apiImports, packageBoundaries, apiSurface, apiRules, apiReference, allowlistGrowth, releaseBreaks, sceneInputCopies, viewDisposal, fixedPoints, fixedPointsListed, fixedPointsCards, fixedPointsTwinkle, scenePicking, groupSetSelection, hostLabelsTap, bodySet and all `packages/astraeus-demo-hyades/tests/*.test.ts`: 109 passed, 1,912 tests passed. (First run: `apiReference` page budget red at 48,039 B gzip > 48,000; new doc text trimmed; page now 216,821 raw / 47,941 gzip.)
- T-470 regression set (25 files, 404 tests): pass.
- `npm run measure:example`: first-open 1,854,133 raw / 531,738 gzip (T-477: 1,853,685 / 531,624; +448 / +114). `FixedPointsView` lazy chunk 3,421 / 1,672 (was 3,362 / 1,640).
- `npm run check:pack`: pass (engine budget 1,854,133 / 531,738 within the branch cap 1,854,800 / 531,820).
- `npm run check:public-build`: pass (evidence `docs/evidence/public-build-20261204T210842Z`).

### Files changed

`packages/astraeus/src/api/{bodySetChecks,errors,fixedPoints,scene}.ts`, `packages/astraeus/src/app/{FixedPointsView,TrackedBodyView,renderCoordinates,sceneFrame,scenePicking}.ts`, `packages/astraeus/{README.md,CHANGELOG.md,api-surface.lock.json}`; tests added `packages/astraeus/tests/fixedPointsCards.test.ts`, `fixedPointsTwinkle.test.ts`; tests edited `sceneFrame.test.ts` (stage 5c case: assertions moved from `wakes` to `steps` and the wobble's second 16 ms frame no longer asks for a draw, the behaviour this Task changes; one frame at 1/12 s added), and the `PickFrame` key rename `bodySetViews` -> `pointSets` in `fixedPoints`, `scenePicking`, `groupSetSelection`, `hostLabelsTap` tests (key only; values and setups unchanged). Hyades demo untouched (compiles and its tests pass).

### Limitations

- Twinkle numbers are node-level (frame stages + draw rule on a simulated 60 Hz loop); no browser run. A hidden tab already stops `requestAnimationFrame`, so it was not added as a separate rule.
- Existing test edits listed above go beyond "new cases only": the rename and the changed twinkle behaviour required them.
- The API reference page is 59 B gzip under its 48,000 B cap; T-479's look-setting docs will likely cross it.

## Drift Notes

For Design.md (reconcile before the Full Check; `Core layers and demos`, `A lighter frame loop (O-087)`, `Size budgets are split`):
- Twinkle idle rule (`A lighter frame loop`). Measured on a still scene with `flicker` at a 60 Hz loop: 60 frames drawn per second before, 12 after. Candidates: (a) reduced twinkle rate, chosen: the wobble asks for a frame at most `TWINKLE_STEPS_PER_SECOND` = 12 times a second; a frame drawn for any other reason shows the current phase, so motion stays smooth whenever the scene moves. (b) pausing when camera, clock and input are still: 0/s, but the twinkle then freezes in exactly the still scene it exists for; rejected. (c) pausing when the tab is hidden: browsers already stop `requestAnimationFrame` there, so it adds nothing. Mechanism: the draw rule gains a second signal beside `wakes`, `FrameState.steps` -> `DrawInputs.stepped`, which draws that one frame without restarting the 30-frame idle grace (a wake would restart it and keep a 12 Hz step drawing every frame). Reduced motion: amount 0, no steps.
- `PickFrame.bodySetViews` is now `PickFrame.pointSets` (body sets and fixed-point sets).
- `TRACK_LAYER` is defined in the leaf `app/renderCoordinates.ts` (re-exported by `TrackedBodyView`); the lazy `FixedPointsView` imports it and `eqjToRenderVector` from there. The O-103 copy note is resolved: the leaf import costs nothing (-22 raw, -24 gzip).
- Card fields: `FixedPointInput` takes a body-set member's card fields by `Pick<BodySetMemberInput, ...>`; the facts/known-limits check is `cardFault` in `api/bodySetChecks.ts`, shared by both calls.
- `FixedPointsPlan.add` makes the scene's one copy itself (typed arrays for the number lists, `frozenCopy` for the rest), like `BodySetPlan.add`; `scene.addFixedPoints` no longer pre-copies.
- Size: first-open 1,854,133 / 531,738 after this step (+448 / +114 over T-477), inside the branch cap; the API reference page is at 47,941 / 48,000 B gzip, so T-479 will need room there (owner decision; not raised here).

Coordinator wave gate (orchestrate-o104-20261205): `npm run typecheck && npm run lint && npm test` exit 0; 378 files, 5957 passed, 2 skipped. Coordinator reviewed the existing-test edits: the four `PickFrame` fixtures change only the renamed key (values unchanged), and `sceneFrame.test.ts` 5c keeps its setup with expectations moved from `wakes` to `steps` for the planned twinkle idle rule (Success Condition 4); accepted. Marked done by the coordinator under the owner's "orchestrate 104". Objective set to in_progress.
