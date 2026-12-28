# Astraeus 0.15.3

## astraeus 0.15.3 (2026-12-28)

Sliding the view, off by default, from the visible app (O-116). Additions only: every `astraeus-data*` package keeps its `astraeus` peer `>=0.15.0 <0.16.0`.

First download of the packed example (`npm run measure:example`): 1,876,187 bytes raw, 539,706 bytes gzip (+7,777 raw, +2,432 gzip against 0.15.2). The engine limit is 1,876,600 raw and 540,200 gzip.

- Added (O-116 T-535): `panning: true` (`mount` and `<AstraeusScene>`) lets a visitor slide the view: a middle or right drag on a mouse, a two-finger drag on a touch screen (pinching at the same time still zooms). Left and one-finger drags still turn it, the browser's right-click menu stays closed over the scene, and choosing an object, or tapping the one already in view, eases back to it. Off by default: gestures are then as before.
- Added (O-116 T-538): with `panning: true`, a "Back to centre" button shows under the bar while the view is slid; it keeps the angle and zoom. The scene is a tab stop: arrow keys slide the view a tenth of its height and Home returns to centre.
- Added (O-116 T-537): an orbit pose (`handle.camera`, `onCameraChange`, `setCamera`, `camera.setStartView`, the React `camera` prop) may carry `offsetEarthRadii: [x, y, z]`, how far the view's centre is slid from its object; it is absent while the view is centred. With `address: true` a slid view's `view` parameter has seven parts, `focus,azimuthDeg,elevationDeg,distance,x,y,z`; links with four or five parts read as before.

### Breaking changes in 0.15.3

- No public name is removed and no existing pose or link changes meaning. `OrbitPose` gains the optional `offsetEarthRadii`.
- `MountOptions` and `AstraeusSceneProps` gain the optional `panning?: boolean`, so the `AstraeusScene` component's destructured props list gains `panning` (wider). Migration: none for callers; code that copies the options field by field passes on `panning`.

Full details: `packages/astraeus/CHANGELOG.md`.

## astraeus-data 0.15.3

Released with `astraeus` 0.15.3; no change to the data. Every `astraeus-data*` package keeps its `astraeus` peer `>=0.15.0 <0.16.0`.
