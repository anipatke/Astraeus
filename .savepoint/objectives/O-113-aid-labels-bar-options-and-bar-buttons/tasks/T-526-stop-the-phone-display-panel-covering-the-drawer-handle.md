---
id: T-526
title: Stop the phone Display panel covering the drawer handle
objective: O-113
status: done
check_waiver: {task: T-526, reason: 'Owner said "Approve and orchestrate (Recommended)" (2026-12-07): standing orchestration rules waive the optional step check; the Full Objective Check covers the whole diff.', actor: {role: owner, session: plan-g037-20261207}, recorded_at: '2026-12-07T08:52:35Z'}
depends_on: []
owner_validation: {required: true}
planned_by: {role: planner, session: plan-g037-20261207}
---

# Stop the phone Display panel covering the drawer handle

## Outcome

At 375x667, opening Display inside the Menu lays its switch panel out without covering the drawer's "Hide controls" handle; the handle stays visible and tappable (clusters report: panel 20,344-354,450 over handle 124,342-252,386).

## User Check

On the preview at phone size, open the Menu, then Display: the "Hide controls" handle is still visible and closes the drawer.

## Done When

- Reproduce first: a test (DOM layout or the browser quick-tier phone step) that fails on 0.15.0 with the panel over the handle.
- Fix by layout rule (panel in the drawer's flow above the handle, or handle below the open panel), in CSS/areas, not per-app.
- No overlap at 375x667 and 1280x720 (memory rule: panels no collisions, phone first); existing bar/drawer tests green with unchanged setups.
- Browser driver (`packages/astraeus-site/tools/validate/driver.mjs`) updated in this step if its Menu/drawer helpers depend on the old layout; run the relevant quick-tier step once.
- CHANGELOG `## 0.15.1` Fixed line.

## Context Files

`packages/astraeus/src/shell/DisplaySwitches.tsx`, `packages/astraeus/src/shell/bar/Bar.tsx`, `packages/astraeus/src/shell/bar/bar.css`, the drawer handle's component and CSS (`grep -rln "Hide controls" packages/astraeus/src`), `packages/astraeus-site/tools/validate/driver.mjs` (Menu/drawer helpers only), `docs/agents/browser-policy.md`, `docs/architecture/viewer-interface.md` (bar and drawer sections only), `packages/astraeus/CHANGELOG.md` (top only).

## Design References

`.savepoint/Design.md` under "Viewer interface".

## Guardrails

API-01..07, ARCH-02, TEST-01..04, STYLE-07, STYLE-10.

## Implementation Plan

Reproduce, fix the layout rule, test, run one browser step.

## Boundaries

No change to what the Menu holds; no new options.

## Technical Verification

Focused gates; one quick-tier browser step for the phone Menu.

## Technical Evidence

### Done When -> evidence

| Done When | Evidence |
|---|---|
| Reproduce first | `packages/astraeus/tests/menuPanelsInFlow.test.ts` (new): failed on 0.15.0 CSS (panel rule had no `position: static`), green after the fix. happy-dom has no layout, so it reads the rule. |
| Fix by layout rule | `parts/phone.css`: `.bar-menu-list .switch-panel { position: static; grid-column: 1 / -1; width: auto; min-width: 0 }` so the panel is a full row in the menu list, the drawer grows, and the bottom handle (hung from the drawer's edge) sits below it. |
| No overlap 375x667 / 1280x720; existing tests unchanged | Browser quick tier (below): hello-scene runs phone 375x667 and desktop; driver `switchPanelFit` now also checks the panel against `button.drawer-handle-bottom`. Existing bar/drawer tests green, no setups changed. |
| Driver updated; relevant step run once | `driver.mjs` `switchPanelFit` others list gained `drawerHandle`. `npm run check:browser -- --tier quick --step hello-scene` run once: all quick steps exit=0 (smoke, smoke-public-showers, planets-phone, hello-scene, hello-react, hello-planets, hello-sky). Evidence dir `docs/evidence/browser-quick-20261207T090340Z`. |
| CHANGELOG 0.15.1 Fixed line | Added above `### Breaking changes in 0.15.1`. |

### Gates

- `npm run typecheck`: clean.
- eslint (TS6 shim) on the new test and driver.mjs: clean. prettier on test, phone.css, driver.mjs, CHANGELOG: clean.
- vitest focused: menuPanelsInFlow, domPhone, barDom, domShell, computedLook, viewerStyles, phoneSheetPlace, domEmbedded: 8 files, 88 tests pass; browserDriverGuard + menuPanelsInFlow rerun green.

### Files changed

`packages/astraeus/src/shell/parts/phone.css`, `packages/astraeus/tests/menuPanelsInFlow.test.ts` (new), `packages/astraeus-site/tools/validate/driver.mjs`, `packages/astraeus/CHANGELOG.md`, this Task file.

### Follow-up (coordinator, strategic fix first)

- One rule now covers every pop-up in the menu list: `.bar-menu-list :is(.switch-panel, .scale-menu, .scale-explanation-panel) { position: static; grid-column: 1 / -1; width: auto; min-width: 0 }` (the old per-pop-up rule for the scale menu and explanation was removed). `menuPanelsInFlow.test.ts` is now a table over the three pop-ups plus a guard that the only `usePopup` users are ScaleControl and DisplaySwitches with ids display, scale-menu, scale-help (a new pop-up fails there until added).
- Phone drawer: `.controls-drawer` is a flex column inside its 60cqh cap and `.bar-menu-list` has `min-height: 0; overflow-y: auto`, so a tall menu scrolls inside the drawer and cannot spill over the handle. Tested by the same file (rule read).
- Browser not rerun (the Full Check will); driver handle check was already added.
- Focused gates rerun: typecheck, eslint, prettier clean; 8 files, 92 tests pass.

### Limitations

- The new test reads CSS only; the real overlap is proved by the browser step. The step was not run red against 0.15.0 to confirm the new handle check fails there.
- The follow-up CSS (all pop-ups in flow, scrolling list) is covered by rule-reading tests only; the browser step ran before it and was not rerun.


## Drift Notes

Menu-list pop-up rule changed: the Display panel is in flow (full grid row) inside the phone menu, so the drawer handle is never covered. Reflect in viewer-interface.md (bar and drawer sections). All menu pop-ups (Display, scale menu, scale explanation) are in flow; the phone drawer is a flex column and its list scrolls inside the 60cqh cap. Reflect in viewer-interface.md.

Coordinator, 2026-12-07: full `npm test` 410 files, 6302 passed; status set to done under the owner's "Approve and orchestrate (Recommended)". The real phone rendering of the follow-up CSS (all menu pop-ups in flow, scrolling list) is left to the Full Check browser run.
