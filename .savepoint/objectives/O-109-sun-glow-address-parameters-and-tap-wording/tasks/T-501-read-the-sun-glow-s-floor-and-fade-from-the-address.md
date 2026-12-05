---
id: T-501
title: Read the Sun glow's floor and fade from the address
objective: O-109
status: done
check_waiver: {task: T-501, reason: 'Owner said "Yes: sunglowmin / sunglowfalloff, 0.14.4 (Recommended)" (2026-12-06), running O-109 like O-108: standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g033-20261206}, recorded_at: '2026-12-05T23:29:03Z'}
depends_on: []
owner_validation: {required: false}
planned_by: {role: planner, session: plan-g033-20261206}
---

# Read the Sun glow's floor and fade from the address

## Outcome

With `address` on, `?sunglowmin=` sets `sunGlow.minPx` and `?sunglowfalloff=` sets `sunGlow.falloff`, like `?sunglow=`; README and CHANGELOG list them and correct the 0.14.3 tap wording (a shown name stays a tap target).

## User Check

None.

## Done When

- Parser table test over both params (good, edge and bad values handled exactly as the existing `sunglow` range param and an existing word-valued param are); the look table mapping test includes them.
- Mount-level test: `address: true` at `?sunglowmin=8&sunglowfalloff=distance` → `handle.look.sunGlow` has `falloff: "distance"`, `minPx: 8`.
- If the viewer writes look params back into the address or a copied view link, the two params round-trip like `sunglow` (test); if it does not, say so in evidence.
- README "Page address" table: `sunglowmin`, `sunglowfalloff` rows (or in the `sunglow` row family); remove "two looks with no address parameter"; wherever the README describes the Sun's tap area or name taps, state that a drawn glow caps the reach around the Sun while a shown name stays a tap target. CHANGELOG `## 0.14.4` (new top section, `### Breaking changes in 0.14.4` / `- None`) with an Added line and a Changed/Docs line correcting the 0.14.3 wording.
- `npm run api:lock` if `LookParam` is public (additions only).

## Context Files

`packages/astraeus/src/app/look.ts`, the address reader that consumes `LookParam` (find with `grep -rn "LOOK_FIELDS" packages/astraeus/src/app`), `packages/astraeus/tests/look.test.ts`, existing address tests (`grep -rln "sunglow" packages/astraeus/tests`), `packages/astraeus/README.md` ("Page address" section, and the paragraph found by `grep -n "tap" packages/astraeus/README.md` about taps/labels only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Headless use and looks as settings".

## Guardrails

API-03, API-07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

1. Add the two names to `LookParam` and set `param` on the two `LOOK_FIELDS` entries.
2. Make the address reader accept a `choice` look's values if it does not already (general, not a special case).
3. Tests, README, CHANGELOG.

## Boundaries

No change to defaults, label tapping or `setLook` semantics.

## Technical Verification

Focused gates during the build: typecheck, eslint (via `node --require ./tools/lint/use-typescript6.cjs node_modules/eslint/bin/eslint.js`) and prettier on changed files, vitest on added/changed and covering tests plus `grep -rl "<changed module>" packages/*/tests` hits, `apiImports.test.ts`, `lookDrift.test.ts`, the API lock test, `packages/astraeus-site/tests`. No browser runs. Full gate at the Full Objective Check (`docs/agents/verification.md`; `agent-skills/references/check-method.md`).

## Technical Evidence

Done When -> evidence:

| Done When | Evidence |
|---|---|
| Parser table over both params; look table mapping | `packages/astraeus/tests/look.test.ts`: new 11-row `it.each` (good 0/400/word, bad word/empty, 401, -1, "big", empty, both together; bad rows warn once and keep the scene's look, exactly as `sunglow`); CASES rows for `sunGlow.falloff`/`sunGlow.minPx` now carry `param` (covers-every-look test) |
| Mount-level `?sunglowmin=8&sunglowfalloff=distance` | `tests/lookSliders.test.ts` new describe: `mount(..., {address: true})` with the Sun, `handle.look.sunGlow` matches `{falloff: "distance", minPx: 8}` |
| Round trip | The viewer does not write look params back into the address or copied link (`grep` of `src` finds `sunglow` only in `app/look.ts`; the link writes `show=` etc. only), so no round trip applies |
| README / CHANGELOG | README table row `sunglowfalloff`, `sunglowmin`; the "no address parameter" paragraph rewritten; name-tap paragraph states glow caps tap reach, name stays a tap target. CHANGELOG `## 0.14.4` with Added, Docs and `### Breaking changes in 0.14.4` / None |
| api:lock | `LookParam` is internal (not exported from the package), so not run; `apiSurface`/`apiSettings` tests pass |

Code: `look.ts` adds the two `LookParam` names and params; `fromAddress` now parses `choice` kinds generally (value in `values`, else warn and ignore).

Commands: typecheck clean; eslint (use-typescript6) clean on the 4 changed TS files; prettier clean on them plus README, CHANGELOG and allowlist; vitest 56 files / 647 tests pass: look, lookSliders, sunGlowFalloff, sunLook, glowAndHooksDom, apiImports, lookDrift, sceneLookReads, addressDom and all of `packages/astraeus-site/tests`.

Files: packages/astraeus/src/app/look.ts, tests/look.test.ts, tests/lookSliders.test.ts, tests/sunGlowFalloff.test.ts, README.md, CHANGELOG.md, packages/astraeus-site/tests/apiSettings.allowlist.json (added the two address-to-setting mappings).

Existing-test edits (expectations only, no setup/inputs): look.test.ts two CASES `param: null` -> names; sunGlowFalloff.test.ts test title renamed (its assertion still holds: the old `?falloff=`/`?minpx=` names stay ignored). No extra reads beyond Context Files.
Limitations: no browser run.

## Drift Notes

Design.md "Headless use and looks as settings" may list address-free looks: check that `sunGlow.falloff`/`minPx` now have address parameters `sunglowfalloff`/`sunglowmin` (not checked here).

Coordinator, 2026-12-06: full gate lint 0, typecheck 0, npm test 391 files / 6,075 tests. Design reconciled ("Headless use and looks as settings"). Marked done under the standing orchestration rule (owner: "Yes: sunglowmin / sunglowfalloff, 0.14.4 (Recommended)").
