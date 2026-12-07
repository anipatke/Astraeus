---
id: C-246
scope: {kind: objective, id: O-113}
result: NEEDS WORK
checked_by: {role: checker, session: check-o113-20261207}
executed_session: orchestrate-o113-20261207
checked_at: '2026-12-07T10:35:24Z'
health_snapshot: 'sha256:daa93f27583712538734d18ddfc386a49516a3eeaf99efaae23b8bb6d48133cb'
reviewed:
  base_commit: de1212dc
  head_commit: 95b9079a
  files: [packages/astraeus/src/app/SceneLabels.ts, packages/astraeus/src/app/ringAnchor.ts, packages/astraeus/src/app/hostLabels.ts, packages/astraeus/src/app/sceneFrame.ts, packages/astraeus/src/app/aidContract.ts, packages/astraeus/src/app/experienceDefinition.ts, packages/astraeus/src/app/shelfContract.ts, packages/astraeus/src/app/App.tsx, packages/astraeus/src/api/assembleScene.ts, packages/astraeus/src/api/barOptions.ts, packages/astraeus/src/api/mount.ts, packages/astraeus/src/api/AstraeusScene.tsx, packages/astraeus/src/api/index.ts, packages/astraeus/src/api/planParts.ts, packages/astraeus/src/api/viewerParts.ts, packages/astraeus/src/api/errors.ts, packages/astraeus/src/api/scene.ts, packages/astraeus/src/shelf/aidPart.ts, packages/astraeus/src/shelf/boundarySphere/factory.ts, packages/astraeus/src/shelf/barButton/factory.ts, packages/astraeus/src/shelf/part.ts, packages/astraeus/src/shell/AstraeusShell.tsx, packages/astraeus/src/shell/ObjectControls.tsx, packages/astraeus/src/shell/StoryButton.tsx, packages/astraeus/src/shell/useShelfPanels.tsx, packages/astraeus/src/shell/parts/phone.css, packages/astraeus/tests/ringLabelAnchor.test.ts, packages/astraeus/tests/menuPanelsInFlow.test.ts, packages/astraeus/tests/barHide.test.ts, packages/astraeus/tests/barButton.test.ts, packages/astraeus/tests/lifecycle.test.ts, packages/astraeus/tests/shelfInputTable.test.ts, packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus-site/tests/shelfCatalogue.test.ts, packages/astraeus-site/tools/validate/driver.mjs, packages/astraeus-site/tools/validate/engine-budget.mjs, packages/astraeus-site/tools/validate/load-budget.mjs, packages/astraeus-site/tools/validate/journey-catalogue.mjs, packages/astraeus-site/src/catalogue/examples/barButton.ts, packages/astraeus-site/data/shelf-catalogue.json, packages/astraeus/README.md, packages/astraeus/CHANGELOG.md, packages/astraeus/api-surface.lock.json, .savepoint/Design.md, docs/architecture/viewer-interface.md, docs/architecture/scale-aids.md, tools/check-shelf-split.mjs]
  dependencies: []
issues: [I-229, I-230]
supersedes: null
unmet: [O-113-SC1, O-113-SC6, T-525-DoneWhen-1]
---

# C-246: O-113 Full Objective Check (aid labels, bar options, bar buttons; 0.15.1)

This session (check-o113-20261207) is fresh. It did not plan, build, repair or coordinate any O-113 work. Scope: `git diff de1212dc..HEAD` (HEAD 95b9079a, branch o113-clusters-0-15-1), Tasks T-525..T-528 (done, optional step checks waived under the owner's "Approve and orchestrate (Recommended)", each `check_waiver` present), and the integration state for T-529.

**Result: NEEDS WORK.** There are two Issues:

- **I-229**: a required project gate fails. `check:shelf-split` cannot run because the new `barButton` shelf folder has no marker.
- **I-230**: in the clusters app's main case, a ring label at phone size can be hidden by the focused set's own label, so it is not kept in view. This contradicts the CHANGELOG and README claim "hides only when the whole ring is off screen".

Every other gate passes. Desktop label placement is unchanged against a 0.15.0 baseline, to the pixel. Bar options, bar buttons, the helpers and the menu layout fix are proven by code review, unit tests and the browser run.

Mid-check scope change: the coordinator relayed the owner's instruction (2026-12-07, "feels like high cost low value, this is meant to be a code review") to stop the browser label experiments and run no further probes. The UI probe for outcomes 2-5 was stopped before it printed anything. Those outcomes are judged from code, unit tests, the policy browser run and the coordinator's T-529 probe, and that is recorded below as a limitation, not a blocker.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix (browser runner and vite servers: configured and actual ports recorded; startup ordering: one dev server failed its first load (dep optimisation) and a 0.15.0 baseline needed `data/` linked, both resolved before evidence was taken; no network, redirect or secret cells apply)
- [x] Workflow And Side-Effect Check Lock (bar check order in `mount`/`AstraeusScene`: options checked after scene load, before render; failure rejects `ready` with `bad-look` before anything is drawn, the same order as `developerTools`; `barButton` press → `link.listen`, `setLabel` → checked then `cell.set`, so a refused label leaves the cell unchanged (lifecycle and barButton tests))
- [x] Matrix Completion Lock (outcomes 2-5 live probes marked limited per owner instruction; judged from code and tests)
- [x] Parallel Planning Advice (not a feature of this scope)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (n/a: first run)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope lock

1. Criteria: O-113 Outcomes 1-5 and Success Conditions 1-6; T-525..T-528 Done When lists; guardrails API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10; release and project gates from `docs/agents/build.md` and `verification.md`; owner-approved limits (engine 1,867,300 / 536,800; api/shelf.html 42,000 / 8,600; api/index.html gzip 50,500).
2. Entry points: `mount(el, scene, { bar })`, `<AstraeusScene bar>`, `barButton()`, `handle.part(barButton)` → `onPress`/`setLabel`, `scene.addParts`, `KM_PER_LY`, `formatDistance`, `BAR_HIDEABLE`; internal: `SceneLabelLayer.update(..., ringFor)`, `HostLabelPlacer.ringOf`, `ringLabelAnchor`, `nearestFittingAngle`, `objectControlParts({hidden})`, `useShelfPanels` bar-button specs, `phone.css` menu-list rule.
3. Relied-on orchestration: the one label layer's priority/overlap rule (selected label wins), `fitBar` ghosts made from parts, the story-button path (`storyItem`, `menuOnly`), the per-viewer shelf cell.
4. Axes: view size (375x667, 1280x720); label alone versus competing label; fixed point on screen / box off / point off / ring off; hide list `[]`, `["info"]`, `["picker"]`, both, unknown, non-list, absent, `null`; place bar/menu; press count; relabel valid/invalid; two buttons; mount and React drivers; desktop placement versus 0.15.0.
5. Admission: an item must break a named criterion, guardrail or required gate, be reproducible through public API, and lie in the diff.

## Outcome coverage

| # | Criterion | Class | Evidence |
|---|---|---|---|
| 1 | Ring label stays on screen; desktop unchanged | **Issue (I-230)** for the competing-label case; desktop **Proven** | Independent harness, 300 random rings, single label, brute-force oracle: 218 stay at own point, 62 move inside the view near the true nearest point, 20 hidden only when no ring point fits. Browser, own probe page against a 0.15.0 source baseline: 24/24 desktop poses identical. At 375x667, 9 poses where 0.15.0 ran off screen: 5 brought inside, 4 hidden because the focused set's centre label wins the overlap (I-230). |
| 2 | Phone Menu pop-ups clear of the drawer handle; handle closes | Proven (code + tests + browser run) | `phone.css`: one `:is(.switch-panel,.scale-menu,.scale-explanation-panel)` in-flow rule, drawer is a flex column, list scrolls. `menuPanelsInFlow.test.ts` (rule table + usePopup guard). The quick-tier `hello-scene` step's `switchPanelFit` now counts `button.drawer-handle-bottom` as an obstacle and passed at phone and desktop in this check's run. Live re-probe of scale pop-ups not done (limitation). |
| 3 | `KM_PER_LY`, `formatDistance` exported and match the sphere | Proven | `api/index.ts` exports. Lock additions present. `barHide.test.ts` checks the label equals `L · formatDistance(r, units)` for ly and pc, and pins `KM_PER_LY = 299792.458·86400·365.25`. Coordinator probe: formatDistance(47 pc) = "153 light-years". |
| 4 | `bar.hide` | Proven | `barOptions.ts` refuses non-object, non-list and unknown names with `bad-look`, naming the known names. `objectControlParts` filters the parts, and the ghosts come from those parts, so the fit rule reserves nothing for hidden ones. `barHide.test.ts` (36 tests: both drivers, both layouts, all five lists). Coordinator probe: picker absent. Note: `null` is refused, and a duplicate name is accepted, which is harmless. |
| 5 | `barButton` | Proven | factory checks id/label/shortLabel/place (`bad-part`). `setLabel` re-checks before `cell.set`. `useShelfPanels` subscribes to each button's cell so a relabel redraws and refits. The spec has no `open`/`controls`, so no `aria-expanded`. `barButton.test.ts` (bar/menu at both sizes, tight-row short label, refusals, two buttons) and the `lifecycle.test.ts` case on mount and React (press once each, shown and `.bar-sr` words, stop, not-mounted). Catalogue step passed with the new example. Coordinator probe: "Go to core" → "Back to Sun". |
| SC1 | Table test of the label rule over poses | **Unmet** (I-230) | The test has one label only, and the rule fails with a competing selected label. |
| SC6 | Lock additions only; CHANGELOG; README; Full Check CLEAR | Partly | The lock adds 8 entries. The only changed lines are the named widenings (`AnyPart`, `ControlFor`, the `AstraeusScene` destructured signature, the `SceneErrorCode` doc text), and each is listed in the CHANGELOG Breaking list, which is honest. The Objective asked for "Breaking changes in 0.15.1: None"; the list instead names these widenings with "Migration: none", which `releaseBreaks.test.ts` requires. The owner should confirm the release-notes wording. The Full Check is not CLEAR. |

## Gates (2026-12-07, branch HEAD 95b9079a)

| Gate | Result |
|---|---|
| `npm run lint` | pass (14 s) |
| `npm run typecheck` | pass (12 s) |
| `npm run build` | pass (3 s) |
| `npm test` (junit) | pass, 6370 passed, 2 skipped (46 s) |
| `npm run check:pack` | pass; engine 1,866,943 raw / 536,487 gzip vs 1,867,300 / 536,800 (357 / 313 B headroom) |
| `npm run check:public-build` | pass (evidence `docs/evidence/public-build-20261207T101539Z`) |
| `npm run check:node-consumer` | pass |
| `npm run check:shelf-split` | **FAIL**: "no marker for: barButton" (I-229) |
| `npm run measure:example` | first-open 1,866,943 / 536,487 |
| `git diff --check de1212dc..HEAD` | clean |
| Browser, `npm run check:browser -- --tier quick --step look-out --step synthetic-journey --step two-viewers --step group-labels --step catalogue` (examples included: `api/index.ts` and the lock changed) | pass, all 12 steps exit 0, 282 s total (limit 442 s); `docs/evidence/browser-quick-20261207T101642Z`. Steps were chosen from the diff: shell CSS (look-out, synthetic-journey), `api/mount.ts` (two-viewers), `SceneLabels.ts`/`hostLabels.ts` (group-labels), catalogue files and `src/shelf/` (catalogue); `driver.mjs` `switchPanelFit` is used only by `check-hello-scene.mjs` (run). |
| `savepoint health check O-113` | snapshot `sha256:daa93f27…33cb`, "Code Health does not block clearance"; complexity, duplication and vulnerabilities report no finding; tests and coverage are reported stale (coverage is refreshed only by `test:full` at release; junit freshness reported stale by the tool). Observation only. |

## Independent probes (sources and output kept in scratchpad `check-o113/`)

- `harness/ringRule.check.test.ts` (vitest, own oracle using three's `Vector3.project` and brute force over 3,600 angles): 301 passed; tally `{"stays":218,"moves":62,"hidden":20}`.
- `probe/src/main.ts` + `probe/probe.mjs label` (Playwright via `launchBrowser`, HEAD on :5646 and a `git archive de1212dc` source tree on :5645, 2026-12-07T10:27:29Z), no console errors on either side; 48 rows, summarised above and in I-230.
- `probe/diag.mjs`, `probe/diag2.mjs`: label lists per pose; collision confirmed by shortening the group label.
- `probe/probe.mjs ui` (outcomes 2-5) was stopped at the owner's instruction before it printed output; no result is claimed.

## Existing tests and fixtures

No existing test's setup was changed. The changes, judged:

- `shelfInputTable.test.ts`: the part count went 9 → 10 and barButton rows and setter cases were added. That guard requires a row set per `@shelf` part, so it was extended by design.
- `shelfCatalogue.test.ts`: `barButton` was added to the expected `@shelf` name list, also a guard extended by design.
- `publicBuild.test.ts`: the `ENGINE_LIMIT` pin was updated to the owner's raise ("Raise as listed (Recommended)", 2026-12-07), with history kept.
- `lifecycle.test.ts`: a new case only.

All are acceptable.

## Design reconciliation

- Design.md "Viewer interface" O-113 sentence, viewer-interface.md section 4 O-113 paragraph, and scale-aids.md "Ring labels stay in view" match the code: names (`ExperienceLabel.ring`, `ringLabelAnchor`, `app/ringAnchor.ts`, 5° sampling, `bad-look`, the in-flow rule, the 60cqh scroll) and behaviour.
- Exception: "hides it only when the whole ring is off screen" (scale-aids.md; also README and CHANGELOG) is not true when another label wins the overlap (I-230).
- All four Tasks' drift notes are accounted for. T-528's "not documented" note was resolved in-step.

## Issues

- **I-229** (verification, medium): the required `check:shelf-split` gate fails because the `barButton` folder has no marker.
- **I-230** (defect, medium): at phone size a ring label can hide behind the focused set's own centre label even though other ring points fit; it breaks SC1/T-525 and the docs claim.

## Materiality

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-229 | High (fails every run) | Medium: a required Full Check gate gives no proof for any shelf part; the shipped code is probably unaffected | Medium | Fix now: a small rule change in `check-shelf-split.mjs` plus a rerun |
| I-230 | Medium: the clusters app focuses a cluster with its sphere, and 4-5 of 12 phone poses hide the label in the probe | Medium: the label the app asked to keep visible vanishes, though that is no worse than 0.15.0, where it was off screen | Medium | Fix now in T-525's rule (choose a fitting ring point clear of placed labels), or the owner accepts the narrower rule and the docs are corrected |

## Owner decisions needed

- I-230: fix the rule (recommended), or accept the narrower behaviour with the docs claim corrected.
- Release notes: the Objective asks for "Breaking changes in 0.15.1: None", but the CHANGELOG lists three type widenings and one doc-only change, each with "Migration: none" (required by `releaseBreaks.test.ts`). Confirm that wording.
- Size headroom: the engine has 357 B raw / 313 B gzip under the raised limits. A repair for I-230 adds bytes, and the publish runner has run about 190-256 B worse than local builds.

## Limitations

- Outcomes 2-5 were not live-probed by this checker; the probe was stopped at the owner's instruction. Their evidence is code review, unit tests, the policy browser run and the coordinator's T-529 probe.
- Owner validation (T-525, T-526, T-528 `owner_validation.required`) is still needed on the preview.

## Observations (non-blocking)

- `AstraeusScene` checks `bar` only on a scene (re)build. A later prop change to an invalid `bar` reaches the shell unchecked, but `includes` on a non-list is harmless. This is the same pattern as `developerTools`.
- `bar` is checked asynchronously (rejecting `ready`), not at the `mount` call. This follows the `developerTools.hide` precedent the Objective named.
- A ring label's first frame uses a never-measured size of 0, as the existing layout does (T-525 limitation).

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [ ] STYLE-03 **Test branches** — the ring rule's competing-label branch has no test (`tests/ringLabelAnchor.test.ts`, single label only).
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth** (one ring anchor and one menu pop-up rule; `PLACEMENTS` is shared by fit and placement)
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**
