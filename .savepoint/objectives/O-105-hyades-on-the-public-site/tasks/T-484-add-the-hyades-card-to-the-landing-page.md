---
id: T-484
title: Add the Hyades card to the landing page
objective: O-105
status: done
check_waiver: {task: T-484, reason: 'Owner said "ok continue" to running O-105 the same way as O-104 (orchestrate, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o105-20261205}, recorded_at: '2026-12-05T01:51:37Z'}
depends_on: [{task: T-483, requires: clear}]
owner_validation: {required: true, accepted_check: C-232, accepted_by: {role: owner, session: orchestrate-o105-20261205}}
planned_by: {role: planner, session: plan-o105-20261205}
---

# Add the Hyades card to the landing page

## Outcome

The landing page's demo section shows four cards in a 2 by 2 grid on desktop and tablet (one column on phones, as now): Apollo 11, Meteor showers, Jupiter and Io, and The Hyades. The Hyades card has a picture captured from the demo, a "when" line and short text. The section heading and the og and meta descriptions say four demos.

## User Check

The owner opens `http://localhost:5490/` on desktop and phone (`npm run preview:owner -- --lan` for the phone). Four cards sit two by two with no overlaps, the Hyades picture looks right, and the card opens the public demo. The owner judges the look and the wording.

## Done When

- `index.html` `.demos` uses two columns at desktop widths. The existing phone rule (one column, picture beside text) still applies, and the 2-up layout holds at 1280x720 and 768 px with no overlap at 375x667 (panels rule).
- The Hyades card starts from the confirmed draft wording, for the owner to adjust: when "Gaia DR3 · 2016", title "The Hyades", text "The nearest star cluster: 927 members Gaia measured, each at its own distance, 90 to 365 light-years away, with the brightest aglow." Its numbers match the data (927 members; 27.6 to 112 pc).
- `site/hyades.jpg` is captured from the public demo at the same size and compression as the other cards (similar bytes to `site/jupiter-io.jpg`), with descriptive alt text. Its source is recorded where the other card pictures' sources are recorded.
- "Three demos" is gone from the heading, og:description and meta description. The landing tests that count or list demos (for example `domDemoStories`, `demoRules`, `storyStoriesAllDemos`) include Hyades.
- The owner validation is recorded after the look.

## Context Files

`packages/astraeus-site/index.html` (the `#demos` section, its CSS and the head meta), `packages/astraeus-site/tests/domDemoStories.test.ts`, `packages/astraeus-site/tests/demoRules.test.ts`, `packages/astraeus-site/tests/storyStoriesAllDemos.test.ts`, `docs/agents/browser-policy.md`.

## Design References

`.savepoint/Design.md` under `Core layers and demos`.

## Guardrails

PROV-02, TEST-01..03.

## Implementation Plan

1. Make the grid two by two and keep the phone rule.
2. Capture the picture, one browser job at a time.
3. Add the card, fix the counts and update the tests.
4. Hold the owner look.

## Boundaries

No other landing page redesign. No change to the other three cards beyond layout.

## Technical Verification

Focused site tests; one picture capture run. The Full Check's browser run covers the rest.

## Technical Evidence

### Technical Evidence

Coordinator revision (after the first look): (1) `HYADES_LABEL` in `packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts` is now "The Hyades" (was "Hyades (renderer spike)"); no test pinned the old label. `credits/hyades.md` line 29 no longer names the branch `o103-hyades-renderer-spike` ("first published on a public GitHub branch"). A grep of the demo's src, credits and the site's main.tsx for spike/renderer/comparison/experiment found no other visitor-facing wording (the rest are comments or the glow "spikes" star-picture identifiers). (2) Recaptured `site/hyades.jpg`: same script (`docs/evidence/o105-t484-capture/capture.mjs`, now clicking "Fly to core", waiting 15 s, then injecting CSS in the script only that hides everything but the canvas), 1200x750, quality 90, 25,738 bytes; one attempt, 0 errors, dev server on 5611 stopped, port free. Image not viewed by me. Gates rerun: typecheck pass; prettier clean; vitest demo-hyades package + homePage, demoRules, demoAbout, pageTitle: 11 files, 94 tests pass; check:public-build pass. The size in the table below (42,176 bytes) is the first capture.

Done When -> evidence:

| Done When | Evidence |
|-----------|----------|
| 2-up grid; phone rule kept; no overlap at 1280x720, 768, 375x667 | `index.html`: `.demos` is `repeat(2, ...)` with `gap: 24px 16px`; the old `max-width: 960px` one-column + picture-beside-text rules moved to a new `max-width: 640px` block, so 768 keeps 2 up (stacked cards, ~340 px each) and phones keep one column (the existing `max-width: 520px` flex-stack rule still applies at 375). Reasoned from CSS: the repo has no layout/overlap browser step for index.html (browser checks cover the viewer, not the landing page), so no browser run was made; the owner looks. UNVERIFIED in a browser. |
| Card wording and numbers | Draft wording used verbatim. Data check on `astraeus-demo-hyades/data/hyades-hr24.json`: 927 rows; 1000/parallax = 27.64 to 112.0 pc = 90.1 to 365.3 ly (3.26156 ly/pc). |
| `site/hyades.jpg` same size/compression, alt text, source recorded | 1200x750 JPEG, quality 90 (jupiter-io.jpg: 1200x750, quality 90, 37,831 bytes); hyades.jpg 42,176 bytes. Captured from the demo at `http://localhost:5611/app.html?experience=hyades` (site dev server on the Task's scratch port, not a public build; the demo is the same code), default opening view, 1200x750 viewport, 25 s wait, 0 console/page errors, one browser job, one attempt. Command: `PLAYWRIGHT_CORE=<repo>/node_modules/playwright-core/index.mjs node capture.mjs "<url>" hyades.png` then `convert hyades.png -quality 90 -sampling-factor 4:2:0 site/hyades.jpg`; script saved as `docs/evidence/o105-t484-capture/capture.mjs`. Card pictures' sources are not recorded in a repo file (the older capture script was removed at O-037 T-126; sources lived in Task evidence, e.g. O-016 T-063), so this entry is the record. Image not viewed; owner judges. Alt text 150+ chars (homePage test needs >40). |
| "Three demos" gone; tests list Hyades | `index.html` heading "Four demos, ...", og:description names four incl. the Hyades star cluster (there is no separate meta description tag). `tools/validate/public-addresses.mjs` DEMO_ADDRESSES + hyades; `tests/homePage.test.ts`: card list equals the four addresses, share text names Hyades (pinned lists/counts updated, titles reworded; setup unchanged); `tests/demoRules.test.ts`: new case "Hyades mounts no Sun and lists none" (new row in OTHERS, real snapshot). `domDemoStories` and `storyStoriesAllDemos` NOT changed: they assert story panels and the Hyades demo has none. |
| Owner validation | Pending the owner's look (owner_validation required). |

Commands: `npm run typecheck` pass; eslint (use-typescript6) on demoRules.test.ts, homePage.test.ts, public-addresses.mjs clean; prettier --check clean on the three files (prettier --write reflowed homePage.test.ts and public-addresses.mjs) and index.html; `npx vitest run` homePage, demoRules, demoAbout, pageTitle, domDemoStories, storyStoriesAllDemos, assetsSections: 7 files, 50 tests passed (homePage + demoRules rerun after the CSS change: pass); `npm run check:public-build` pass (evidence docs/evidence/public-build-20261205T020329Z).

Files changed: packages/astraeus-site/index.html, site/hyades.jpg (new), tests/homePage.test.ts, tests/demoRules.test.ts, tools/validate/public-addresses.mjs, docs/evidence/o105-t484-capture/capture.mjs (new).

Extra reads (path, reason): packages/astraeus-site/tests/homePage.test.ts and tools/validate/public-addresses.mjs (the address list and card test), packages/astraeus-demo-hyades/tests/hyadesScene.test.ts and data/hyades-hr24.json (scene recipe, numbers), tools/validate/harness.mjs (browser flags), O-016 T-063 (how card pictures were shot).

Limitations: layout checked by CSS reasoning only; picture unseen; capture used the dev server, not a built public site.

## Drift Notes

None architectural. Landing page cards are not in Design.md beyond "the three demos" wording in docs/architecture/codebase-details.md (`src/experiences/` row), which the integration Task may update.

Owner look (orchestrate-o105-20261205): the owner opened http://localhost:5490/ (landing page, Hyades card and demo) at c5c85e3b and said "love it, run the final check". Acceptance is recorded against the Full Objective Check once its Check id exists.

### Owner wording change 2026-12-05: "Sun" for "Earth" in the Hyades demo (owner: "All three say Sun (Recommended)")
- Bar button "Fly to Sun" / "Sun" and its help; object-menu entry; marker label "Sun" and card; Moon text ("true to size as seen from Earth, the Sun's place here"). The menu entry became Sun by making the engine's existing `sun` body the scene's centre (`addBody(sun)`, `lookOut("sun")`) through the public API; no engine change. The 1 au shift is negligible at parsecs (far below a pixel at 47 pc).
- Tests updated (pinned strings/ids): demo-hyades hyadesBar, hyadesMoon, hyadesGlow, hyadesScene, hyadesSizesAndEarth; site demoRules (Hyades moved from "mounts no Sun" to its own "centred on the Sun, no other body" case). Design.md Hyades paragraph edited. Old shared addresses with a carried `lookOut: earth` pose no longer apply.
- Gates: typecheck, eslint, prettier clean; vitest demo-hyades + site tests 54 files / 550 tests pass; check:public-build pass; check:browser --step smoke pass (48 s, 0 error lines).

Owner, after the Sun rename preview (8ea1e378): "Recheck".

Owner acceptance against C-232 (CLEAR), 2026-12-05T03:52:29Z: "Accept, merge and push (Recommended)", covering the landing page and the Sun-centred demo. Marked done by the coordinator.
