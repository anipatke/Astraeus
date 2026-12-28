---
id: O-116
title: Slide the orbit view
status: done
depends_on: []
release: G-039
priority: high
rank: 1
last_check: C-253
---

# O-116: Slide the orbit view

## Outcome

With the new viewer option `panning: true` (`mount` and `AstraeusScene`), a visitor slides the orbit view by middle or right drag, two-finger drag or arrow keys, turns and zooms round the new centre, and returns with a "Back to centre" button, Home, or by choosing an object. Poses and page addresses carry the slide.

## Why

G-039. Facts checked against c3b84e8d on 2026-12-28: `attachOrbitGestures` ignores the button and only zooms with two pointers; `transition` decays, so it cannot hold a pan; `fixedPoint` does not follow a moving focus; `poseCamera` takes the near plane from distance minus the focus's radius; a pose has no offset field and an address has 4 parts (orbit) or 5 (`sky`).

## Success Conditions

1. Option off (the default): gestures, poses and addresses are as in 0.15.2.
2. A pose read after a slide and handed to `setCamera`, and a copied link, give the same picture, to the rounding poses use.
3. Pointer tracking, orbit after a slide, a moving focus, a change of focus, a scale change, reduced motion and refused offsets are tested on made-up scenes at a small scale and at thousands of light-years.
4. A middle or right click, or a two-finger touch that does not move, selects nothing; a right drag or click opens no browser menu over the scene and a middle press starts no browser scrolling. Taps, labels and hit areas line up after a slide.
5. No clipping or jitter near a body or far from one, floating-origin rebasing included.
6. Both embedding paths behave the same. README, API tables, address table and CHANGELOG updated.
7. Engine download limit kept, or raised only by the owner with measured numbers. Full Objective Check CLEAR.

## Architectural Considerations

- **State.** `OrbitCameraState` gains a lasting pan offset beside `transition`: Float64, scaled units, scene (render) axes, so a change of angle or up direction leaves it alone. `resolveCamera` target = focus (or `fixedPoint`) + pan + `transition`. Camera state only (ARCH-02).
- **Slide step.** Target moves by the pointer's movement times `2 * distance * tan(fov / 2) / canvas height` along the camera's right and up axes. The canvas's own height, not the window's. Exact at the depth of the view's centre, which is the focus's depth until the view is turned after a slide. A slide begun during a glide starts from the displayed target, with no jump.
- **Easing back.** One mechanism: the pan is cleared (or set) at once and `transition` takes up the difference. `switchFocus` returns early for the same focus today; it must not when a pan is held. Focus, follow, overview, look-out and a pose without offset clear the pan. Hold keeps the displayed target; a pose read while held and slid still gives the same picture.
- **Tap on the framed object.** The shell sends no camera request for it today (O-110 T-504). When slid, it eases back at the same distance and angles.
- **Limit.** Pan length is clamped to the focus's farthest zoom-out (`focusLimits(...).max`).
- **Clipping.** With no pan the near and far planes are exactly 0.15.2's. With one, near is measured from the closest drawn body's surface (never beyond a tenth of the camera distance, same floor), far is extended by the pan's length, and the camera is moved back when it would enter a solid body.
- **Scale change.** The pan is rescaled exactly when the distance is (`rescaleCameraForPolicy`).
- **Pose.** `OrbitPose` and `StartView` gain optional `offsetEarthRadii` (named for API-04; the approved design said `offset`): three finite numbers, scaled units, J2000 equatorial axes, converted at the API edge; absent when zero, zero accepted as absent. Rounded relative to the distance (about 1e-5 of it), not to its own significant figures, so a long slide seen close up does not shift. Malformed: `bad-camera`. Beyond the limit: clamped, as distance is.
- **Address.** `focus,az,el,distance,x,y,z` (7 parts); 4 and 5 parts keep their meaning.
- **Option.** `panning` governs visitor input and the button only; an offset from a host or a link is honoured without it.
- **Browser defaults.** With the option on, suppress `contextmenu` over the scene (including a right drag released over the viewer's own panels) and middle-button auto-scroll and paste. The button of the first press fixes the drag's mode.
- **Keyboard.** With the option on, the canvas is a named tab stop with a visible focus ring. Arrows move the view a tenth of its height, Home clears the pan; other keys and keys pressed elsewhere are untouched. No keys act while looking out.
- Guardrails: ARCH-02, ARCH-03, ARCH-06, API-01..07, TEST-01..04, CODE-02, STYLE-01, STYLE-05, STYLE-07, STYLE-10.

## Decisions

Owner, 2026-12-28 (session plan-g039-20261228):

1. New Goal for 0.15.3.
2. "Button that appears": Back to centre shows only while slid; keeps angle and zoom.
3. "As far as zoom-out allows" for the slide limit.
4. "Arrow keys on the scene", with Home to return.
5. Tap on the current object: "Ease back, keep the zoom".
6. "middle mouse should pan on pc", then "Approve, both buttons slide": middle and right drag both slide. This was also the design approval.
7. After C-251 (I-233): "Open exactly as saved (Recommended)". A saved view or link past the slide limit is not pulled back; the limit is the visitor's, and an absurd length is refused. This replaces "Beyond the limit: clamped" and the pan clamp under Architectural Considerations.

8. Closure, after C-253 CLEAR: "Accept and close it (Recommended)", told that no real phone, Firefox, Safari or screen reader was tried.

## Boundaries

**In scope:** the outcome, tests, docs, a made-up scene for the browser step and the owner's look, Full Objective Check.

**Out of scope:** look-out mode (`panLookOut` unchanged), free flight, camera roll, keyboard turning or zooming, the visible repo, publishing.
