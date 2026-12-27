---
id: C-251
scope: {kind: objective, id: O-116}
result: NEEDS WORK
checked_by: {role: checker, session: check-o116-20261228}
executed_session: plan-g039-20261228
checked_at: '2026-12-27T22:09:40Z'
health_snapshot: 'sha256:10a52405bd4cbe089601d6f294ef788e66f6b8a32b2f7df5961368b78371d074'
reviewed:
  base_commit: c3b84e8dc1e24fec7423109d6b0816141b64db22
  head_commit: 0436475c7aa4c391ed3af9e34f86b63e342c3fa0
  files: [".savepoint/Design.md", ".savepoint/objectives/O-116-slide-the-orbit-view/Objective.md", ".savepoint/objectives/O-116-slide-the-orbit-view/tasks/T-534-let-the-camera-hold-a-slide.md", ".savepoint/objectives/O-116-slide-the-orbit-view/tasks/T-535-slide-with-the-mouse-and-with-two-fingers.md", ".savepoint/objectives/O-116-slide-the-orbit-view/tasks/T-536-prove-sliding-in-a-browser-and-write-the-guide.md", ".savepoint/objectives/O-116-slide-the-orbit-view/tasks/T-537-carry-the-slide-in-saved-views-and-links.md", ".savepoint/objectives/O-116-slide-the-orbit-view/tasks/T-538-add-back-to-centre-and-the-arrow-keys.md", ".savepoint/releases/G-039-slide-the-view-for-0-15-3/Release.md", ".savepoint/router.md", ".savepoint/task-ids.yml", "docs/BROWSER_CHECKS.md", "docs/agents/browser-policy.md", "docs/architecture/viewer-interface.md", "docs/evidence/browser-steps-20261227T213540Z/slide/results.json", "docs/evidence/browser-steps-20261227T213540Z/summary.txt", "packages/astraeus-site/src/main.tsx", "packages/astraeus-site/src/synthetic/syntheticSlideScene.ts", "packages/astraeus-site/tests/demoAbout.test.ts", "packages/astraeus-site/tests/publicBuild.test.ts", "packages/astraeus-site/tools/validate/browser-steps.mjs", "packages/astraeus-site/tools/validate/driver.mjs", "packages/astraeus-site/tools/validate/engine-budget.mjs", "packages/astraeus-site/tools/validate/journey-slide.mjs", "packages/astraeus-site/tools/validate/public-build-assets.mjs", "packages/astraeus/CHANGELOG.md", "packages/astraeus/README.md", "packages/astraeus/api-surface.lock.json", "packages/astraeus/src/api/AstraeusScene.tsx", "packages/astraeus/src/api/cameraRequest.ts", "packages/astraeus/src/api/mount.ts", "packages/astraeus/src/api/planCamera.ts", "packages/astraeus/src/api/viewerLink.ts", "packages/astraeus/src/app/App.tsx", "packages/astraeus/src/app/AstraeusScene.tsx", "packages/astraeus/src/app/CameraController.tsx", "packages/astraeus/src/app/DeveloperSettings.tsx", "packages/astraeus/src/app/cameraSlide.ts", "packages/astraeus/src/app/renderCoordinates.ts", "packages/astraeus/src/app/sceneCamera.ts", "packages/astraeus/src/app/sceneContentsHooks.ts", "packages/astraeus/src/app/sceneFrame.ts", "packages/astraeus/src/app/sceneKeys.ts", "packages/astraeus/src/app/scenePointer.ts", "packages/astraeus/src/app/slideClearance.ts", "packages/astraeus/src/app/viewLink.ts", "packages/astraeus/src/presentation/startView.ts", "packages/astraeus/src/presentation/storyPanels.ts", "packages/astraeus/src/shell/AstraeusShell.tsx", "packages/astraeus/src/shell/RecentreButton.tsx", "packages/astraeus/src/shell/areas/Area.tsx", "packages/astraeus/src/shell/areas/areas.css", "packages/astraeus/src/shell/parts/parts.css", "packages/astraeus/tests/cameraSlide.test.ts", "packages/astraeus/tests/hostCameraDom.test.ts", "packages/astraeus/tests/sceneHooksDom.test.ts", "packages/astraeus/tests/slidPose.test.ts", "packages/astraeus/tests/slideButtonAndKeys.test.ts", "packages/astraeus/tests/slideGestures.test.ts", "tools/gate-limits.json"]
  dependencies: [packages/astraeus/src/app/BodySetView.ts, packages/astraeus/src/app/address.ts, packages/astraeus/src/app/DeveloperDrawer.tsx, packages/astraeus/src/api/viewerCamera.ts, packages/astraeus/src/shell/areas/screen.ts, packages/astraeus/src/shell/look/look.css, packages/astraeus/src/shell/parts/controls.css, packages/astraeus-site/tools/validate/runner.mjs]
issues: [I-232, I-233, I-234, I-235, I-236, I-237, I-238, I-239, I-240]
unmet: [O-116-SC1, O-116-SC2, O-116-SC3, O-116-SC4, O-116-SC5, O-116-SC6, O-116-SC7, T-538-DW1, T-536-DW1]
supersedes: null
---

# O-116 — Slide the orbit view

**NEEDS WORK.** A copied pose can reopen on a different picture, a visible body-set sphere can contain the camera, and the mandatory browser run stopped short of the far-star touch checks. Further findings concern compatibility, layout, input isolation and validation. All five Tasks were already owner-closed with named Task Check waivers. This is the first Full Check of O-116. The reviewer had no part in the build session. No prior Check, linked Issue, Objective exception or carried-forward acceptance was found.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix
- [x] Workflow And Side-Effect Check Lock
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice — not an acceptance requirement
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation — initial Check, no prior reproductions
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Frozen scope

1. O-116 conditions 1–7 and every Done When in T-534–538. ARCH-02/03/06, API-01–07, TEST-01–04, CODE-02 and the advisory style rules. Gates are the configured four, the diff-selected browser set, engine-alone, three-newest (camera usage), pack, public-build and official health.
2. The 59 paths in git diff --name-only c3b84e8d 0436475c bound this review. Entry points are mount, AstraeusScene, camera start/prop/handle/change, copied address, pointer and key events, selection, frame projection, shell button, synthetic scene and browser step.
3. Direct dependencies are live frame targets and body sets, projection/rebasing, picked positions, camera request routing, React lifecycle, canvas and document listeners, clipboard/address and the build/browser runner. The synthetic scene uses local state. Remote-service protocols, terminal/colour/Unicode width, publishing, database transactions, third-party internals and screenshot appearance are outside this behavior.
4. The matrix and operation inventory below were fixed before probes. The limits include cap minus/at/plus, tiny and far offsets, near a drawn sphere, ordinary and tight two-panel widths, and time between frames. N/A cells have no corresponding input or external side effect.
5. Admit a reproducible violation on a supported route changed or explicitly promised here, with visible impact or a failed required gate. Task waivers cover only separate Task Checks. Owner appearance and physical-device observations require owner evidence.

| Cell | Surfaces and input/boundary | State/sequence and observable |
|---|---|---|
| A | mount and React, absent/false/true/live option, two viewers | left/middle/right still click and drag, multi-touch/pinch/lift/cancel/repeat, context menu on canvas/own panel/host/sibling; compare default to base; look-out unchanged |
| B | frame and pointer, near and light-year distances, canvas height, different up directions | turn/zoom, focus motion, changed scale, gliding/held/centred/return and reduced motion, pixel displacement and world position across rebase |
| C | ordinary spheres and visible body-set members, near/inside/far, exact slide limit and either side | near/far clipping, camera-to-surface clearance, offset and continuity of displayed target |
| D | both embeddings, camera read/callback/set/prop/start, parser/link/open/developer copy, 4/5/7 parts | settled, part-way through keyboard/return/host slide, held moving focus; compare displayed scene to restored frame, same time/scale/up |
| E | validator, partial pose/missing/empty/duplicate query, wrong/mixed/sparse/nonfinite/excessive finite offsets, zero, caller mutation | synchronous named bad-camera or fallback; valid request after failure, bounded finite view |
| F | named canvas, arrows/Home/modifiers/unrelated keys, button and framed selection, off/on/look-out, two viewers | keyboard focus/detach, wide/phone/two open side panels at breakpoint; button fit, visibility, zoom and angles |
| G | synthetic near/far scene, guide, generated reference, address, changelog, area and Design drift, owner and size evidence | supported examples load, published assets/budget, owner tried controls and physical-phone status |
| H | gate/runner orchestration | actual target/port, build/start/discovery, success/failure/unavailable, timeout, cleanup and evidence. No remote scene requests or new redirect/retry/secret handling to test; gate failures adjudicated from actual exit/report. |

| Order | Real operation and effect | Failure timing, ownership and oracle |
|---|---|---|
| 1 | Parse start/prop/handle or address and select target | Invalid before mutation: host gets field error, link falls back; retry with valid input |
| 2 | Mount viewer, attach listeners, begin gesture or key | Only owning canvas/eligible mode consumes input; cancel/release and detach clear listeners; compare event and pick results |
| 3 | Set pan/transition, clamp, advance focus and camera, rebase, place and project | Measure world target, camera position, depth planes and CSS-pixel delta against rendered picture; cover interrupted/overlapping requests and return |
| 4 | Publish frame reading and selection/button state, copy and reopen | Same-time restore must match current picture; check handle and replay independent of serialized field equality; dismiss/return restores focus |
| 5 | Build packages/site/examples, start isolated servers, open page, run steps, save results, stop own servers | Gate owns failure before startup, on step or cleanup; compare selected steps/targets, exit and summary, check generated output. No shared production writes |
| 6 | Collect health after gates and record official verdict | Compare snapshot provenance/status and retained evidence; report unavailable or stale inputs separately |

## Matrix results

| Cell | Result and independent evidence |
|---|---|
| A | **Issue.** The existing default and opt-in mouse/touch tests passed, including left, middle and right drag, still touches, simultaneous pinch, lift, disabled gestures and look-out. The two-root event sequence cancels a new menu in the other viewer (I-236). Ordinary first-frame pose behavior differs from the base (I-235). |
| B | **Proven for the motion rules.** cameraSlide, slideGestures and slideButtonAndKeys exercise measured screen movement across canvas sizes and scales, rotating and zooming around a slid centre, ordinary moving focus, policy changes, transfer from glide to drag, rebasing and one-frame reduced motion. The actual three.js projection on a 600 px canvas gave a 60 px settled keyboard step. Replay during movement is cell D. |
| C | **Issue.** Normal spheres, overlapping clearance balls, far-from-bodies planes and centred baseline geometry passed. A real BodySetView synced at true scale remained drawn with its camera inside a non-focused member (I-234). The cap passed on either side of 200 and at 200. The extreme finite diagonal failed (I-239). |
| D | **Issue.** Both embeddings routed the normal pose, prop, handle and changes. Old four- and five-part links, settled seven-part links and settled near/far pose restoration passed. Copied addresses retained unrelated parameters; an independent clipboard stub accepted, refused then accepted the current URL. Two independent frame comparisons measured actual projection during a nudge and return (I-232) and target displacement during a moving hold beyond reach (I-233). A legacy early request lost its first-frame glide (I-235). |
| E | **Issue.** Missing and all-zero offsets normalize, numeric triplets are copied on validation, a duplicate view query preserves the existing first-value rule, malformed links fall back, and short, sparse, nonnumeric, NaN and infinite tuples were rejected. The new validation path mishandles BigInt and cycles (I-238). Large finite normalization is I-239. |
| F | **Issue.** Key direction, magnitude, repeats, modifiers, Home, reduced motion, focus after button removal, changing the option, disposal and two-canvas isolation passed. The browser desktop step confirmed the focus ring, button and link. The fixed grid puts the button under open panels at 760 px (I-237). This tight layout result is from the actual stylesheet and a width calculation. The supplied journey uses 1280 and 390 px. |
| G | **Issue / unverified.** The synthetic scene contains moving bodies and a fixed star cloud extending thousands of light-years. Docs, lock, guide, owner size decision and measured pack agree. The owner’s desk try and absence of a real-phone try are recorded in T-536. The browser accepted the desktop slide journey but failed before the final far-star phone actions (I-240). |
| H | **Issue.** One browser command built its own public site and examples, started dev/preview servers on 5479–5484, discovered them and ran all 13 steps. Twelve passed. The failed step saved its partial desktop result and assertion. Subsequent example steps completed, and the command exited 1. The stable-read helper returned null after four reads when a fifth was visible. Startup refusal/redirect, secret output, tool installation failure and forced server-termination injection are outside the changed behavior of the unchanged runner. Clipboard failure/retry and listener cleanup were exercised. Gate writes were confined to normal build/test outputs and evidence; no implementation edits or mutation runs were made in the checkout. |

The independent frame probe used makeContext, placeScene and stepAndPoseCamera at T0 (2026-01-01 UTC), true scale and 16 ms steps. It measured a world point through the actual PerspectiveCamera and the positions of a synced BodySetView. It reopened the pose at the same scale, up direction and time and compared the two displayed views. For compatibility it ran the three camera/frame modules from c3b84e8d against the same fixture. Independent event probes used two DOM roots and timed events through attachScenePointer. Each Issue records the inputs, expected result, observation, source lines and missing test. There were no scope amendments. All 59 diff paths exist. The 121 distinct file references extracted from Task context and evidence were reconciled to the checkout, including the owning Objective. The separate builder browser evidence also exists.

## Outcome coverage

| Scope | Classification |
|---|---|
| O-116 SC1 | **Issue.** Default drag, centred planes and old address formats pass. A plain early pose now jumps to its object. |
| O-116 SC2 | **Issue.** Settled restores pass, including long slides at close zoom. In-flight and beyond-reach held reads differ from the displayed picture. |
| O-116 SC3 | **Issue.** Named synthetic tests cover the requested motion and scale cases. Wrong-type diagnostics and a finite over-limit boundary violate the promised offset behavior. |
| O-116 SC4 | **Issue / unverified.** Canvas clicks, normal menu suppression, static two-finger touch and desktop label picking pass. Menu ownership leaks across viewers. The phone’s final distant hit and return were unverified. The DOM check also found that middle mousedown/auxclick are cancelled on the canvas but reach a sibling scene marker button uncancelled. Native auto-scroll or paste on that button was not measured. |
| O-116 SC5 | **Issue.** Ordinary body clearance and rebase tests pass. Unfocused drawn body-set members receive no clearance. |
| O-116 SC6 | **Issue.** Both embedding paths support the documented controls, host poses and reporting. Malformed JavaScript poses produce different errors among the public paths. README, generated API inputs/lock, address table and 0.15.3 changelog are updated. |
| O-116 SC7 | **Issue.** The packed engine is under both owner-approved limits. The Full Objective Check failed. |
| T-534 | State/target, normal cap, policy scaling, ordinary moving focus, reduced motion, centred position/planes and ordinary sphere/rebase checks **proven**. Clearance, cap and default opening behavior have I-234, I-239 and I-235. |
| T-535 | Both paths, option, drag/turn/zoom, tap suppression, same-focus selection and changed canvas sizes **proven** in the scoped suite. Per-viewer browser defaults have I-236. The far touch pick is **unverified** in the mandatory browser run. |
| T-537 | Transport through each named entry, ordinary zero/finite cases, both old link forms, fallback and documentation **proven**. General same-picture replay and malformed handling have I-232, I-233 and I-238. |
| T-538 | Conditional button, keyboard isolation and return focus, ordinary arrow distance, repeated keys, reduced motion and accessible canvas markup **proven**. Button fit has I-237. Actual screen-reader use was not measured. |
| T-536 | Guide, API and changelog, size decision, synthetic fixture, architecture reconciliation and recorded owner try **proven**. The browser’s far touch proof remains **unverified** (I-240). The owner’s quoted desktop try and explicit Task waiver are in the Task record; no phone trial or new owner decision was inferred. |

The Design overview, Viewer interface, Sliding the view and viewer-interface section 2 account for the durable state/transition split, clearance, scaled EQJ pose, address, live option, camera requests, keyboard and screen area. The implementation keeps scientific state separate (ARCH-02), uses synthetic contract fixtures (ARCH-03) and introduces no hard-coded public default focus (ARCH-06). Root exports, ordinary path parity, control defaults, docs and peer-range checks were covered. API-03 isolation and API-04/05 validation have the exceptions above. TEST-01–04 were checked against the exact named cases and all five waivers. CODE-02 stages the camera work in sceneFrame; the added frame tests live in cameraSlide and slidPose. No existing browser assertion was removed. The changed driver adds helpers consumed by the new journey.

## Commands and outcomes

All gates ran on head 0436475c with Node 22.22.2 and npm 10.9.7. No earlier Task pass was reused.

| Command | Outcome |
|---|---|
| git diff --check c3b84e8d 0436475c and working-tree diff check | Passed |
| npm run lint, npm run typecheck, npm run build | Passed, build under the shared build lock |
| npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml | Final run passed, 418 files, 6,503 passed, 2 skipped, 65.63 s. First parallel run timed out in the pre-existing hostLabels two-swarm test (30 s), 6,502 passed. Fresh rerun wrote a zero-failure JUnit report. |
| npm run check:engine-alone | Final run passed, 5,242 passed, 1 skipped. First parallel run failed developerDrawerFolds.test.ts:373 waiting for frameStats on reopen. Repeat after the main suite passed. |
| npm run check:three-newest | Passed against three 0.187.0 and matching types, 5,242 passed, 1 skipped |
| npm test -- packages/astraeus/tests/{cameraSlide,slideGestures,slidPose,slideButtonAndKeys,hostCameraDom,sceneHooksDom,cameraAndNamesDom,pointerAndFeatureLayerDom}.test.ts | All 164 tests passed across eight files |
| Independent scratch Vitest measurements and three.js/base comparisons | Nine scenarios ran, with the failures of product expectations recorded above. A separate deterministic waitUntilStable probe returned null before a fifth visible reading. The CSS width calculation used the current tokens at 701, 760, 820 and 1280 px. |
| npm run check:pack | Passed, 1,875,128 B raw / 539,468 B gzip against 1,875,500 / 539,900 |
| npm run check:public-build | Passed both checks; docs/evidence/public-build-20261227T220105Z/ |
| npm run check:browser -- --tier quick --step look-out --step views --step slide --step two-viewers --step meteor-shower --step synthetic-journey | **Exit 1**, one run, 21:57:57–22:06:22 UTC (505 s; 530 s limit). See docs/evidence/browser-quick-20261227T215757Z/summary.txt and slide/results.json. Smoke, synthetic-journey, smoke-public-showers, planets-phone, meteor-shower, views, look-out, two-viewers and all four packed examples passed. Views had a timing warning, 39 s against 30 s. Slide desktop passed, phone failed at journey-slide.mjs:157. |
| savepoint health check O-116 | Created one official snapshot after the browser gate. Exit 0, does not block clearance. |

The official snapshot marks its JUnit and coverage inputs stale. The direct JUnit rerun had zero failures. Coverage was last measured on December 7 (94.04% statements). Fresh optional signals reported 3.73% duplication, maximum complexity 199, and two medium dependency findings with zero high or critical. No coverage run was requested. No required command was blocked by the sandbox. Chromium touch emulation supplied the mobile browser evidence; physical phone, native middle-button scrolling/paste, screen reader, Safari and Firefox were not verified.

## Materiality

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-232, glide replay | Medium | High, shared picture changes | High | Read and replay the displayed frame during motion. |
| I-233, held replay | Medium in moving scenes with short reach | High, large displacement | Medium | Reconcile held restoration and the reach limit. |
| I-234, body-set clearance | Medium in scenes with sets | High, camera inside visible geometry | High | Include visible member spheres in the clearance proof. |
| I-235, default early pose | Medium for hosts applying camera at ready | Medium | Medium | Preserve the old path for early ordinary poses. |
| I-236, sibling menu | Low, two quick clicks across viewers | Medium | Medium | Scope drag-release handling to its owner. |
| I-237, button overlap | Medium, narrow desktop viewer with panels | Medium | Medium | Verify a reachable, uncovered button around the breakpoint. |
| I-238, non-JSON malformed input | Low | Medium for a React host that receives a render error | Low | Return the field-named camera diagnostic through each boundary. |
| I-239, extreme finite offset | Low | Low, wrong picture with extreme values | Low | Normalize without losing direction. |
| I-240, far touch verification | Medium, glide timing varies | High for assurance of a required input path | Medium | Prove visibility and then stability on the phone. |

Hand back the linked Issues for repair and a fresh Full Objective Check. The prior Task completion decisions stand.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [ ] STYLE-03 **Test branches** — slidPose.test.ts settles the camera before comparing view restoration, leaving the moving-frame branch uncovered.
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [ ] STYLE-06 **Handle errors at boundaries** — presentation/startView.ts:61 can throw while formatting the invalid offset.
- [x] STYLE-07 **One source of truth**
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs** — the four implementation commits follow the camera, gesture, keyboard and integration work.
