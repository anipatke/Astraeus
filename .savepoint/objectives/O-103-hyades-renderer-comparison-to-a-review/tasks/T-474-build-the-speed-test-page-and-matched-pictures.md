---
id: T-474
objective: O-103
title: Build the speed-test page and matched pictures
status: planned
check_waiver: {task: T-474, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: [{task: T-473, requires: clear}, {task: T-476, requires: clear}]
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Build the speed-test page and matched pictures

## Outcome

A benchmark mode of the Hyades entry on the local preview runs one fixed camera path for each cell: the Earth view held for a fixed time, then one orbit through the core. The viewport and pixel ratio are fixed (`devicePixelRatio` capped to one stated value, and the canvas size reported). The cells are variant A, B, C off and C at the ceiling × the real 927 and seeded 1k, 2k, 5k and (as a stretch) 10k. Each cell reports median and p95 frame time, draw calls (`renderer.info`), label count, device and browser, with warm-up frames discarded. The page shows a results table with a copy button. The owner runs it on a real phone and desktop. Matched captures (Earth view and mid-orbit) are made headlessly from the same path for visuals only.

## User Check

The owner opens the benchmark address on their desktop and on their phone (over Wi-Fi to this machine; the builder gives the exact steps, including any WSL or Windows port setting), lets it run, and pastes the table back. This takes about 5–10 minutes per device.

## Done When

- The camera path, seed, cluster volume and exposure are identical across variants; a test proves the path is deterministic.
- Captures of every variant from both poses are saved under `docs/evidence/hyades-<utc>/`, with the viewport and pixel ratio recorded. Only one browser job runs at a time.
- The tests that couldn't be run are named (for example, a 10k cell that didn't finish on the phone).
- Owner validation records the pasted tables.

## Context Files

The Hyades scene and variant files, the stress generator, `docs/agents/browser-policy.md`, and `tools/validate/driver.mjs` (capture helpers only).

## Design References

`.savepoint/Design.md` under `Verification in tiers (O-086)`.

## Guardrails

TEST-01, API-03.

## Implementation Plan

1. Add the benchmark mode and frame timing.
2. Build the results table and copy button.
3. Write the capture script.
4. Write the phone-access steps for the owner.

## Boundaries

No new browser-tier step in the shared gates; the timings are owner evidence, not a gate.

## Technical Verification

Demo tests; configured gates at handoff.

## Technical Evidence

Pending execution.

## Drift Notes

Pending.
