---
id: C-237
scope: {kind: objective, id: O-109}
result: CLEAR
checked_by: {role: checker, session: check-o109-20261206}
executed_session: orchestrate-o109-20261206 (coordinator); T-501 builder under the coordinator
checked_at: '2026-12-05T23:43:00Z'
health_snapshot: sha256:71082eae32e957a1e600d34e63945bd7f7bb6f07c89702120f096744b36fa8ce
reviewed:
  base_commit: 63be3bd9
  head_commit: 64465cc4
  files: [packages/astraeus/src/app/look.ts, packages/astraeus/tests/look.test.ts, packages/astraeus/tests/lookSliders.test.ts, packages/astraeus/tests/sunGlowFalloff.test.ts, packages/astraeus/README.md, packages/astraeus/CHANGELOG.md, packages/astraeus-site/tests/apiSettings.allowlist.json, packages/astraeus-site/tests/publicBuild.test.ts, packages/astraeus-site/tools/validate/engine-budget.mjs, .savepoint/Design.md]
  dependencies: []
issues: []
supersedes: null
---

# C-237: O-109 Full Objective Check

This session (check-o109-20261206) is fresh: it did not plan, build or coordinate O-109. Full mode over `git diff main..HEAD` (base 63be3bd9, head 64465cc4: planning commit 4f53497c and 64465cc4), every owned Task (T-501 done under a recorded owner `check_waiver`; T-502, the release step, judged only for Design reconciliation and size evidence) and Design reconciliation.

**Result: CLEAR.** With `address: true`, `?sunglowmin=` and `?sunglowfalloff=` set `sunGlow.minPx` and `sunGlow.falloff` in a real browser through the public API; bad values keep the default with exactly one console warning each, the same as a bad `?sunglow=`; without `address` they are ignored. Defaults, label tap behaviour and the API lock are unchanged; every gate passes. Closure of O-109 still waits on T-502 (merge, publish 0.14.4, npm re-verification) and the owner's acceptance.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix
- [x] Workflow And Side-Effect Check Lock
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (advisory; not a finding)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (n/a: first run)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope lock

1. Criteria: O-109 Outcome 1-2, Success Conditions 1-3 and SC4's Full Check part; T-501 Done When; T-502 Done When items "size measured / cap asked with numbers" and the real-browser probe; owner decisions (names `sunglowmin`/`sunglowfalloff`; "Keep names tappable, fix the wording"); defaults and API lock unchanged. Guardrails API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10. Out of lock: publish and npm re-verification (T-502, after this Check).
2. Entry points: `mount(el, scene, { address: true })` reading the page address once at build; `handle.look.sunGlow`; `scene.setLook` (precedence below the address); `resolveLook` via `App.tsx buildRuntime`.
3. Relied-on runtime: one look table `LOOK_FIELDS` and `fromAddress` in `app/look.ts`; `glowSizePx` (O-108) for the drawn width; address gating in `mount`/`App` (search is empty when `address` is off).
4. Matrix axes below; text classes, serialization round trip (the viewer writes no look params into the address or copied link: `view`, `scale`, `up`, `t`, `show` only, README "Page address"), CLI output sinks: not applicable.
5. Admission: a reproducible violation of a named criterion through the public API or a release gate, introduced or touched by O-109.

## Coverage matrix

| Row | Cells (expected -> actual) | Evidence | Result |
|---|---|---|---|
| `sunglowmin` good | `8`, `0`, `400` -> minPx 8 / 0 / 400, no warning | `look.test.ts` new 11-row `it.each`; browser probe `good`: `handle.look.sunGlow.minPx` 8 | Proven |
| `sunglowmin` bad | `401`, `-1`, `big`, empty -> scene's value kept, 1 warning | table rows; probe `badMin` (`?sunglowmin=401`): minPx 4 (default), falloff fixed, glow 72 px, exactly one warning "?sunglowmin=401 ignored: the value must be a number from 0 to 400" | Proven |
| `sunglowfalloff` good | `distance`, `fixed` -> that value, overriding `setLook` | table rows (`fixed` over a scene's `distance`, `distance` over `fixed`); probe `good`: falloff "distance" | Proven |
| `sunglowfalloff` bad | `near`, `far`, empty -> kept, 1 warning | table rows; probe `badFalloff` (`?sunglowfalloff=far`): falloff fixed, glow 72 px, one warning "?sunglowfalloff=far ignored: the value must be one of fixed, distance" | Proven |
| Same rule as `sunglow` | bad `sunglow` -> kept, 1 warning | probe `badSunglow` (`?sunglow=999`): sizePx 72, one warning, same message shape | Proven |
| Drawn halo | `?sunglowmin=8&sunglowfalloff=distance`, camera 65 pc -> 72 x (1/65) = 1.1 px, floored to 8 | probe `good`: camera 65.00 pc (independent oracle: `handle.camera.distance` / (pc km / 6371 km)), Sun `glow.sizePx` 8, in view | Proven |
| Without `address` | params ignored, no warning | probe `noAddress`: look `{falloff "fixed", minPx 4}`, glow 72 px, 0 warnings | Proven |
| Defaults | `address: true`, no params -> `{sizePx 72, brightness 1, scale 2.5, falloff "fixed", minPx 4}`, glow 72 at 65 pc | probe `defaults` | Proven |
| Mount-level test | `address: true` at the two params -> `handle.look.sunGlow` `{falloff "distance", minPx 8}` | `lookSliders.test.ts` new describe (passes in `test:full`) | Proven |
| Mapping table | both looks carry their param | `look.test.ts` CASES rows `param: "sunglowfalloff"`/`"sunglowmin"` (covers-every-look test); `apiSettings.allowlist.json` maps both to `SunGlowLook.*` | Proven |
| Generalised `choice` reader (bypass) | only choice looks with a non-null param become address-readable | `LOOK_FIELDS` has two choice looks: `sunGlow.falloff` (param) and `time.precision` (`param: null`, still ignored; `fromAddress` returns early on null param) | Proven |
| Old key names | `?falloff=` / `?minpx=` ignored | `sunGlowFalloff.test.ts` (assertion unchanged, title only) | Proven |
| README | table row, paragraph rewritten, tap wording | README line 328 row `sunglowfalloff`, `sunglowmin`; line 334 paragraph; line 95 "the glow caps how far from the Sun a tap on the sky reaches, while a shown name stays a tap target wherever it is"; no leftover "no address parameter" for these looks (`git grep`) | Proven |
| CHANGELOG | `## 0.14.4` top, Added + Docs lines, `### Breaking changes in 0.14.4` / None | CHANGELOG lines 5-12 | Proven |
| Label tap behaviour unchanged | no source change outside `look.ts` | diff touches only `app/look.ts` in engine source | Proven |
| API lock unchanged | `LookParam` internal | no change to `api-surface.lock.json` or `api/index.ts`; API lock test passes in `test:full` | Proven |
| Size / cap (T-502) | owner-approved 1,861,500 / 534,600, pin moved together | `measure:example` 1,860,687 raw / 534,051 gzip; `check:pack` engine budget passes; `publicBuild.test.ts` pin equals `ENGINE_LIMIT` | Proven |
| Design reconciliation | T-501 drift note reflected | Design.md "Headless use and looks as settings" names `sunglowfalloff`/`sunglowmin` since O-109 T-501 and the reader parsing every `choice` look | Proven |

External boundary: the browser runner (Playwright via `harness.mjs launchBrowser`) and the scratch Vite server on :5612 started cleanly; no network, retries or partial side effects in scope. Workflow lock: the address is read once at viewer build (pure function `resolveLook`), no writes, no persistence; not applicable beyond that.

## Adversarial pass

- Bypass: another choice look made address-readable by the general change? No: `time.precision` keeps `param: null`.
- Precedence: address over `setLook` holds in both directions (table rows over a contrary scene value).
- Empty values (`?sunglowmin=`, `?sunglowfalloff=`) warn and keep, matching the existing numeric rule.
- Address off: no reading and no warnings (probe `noAddress`).

## Commands and results

Toolchain: Node from the repo's environment; runs 2026-12-05T23:2x-23:42Z (UTC).

| Command | Result |
|---|---|
| `npm run lint` | exit 0, 8 s |
| `npm run typecheck` | exit 0, 8 s |
| `npm run build` | exit 0, 4 s |
| `npm run test:full` (replaces `npm test` this pass) | exit 0, 66 s; 391 files, 6,075 passed, 2 skipped; statements 93.84% |
| `npm run check:engine-alone` | pass, 38.2 s |
| `npm run check:pack` | pass, 22 s; engine budget 1,860,687 B raw (limit 1,861,500), 534,051 B gzip (limit 534,600) |
| `npm run check:node-consumer` | pass, 7 s |
| `npm run measure:example` | first-open 1,860,687 raw / 534,051 gzip |
| `git diff --check main..HEAD` | clean |
| `npm run check:browser -- --tier quick --skip-examples` (once; browser policy: the diff touches no camera, layout, shader, sky, packaging, `examples/` or public API path) | exit 0, 68 s (limit 200 s); smoke 48 s, smoke-public-showers 9 s, planets-phone 9 s, 0 error lines; evidence `docs/evidence/browser-quick-20261205T234031Z` |
| Real-browser probe (scratch `/tmp/claude-1000/-home-user-code-Astraeus/c99413ae-0498-4fec-94dc-3e845206ec36/scratchpad/check-o109/`: Vite app importing the engine source as `astraeus`, Sun + fixed-point set, `trueScale`, 1280x800) | as in the matrix; no page errors; only other console warnings are headless GL "GPU stall due to ReadPixels" driver notes |
| `savepoint health check O-109` (after the full gate) | snapshot `sha256:71082eae32e957a1e600d34e63945bd7f7bb6f07c89702120f096744b36fa8ce` (created); "Code Health does not block clearance"; complexity, coverage, vulnerabilities, duplication, tests: no finding |

## Issues

None. No materiality actions are required.

## Observations (non-blocking)

- Runner gzip headroom: the owner-approved gzip cap leaves 549 B local headroom; with the 0.14.3 runner offset (+254 B gzip) that is about 295 B on the runner, just under T-502's ">=300 B" aim. The owner approved these numbers explicitly; watch the publish run's `check:pack`.
- The full browser tier and packed examples run at release (T-502), not here.

## Owner validation still needed

T-502 (`owner_validation.required: true`): publish 0.14.4 and the npm re-verification of the two params; the owner closes T-502, O-109 and G-033.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth**
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**
