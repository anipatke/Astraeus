---
id: I-218
title: The public Hyades About panel lists internal notes as credits
type: defect
status: resolved
source:
  kind: check
  check: C-231
  actor: {role: checker, session: check-o105-20261205}
  at: '2026-12-05T02:40:00Z'
tasks: [T-483]
checks: [C-231, C-232]
guardrail_ids: [PROV-02]
severity: medium
resolution:
  disposition: verified
  check: C-232
  actor: {role: checker, session: check-o105-recheck-20261205}
  at: '2026-12-05T03:50:00Z'
  reason: 'Visitor CREDITS.md and a credit-row guard for every demo; C-232 CLEAR.'
history:
  - at: '2026-12-05T02:40:00Z'
    actor: {role: checker, session: check-o105-20261205}
    kind: observed
    note: 'C-231 probe (throwaway vitest file, deleted after): `demoAbout({ scene: new Scene(), data: [], label: "The Hyades", credits: <credits/hyades.md> })` returns 17 credit lines, including "2026-12-04, owner decision \"Push as is, with credits\": the extract was first published on a public GitHub branch." and "`src/stress.ts` is synthetic (...)". The other three demos feed a curated `credits/CREDITS.md` whose list lines are the Data page rows only.'
    check: C-231
  - at: '2026-12-05T02:52:27Z'
    actor: {role: executor, session: repair-i218-i219-20261205}
    kind: repair_attempted
    note: 'Curated `packages/astraeus-demo-hyades/credits/CREDITS.md` (the Data page''s three Hyades rows, each with a trailing source link); `credits/hyades.md` kept as the notes file (retitled; technical notes, licence reading and owner decisions unchanged) and no longer read by the About; main.tsx DEMOS.hyades imports `credits/CREDITS.md?raw`. General rule: new `tests/demoCreditRows.test.ts` reads every `import("<pkg>/credits/<file>?raw")` in main.tsx and fails on any `- ` line that is not a Data page Credits row ("<title>, <label>: <text>") with a link; planted `- ` line and hyades.md as credits both fail. `load-budget.mjs` Hyades page set drops the old `hyades.js` credits chunk (limits unchanged). demoAbout, demoCreditRows, assetsPageCredits and demo-hyades tests pass; `npm run check:public-build` passed (docs/evidence/public-build-20261205T024649Z).'
  - at: '2026-12-05T03:50:00Z'
    actor: {role: checker, session: check-o105-recheck-20261205}
    kind: rechecked
    note: 'C-232: the built Hyades About lists the three Data page rows (Gaia DR3, Hunt & Reffert 2024, Aldebaran/Hipparcos) each with its link, then the picture records every About adds (Sun texture, Milky Way); no notes. hyades.md keeps the notes and is not imported. demoCreditRows.test.ts fails on a planted line and on hyades.md as credits; demoAbout, assetsPageCredits and demo-hyades tests pass in npm test (5,951 passed); check:public-build green.'
    check: C-232
---

# I-218: The public Hyades About panel lists internal notes as credits

## Summary

The site builds every demo's About from its credit file: `creditLines` (`packages/astraeus-site/src/demoAbout.ts:21`) turns every line starting with `- ` into a credit. Apollo, Showers and Planets give it a curated `credits/CREDITS.md`, "copied from the Credits section of assets.html", one line per source. The Hyades entry (`packages/astraeus-site/src/main.tsx`, `DEMOS.hyades`, `credits: credits.default` from `astraeus-demo-hyades/credits/hyades.md?raw`) gives it the package's full technical notes file. Now that the demo is public (O-105), every visitor who opens the About sees 17 "credits". They include developer and process notes: source paths (`src/starMapping.ts`, `src/stress.ts`, `gaiaFromJohnson`), "The coefficients were read from the documentation page by a summarising tool and not compared with the printed table", owner-decision quotes ("Owner decision: \"Cite and publish\"", "Keep it, credit ESA", "Push as is, with credits ... first published on a public GitHub branch"), unit and frame notes, and the long CDS legal quote with its URL left mid-line as text. O-105 Success Condition 3 asks for `credits/hyades.md` to be "rewritten for public use". The file no longer says spike or local-only, but it is not public-facing text, and the About is where it is shown.

## Evidence

- `packages/astraeus-demo-hyades/credits/hyades.md`: 17 `- ` lines (Sources 3, What the data is 9, Reuse terms 5).
- `packages/astraeus-site/src/demoAbout.ts:21-29` (`creditLines`) and `:44-53` (`demoCredits`): every `- ` line becomes an About credit.
- `packages/astraeus-site/src/main.tsx` `DEMOS.hyades` and line 277 `built.scene.setAbout(demoAbout(built))`.
- Compare `packages/astraeus-demo-apollo11/credits/CREDITS.md`, `astraeus-demo-showers/credits/CREDITS.md`, `astraeus-demo-planets/credits/CREDITS.md`: only visitor credit lines.
- No test checks that a demo's About credits match its Data page rows. `demoAbout.test.ts` checks only that each demo has at least one credit with http(s) links.

Expected: the public About lists the Hyades sources the way the Data page does (Gaia DR3 "Credit: ESA, Gaia DPAC"; Hunt & Reffert 2024 via CDS/VizieR; Hipparcos "Credit: ESA", CC BY-NC 3.0 IGO), each with its link. Actual: 17 lines of mixed credits and internal notes.

## Proof Needed

- The Hyades About lists only visitor credit lines, matching the Data page's three Hyades rows, each with a trailing source link. The technical notes and licence reading stay recorded in the package, outside the lines the About reads.
- General fix (prefer-strategic-fixes): a test that fails when any demo's About credit lines are not Data page Credits rows, or an equivalent shared rule, so the next demo cannot ship its notes file as credits. A planted non-credit `- ` line makes it fail.
- `demoAbout`, `assetsPageCredits` and the demo-hyades tests pass, and `npm run check:public-build` stays green.
