---
id: I-247
title: "The copy-paste gate silently passes on malformed or unknown CLI arguments"
type: defect
status: resolved
source:
  kind: check
  check: C-261
  actor: {role: checker, session: check-o121-c261-20261229}
  at: '2026-12-29T06:39:00Z'
tasks: [T-546]
checks: [C-261, C-262]
severity: low
resolution:
  disposition: verified
  check: C-262
  actor: {role: checker, session: check-o121-c262-20261229}
  at: '2026-12-29T07:03:00Z'
  reason: 'C-262 is CLEAR: every malformed invocation in I-247 failed on f132f983 (exiting 0 or crashing with TypeError) and exited 1 cleanly on 27aed4ac before creating a temp dir, with 0 leaked temp dirs and unaffected lint, check:copy-paste, and CI wiring.'
history:
  - at: '2026-12-29T06:39:00Z'
    actor: {role: checker, session: check-o121-c261-20261229}
    kind: observed
    check: C-261
    note: 'Found by Full Objective Check C-261 of O-121 on f132f983: tools/health/copy-paste.mjs parses only process.argv.indexOf("--root") without validating empty, duplicate, equals-form, positional, or unknown arguments, so malformed invocations silently scan the repo (2.67%) or first folder and exit 0.'
  - at: '2026-12-29T06:48:19Z'
    actor: {role: owner, session: check-o117-c254-20261229}
    kind: owner_decision
    note: 'Owner: "yes, fix both and have gemini re-check".'
  - at: '2026-12-29T06:48:19Z'
    actor: {role: executor, session: check-o117-c254-20261229}
    kind: repair_attempted
    note: 'copy-paste.mjs takes no arguments, or exactly --root and a non-empty folder; anything else exits 1 with one copy-paste: line, before a temporary folder is made. copyPasteGate.test.ts: 7 new cases (no folder, empty, equals form, mistyped option, folder alone, two folders, something after it), all failing on f132f983. lint, typecheck, build, check:engine-alone pass; npm test 421 files, 6540 passed, 2 skipped.'
  - at: '2026-12-29T07:03:00Z'
    actor: {role: checker, session: check-o121-c262-20261229}
    kind: rechecked
    check: C-262
    note: 'C-262 (CLEAR) at 27aed4ac: replayed all 6 I-247 invocations plus --root <3%> x, empty single arg, --help, and boundary cases on f132f983 and HEAD. On f132f983 all malformed forms except bare --root exited 0 (bare --root crashed with uncaught TypeError at node:path:1272); on HEAD all 9 exited 1 with one clean copy-paste: refusal line, 0 leaked temp dirs, and 9/9 refused cleanly even with read-only TMPDIR (proving rejection before mkdtempSync). Threshold boundary exact (3.00% exit 0, 3.10% exit 1); empty/ignored/blank/nonexistent/file/whitespace/--root --root all exit 1 with 0 leaked temp dirs. Replaying HEAD copyPasteGate.test.ts on f132f983 failed all 7 new cases (7 failed, 4 passed); passed 11/11 on HEAD. npm run lint (17.6 s), npm run check:copy-paste (2.68%, 4996/186350 lines), and workflowParity.test.ts (25/25) pass; package.json, package-lock.json, ci.yml, publish.yml, and health/config.json unchanged since f132f983. Resolved as verified.'
---

# I-247: The copy-paste gate silently passes on malformed or unknown CLI arguments

## Summary

Violates O-121 SC3 ("A named command (jscpd pinned as a development dependency, with the health config's ignore list) fails above 3% and runs in CI") on the malformed-input / bypass axis: `tools/health/copy-paste.mjs` silently ignores unknown flags, `--root=<dir>`, positional paths, duplicate `--root` flags, and empty `--root ""`, scanning the repository root (or first directory) and exiting `0` even when pointed at a directory well above 3%.

## Evidence

`tools/health/copy-paste.mjs:12-13`:

```js
const at = process.argv.indexOf("--root");
const root = at === -1 ? project : resolve(process.argv[at + 1]);
```

Smallest reproducible invocations against `HEAD` (`f132f983`), where `high-dup` is a directory with 33.33% duplication (`40` of `120` lines) and `under-3pct` has 3.00% (`30` of `1000` lines):

| Invocation | Expected | Actual |
|---|---|---|
| `node tools/health/copy-paste.mjs --root ""` | Exit 1 naming invalid `--root` | **Exit 0**: `copy-paste: 2.67% (4975 of 186315 lines), limit 3%` (`resolve("")` resolves to `cwd`) |
| `node tools/health/copy-paste.mjs --root=/tmp/.../high-dup` | Exit 1 (either scan `high-dup` or reject unknown flag) | **Exit 0**: `copy-paste: 2.67% (4975 of 186315 lines), limit 3%` |
| `node tools/health/copy-paste.mjs --rot /tmp/.../high-dup` | Exit 1 naming unknown argument `--rot` | **Exit 0**: `copy-paste: 2.67% (4975 of 186315 lines), limit 3%` |
| `node tools/health/copy-paste.mjs /tmp/.../high-dup` | Exit 1 naming unexpected positional argument | **Exit 0**: `copy-paste: 2.67% (4975 of 186315 lines), limit 3%` |
| `node tools/health/copy-paste.mjs --root /tmp/.../under-3pct --root /tmp/.../high-dup` | Exit 1 naming duplicate `--root` | **Exit 0**: `copy-paste: 3.00% (30 of 1000 lines), limit 3%` |
| `node tools/health/copy-paste.mjs --root` | Clean `copy-paste:` error, exit 1 | Exit 1 with raw uncaught `TypeError [ERR_INVALID_ARG_TYPE]` stack trace outside `try/catch` |

Note: CI (`.github/workflows/ci.yml`), release (`.github/workflows/publish.yml`), `npm run lint`, and `npm run check:copy-paste` invoke `node tools/health/copy-paste.mjs` with no arguments, so those invocations are unaffected.

Missing test evidence: `packages/astraeus-site/tests/copyPasteGate.test.ts` covers only valid `--root <dir>` (above limit, below limit, empty dir) and the `package.json` lint script string; it has no negative tests for malformed, empty, duplicate, or unknown CLI arguments.

## Proof Needed

- `tools/health/copy-paste.mjs` validates `process.argv.slice(2)` inside its error handler, rejecting any unknown flag, unexpected positional argument, missing or empty `--root` value, or duplicate `--root` with exit code `1` and a clean `copy-paste:` message (without leaking temp directories).
- `packages/astraeus-site/tests/copyPasteGate.test.ts` covers those malformed CLI invocations and fails against `f132f983` before the fix.
