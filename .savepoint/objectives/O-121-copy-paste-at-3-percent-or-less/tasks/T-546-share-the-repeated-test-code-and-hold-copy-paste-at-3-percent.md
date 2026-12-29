---
id: T-546
objective: O-121
title: Share the repeated test code and hold copy-paste at 3 percent
status: done
check_waiver: {task: T-546, reason: 'Owner chose "Close, push, read coverage (Recommended)" (2026-12-29), told that this skips the optional extra task check; C-262 Full Objective Check is CLEAR.', actor: {role: owner, session: check-o117-c254-20261229}, recorded_at: '2026-12-29T07:29:35Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: check-o117-c254-20261229}
---

# Share the repeated test code and hold copy-paste at 3 percent

## Outcome

O-121 outcome.

## User Check

None visual. After the next official health check the board's copy-paste measure reads Good.

## Done When

- O-121 success conditions 1 to 3 met, each with a named result.

## Context Files

`packages/astraeus/tests/helpers/`, the test files that use them, `tools/health/copy-paste.mjs`, `package.json` (scripts, `devDependencies`), `docs/agents/build.md` (Health scanners).

## Design References

None: tests and tooling only.

## Guardrails

TEST-01, TEST-03, STYLE-03, STYLE-07, STYLE-10.

## Implementation Plan

1. Group the repeats by content; share setup code, then made-up test data.
2. Leave product code, release notes, the API lock file, the hooks and the mirrored scenes alone.
3. Add the gate as the last step of `npm run lint`, so CI and the release workflow run it with no workflow change.

## Boundaries

As O-121.

## Technical Verification

`quality_gates`, `check:engine-alone` (the engine's tests must still run without the site or demos). No browser step: no source, site or browser script changes.

## Technical Evidence

Executor session check-o117-c254-20261229, 2026-12-29, branch `o121-copy-paste`, on 5d05b397. The executor also planned this Task.

1. 3.71% to 2.67% (6,942 of 187,234 lines to 4,975 of 186,315), jscpd 5.4.0 with the health config's own skip list, unchanged. The official snapshot is still to run, at the Full Objective Check.
2. New helpers in `packages/astraeus/tests/helpers/`, used by the changed test files. `npm test` before the gate's own tests: 6527 passed, 2 skipped, the same as before the change. Lines with `expect(` or `assert` went from 11,432 to 11,429: one wait written four times is now written once, in `viewerPaths.ts`. No file under `packages/astraeus/src` changed.
3. `tools/health/copy-paste.mjs`, 0.7 s, last step of `npm run lint`; `copyPasteGate.test.ts` proves it fails above the limit, passes below it and fails when it reads nothing. jscpd 5.4.0 pinned as a development dependency: the lockfile gains jscpd and its eight platform files, all development only; a clean install reports 0 vulnerabilities.

Gates: `npm run lint`, `typecheck`, `build`, `check:engine-alone` pass; `npm test` 420 files, 6531 passed, 2 skipped.

Limits: the board's own reading uses the jscpd on the PATH (also 5.4.0 today), not the pinned one. No planted engine fault was run through the changed tests. Not run on Node 24 or GitHub.

### Repair after C-261

I-246 and I-247 repaired on f132f983; evidence is in their histories. Copy-paste now 2.68% (4,996 of 186,350 lines). lint, typecheck, build, check:engine-alone pass; npm test 421 files, 6540 passed, 2 skipped.

## Drift Notes

Reflected in `docs/agents/build.md`; no architecture change.
