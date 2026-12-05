---
id: T-490
title: Fetch the sky star file only when the sky is shown
objective: O-106
status: done
check_waiver: {task: T-490, reason: 'Owner said "Orchestrate 0106" (2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o106-20261205}, recorded_at: '2026-12-05T08:36:16Z'}
depends_on: []
lane: engine
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g030-20261205}
---

# Fetch the sky star file only when the sky is shown

## Outcome

`hyg-v42-naked-eye.json` (about 141 kB gzip) is fetched the first time the sky is shown, not when the sky view is built. A scene that opens with `skyVisible: false` and never shows its sky never fetches it; showing the sky later (setLook or the drawer) fetches it once and the stars appear.

## User Check

None.

## Done When

- Test: a scene built with the sky hidden makes no request for the star file; `setLook({ skyVisible: true })` makes exactly one, and `canvas.dataset.skyStars` reports the count afterwards.
- A scene that opens with the sky shown behaves as in 0.14.0 (existing sky tests unchanged).
- Two viewers keep their own state (API-03); the module-level request cache still dedupes the fetch.
- CHANGELOG line (behaviour only, no new name).

## Context Files

`packages/astraeus/src/assets/sky.ts` (`loadStarCatalogue`), `packages/astraeus/src/app/sceneHooks.ts` (`useSkyStars`, the `skyView` memo), `packages/astraeus/src/app/sceneFrame.ts` (sky visibility lines), `packages/astraeus/CHANGELOG.md` (top section only).

## Design References

`.savepoint/Design.md` under Interfaces and Data Flow (sky only).

## Guardrails

API-03, ARCH-02, TEST-01..04, STYLE-10.

## Implementation Plan

1. Pass the live sky visibility to the star loading hook and start the load only on the first visible frame or control change.
2. Tests and CHANGELOG.

## Boundaries

No change to the star file, its parse, or the Milky Way picture loading.

## Technical Verification

Focused gates during the build: typecheck, eslint and prettier on changed files, vitest on added/changed and covering tests, plus any `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts` and `packages/astraeus-site/tests/packageBoundaries.test.ts`. The full gate runs once per wave and at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Built: `SkyView.setStarLoader/requestStars` (one-shot), `useSkyStars(canvas, skyView, shownAtStart = true)` registers the loader and fetches at once only when the sky opens shown, new stage `requestSkyStars` (4a) in `sceneFrame.ts` called in `runFrame` after `publishCanvasReadouts`: one boolean check per frame, asks a hidden-but-live sky for stars on the first frame `controls.skyVisible !== false`. `AstraeusScene.tsx` passes `controls.skyVisible !== false`. The module-level request cache in `loadStarCatalogue` is untouched.

Per criterion:
- Hidden sky no request / setLook shows -> exactly one, `skyStars` count: `sceneHooksDom.test.ts` new case (live hidden sky, no load, `skyStars` "0", two `requestStars` -> one load, "1"); `sceneFrame.test.ts` new `requestSkyStars` case (false: no call; true/undefined: call). Passed. The frame-to-setLook path itself is covered by the stage test plus the hook test, not one end-to-end test.
- Opens shown as in 0.14.0: existing sky tests unchanged and pass (default `shownAtStart = true` keeps existing two-arg calls).
- Two viewers: twoViewers.test.ts passes; the loader is per SkyView, cache stays module-level.
- CHANGELOG line added under `## 0.14.1`.

Commands (all passed): `npm run typecheck`; prettier --check on changed files; eslint (use-typescript6) on changed ts/tsx (one react-hooks/exhaustive-deps finding fixed with a reasoned disable comment, as elsewhere in the file); vitest on sceneHooksDom, sceneFrame, sky, skyPicture, skyTrace, skyLooks, twoViewers, apiImports, lookDrift, viewDisposal, sceneViewsDisposalDom, lifecycle, firstDraw plus packages/astraeus-site/tests (60 files, 886 tests); rerun of the core set after the CHANGELOG (52 files, 674 tests).

Limitations: no browser run; the full gate is not run (per wave / Full Check). No size limit or allowlist changed.

Files read beyond Context Files: `packages/astraeus/src/app/SkyView.ts` (host of the one-shot request, mirrors `requestPicture`), `packages/astraeus/src/app/sceneSky.ts` (existing per-frame sky update), tests `sceneHooksDom.test.ts`/`sceneFrame.test.ts` (placing new cases).

## Drift Notes

Record architecture deltas for reconciliation before the Full Check.

- Design.md (Interfaces and Data Flow, sky): star catalogue loading is now lazy, started on the sky's first shown frame by frame stage 4a `requestSkyStars` through `SkyView.requestStars`; a sky that opens shown still fetches on mount. Architectural (new frame stage); to be reflected in Design.md at reconciliation.

Coordinator, 2026-12-05: full gate passed (lint 0, typecheck 0, npm test 387 files / 6,016 tests). Marked done under the standing orchestration rule (owner: "Orchestrate 0106").
