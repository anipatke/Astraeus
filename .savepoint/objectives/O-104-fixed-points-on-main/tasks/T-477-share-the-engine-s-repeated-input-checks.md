---
id: T-477
objective: O-104
title: Share the engine's repeated input checks
status: planned
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-o104-20261205}
---

# Share the engine's repeated input checks

## Outcome

The small input helpers repeated across `packages/astraeus/src/api/`, such as `isText` (copied in about 10 modules) and its kin, have one shared home. So do the card-field checks used by `addBody`, `addBodySet` and `addFixedPoints`. Every public call keeps the same errors, codes and messages, and the engine's first download is smaller.

## User Check

None. This is internal and behaviour-preserving.

## Done When

- A grep shows each helper defined once and imported where it was copied. Each moved helper has a focused test, or an existing named test that covers it.
- Every `src/api` throw stays a `SceneError` with the same code (API-05). The README error table, the API lock and the reachable-type checks are unchanged.
- `npm run measure:example` reports the before and after first-download size, raw and gzip, in Technical Evidence.
- No public surface change.

## Context Files

`packages/astraeus/src/api/fixedPoints.ts`, `packages/astraeus/src/api/bodySetInput.ts`, `packages/astraeus/src/api/scene.ts` (`addBody`), `packages/astraeus/src/api/errors.ts`; the results of `grep -rn "function isText" packages/astraeus/src/api`.

## Design References

`.savepoint/Design.md` under `Errors and labels that tell the truth (O-083)`, `Size budgets are split`.

## Guardrails

API-04, API-05, STYLE-07, STYLE-10, TEST-01..03.

## Implementation Plan

1. Inventory the duplicates and their exact behaviours. Where two copies differ, keep each caller's behaviour.
2. Move the helpers to one module and update the imports.
3. Run the api tests and measure the size.

## Boundaries

No behaviour or message change. No public API change.

## Technical Verification

Focused tests while iterating. The coordinator runs the full gate per wave.

## Technical Evidence

Pending execution.

## Drift Notes

Pending.
