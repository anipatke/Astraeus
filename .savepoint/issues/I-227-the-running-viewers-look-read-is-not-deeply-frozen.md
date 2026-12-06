---
id: I-227
title: The running viewer's look read is not deeply frozen
type: defect
status: open
source:
  kind: report
  actor: {role: executor, session: verify-npm-0146-20261206}
  at: '2026-12-06T05:24:31Z'
severity: low
history:
  - at: '2026-12-06T05:24:31Z'
    actor: {role: executor, session: verify-npm-0146-20261206}
    kind: observed
    note: 'Seen while verifying astraeus@0.14.6 from npm (O-111 T-510 post-publish check). Not introduced by 0.14.6.'
---

# I-227: The running viewer's look read is not deeply frozen

## Summary

`Object.isFrozen(handle.look.interface)` is false on a mounted viewer, while `scene.look.interface` is frozen since O-111 T-508. The handle read (`app/liveLook.ts` `lookReadOf`) freezes less than the scene read, so a host can mutate what it reads.

## Proof Needed

A test that every object-valued part of `handle.look` is frozen, by a generic rule shared with (or matching) the scene read.
