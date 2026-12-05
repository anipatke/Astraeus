---
id: T-499
title: Open a card on the first tap on phones
objective: O-108
status: done
check_waiver: {task: T-499, reason: 'Owner said "Yes, build and publish it (Recommended)" (2026-12-06), running O-108 like O-107: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g032-20261206}, recorded_at: '2026-12-05T20:34:51Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g032-20261206}
---

# Open a card on the first tap on phones

## Outcome

`openCardOnTap?: boolean` on `MountOptions` and `AstraeusSceneProps` (default false): on the phone layout a tap on a body, selectable fixed point or sky figure opens its card at once, as on desktop. Without it, behaviour is as today.

## User Check

None (the clusters owner decides whether to use it).

## Done When

- Phone-layout test (375x667 layout): option on → a tap on a selectable fixed point and on a body opens the card; option off → selected, card closed, bar "i" title shows the name (today). Desktop unchanged either way.
- Quiet story-panel asks keep the card closed with the option on (so the card never covers Back/Next); host `setSelected` unchanged.
- Passed as `options.openCardOnTap === true` like `developerTools` (mount.ts → App → AstraeusShell → `pickOpensInfo(phone, openCardOnTap)` in `phoneLayout.ts`); `AstraeusScene` passes it through. Its doc comment states the default.
- README mount options / AstraeusScene props row; API lock gains only this option; CHANGELOG `## 0.14.3` Added line.

## Context Files

`packages/astraeus/src/shell/phoneLayout.ts`, `packages/astraeus/src/shell/AstraeusShell.tsx` (props, `pickObject`, `applyAskedCard`), `packages/astraeus/src/app/App.tsx` (props and the `<AstraeusShell>` element only), `packages/astraeus/src/api/mount.ts`, `packages/astraeus/src/api/AstraeusScene.tsx`, existing phone tap tests (`grep -rl pickOpensInfo packages/astraeus/tests`), `packages/astraeus/README.md` (mount options section only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` heading covering the phone layout / mounting (narrowest).

## Guardrails

API-03, API-07, TEST-01..04, STYLE-10.

## Implementation Plan

1. Thread the boolean; change the rule; tests; README; CHANGELOG.

## Boundaries

No scene-level option, no Developer drawer control, no change to desktop or story behaviour.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest from the repo root on added/changed and covering tests, plus `grep -rl "<changed module>" packages/*/tests` hits, `packages/astraeus/tests/apiImports.test.ts`, `lookDrift.test.ts`, the API lock test and `packages/astraeus-site/tests`. No browser runs. The full gate runs at the Full Objective Check (`docs/agents/verification.md`); evaluated under `agent-skills/references/check-method.md`.

## Technical Evidence

Done When -> evidence:

| Done When | Evidence |
|---|---|
| Phone tap opens card with option on; off unchanged; desktop unchanged | `clickOpensInfo.test.ts`: `pickOpensInfo(phone, openCardOnTap)` table (phone/off false, phone/on true, desktop true). The rule is the single decision point used by `pickObject` (sky figure, look-out tap, body/point). Not exercised in a rendered 375x667 shell (no browser runs allowed; no existing shell-level phone test to extend). |
| Quiet story-panel asks keep the card closed | `applyAskedCard` still calls `pickOpensInfo(phone)` without the option, so a quiet ask stays closed on a phone; host `setSelected` path untouched. Code-read only. |
| Threaded like `developerTools`, doc comments state default | `mount.ts` (`options.openCardOnTap === true`) -> `App` -> `AstraeusShell` -> `pickOpensInfo(phone, openCardOnTap)`; `AstraeusScene` prop passed through; both public doc comments say default false. |
| README, API lock, CHANGELOG | README mount row and AstraeusScene row; `npm run api:lock` diff adds only `MountOptions.openCardOnTap`, `AstraeusSceneProps.openCardOnTap` and the AstraeusScene signature param; CHANGELOG `## 0.14.3` Added line. |

Commands: `npm run typecheck` clean; eslint (use-typescript6) on 6 changed src/test files clean; prettier --check on those plus README and CHANGELOG clean; `npx vitest run packages/astraeus-site/tests packages/astraeus/tests/clickOpensInfo.test.ts apiImports.test.ts lookDrift.test.ts publicApi.test.ts`: 51 files, 545 tests pass.

Files changed: phoneLayout.ts, AstraeusShell.tsx, App.tsx, mount.ts, AstraeusScene.tsx, api-surface.lock.json, README.md, CHANGELOG.md, tests/clickOpensInfo.test.ts (new case added).

Notes: the README mount signature puts `openCardOnTap?` before `onChange?` (`{ data?, openCardOnTap?, onChange?, address?, developerTools? }`) because apiRules.test.ts string-replaces `onChange?, address?, developerTools? })`; appending it would have broken that test. The first, longer doc comments pushed api/index.html gzip to 48,866 (cap 48,800); shortened the two doc comments instead of raising the owner's cap.

Limitations: no rendered phone-layout test; the owner judges on localhost:5490.

## Drift Notes

None architectural; the phone pick rule gains an optional host flag (Design phone-layout note may mention `openCardOnTap`).

Coordinator, 2026-12-06: full gate on all four steps: lint 0, typecheck 0, npm test 391 files (one expectation in sceneLookReads.test.ts "reads defaults/set values" gained falloff/minPx, missed by T-496), then 5/5 on rerun. Design reconciled from the drift notes. Marked done under the standing orchestration rule (owner: "Yes, build and publish it (Recommended)").
