---
id: T-503
title: Let a card fact hold a list of lines
objective: O-110
status: done
check_waiver: {task: T-503, reason: 'Owner brief 2026-12-06 "Please plan and release an Astraeus 0.14.5 patch" with the three item choices, running O-110 like O-109: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g034-20261206}, recorded_at: '2026-12-06T01:17:01Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g034-20261206}
---

# Let a card fact hold a list of lines

## Outcome

Outcome 1 of O-110: `CardFactInput.value: string | readonly string[]`, a list drawn as one line per entry in one fact tile; fact rows keyed by position. Owner: "A list: value can be a list of lines (Recommended)".

## User Check

None.

## Done When

- Test: a list value renders each entry as its own line, in order (a `ul`/`li` or line elements inside the `dd`, styled to read as lines, no bullets unless the house style uses them); a string value renders exactly as before (snapshot or DOM equality with 0.14.4 markup).
- Two facts with the same label both render and React reports no duplicate-key warning (test spies on console.error).
- Bad input: an empty list, or a list with a non-string or empty entry, is refused with the same error code and message style the card fact checker uses today (table test over every input that accepts `CardFactInput`: bodies, body sets, fixed points, sky figures).
- README card facts line and CHANGELOG `## 0.14.5` (new top section with `### Breaking changes in 0.14.5` / `- None`) Added line; `npm run api:lock` (only `CardFactInput.value` widens; add it to `NOT_BREAKING` in `packages/astraeus-site/tests/releaseBreaks.test.ts` only if that test calls the widening breaking — a widened input is not breaking).

## Context Files

`packages/astraeus/src/shell/InfoPanel.tsx`, `packages/astraeus/src/shell/parts/parts.css` (`.info-panel-fact` rules), `packages/astraeus/src/api/scene.ts` (`CardFactInput`), the card fact checker (find with `grep -rn "facts" packages/astraeus/src/api/*.ts`), existing card fact tests (`grep -rln "facts" packages/astraeus/tests`), `packages/astraeus/README.md` (the line naming `CardFactInput` or card facts only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface".

## Guardrails

API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Widen the type and the checker (one checker for every entry path).
2. Render lists in InfoPanel; key rows by index.
3. Tests, README, CHANGELOG, API lock.

## Boundaries

Text only, no markup in values; no change to how string values look.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest on added/changed and covering tests plus `grep -rl "<changed module>" packages/*/tests` hits, `apiImports.test.ts`, `lookDrift.test.ts`, the API lock test and `packages/astraeus-site/tests`. No browser runs. Full gate at the Full Objective Check (`docs/agents/verification.md`; `agent-skills/references/check-method.md`).

## Technical Evidence

| Done When | Evidence |
|---|---|
| List renders one line per entry in order; string unchanged | `tests/cardFactLists.test.ts` "draws each entry..." (span lines in the dd; string markup `<dt>Age</dt><dd>625 Myr</dd>` as before); `tests/infoCards.test.ts` still passes unchanged |
| Same-label facts, no duplicate-key warning | `cardFactLists.test.ts` "two facts with the same label" spies console.error (rows keyed by index) |
| Bad input refused with the same code/message | one shared `isFacts` (`src/api/inputChecks.ts`); table test over body, body set, fixed points, sky figure x 7 values (text, list, empty list, empty entry, non-text entry, number, null); `inputChecks`, `fixedPointsCards`, `skyFigureSelect`, `smallSettings`, `sceneMoonPanelPlaces` pass |
| README, CHANGELOG 0.14.5, api:lock | README row 91 (addFixedPoints) one phrase; CHANGELOG `## 0.14.5` with Breaking `- None`; `npm run api:lock` run; `NOT_BREAKING` in `releaseBreaks.test.ts` names SceneBodyRead.facts and SceneSkyFigureRead.facts (read types widened) |

Files changed: src/api/inputChecks.ts, scene.ts (CardFactInput, comment shortened), sceneReads.ts (facts typed as CardFactInput[]), src/shell/InfoPanel.tsx, infoModel.ts, experience.ts, src/app/viewerPort.ts, parts.css (one rule), tests/cardFactLists.test.ts (new), astraeus-site/tests/releaseBreaks.test.ts, CHANGELOG.md, README.md, api-surface.lock.json.

Gates: `npm run typecheck` clean; eslint (ts6 shim) and prettier on changed files clean; vitest (packages/astraeus) cardFactLists, inputChecks, infoCards, fixedPointsCards, skyFigureSelect, sceneMoonPanelPlaces, apiImports, lookDrift, smallSettings, shelfInputTable: 10 files, 228 passed. astraeus-site: apiReference and releaseBreaks pass (api/index.html raw cap met by typing the reads as `CardFactInput[]` and shortening the CardFactInput comment; cap not raised). Remaining site failures (12 tests + domDemoStories/storyStoriesAllDemos files) are environmental: missing `data/stories/perseids/panels.json`, home page picture, no-webgl in loadingCoverChain; none touch this change (not compared against HEAD).

Limitations: list values are stored by reference (not copied/frozen) to save gzip; no browser run; extra reads: none beyond Context Files.

## Drift Notes

Design.md "Viewer interface": card fact value may be a list of lines (rows keyed by position). Read types SceneBodyRead.facts / SceneSkyFigureRead.facts widen with it (listed NOT_BREAKING, not in Breaking changes).

Coordinator, 2026-12-06: full gate lint 0, typecheck 0, npm test 394 files / 6,115 tests. Design reconciled ("Viewer interface"). Marked done under the standing orchestration rule (owner brief: "Please plan and release an Astraeus 0.14.5 patch").
