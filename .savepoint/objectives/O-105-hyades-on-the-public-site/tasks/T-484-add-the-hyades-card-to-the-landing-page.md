---
id: T-484
title: Add the Hyades card to the landing page
objective: O-105
status: planned
check_waiver: {task: T-484, reason: 'Owner said "ok continue" to running O-105 the same way as O-104 (orchestrate, 2026-12-05): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o105-20261205}, recorded_at: '2026-12-05T01:51:37Z'}
depends_on: [{task: T-483, requires: clear}]
owner_validation: {required: true}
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

Pending execution.

## Drift Notes

Pending.
