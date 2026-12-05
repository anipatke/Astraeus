---
id: I-216
title: Hyades as the public fourth demo on the landing page
type: other
status: resolved
source:
  kind: report
  actor: {role: owner, session: orchestrate-o104-20261205}
  at: '2026-12-04T20:57:25Z'
resolution:
  disposition: verified
  check: C-232
  actor: {role: checker, session: check-o105-recheck-20261205}
  at: '2026-12-05T03:50:00Z'
  reason: 'Proof Needed met; C-232 CLEAR.'
checks: [C-231, C-232]
history:
  - at: '2026-12-04T20:57:25Z'
    actor: {role: owner, session: orchestrate-o104-20261205}
    kind: observed
    note: 'Owner: "we need to update the main astraeus landing page with a 4th demo"; asked when, chose "Right after this lands (Recommended)" — after O-104 merges to main, not inside O-104.'
  - at: '2026-12-04T22:22:38Z'
    actor: {role: owner, session: orchestrate-o104-20261205}
    kind: observed
    note: 'Owner: "lets hold off merge until we put it up on the public site" (O-104 stays unmerged until this is built on branch o103-hyades-renderer-spike), then "on 2, lets publish as a 2 x grid" (the four demo cards in a 2 by 2 grid on the landing page).'
  - at: '2026-12-05T02:41:00Z'
    actor: {role: checker, session: check-o105-20261205}
    kind: rechecked
    note: 'C-231 (NEEDS WORK on I-218 and I-219, not on this Issue): every Proof Needed item is met on 27c80ead. Licence terms are read and recorded in credits/hyades.md and on the Data page. The public build serves app.html?experience=hyades with its data: checker probe on a scratch public build, 0 errors, hyades-hr24 chunk 200. publicBuild.test is updated. Four cards sit 2 by 2 at 1280x720 and 768x1024 and in one column at 375x667, with no overlaps and no horizontal scroll. The heading and og:description say four. The owner look is recorded in T-484. Not resolved as verified because C-231 is not CLEAR; a CLEAR recheck may verify it.'
    check: C-231
  - at: '2026-12-05T03:50:00Z'
    actor: {role: checker, session: check-o105-recheck-20261205}
    kind: rechecked
    note: 'Every Proof Needed item met and still met on 3e30e336: licence terms recorded (credits/hyades.md notes, Data page rows); public build serves app.html?experience=hyades (check:public-build green, docs/evidence/public-build-20261205T034133Z; smoke loads it at both sizes); publicBuild test updated; landing grid, heading and og:description unchanged since C-231; owner look recorded in T-484.'
    check: C-232
---

# I-216: Hyades as the public fourth demo on the landing page

## Summary

The landing page (`packages/astraeus-site/index.html`, section `#demos`, "Three demos, built on the public API") shows Apollo 11, Meteor showers, and Jupiter and Io. The owner wants a fourth demo there: the Hyades cluster, made public after O-104 lands on main. O-104 itself keeps Hyades local-only and the public build unchanged.

## Evidence

- `index.html` `.demos` grid is fixed at three columns, and the og:description says "three demos".
- Hyades is registered in `packages/astraeus-site/src/main.tsx` with the made-up entries that a public build leaves out.
- Open from O-103: the J/A+A/686/A42 ReadMe and the Hipparcos terms are unread, so the data's licence for public use is not yet confirmed.

## Proof Needed

- The star-catalogue licence terms are read and recorded in the credits before the demo goes public.
- The public build includes `?experience=hyades`, and the publicBuild test is updated to match.
- The landing page shows four demo cards in a 2 by 2 grid (owner: "lets publish as a 2 x grid") with a Hyades picture, the heading and og:description no longer say "three", and there are no overlaps at 375x667 or 1280x720.
- The owner judges the look on localhost:5490.
