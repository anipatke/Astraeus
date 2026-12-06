---
id: T-519
title: Take out the three aids the owner dropped
objective: O-112
status: planned
check_waiver: {task: T-519, reason: 'Owner said "Yes, trim, recheck, then ask me (Recommended)" (2026-12-06): standing orchestration rules waive the optional step check; the Full Objective re-check covers the whole diff.', actor: {role: owner, session: plan-g036-20261206}, recorded_at: '2026-12-06T08:30:49Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g036-20261206}
---

# Take out the three aids the owner dropped

## Outcome

After reviewing on the preview, the owner dropped `distanceShells`, `floorGrid` and `distanceReadout` from 0.15.0 (Objective Decisions, 2026-12-06). Remove them completely — factories, views, switch ids, looks and address params (`shells`, `shellsopacity`, `grid`, `gridopacity`, `gridspacing`, `distances`), `LOOK_STEPS` entry, catalogue entries and examples, check-shelf-split markers/calls/rules, README/CHANGELOG/design-note text, unitless allowlist entries that no longer match (`spacing`, `cells`; keep `opacity` while boundarySpheres.opacity uses it), and their tests — leaving `boundarySphere`, `switchToggles`, the shared lazy aid stage, `KM_PER_PC`, `AidPlane`, `ScenePart`, and the opening-clock fix. Then re-measure and lower the raised size limits as far as the new numbers allow with the usual margins.

## User Check

The owner looks at the trimmed release on the preview before publishing.

## Done When

- No reference to the three removed parts remains (`grep -rn` over packages, tools, docs/architecture/scale-aids.md, README, CHANGELOG — record it); API lock: removals of the three parts' names only versus the branch, so versus 0.14.6 it is additions only (`boundarySphere`, `BoundarySphereInput`, `switchToggles`, its input types, `ScenePart`, `AidPlane`, `KM_PER_PC`, the `boundarySpheres` switch/looks, widened unions as the CHANGELOG breaking list says).
- `ShelfTile.switch`/`aid` and anything added only for the readout are removed if nothing else uses them; the shared stage keeps only what `boundarySphere` needs (keep it general, but no dead branches).
- Tests of removed parts are deleted (list each); tests of what stays (aidSwitchesMounted table now over `boundarySpheres` only, switchToggles, boundarySphere, sceneAids, clockHold, firstOpenGraph, readmeScaleAids example updated to sphere + toggles) are green; full `npm test` green.
- Sizes: `npm run measure:example` and the api/index.html, api/shelf.html page sizes and the astraeus unpacked size recorded; each raised limit (engine 1,866,000 / 536,200; api/index.html gzip 50,000; api/shelf.html 46,000 / 9,500; unpacked 10 MB) is lowered to the measured value plus the usual margin (engine: runner +~210 gzip +~190 raw plus ~300 B; pages: ~1–2%) but never below its 0.14.6 value; the pins move together (`publicBuild.test.ts` with `ENGINE_LIMIT`); comments record the owner's "lower back where possible".
- README "Scale aids" becomes a short boundary sphere + switchToggles section; CHANGELOG `## 0.15.0` lists only what ships; docs/architecture/scale-aids.md and viewer-interface.md §11 say the three were dropped (owner, 2026-12-06) and why.
- Browser: `npm run check:browser -- --tier quick --step catalogue` once.

## Context Files

`docs/architecture/scale-aids.md`, the T-511..T-517 Task files (what was added where), `packages/astraeus/CHANGELOG.md` (top only), `packages/astraeus/README.md` ("Scale aids" and "Page address" sections only).

## Design References

`.savepoint/Design.md` under "Viewer interface" (the O-112 paragraph).

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Remove part by part, re-running typecheck as you go; then sizes; then docs.

## Boundaries

No new features; boundarySphere and switchToggles behaviour unchanged.

## Technical Verification

Typecheck, eslint (use-typescript6 shim), prettier, full `npm test` from the repo root, check:pack, check-shelf-split default + `--import boundarySphere` and `--import switchToggles`, the catalogue browser step. Full Objective re-check follows.

## Technical Evidence

Pending execution.

## Drift Notes

Design.md O-112 paragraph must drop the three parts.
