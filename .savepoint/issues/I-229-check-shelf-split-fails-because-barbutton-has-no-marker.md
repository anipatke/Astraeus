---
id: I-229
title: check:shelf-split fails at start because the new barButton shelf folder has no marker
type: verification
status: resolved
source:
  kind: check
  check: C-246
  actor: {role: checker, session: check-o113-20261207}
  at: '2026-12-07T10:35:24Z'
tasks: [T-528]
checks: [C-246, C-247]
guardrail_ids: [TEST-01]
severity: medium
resolution:
  disposition: verified
  check: C-247
  actor: {role: checker, session: check-o113-r2-20261207}
  at: '2026-12-07T10:59:00Z'
  reason: 'C-247 CLEAR: MARKERS rule extended to parts with no view (factory-only string); barButton marker live (--import filterChips,barButton --allow filterChips exits 1); check:shelf-split exits 0; self-proof exits 1; unmarked-folder guard unchanged.'
history:
  - at: '2026-12-07T10:35:24Z'
    actor: {role: checker, session: check-o113-20261207}
    kind: observed
    note: 'Found by the O-113 Full Objective Check gate run (npm run check:shelf-split, 2026-12-07T10:15:50Z, exit 1).'
    check: C-246
  - at: '2026-12-07T10:59:00Z'
    actor: {role: checker, session: check-o113-r2-20261207}
    kind: rechecked
    note: 'Proof Needed met under C-247: default run exit 0, explainer self-proof exit 1, barButton marker proof exit 1, guard code unchanged so a new folder still fails; closed verified.'
    check: C-247
---

# I-229: check:shelf-split fails at start because the new barButton shelf folder has no marker

## Summary

T-528 added `packages/astraeus/src/shelf/barButton/`. `tools/check-shelf-split.mjs` treats every `src/shelf` folder as a part and needs a marker class in `MARKERS` (lines 16-28) for it. `barButton` has none, so the check stops at once (lines 30-38) and proves nothing for any part. `docs/agents/build.md` (Shelf split check) says this check runs at each Full Objective Check of an Objective that adds or changes a shelf part. O-113 adds one, so this project gate is required and it fails.

## Evidence

`npm run check:shelf-split` (2026-12-07T10:15:50Z, branch o113-clusters-0-15-1 at 95b9079a):

```
Error: check-shelf-split: MARKERS and src/shelf differ (no marker for: barButton; no folder for: none)
    at file:///home/user/code/Astraeus/tools/check-shelf-split.mjs:37:9
```

None of the T-528 evidence or coordinator notes records a shelf-split run. A `barButton` draws through the shared `StoryButton` path (`shell/useShelfPanels.tsx`, `view: () => null` in `shelf/barButton/factory.ts`), so the part has no class of its own for the check to look for.

## Proof Needed

- Change the rule, not just this case: `check-shelf-split.mjs` must account for `barButton`. Either give it a real marker that is present in a build only when the part's module is bundled, or declare it explicitly as a part with no view of its own that the check skips, with the reason given beside `MARKERS`. Whichever is chosen, a new shelf folder must still fail the guard until someone makes the same decision for it.
- `npm run check:shelf-split` exits 0, and its self-proof (`-- --import filterChips,explainer --allow filterChips`) still fails as designed.
- If `barButton` gets a marker, a page that imports only `filterChips` must not contain the `barButton` factory's code.
