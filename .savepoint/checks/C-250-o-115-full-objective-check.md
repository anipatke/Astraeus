---
id: C-250
scope: {kind: objective, id: O-115}
result: CLEAR
checked_by: {role: checker, session: check-o114-20261225}
executed_session: plan-g038-20261225
checked_at: '2026-12-25T06:58:45Z'
health_snapshot: 'sha256:e3def45a20d9212ae5c294089974fb70d872997b341940d22a40ac5839f04346'
reviewed:
  base_commit: 34e6deef
  files: [packages/astraeus/src/app/useBodyTexture.ts, packages/astraeus/src/app/App.tsx, packages/astraeus/tests/bodyTextureOwnedDom.test.ts, packages/astraeus/tests/appScreenDom.test.ts, packages/astraeus/CHANGELOG.md, packages/astraeus-site/tools/validate/engine-budget.mjs, packages/astraeus-site/tests/publicBuild.test.ts, docs/architecture/viewer-interface.md, docs/evidence/o114-tappable-points/first-move.mjs.txt]
  dependencies: []
issues: []
supersedes: null
---

# C-250: O-115 Full Objective Check (smooth first move, short label list; 0.15.2)

Run by session check-o114-20261225, which checked O-114 but did not plan or build O-115. The change is uncommitted on branch o114-tappable-stars over 34e6deef ("old" below).

**Result: CLEAR.** Both outcomes are proven, no defect was found, every gate passes and the health verdict does not block.

## Full Check Progress Checklist

- [x] Establish Scope
- [x] Freeze The Check Scope
- [x] Turn Acceptance Into Invariants
- [x] Build The Mandatory Coverage Matrix
- [x] Finite External-Boundary Matrix (picture download: landed, late, failed, viewer gone first; other cells not applicable)
- [x] Workflow And Side-Effect Check Lock (upload and dispose, below)
- [x] Matrix Completion Lock
- [x] Parallel Planning Advice (not a feature of this scope)
- [x] Perform The Adversarial Pass
- [x] Re-check After Remediation (first Check of O-115: none)
- [x] Verify File Reality
- [x] Verify Evidence And Gates
- [x] Collect Code Health Evidence
- [x] Complete The Issues Pass
- [x] Summarize Materiality
- [x] Review Code Style

## Scope lock

1. O-115 outcomes 1 and 2, success conditions 1 to 4; API-03, ARCH-03, TEST-01 to TEST-04; the gates below.
2. The files in `reviewed`. Entry points: `useBodyTexture` through `BodyMesh`, the drawer's Labels section, `mount` and `AstraeusScene`.
3. Relied on: three.js `initTexture` and its texture bookkeeping, React's effect order, the first-draw hold (`picturesLoading`).
4. The matrix below.
5. An Issue needs a wrong or missing picture, a leak, an error, a broken opening, a wrong button list or a failed gate on a supported path.

The raw limit of 1,868,900 is the owner's decision and was not reviewed.

## Upload and dispose order

| Step | Order | Failure or replay |
|---|---|---|
| Picture lands | render sets colour space and anisotropy, then the layout effect uploads | A failed picture gives `null`, so nothing is uploaded |
| Effects replayed (StrictMode) | dispose, then upload again | three forgets a disposed texture, so it is uploaded afresh: twice in development, once live |
| Unmount or a new address | the texture is disposed after the commit | A viewer gone before its picture lands uploads nothing |

## Coverage matrix

The probe page mounts `AstraeusScene` from the built engine, old and new, on three.js 0.169.0 and 0.187.0, with every graphics call for pictures counted. All rows ran on both versions with the same outcome.

| Row | Result |
|---|---|
| Open, take down, open again | Pass: after take-down 0 pictures live. The same centre pixels as old, no graphics error |
| StrictMode | Pass: pictures made twice, live count right (2), 0 after take-down |
| Two viewers, StrictMode, one taken down | Pass: each holds its own picture; the other still draws |
| Picture lands while the graphics context is lost, then restored | Pass: uploaded again after the restore and drawn, no error. New: at take-down three reports 2 "delete: object does not belong to this context" warnings, the harmless stale-handle kind `journey-two-viewers.mjs` already allows |
| Picture fails to load | Pass: flat colour, as old, nothing uploaded |
| Viewer taken down while pictures load | Pass: nothing uploaded, no error |
| Renderer state after an upload outside a render | Pass: three tracks the binding and `initTexture` unbinds. Pictures and colours match old, `getError` 0 |
| Peer range | Pass: `initTexture` has the same steps in 0.169, 0.172, 0.175, 0.178, 0.181, 0.184 and 0.187 (published source read); the engine suite passes on the newest |
| Opening and first draw | Pass: the hold logic is unchanged. App ready time 1,053 to 1,219 ms on old and 1,052 to 1,216 ms on new, slowed 4x |
| Scenes with many bodies | 12 demo pages at 1280x720 and 390x844, picture memory 5 s after opening. 17 of 24 hold exactly what old held; the other 7 hold one more picture, 11 or 43 MB. See observations |
| Drawer list | Pass: a named point and a body that opted out are listed, an unnamed point is not; the rule is shared with the Labels switch |

## Outcome coverage

| # | Class | Evidence |
|---|---|---|
| Outcome 1, SC1 | Proven | `bodyTextureOwnedDom.test.ts` "puts a picture on the graphics card when it lands ...": green, red on old source. Matrix above |
| SC2 | Proven | App copy, 8,714 points, slowed 4x, two runs each. Slowest pictures in the first 600 ms of the drag: old 150 and 117, 133 and 117 ms; new 67 and 33, 67 and 33 ms. The 99 to 109 ms picture upload is gone from the drag. What is left is stated in T-532: one picture of about 67 ms, cause not proven |
| Outcome 2, SC3 | Proven | `appScreenDom.test.ts` "the drawer's Labels section lists ...": green, red on old source. App copy: opens in 32 ms with 5 buttons, against 707 to 745 ms with 8,719. `?labels=star:on` keeps its test row |
| SC4 | Proven | Measured 1,868,410 / 537,273 inside the owner's limit; the CHANGELOG's figures and its +1,028 / +401 agree with C-248's baseline |

## Gates (2026-12-25)

| Gate | Result |
|---|---|
| `git diff --check HEAD` | clean |
| `npm run lint` | pass (9 s) |
| `npm run typecheck` | pass (10 s) |
| `npm run build` | pass (4 s) |
| `npm test` (junit) | pass first time: 414 files, 6,395 passed, 2 skipped, 0 failed (49 s) |
| `npm run check:pack` | pass (23 s): 1,868,410 B raw, 537,273 B gzip against 1,868,900 / 537,700 |
| `npm run check:three-newest` | pass (47 s). Run because three usage changed (build.md) |
| `npm run check:browser -- --tier quick --step look-out --step two-viewers --skip-examples` | pass: 5 steps, all exit 0, 0 error lines, 134 s (limit 295 s); `docs/evidence/browser-quick-20261225T065552Z` |
| `savepoint health check O-115` | "Code Health does not block clearance". Tests and coverage are reported stale, a collection note |

Browser choice: `useBodyTexture.ts` is on the `two-viewers` list; `look-out` was added because outcome 1 is about leaving a look-out. No example, packaging or public API path changed. It had the machine to itself. The other gates ran beside scratch builds and probes.

## Issues and materiality

None. No materiality actions are required.

## Not verified

- No real graphics card or phone: every browser figure is from software rendering.
- What causes the 67 ms picture that is left.
- Memory was counted from the sizes asked for, not read from a graphics card.

## Observations (non-blocking)

- A body drawn as a disc outside the view now takes its picture memory at once instead of when first seen. On a phone-sized page that was one more picture, up to 43 MB (planets, Neptune: 32 to 75 MB). It follows from success condition 1 and T-532 states it; the CHANGELOG does not mention memory.
- No test replays effects or loses the context around the new upload. The probe covered both.

## Owner steps still open

- T-532 and T-533 each need a Task Check or a recorded owner waiver (TEST-04), then the owner closes them and O-115.
- Publishing 0.15.2 needs the owner's separate go.

## Code Style Review

- [x] STYLE-01 **One job per file**
- [x] STYLE-02 **One job per function**
- [x] STYLE-03 **Test branches**
- [x] STYLE-04 **Types document intent**
- [x] STYLE-05 **Build only what is needed**
- [x] STYLE-06 **Handle errors at boundaries**
- [x] STYLE-07 **One source of truth** (`isUnnamedPoint`)
- [x] STYLE-08 **Comments explain why**
- [x] STYLE-09 **Content lives in data**
- [x] STYLE-10 **Small diffs**
