---
id: I-222
title: Strict library type checks fail on the engine's stylesheet import
type: defect
status: open
source:
  kind: report
  actor: {role: executor, session: verify-npm-0143-20261206}
  at: '2026-12-05T21:39:55Z'
severity: low
history:
  - at: '2026-12-05T21:39:55Z'
    actor: {role: executor, session: verify-npm-0143-20261206}
    kind: observed
    note: 'Seen while verifying astraeus@0.14.3 from npm in a scratch Vite + TypeScript 7.0.2 app (O-108 T-500 post-publish check). Not new in 0.14.3: src/api/mount.ts has imported ../app/style.css since 7b23f57a.'
---

# I-222: Strict library type checks fail on the engine's stylesheet import

## Summary

The published declaration files `mount.d.ts` and `AstraeusScene.d.ts` keep the side-effect line `import "../app/style.css"`. A TypeScript consumer with `skipLibCheck: false` and no CSS module declaration (no `"types": ["vite/client"]`) gets TS2882 inside the package. Vite apps (with vite/client types) and `skipLibCheck: true` pass.

## Evidence

Scratch consumer at /tmp/claude-1000/-home-user-code-Astraeus/c99413ae-0498-4fec-94dc-3e845206ec36/scratchpad/verify-npm-0143/ (`src/check.tsx`): `tsc --noEmit` with `skipLibCheck: false` reports TS2882 for both .d.ts files; passes with `skipLibCheck: true` or `"types": ["vite/client"]`.

## Proof Needed

The packed declaration files carry no stylesheet import (or ship a declaration for it), and `check:node-consumer` (or a new packed-types check) runs `tsc --noEmit` with `skipLibCheck: false` and no vite types against the packed package without errors.
