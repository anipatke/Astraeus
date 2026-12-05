---
id: T-499
title: Open a card on the first tap on phones
objective: O-108
status: planned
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

Pending execution.

## Drift Notes

Record for reconciliation before the Full Check (T-check-land step reconciles them).
