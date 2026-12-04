---
id: T-475
objective: O-103
title: Write the review page and run the final check
status: done
check_waiver: {task: T-475, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: []
owner_validation: {required: true, accepted_check: C-229, accepted_by: {role: owner, session: morning-o103-20261205}}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Write the review page and run the final check

## Outcome

Design.md is reconciled from this Objective's Drift Notes. A private review artifact brings back: what was reused or extracted and what changed; matched visuals A/B/C from both poses; the owner's benchmark table (phone first); notes on bright-star clarity, clutter, touch picking and glow or twinkle value; tests not run; and a recommendation. The renderer decision is left to the owner. Then comes the Full Objective Check, including the regression evidence for the Sun, planet lighting, belt and showers.

## User Check

The owner reads the review page and decides A, B, C or neither, which settles the next step (Pleiades is a separate project).

## Done When

- Design.md `Core layers and demos` (and any heading the Drift Notes name) states the layer as experimental and branch-only.
- The review artifact is published privately, with its link in Technical Evidence.
- The Full Objective Check ran (gates plus the browser steps per `docs/agents/browser-policy.md`, including `look-out` and the planets and showers steps for lighting, belt and meteors).
- Nothing is merged, pushed or published.

## Context Files

All O-103 Task Drift Notes and Technical Evidence, `docs/evidence/hyades-*/`, `.savepoint/Design.md` under `Core layers and demos`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`.

## Guardrails

TEST-01..04, PROV-01.

## Implementation Plan

1. Reconcile Design.md.
2. Write and publish the review page.
3. Hand off to the Full Objective Check.

## Boundaries

No renderer decision, no merge, no push, no Pleiades.

## Technical Verification

Full Objective Check per `docs/agents/verification.md`.

## Technical Evidence

**Status: `stage: audit` for this builder's part (Design reconciliation and the review facts).** The coordinator writes and publishes the review artifact and runs the Full Objective Check; owner validation (reading the review and deciding A, B, C or neither) is pending. Builder session 2026-12-04, orchestrated, step check waived.

**Done When → evidence.**

| Done When | Evidence |
|---|---|
| Design.md `Core layers and demos` (and any heading the Drift Notes name) states the layer as experimental and branch-only | `.savepoint/Design.md` › `Core layers and demos`: new paragraphs "Fixed points (experimental, branch `o103-hyades-renderer-spike` only; O-103)" and "Hyades spike demo (local only)"; › `Size budgets are split`: the branch-only cap with the owner quote and the rolldown lazy-chunk cost; › `Components/Codebase Map`: an `astraeus-demo-hyades` row marked private and branch-only. `npx prettier --check .savepoint/Design.md` clean. |
| The review artifact is published privately, with its link in Technical Evidence | Coordinator's step (not this builder). Facts for it handed over at `/tmp/claude-1000/-home-user-code-Astraeus/e9c49345-2b7e-4ac9-b032-c060929ba782/scratchpad/review-facts.md` (session scratchpad, outside the repo). Published privately by the coordinator 2026-12-04: https://claude.ai/artifact/7LJfERy2SBF6uz8msFSMuZ ("Hyades renderer review"; embeds A/B/C main-cluster captures from hyades-bench-20261204T094459Z and the two side-on scale captures; recommendation: adopt C, keep the layer experimental until its size on main and a cheaper-phone test are settled; decision left to the owner). |
| The Full Objective Check ran (gates plus browser steps incl. `look-out`, planets and showers) | Pending: the coordinator hands off to a fresh `savepoint-check` session. Known before it: `npm run check:public-build` fails on this branch with "assets/api-*.js imports assets/jsx-runtime-*.js / address-*.js, which the page set does not list" (T-474 evidence); the coordinator reports the same failure on a fresh worktree of main, so it is not caused by O-103. **Correction (2026-12-04, repair builder after C-228):** that main result was wrong. C-228 found main f53f8577 passes in an identical worktree and bisected the failure to 59aa6cbd (T-470's lazy `FixedPointsView` chunk); the coordinator's worktree had its whole `node_modules` symlinked to the main checkout, so the workspace links resolved to this branch's packages. The failure is O-103's, recorded as I-214. |
| Nothing is merged, pushed or published | This builder made no commit, push, merge or publish; files changed are listed below. |

**Drift Notes accounted for (Deferred Design reconciliation).**

| Note (Task) | Disposition |
|---|---|
| T-469 layer decision: method, input, drawing, reach, picking, first download, API lock, files | Reflected in Design.md › `Core layers and demos` ("Fixed points…": method, `@experimental`, lazy view, stages, cover, picking/labels, lock and CHANGELOG). The proposed `scene.fixedPoints` read was not built (STYLE-05): non-architectural, nothing to reflect. Named unchanged tests: verification detail, carried by the review facts and the Full Check, non-architectural. |
| T-469 brief correction (`skyVisible: false`, not `sky: false`) | Non-architectural: a wording correction to the brief; Design states "sky off". |
| T-470 built shape (`flicker.amountFraction`, `fixedPointMakers`, per-viewer views, stages 2b/5c, `pickCandidatesOf`, `sceneTargets.fixedPointViews`, cover) | Reflected in Design.md › `Core layers and demos`. |
| T-470 deliberate duplication (`TRACK_LAYER`, EQJ swap) | Reflected in Design.md › `Size budgets are split` (the reason) — revisit on adoption. |
| T-470 rolldown lazy-import cost; branch-only cap | Reflected in Design.md › `Size budgets are split`. |
| T-470 `index` unitless (owner-approved) | Reflected in Design.md › `Core layers and demos`. |
| T-471 new package, package count 14 | Reflected in Design.md › `Core layers and demos` ("Hyades spike demo") and › `Components/Codebase Map` (row). |
| T-471 CDS licence URL 404 | Non-architectural: a source-citation detail kept in `credits/hyades.md`. |
| T-472 local-only entry, `SYNTHETIC_KEYS`, site dependency, shared `starMapping.ts` | Reflected in Design.md › `Core layers and demos` ("Hyades spike demo"). |
| T-472 `publicBuild.test.ts` key regex, `demoAbout.test.ts` count 3→4 | Non-architectural: test assertions following a new local entry; listed in the review facts. |
| T-473 Star Explorer deviations 1–10 | Non-architectural (demo look); Design points to T-473's Drift Notes. |
| T-473 `&variant`, `&members`, C's capped subset, glow port files, switch by rebuild with `setStartView`, `listed` | Reflected in Design.md › `Core layers and demos` (both paragraphs). The Camera panel it names was later removed by the owner's bar change (T-473 "Bar"); Design describes the bar as built. |
| T-473 engine follow-ups (flicker shape/size, softness, runtime show/hide, look-out direction preset, set label hidden while listed) | Reflected as "Known gaps" in Design.md › `Core layers and demos` where architectural (show/hide, flicker, softness); the look-out direction preset and hidden-but-listed label are open follow-ups in the review facts, non-architectural until decided. |
| T-474 `&bench`, `&cells`, `&pose`, `capture-bench.mjs`, `--lan` | Reflected in Design.md › `Core layers and demos` ("Hyades spike demo"). |
| T-474 Verification in tiers: no change | Non-architectural: the bench is owner evidence, not a gate; that heading is unchanged. |
| T-474 public renderer stats follow-up | Reflected as a known gap in Design.md › `Core layers and demos`. |
| T-476 `&scale=` modes, `scaleCheck.ts`, aids as unlisted sets and sky figures | Reflected in Design.md › `Core layers and demos` ("Hyades spike demo"). |
| T-476 opening camera cannot stand at a fixed point; no orbit FOV or orthographic option | First reflected as a known gap; the second is non-architectural for this branch (a 5° look-out from an aid point stood in) and is listed as a follow-up in the review facts. |

**Commands run.** `npx prettier --check .savepoint/Design.md <this Task file>` (clean); `savepoint resume` (loads). `git diff --stat main...HEAD -- packages/astraeus/src` (13 files, +579 −12) and related diffs, read-only, for the review facts. No code changed, so no typecheck, eslint or vitest run.

**Files changed.** `.savepoint/Design.md` (three headings above); this Task file. Outside the repo: the review facts file above.

**Reads.** Builder rules; `agent-skills/savepoint-task/SKILL.md`; Objective.md; T-469..T-476 in full (Context Files). Design.md by heading only: `Core layers and demos`, `Size budgets are split`, `Components/Codebase Map` (extra, reason: T-471's note names the codebase map). Extra reads (reason: exact figures for Design and the review facts): `docs/architecture/reconciliation-history.md` › `Size budgets are split` (house pattern); `packages/astraeus-site/tools/validate/engine-budget.mjs` cap lines on HEAD and main; `packages/astraeus/CHANGELOG.md` top section; `grep` of `listed`/`addFixedPoints` in `src/api/fixedPoints.ts` and `scene.ts`; `docs/evidence/hyades-bench-20261204T094459Z/capture.json`; `git log main..HEAD` and `git diff` of the site tests.

**Limitations.** The review artifact, the Full Objective Check and the owner's decision are not this builder's and are not done. Design describes the branch as built; if the branch is not merged, these paragraphs go with it.

### Owner acceptance (2026-12-04T20:00:46Z)

Owner, 2026-12-05: chose "C: dots + glow on the brightest (Recommended)" as the stellar renderer, and answered "Accept all four (Recommended)" to signing off T-473 (the look, including the Moon button), T-474 (the phone and desktop bench tables), T-476 (the scale check verdict) and T-475 (the review and the C choice). This is recorded against C-229 (CLEAR) and marked done by the coordinator on the owner's instruction.

## Drift Notes

None new. The deferred notes of T-469..T-476 are accounted for in the table above.
