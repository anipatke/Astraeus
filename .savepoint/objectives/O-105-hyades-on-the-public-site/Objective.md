---
id: O-105
title: Hyades on the public site
status: in_progress
depends_on: []
release: G-029
priority: high
rank: 1
---

# O-105: Hyades on the public site

## Outcome

The public build includes the Hyades demo (`app.html?experience=hyades`) in its C look, credited as each source asks. The landing page's demo section shows four cards in a 2 by 2 grid (one column on phones), with a Hyades picture captured from the demo, and the heading and link previews say four demos. The three non-blocking observations from C-230 are tidied. After a clear Full Objective Check and the owner's go-ahead, branch `o103-hyades-renderer-spike` fast-forwards to main in one merge, landing O-104 with it, and is pushed. Vercel then updates the live site.

## Why

I-216. The owner asked for a fourth demo on the landing page ("we need to update the main astraeus landing page with a 4th demo"), then held O-104's merge until it is public ("lets hold off merge until we put it up on the public site"), and chose the layout ("on 2, lets publish as a 2 x grid").

## Success Conditions

1. **Size settings tidied (C-230 observations).** `sizeScale` refuses a non-finite number with `bad-fixed-points`, through the shared `isPositive`. A `pointMinPx` above `pointMaxPx` does not flip the sizes: the smaller value draws weight 0. The demo reads the engine's default point sizes instead of repeating 6 / 1 px (STYLE-07).
2. **Public build.** `hyades` moves from the site's SYNTHETIC map to a public entry. `SYNTHETIC_KEYS`, the publicBuild and public-addresses checks, and any page-set or load-budget entry follow. The page's own download is measured against its limit; a red goes to the owner with numbers. `check:public-build` is green and finds the demo's data in the public build.
3. **Credits.** `credits/hyades.md` is rewritten for public use. The Data page (`assets.html`, Credits) has rows for Gaia DR3 ("Credit: ESA, Gaia DPAC"), Hunt & Reffert 2024 with CDS/VizieR, and Hipparcos for Aldebaran ("Credit: ESA", CC BY-NC 3.0 IGO), held by the credits tests.
4. **Landing page.** Four demo cards in a 2 by 2 grid on desktop and tablet, one column on phones. The Hyades card has a captured picture, a "when" line and short text, using the confirmed draft wording as a starting point. The `#demos` heading and og:description say four. No overlaps at 375x667 or 1280x720. The landing tests that count demos follow.
5. **Owner look.** The owner judges the landing page and the public demo on localhost:5490.
6. **Landed.** A Full Objective Check is CLEAR. With the owner's go-ahead, the branch fast-forwards to main and is pushed. T-481's merge item is recorded by the same merge.

## Architectural Considerations

- Builds on O-104 on the same branch (C-230 CLEAR). There is no formal dependency on O-104, because O-104 closes only with this Objective's merge (owner: "lets hold off merge until we put it up on the public site").
- The demo stays a public-API consumer (`packageBoundaries.test.ts`); no engine change other than Success Condition 1.
- Story and catalogue data stay out of the engine (ARCH-01). The data ships with the site's demo chunk, not in `astraeus` or `astraeus-data`.
- PROV-02: every source has a recorded licence in the credits. The public build holds no local-only bytes.
- Lesson O-079: if the browser driver or public-address lists name the public pages, the Task that makes Hyades public updates them in the same Task.
- Guardrails: ARCH-01, ARCH-03, API-04, API-05, PROV-02, TEST-01..04, STYLE-07.

## Decisions

Owner, 2026-12-05: "Right after this lands"; "lets hold off merge until we put it up on the public site"; "on 2, lets publish as a 2 x grid"; Aldebaran: "Keep it, credit ESA" (Hipparcos, CC BY-NC 3.0 IGO); the membership catalogue: "Cite and publish". Plan confirmed ("confirmed"): https://claude.ai/artifact/1nWem7G27b9DbuyoqPrAai. Licence sources read 2026-12-05: https://www.cosmos.esa.int/web/hipparcos/catalogues, https://www.cosmos.esa.int/web/esdc/terms-and-conditions, https://arxiv.org/abs/2403.05143 (CC BY 4.0); the J/A+A/686/A42 ReadMe returned 404.

## Boundaries

**In scope:**
- The three size tidy-ups, the public entry, the credits, the landing grid and card, the owner look, the Full Check and the merge and push.

**Out of scope:**
- Pleiades, an npm release or publish, more planets on the public planets demo, and any other landing-page redesign.
