---
id: T-505
title: Download a body's picture only once its disc shows
objective: O-110
status: done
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

Design: the marker rule's own decision (`drawsAsMarker` in `swapSmallBodiesToMarkers`, now run for every body with a group, the Sun included) calls `refs.onDisc(id)` for each body drawn as a disc. `useBodyRefs` latches it once per body (a Set in a ref; state changes once per body, not per frame) into `discs`. `SceneBody` passes `pictureWanted` to `BodyView`, which gives `BodyMesh` the texture URL only then (default true, so existing BodyView tests are unchanged). `BodyMesh` wraps `TexturedMaterial`/`UnlitTexturedMaterial` in a local `Suspense` whose fallback is the flat material, so a late picture never suspends the shell boundary or blanks the scene.

Done When -> evidence:

| Done When | Evidence |
|---|---|
| No request while the Sun stays below swap size; one on disc; kept after | `tests/pictureOnDisc.test.ts` "reports a body without a stand-in dot (the Sun) as a disc only when it clears the swap size" (no `onDisc` at huge swap size, reported at 0) and "BodyView picture" (no URL until `pictureWanted`). The latch (once, never dropped) is in `useBodyRefs`; there is no un-latch path. A full mount with a fetch spy was not written (needs WebGL). |
| Disc at open loads at open; first draw unchanged | Superseded by the Repair section below (the first build's deviation, a flat first frame and an early `onFirstDraw`, is fixed): `tests/openingPictures.test.ts`; existing firstDraw, sceneFrame, lifecycle, bodyViewDom, sceneHooksDom tests green with unchanged setups. |
| One source for disc/marker; state what is drawn before load | Same `drawsAsMarker(radiusPx, marker)` call in `sceneBodies.ts` feeds both the swap and `onDisc`. Before the picture arrives the body draws as `FlatMaterial` (sphere) or unlit `meshBasicMaterial` in the record colour (Sun), i.e. the colour it shows as a glow/marker; no white or black sphere. |
| Driver / site tests | `grep -n "jpg\|texture" packages/astraeus-site/tools/validate/driver.mjs packages/astraeus-site/tests/loadingCoverChain.test.ts` found nothing: no step waits on a texture request at open. Site tests green. |
| README + CHANGELOG | README `desktop` row (look parameters table) gained one clause; CHANGELOG `## 0.14.5` Fixed (T-505) names the ~822 kB sun-2k.jpg. |

Commands (repo root): `npm run typecheck` clean; eslint (use-typescript6) on the changed src and new test files clean; prettier --check clean after one `--write` on BodyView.tsx; `npx vitest run` over pictureOnDisc, sceneBodies, bodyViewDom, bodyViewDisposalDom, bodyTextureOwnedDom, firstDraw, sceneHooksDom, sunGlowFalloff, viewerPictures, ownedPictures, glowAndHooksDom, bodyMarkers, viewDisposal, lifecycle, apiImports, lookDrift, noWebgl, twoViewers and packages/astraeus-site/tests: 65 files, 823 tests passed. (Run from packages/astraeus the same files fail with no-webgl; from the root they pass.)

Files changed: packages/astraeus/src/app/{sceneBodies.ts, sceneContentsHooks.ts, AstraeusScene.tsx, BodyView.tsx, BodyMesh.tsx}, packages/astraeus/tests/pictureOnDisc.test.ts (new), packages/astraeus/README.md, packages/astraeus/CHANGELOG.md. No bundle-size measurement taken (small addition: one latch, one prop, two Suspense wrappers).

Limitations (first build): no real-fetch mount test. The first-draw deviation is repaired below.

### Repair (2026-12-06): opening discs hold up the first draw again

Defect: with the first build, a body that is a disc on the opening frame (Earth in hello-scene, the planets demo) drew its first frame flat, and `onFirstDraw` (so a host's loading cover) no longer waited for its picture.

Design chosen: option (b), the first draw waits while any picture asked for by the opening disc pass is still loading. Option (a), mounting the opening discs' surfaces under the Canvas's own Suspense, was rejected: the disc set is only known after frame 1, so that would re-suspend an already shown scene, and React Three Fiber's Canvas forwards its root suspension (its `Block`) into the DOM tree, which has no Suspense boundary above the canvas; the whole viewer, panels included, could blank or throw.

How (one counter on the frame state, no new option):
- `FrameState.picturesLoading` (sceneFrame.ts): pictures asked for and still loading.
- `useBodyRefs(runtime, loads?)` (sceneContentsHooks.ts): the disc latch adds 1 synchronously, in the same frame as the marker rule's decision; a layout effect takes it back off when the latched discs are rendered (same commit as the surfaces that now ask for pictures). An unmount resets it to 0, so a scene that leaves early does not keep waiting.
- `BodyMesh` (BodyMesh.tsx): the local Suspense fallback is wrapped in `Loading`, which reads `PictureLoads` (a context with the frame state, provided by `SceneContents` around the bodies) and counts itself while mounted; when the picture lands it un-counts and bumps `wakes` (so the swap is drawn, also for later discs). Outside a scene (no provider) it counts nothing.
- `stepAndPoseCamera`: the first frame still schedules `onFirstDraw` in an animation frame; that callback now re-schedules itself while `picturesLoading > 0`, then tells. With nothing loading it tells in the same animation frame as before (sceneFrame.test "tells the host on the first frame only" still sees exactly one requestAnimationFrame call).
- `runFrame`: before the first frame is drawn (`framesDrawn === 0`), nothing is drawn while `picturesLoading > 0`, so a host with no cover sees black then the textured bodies, as in 0.14.4, never a flat first frame. After the first draw this never blocks: a later disc draws flat until its picture lands.

What is drawn: for bodies that are discs at open, the first drawn frame has their pictures (as 0.14.4). For a body that becomes a disc later, the frame it first appears as a disc draws `FlatMaterial` (unlit: `meshBasicMaterial` in the record colour) until the picture lands, then the landed picture wakes a draw.

Timing note: when an opening disc latches but has no picture (or it is already cached), the latch is cleared at React's commit; if that commit lands after the next animation frame, `onFirstDraw` comes one animation frame later than in 0.14.4. No setup in any test changed.

Repair evidence:

| Done When | Evidence |
|---|---|
| Disc at open loads at open; first draw / onFirstDraw unchanged | `tests/openingPictures.test.ts` (new): the real `useBodyRefs`, the real `BodyMesh` (picture loader mocked to suspend) and the real `runFrame` on the shared frame context: after the first frame Earth and the Moon are latched and ask for pictures, `picturesLoading` is 2, `drawThisFrame` is false, `onFirstDraw` is not told across animation frames and a second frame still does not draw; once the picture lands `picturesLoading` is 0, `wakes` rose, `onFirstDraw` is told once and the next frame draws. Red first: with the first build's two `sceneFrame.ts` lines restored the test fails ("nothing is drawn before the opening pictures land"). Existing firstDraw, sceneFrame, lifecycle, noWebgl, twoViewers and the site loadingCoverChain tests green, setups unchanged. Browser: `npm run check:browser -- --tier quick --step hello-scene` passed (smoke, smoke-public-showers, planets-phone, hello-scene, hello-react, hello-planets, hello-sky all exit 0, error-lines 0; evidence docs/evidence/browser-quick-20261206T013919Z). |
| Non-disc body asks for nothing | Unchanged: `tests/pictureOnDisc.test.ts` (kept). |

Commands (repo root): `npm run typecheck` clean; eslint (use-typescript6) on sceneFrame.ts, BodyMesh.tsx, sceneContentsHooks.ts, AstraeusScene.tsx, BodyView.tsx, sceneBodies.ts, tests/openingPictures.test.ts, tests/pictureOnDisc.test.ts clean (one react-hooks/exhaustive-deps finding fixed by copying the ref value in `Loading`); prettier --check clean; `npx vitest run` over openingPictures, pictureOnDisc, sceneBodies, bodyViewDom, bodyViewDisposalDom, bodyTextureOwnedDom, firstDraw, sceneHooksDom, sunGlowFalloff, viewerPictures, ownedPictures, glowAndHooksDom, bodyMarkers, viewDisposal, lifecycle, apiImports, lookDrift, noWebgl, twoViewers, sceneFrame, loadingWakes, frameDiagnostics, fixedPointsReadout, hiddenSkyStarFile, bootLoader and packages/astraeus-site/tests: 72 files, 884 tests passed.

Repair files changed: packages/astraeus/src/app/{sceneFrame.ts, sceneContentsHooks.ts, BodyMesh.tsx, AstraeusScene.tsx}, packages/astraeus/tests/openingPictures.test.ts (new), packages/astraeus/CHANGELOG.md (0.14.5 Fixed line: flat-first-frame caveat replaced). No bundle-size measurement taken (one counter, one small context, one fallback wrapper).

Limitations: no real-fetch mount test (needs WebGL); the owner judges the look on preview.

## Drift Notes

None for Design.md architecture except: a body's picture request now follows the first disc frame (Asset architecture, O-014: pictures load on first disc draw, not at mount); note in the integration/Design reconciliation if that section states load-at-mount.

Coordinator, 2026-12-06: full gate lint 0, typecheck 0, npm test 394 files / 6,115 tests. Design reconciled ("Viewer interface"). Marked done under the standing orchestration rule (owner brief: "Please plan and release an Astraeus 0.14.5 patch").
