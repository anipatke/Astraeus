---
id: T-508
title: Tidy the small slips from the audit
objective: O-111
status: done
check_waiver: {task: T-508, reason: 'Owner said "Also fix minor bugs and remove dead code as part of 0.14.6" (2026-12-06), running O-111 like O-110: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g035-20261206}, recorded_at: '2026-12-06T02:38:19Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g035-20261206}
---

# Tidy the small slips from the audit

## Outcome

O-111 Outcome 2: audit rows 1.10c, 1.7c, 1.4, 3.3b.

## User Check

None.

## Done When

- 1.10c: every object-valued part of `scene.look` is frozen by a generic rule (not a list), `interface` included; `tests/sceneLookReads.test.ts` gets a new case that walks every object-valued part (do not change its existing list case).
- 1.7c: in `api/AstraeusScene.tsx` (~188-193) a throw inside the host's `onReady` goes to `onError` (or `console.error` when none), not an unhandled rejection; test.
- 1.4: `core/chebyshevEphemeris.ts` `loadedFromUtcMs` (~325-332) returns null past the coverage end; test.
- 3.3b: `tools/check-shelf-split.mjs` covers `lookSliders` (marker `shelf-look-slider`, `src/shelf/lookSliders/View.tsx`), ideally deriving its list from the folders in `src/shelf/` so a new part cannot be missed; run it by hand for lookSliders and record the result (it builds; no browser).
- CHANGELOG `## 0.14.6` Fixed lines (section exists).

## Context Files

`packages/astraeus/src/api/scene.ts` (look read ~432-434), `packages/astraeus/src/api/AstraeusScene.tsx`, `packages/astraeus/src/core/chebyshevEphemeris.ts`, `tools/check-shelf-split.mjs`, `packages/astraeus/tests/sceneLookReads.test.ts`, the AstraeusScene/onReady tests (`grep -rln onReady packages/astraeus/tests`), chebyshev tests. The verified audit rows (evidence with file:line) are in the audit page https://claude.ai/artifact/FFvLbNcDn1GPUuHidDcJ8H ("Every finding" table); a copy of the verification notes is at `/tmp/claude-1000/-home-user-code-Astraeus/c99413ae-0498-4fec-94dc-3e845206ec36/scratchpad/drafts111/verified.md` (read only the rows named here). `packages/astraeus/CHANGELOG.md` (top only).

## Design References

None beyond the files named.

## Guardrails

API-03, API-05, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Generic freeze; onReady routing; past-end null.
2. Shelf-split coverage; tests; CHANGELOG.

## Boundaries

Only the items named; no public API change; never change an existing test's setup (new cases fine).

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the REPO ROOT on added/changed and covering tests plus `grep -rl "<changed module>" packages/*/tests` hits, `apiImports.test.ts`, `lookDrift.test.ts`, the API lock test and `packages/astraeus-site/tests`. No browser runs. Full gate at the Full Objective Check (`docs/agents/verification.md`; `agent-skills/references/check-method.md`).

## Technical Evidence

Extra reads: none beyond Context Files (also read `verified.md` rows 1.4, 1.7c, 1.10c, 3.3b; `tests/lifecycle.test.ts` head and `tests/moonLoadedFrom1950.test.ts` as fixture patterns for new tests).

| Done When | Evidence |
|---|---|
| 1.10c generic freeze incl. `interface` | `api/scene.ts` look getter freezes every object-valued part of the read (`Object.values`); new case in `tests/sceneLookReads.test.ts` walks every object part and asserts `interface` is among them and frozen. Existing list case untouched. |
| 1.7c onReady throw | `api/AstraeusScene.tsx`: try/catch around `onReady`, routed through `report` (onError, else console.error). New `tests/onReadyThrows.test.ts`: onError path and console.error path, both assert no `unhandledRejection`. |
| 1.4 past-end null | `core/chebyshevEphemeris.ts` `loadedFromUtcMs` returns null when `timeUtcMs > boundsOf(bodyId).endUtcMs`, checked before the time-scale conversion (which throws past the table). New `tests/loadedFromPastEnd.test.ts` (last chunk loaded: inside answers, +1 day and 2031 null). |
| 3.3b shelf split | `tools/check-shelf-split.mjs`: `lookSliders: "shelf-look-slider"` in MARKERS, a call entry, and a load-time check that MARKERS equals the folders of `src/shelf` (throws on a missing or stale part). `node tools/check-shelf-split.mjs --import lookSliders` (builds, no browser): "ok, no other part's marker class in the emitted JS" (2243437 B raw, 767268 B gzip). Default run `--no-build`: ok. |
| CHANGELOG | Three Fixed lines under `## 0.14.6` in `packages/astraeus/CHANGELOG.md` (the changelog is per package; there is no root one). |

Red-first: with HEAD's three source files restored, the 4 new cases failed (loadedFromPastEnd 1, onReadyThrows 2, sceneLookReads freeze 1); with the fixes they pass. Fix files then copied back.

Gates: `npm run typecheck` clean; eslint (typescript6 wrapper) on all 7 changed code files clean; prettier clean on them and the CHANGELOG (after `--write` of scene.ts and sceneLookReads.test.ts). Vitest from root, focused set: sceneLookReads, loadedFromPastEnd, onReadyThrows, lifecycle, moonLoadedFrom1950, chebyshevEphemeris, lookDrift, apiImports, orbitSetSync, dataSpans, jupiterMoonsEphemeris, publicApi, viewerHandleType and packages/astraeus-site/tests: 60 files, 683 tests pass. A mistaken empty-argument run executed the whole suite once: 397 files, 6137 passed, 2 skipped (so the API lock test passed; no API change).

Files changed: packages/astraeus/src/api/AstraeusScene.tsx, src/api/scene.ts, src/core/chebyshevEphemeris.ts, tests/sceneLookReads.test.ts (one new case), tests/loadedFromPastEnd.test.ts (new), tests/onReadyThrows.test.ts (new), tools/check-shelf-split.mjs, packages/astraeus/CHANGELOG.md, this Task.

Limitations: the throwing-onReady test relies on an 80 ms settle wait. The shelf-split script is still run by hand, not a gate.

## Drift Notes

None (no architecture change; the shelf-split script now fails at load when a `src/shelf` folder lacks a marker).

Coordinator, 2026-12-06: full gate lint 0, typecheck 0, npm test 397 files / 6,137 tests. Marked done under the standing orchestration rule (owner: "Also fix minor bugs and remove dead code as part of 0.14.6").
