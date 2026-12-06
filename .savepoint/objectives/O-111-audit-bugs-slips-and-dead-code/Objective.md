---
id: O-111
title: Audit bugs, slips and dead code
status: in_progress
depends_on: []
release: G-035
priority: high
rank: 1
---

# O-111: Audit bugs, slips and dead code

## Outcome

1. **Bugs.** (1.3) `Scene.panels` and `Scene.views` accept fixed-point ids, from one shared id collector also used by `assembleScene`. (1.5b/1.5a) `addBodyFromElements` reads its epoch through the engine's one time reader (date-only and offset texts accepted as `TimeInput` promises; a huge number gives the element error code, never a raw RangeError), and `timeInputMs` refuses non-strings/non-numbers with its named error. (1.1) A view's `dispose()` leaves its scene graph reusable, so `<AstraeusScene>` under React StrictMode keeps sky figures; the disposal test checks every view keeps its group children.
2. **Small slips.** (1.10c) every object-valued part of `scene.look` is frozen generically (incl. `interface`); (1.7c) a throw inside the host's `onReady` goes to `onError` (or `console.error`), not an unhandled rejection; (1.4) `loadedFromUtcMs` returns null past the coverage end; (3.3b) `tools/check-shelf-split.mjs` covers `lookSliders` (marker `shelf-look-slider`), preferably by deriving its list from `src/shelf/`.
3. **Dead code.** Remove the five `*MoonsSystem` compositions (`assets/compositions.ts`), `spacecraftDiscrepancyMetric`, `discrepancyAt` and the never-set `TrackedBody.positionDiscrepancies`, `installJupiterMoonEphemeris`; move `satelliteMeanElements` into tests; for `initialObjectIdOf` (test-only, differs from the shell's time-aware `initialObjectId`) decide from its three tests whether they pin the shell's real rule and either retarget them at `initialObjectId` or delete helper and tests together.

## Why

G-035; the verified audit page above. 1.1, 1.3 and 1.5b are reachable by hosts.

## Success Conditions

1. Each bug: a test that fails on 0.14.5 (red first recorded), plus `publicErrorContract` extended with a Symbol and 1e16 on time inputs.
2. Each slip: a test where it has behaviour (freeze, onReady routing, past-end null); the shelf-split check run by hand passes and names lookSliders.
3. Dead code: `grep -r` across packages, tests, site and tools finds no reference; full gate green; packageBoundaries counts only go down.
4. API lock unchanged; CHANGELOG `## 0.14.6` with Fixed lines and an empty breaking list; Full Objective Check CLEAR; 0.14.6 published (owner: "fix minor bugs and remove dead code as part of 0.14.6"); bug fixes re-verified from npm.

## Architectural Considerations

- One id collector (STYLE-07); one time reader (`core/timeInput.ts`); `disposeOwned` pattern for views.
- Guardrails: API-03, API-05, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Decisions

Owner, 2026-12-06: scope "The 3 real bugs (Recommended)", "Dead code removal (Recommended)", "Small slips (Recommended)"; "Yes, close 0.14.5 (Recommended)". Standing orchestration rules (branch o111-audit-fixes).

## Boundaries

**In scope:** items listed in Outcome, their tests, CHANGELOG, Design reconciliation, Full Check, release, npm verification.

**Out of scope:** look-slider root refactor, structural refactors, renames.
