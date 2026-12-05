---
id: C-231
scope: {kind: objective, id: O-105}
result: NEEDS WORK
checked_by: {role: checker, session: check-o105-20261205}
executed_session: orchestrate-o105-20261205 (coordinator); T-482, T-483, T-484 builders under the coordinator
checked_at: '2026-12-05T02:42:00Z'
health_snapshot: sha256:215c358868ab24c291f6cd34670e1413854b4a2167eb55008d9bd940406d0c5c
reviewed:
  base_commit: 336ab57e
  head_commit: 27c80ead
  files: [packages/astraeus/src/api/fixedPoints.ts, packages/astraeus/src/app/FixedPointsView.ts, packages/astraeus/README.md, packages/astraeus/tests/fixedPointsSizes.test.ts, packages/astraeus-demo-hyades/credits/hyades.md, packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts, packages/astraeus-demo-hyades/src/experiences/hyades/sizeControls.ts, packages/astraeus-site/assets.html, packages/astraeus-site/index.html, packages/astraeus-site/site/hyades.jpg, packages/astraeus-site/src/entryChoice.ts, packages/astraeus-site/src/main.tsx, packages/astraeus-site/tests/assetsPageCredits.test.ts, packages/astraeus-site/tests/demoAbout.test.ts, packages/astraeus-site/tests/demoRules.test.ts, packages/astraeus-site/tests/entryChoice.test.ts, packages/astraeus-site/tests/homePage.test.ts, packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus-site/tests/publicPageSets.test.ts, packages/astraeus-site/tools/validate/load-budget.mjs, packages/astraeus-site/tools/validate/public-addresses.mjs, packages/astraeus-site/tools/validate/public-build-assets.mjs, .savepoint/Design.md, docs/architecture/codebase-details.md]
  dependencies: []
issues: [I-218, I-219]
supersedes: null
unmet: [O-105-SC3, T-483-public-page-lists]
---

# C-231: O-105 Full Objective Check

This session (check-o105-20261205) is fresh: it did not plan, build, coordinate or repair any O-105 work. Full mode. The scope is `git diff 336ab57e..HEAD` (HEAD 27c80ead; 30 files including records). Out of scope: the uncommitted T-388 (O-086) change, untracked `docs/evidence/*`, and Success Condition 6's merge and push, which come after this Check with the owner's go-ahead.

**Result: NEEDS WORK.** Every gate passes, and the browser run is green. Success Conditions 1, 2, 4 and 5 are proven with independent probes. I-216's Proof Needed is met. Two Issues remain:

- **I-218:** the public Hyades About panel shows the package's technical notes as 17 "credits" (SC3 asks for `credits/hyades.md` to be "rewritten for public use").
- **I-219:** no browser step opens the now-public Hyades page (T-483 Done When: "every check that lists public pages names it"; the smoke step promises "every public page").

Both are small, direct repairs under their Issues. No Task is retreated.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix
- [x] Workflow And Side-Effect Check Lock
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (advisory; not a finding)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (not applicable: first Check of O-105)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope lock

1. **Criteria and rules.** O-105 Success Conditions 1–5 (SC6 is the merge after this Check); the Done When items of T-482..T-485; I-216's Proof Needed; guardrails ARCH-01, ARCH-03, API-04, API-05, PROV-02, TEST-01..04 and STYLE-07. Release gates: `quality_gates`, `check:pack`, `check:node-consumer`, `check:engine-alone`, `measure:example`, `check:public-build`, and `check:browser` once.
2. **Changed files and public entry points.** The files in `reviewed.files`. Public entry points:
   - `Scene.addFixedPoints` (`sizeScale`) and the `pointMinPx`/`pointMaxPx` looks;
   - the site address `app.html?experience=hyades` in dev and public builds, and its About;
   - `index.html` `#demos` and the head meta;
   - `assets.html` Credits.
3. **Relied-on orchestration.** `chooseEntry` → `build()` → `DEMOS`; the public build (`ASTRAEUS_PUBLIC_BUILD=1`) → `public-build-assets` (local-only bytes, synthetic leak, load budget) and `public-addresses`; `demoAbout`/`creditLines` → `setAbout`; frame stage 5c `placeFixedPoints`.
4. **Matrix.** The axes are below; not-applicable cells give their reasons.
5. **Admission boundary.** An Issue needs a violated named criterion, guardrail or gate that is reproducible through a supported path, was touched by O-105, and has a credible consequence. The owner-approved Hyades page limit (1,873,000 / 592,000) is not a finding in itself.

## Coverage matrix

| Row | Cells | Evidence | Result |
|---|---|---|---|
| SC1 `sizeScale` finite | Infinity, NaN, −1, 0, text (Task table test); checker probe: null, −Infinity → `bad-fixed-points`; Number.MAX_VALUE, 1e-300, 2, absent → accepted | `fixedPoints.ts:94` uses the shared `isPositive` (`inputChecks.ts:10`: number and > 0); throwaway probe 9/9 pass (deleted) | Pass |
| SC1 ordered sizes | min 10 / max 2 (Task test → uSize [2, 8]); probe: min 10 / max 2 at scale 3 → [6, 24]; min = max = 4 → [4, 0]; min 2 / max 10 at scale 5 → [10, 40] | `FixedPointsView.ts:157-160` uses min/abs; README row states the rule | Pass |
| SC1 demo defaults (STYLE-07) | no literal 6/1 in demo src | `sizeControls.ts` `DEFAULT_POINT_SIZES` is read from `new Scene().look`; `hyadesSizesAndEarth.test.ts` green | Pass |
| SC1 no public type change | lock, `index.ts` | `git diff --stat` of `api-surface.lock.json` and `src/api/index.ts`: empty | Pass |
| SC2 public entry | dev and public; listed and unlisted name; `&members=all` | `DEMOS` sits outside the `__PUBLIC_BUILD__` switch; `entryChoice.test` (listed → demo, unlisted or empty → apollo); `SYNTHETIC_KEYS` drops hyades; the synthetic leak check lists 12 made-up modules, none Hyades | Pass |
| SC2 public build serves it (PROV-02) | chunks present; page loads; no local-only bytes | `check:public-build` green (docs/evidence/public-build-20261205T023349Z): the hyades-hr24, hyadesScene, hyades (credits) and hyadesBar chunks and hyades.jpg are in the build; 127 files checked; `ok: true`. Checker probe on a scratch public build at `vite preview` :5631: `app.html?experience=hyades` → title "The Hyades · Astraeus"; the bar shows Main cluster (459) / All 927 / Fly to core / Fly to Earth / Moon / Sizes; 0 page or console errors, 0 failed requests; hyades-hr24 200 | Pass |
| SC2 page budget | own share against limit | `app.html?experience=hyades`: own 1,783,444 raw / 562,872 gzip against 1,873,000 / 592,000; no problems | Pass |
| SC2 page-set guard | derived from sources; fails on a missing set | `publicPageSets.test.ts` reads the `DEMOS` keys from main.tsx, `PUBLIC_PLANETS` (itself checked against the build by public-build-assets) and the shower files. Planted cases: a DEMOS key → `["app.html?experience=plantedDemo"]`; a shower file → its id. Both fail as they should; the positive case asserts hyades is present, so a broken DEMOS regex fails it too | Pass |
| SC2 browser lists (lesson O-079) | lists of public pages name Hyades | `public-addresses.mjs` `DEMO_ADDRESSES` yes; the `load-budget` PAGES yes. The `browser-smoke.mjs` `discoverViews()` hard-codes apollo11, planets and showers: the run printed "smoke: 8 views (apollo11, planets, showers, showers-geminids, synthetic-probe, index-page, assets-page, components-page)" | **Issue I-219** |
| SC3 Data page rows | Gaia, Hunt & Reffert, Hipparcos; licence facts against Decisions | assets.html: "Credit: ESA, Gaia DPAC" with the Gaia 2016/2023 citations; Hunt & Reffert 2024 via CDS/VizieR J/A+A/686/A42, "No separate catalogue licence is stated" (accurate to the VizieR pages read; the ReadMe 404 is recorded in hyades.md), preprint CC BY 4.0; Aldebaran "Credit: ESA", CC BY-NC 3.0 IGO, ESA 1997 SP-1200, van Leeuwen 2007 (matches `data/aldebaran.json` provenance). No claim is stronger than the sources. `assetsPageCredits` test holds all three | Pass |
| SC3 credits file for public use | the file's text; where visitors see it | No local-only or spike wording remains. But `creditLines` makes every `- ` line an About credit, and the demo passes the full notes file: a throwaway probe of `demoAbout` gave 17 lines, including owner-decision quotes, `src/stress.ts`, `gaiaFromJohnson` and "read ... by a summarising tool". The other demos pass a curated CREDITS.md | **Issue I-218** |
| SC4 grid | 375x667, 768x1024, 1280x720 | Checker headless probe of the built index.html (bounding boxes, no screenshot): 1280 → `566px 566px`, cards at (66,784) (648,784) (66,1284) (648,1284), each 566x476; 768 → `360px 360px`, 2x2; 375 → one column `343px`, cards stacked with 24 px gaps. Overlaps: none; children spilling out of a card: none; horizontal scroll: none; all four pictures loaded | Pass |
| SC4 card and counts | wording, numbers, heading, og | The card matches the confirmed draft; 927 rows, 1000/parallax 27.6–112 pc = 90–365 ly (Task arithmetic re-read against hyades.md); heading "Four demos ..."; og:description names four (there is no separate meta description); `homePage` and `demoRules` updated | Pass |
| SC4 picture | size, alt, source record | `site/hyades.jpg` 25,738 B, 1200x750 (Task evidence); alt text is descriptive; the source is recorded in T-484 evidence. The capture script exists on disk but is git-ignored (`.gitignore:11 docs/evidence/**/*.mjs`); observation | Pass |
| SC5 owner look | recorded | T-484 Drift Notes: "love it, run the final check" at c5c85e3b | Pass (owner) |
| Visitor text | "spike"/"renderer" | `HYADES_LABEL` is "The Hyades"; a grep of demo src strings, index.html and assets.html finds only comments and the glow "spikes" identifiers. (The About notes are I-218.) | Pass |
| ARCH: `demo` kind | general, not Hyades-shaped | `EntryChoice` `{ kind: "demo"; name: string }` with an optional `demos` list; `DEMOS` is a record; `build()` dispatches by name. Hyades appears only as the record's key and in a doc example | Pass |
| ARCH-01 | engine diff | No mission or dataset names in `packages/astraeus/src` changes | Pass |
| Existing-test edits | only pinned lists | publicBuild (regex drops hyades; PAGES list +1); homePage (pinned list and count wording, a variable rename); demoAbout (comment); demoRules, entryChoice, assetsPageCredits, fixedPointsSizes (new cases or rows only). No setup was changed | Pass |
| Design reconciliation | T-483 drift notes, T-484 note | Design.md: codebase map row, "Hyades demo (public since O-105)", Size budgets (page limit and guard), Fixed points (T-482 tidy). codebase-details `src/experiences/` row updated | Pass |

**External-boundary matrix.** Vite public build: configured equals actual (`buildPublicSite` env); built once by `check:public-build` and once by the checker into the scratchpad. The preview server started, answered and was stopped, and port 5631 is free again. Build or preview failure, timeouts and redirects: not exercised by O-105 code (unchanged runner). Fetch of the data chunk: 200. Secret-safe output: not applicable (no credentials).

**Workflow lock.** O-105 adds no multi-step side-effecting workflow. The public-build check's order (build → assets check → addresses check → cleanup) is unchanged by O-105 and green.

## Adversarial pass

- Bypass: `?experience=hyades` with a public list that omits it falls back to Apollo (entryChoice test, plus the checker's reading of `build()`). A synthetic key cannot reach `DEMOS` (separate lists).
- `sizeScale: null` was accepted before (`null ?? 1`) and is now refused. That tightening is consistent with API-04.
- `flicker.periodSeconds: Infinity` is still accepted (C-230 observation 1 named it beside sizeScale; SC1 names only sizeScale). Observation.
- Guard regex fragility: if `DEMOS` is renamed, the positive case fails (it expects hyades), so the guard cannot pass silently.

## Gates (HEAD 27c80ead, one job at a time, 2026-12-05T02:31:17Z..02:36:27Z)

| Gate | Result |
|---|---|
| `git diff --check 336ab57e..HEAD` | clean |
| `npm run typecheck` | pass (9 s) |
| `npm run lint` | pass (17 s; Prettier clean) |
| `npm test -- --reporter=default --reporter=junit --outputFile.junit=junit.xml` | pass: 378 files, 5,942 passed, 2 skipped (44 s) |
| `npm run build` | pass (3 s) |
| `npm run check:pack` | pass; engine 1,854,692 B raw (limit 1,855,000), 531,993 B gzip (limit 532,100) |
| `npm run check:node-consumer` | pass |
| `npm run check:engine-alone` | pass (38 s) |
| `npm run measure:example` | first-open total 1,854,692 / 531,993 |
| `npm run check:public-build` | pass; docs/evidence/public-build-20261205T023349Z |
| `npm run check:browser -- --tier quick --step look-out --skip-examples` (once; look-out added because `FixedPointsView.ts` uses `onBeforeCompile`; no packaging, examples or public API change, so no examples) | pass, 139 s (limit 280 s): smoke 46 s, smoke-public-showers 5 s, planets-phone 12 s, look-out 72 s, 0 error lines; docs/evidence/browser-quick-20261205T023408Z |

Extra checker probes (not gates): one headless job on a scratch public build (index.html at three sizes by bounding boxes, and the Hyades page load); two throwaway vitest files (fixed-point sizes; Hyades About), deleted after.

## Code Health

`savepoint health check O-105` → snapshot `sha256:215c358868ab24c291f6cd34670e1413854b4a2167eb55008d9bd940406d0c5c` (created): "Code Health does not block clearance". Complexity, duplication and dependency vulnerabilities: no finding. Coverage: stale (`test:full` is not part of an Objective Check). Tests (junit): reported stale, which is optional and non-blocking; `npm test` wrote junit.xml this session. These are collection states, not findings.

## C-230 currency (O-104)

The O-105 commits touch O-104 code only in the three tidy-ups C-230 listed as observations 1–3 (`fixedPoints.ts`, `FixedPointsView.ts`, the README row, `sizeControls.ts`), plus the demo label, credits and site registration. C-231 reviewed and gated all of these again. The engine first download moved by +2 B and stays inside the O-104 cap; the API lock is unchanged. None of C-230's Success Condition conclusions is contradicted. Its "Hyades local-only" conclusion is superseded on purpose by O-105. **C-230 stays current** for O-104. Its T-481 merge item lands with O-105's merge once O-105 has a CLEAR Check.

## I-216

Every Proof Needed item is met (history entry added). It is not resolved as `verified`, because this Check is not CLEAR. A CLEAR recheck may verify it.

## Issues

| Issue | Likelihood | Impact | Materiality | Recommendation |
|---|---|---|---|---|
| I-218 About lists internal notes as credits | High (every visitor who opens About) | Low–Medium (no data harm; shows process notes, owner quotes and code paths on a public page, and buries the real credit lines) | Medium | Fix now: a visitor CREDITS list like the other demos, plus a general test tying About credit lines to Data page rows |
| I-219 Smoke does not open the public Hyades page | Medium (any later change to the demo or engine could break it) | Medium (a broken public page would pass every gate; Vercel deploys from main) | Medium | Fix now, combined with I-218: add the view, ideally derived from the same public list as `publicPageSets.test.ts` |

`unmet`: `O-105-SC3` (I-218); `T-483-public-page-lists`, the Done When "every check that lists public pages names it" (I-219).

## Owner decisions

- T-484 (`owner_validation.required`): the owner look is recorded. Acceptance should wait for a CLEAR recheck. The I-218 fix changes the demo's About but not the landing look, so the look itself would carry forward.
- T-485 / SC6: merge and push wait for a CLEAR recheck and the owner's go-ahead. The npm release (0.14.0) the owner mentioned stays outside this Objective.
- Instead of the repairs, the owner may accept either Issue explicitly. That would be completion by exception, not CLEAR.

## Observations (non-blocking)

1. `docs/evidence/o105-t484-capture/capture.mjs` is git-ignored (`docs/evidence/**/*.mjs`), so the recorded picture source script will not be in the repo after the merge. The Task evidence text is the durable record.
2. `flicker.periodSeconds: Infinity` still passes `fine()` in `fixedPoints.ts` (the other half of C-230 observation 1).
3. `entryChoice.test` proves the `demo` kind only with the key "hyades". A made-up key would show it is name-agnostic (ARCH-03 targets engine capabilities, so advisory).
4. The 768 px layout keeps cards stacked within each column (picture above text) as designed; the 960 px rule no longer touches `.demos`.

## Code Style Review

- [x] STYLE-01 **One job per file** — `publicPageSets.test.ts` is a separate guard.
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches** — ordered/flipped sizes and the listed/unlisted demo are tested.
- [x] STYLE-04 **Types document intent** — `EntryChoice` gains a typed `demo` kind.
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth** — demo defaults read from the engine; `sizeScale` uses the shared `isPositive`. (`fine()` remains for ranges.)
- [x] STYLE-08 **Comments explain why**
- [ ] STYLE-09 **Content lives in data** — the Hyades credits file mixes visitor credit content with technical notes (see I-218).
- [x] STYLE-10 **Small diffs** — 30 files, +359/−115; main.tsx churn is a block move.
