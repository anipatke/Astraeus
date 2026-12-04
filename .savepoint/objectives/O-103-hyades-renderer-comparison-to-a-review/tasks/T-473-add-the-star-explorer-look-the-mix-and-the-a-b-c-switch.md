---
id: T-473
objective: O-103
title: Add the Star Explorer look, the mix, and the A/B/C switch
status: done
check_waiver: {task: T-473, reason: 'Owner said "orchestrate O103" (G-029, 2026-12-04): standing orchestration rules waive the optional step checks; the mandatory Full Objective Check covers the whole diff.', actor: {role: owner, session: orchestrate-o103-20261204}, recorded_at: '2026-12-04T07:20:29Z'}
depends_on: [{task: T-472, requires: clear}]
owner_validation: {required: true, accepted_check: C-229, accepted_by: {role: owner, session: morning-o103-20261205}}
planned_by: {role: planner, session: plan-g029-20261204}
---

# Add the Star Explorer look, the mix, and the A/B/C switch

## Outcome

The Hyades scene offers a quick A/B/C switch that keeps the camera. B ports Star Explorer's star look faithfully (`starGlowTextures.ts`: core, halo and six-plus-two spike textures; `starGlow.ts`: size, brightness and twinkle constants) onto the experimental layer in batched draws, with no object or DOM node per star. C draws baseline points for every star and the rich look only on the curated subset, at most floor(5% of rendered). For Hyades that is the 42 members with G ≤ 6; a stress-count hook takes 0, 50, 100 or 250.

## User Check

The owner opens `http://localhost:5490/app.html?experience=hyades` on desktop and phone. It opens in variant C, the owner's design; `&variant=A` or `&variant=B` gives the others for the benchmark and the review. The bar holds the "Main cluster / All 927" toggle, "Fly to core", "Fly to Earth", "Sizes" (the two size sliders, defaults 6 and 1 px; also `&maxPx=&minPx=`) and "Moon": a Moon-sized circle beside the V, from Earth only, default off, `&moon=1`. Away from Earth, a blue-green "Earth" marker shows where the view is from. The owner judges bright-star clarity, clutter and tapping a star.

## Done When

- The textures and constants are ported unchanged in the demo package, with a comment naming the source files. Any deviation beyond batching (for example, how focus softness is handled without per-star frames) is listed in Drift Notes; ask the owner before any visual deviation.
- Twinkle is off under `prefers-reduced-motion`. No Star Explorer palette, type, controls or cards are used.
- Tests: the C subset is never more than floor(0.05 × rendered), Hyades C is exactly the G ≤ 6 set, the switch keeps the camera pose, and B's draw count doesn't grow with star count.
- Owner validation recorded after the look.

## Context Files

`/home/user/code/star-explorer` is not assumed. The three source files are fetched with `gh api repos/anipatke/star-explorer/contents/src/features/starMap/<file>`: `starGlowTextures.ts`, `starGlow.ts`, `StarGlow.tsx`. Also the Hyades scene file and the shared star mapping from the previous Task, and the experimental layer's input type.

## Design References

`.savepoint/Design.md` under `Core layers and demos`.

## Guardrails

ARCH-01, API-01, API-06, TEST-01..03, STYLE-07.

## Implementation Plan

1. Port the textures and constants.
2. Build B and C on the layer.
3. Add the switch using an existing Astraeus panel part (`filterChips` or similar).
4. Tests, then the owner look.

## Boundaries

No engine change unless the layer lacks a generic capability; that goes back as REPLAN REQUIRED rather than a star-specific engine change.

## Technical Verification

Demo tests; configured gates at handoff; the owner look on localhost:5490.

## Technical Evidence

**Status: `stage: audit` after the repair; owner validation is pending.** One small generic engine option (`listed`, below). No browser run (the coordinator arranges the owner's look).

**Owner feedback after the first look (2026-12-04, relayed by the coordinator).** "visually i think C is the bets": recorded as an early preference, not a decision; the benchmark (T-474) still decides. "i dont think its really that large in the sky from earth, something wrong with the perspective": the coordinator checked the geometry was right (Aldebaran and ε Tau at their true offsets, 18 px/deg) and put the impression down to HR24's wide membership all drawn clearly. The owner first chose "Eye-like brightness (Recommended)", and then asked for "make the stars a wee bit smaller". Watching the preview mid-repair, the owner chose "The earlier, brighter look" instead. Both were dropped (see Repair). The 40° opening is unchanged.

**Repair (2026-12-04), in the order asked.**
1. Eye-like brightness: **built, then reverted** on the owner's "The earlier, brighter look". While it existed it was an exposure curve in `starMapping.ts` (full at G 3.5, 6.3× fainter per magnitude) plus a generic engine `closeUp` option (inverse-square gain from the camera distance, light past full colour into size). Its measured first download was 1,854,716 / 531,816 B with `listed`. Everything is removed: `starMapping.ts` and `tests/hyadesScene.test.ts` are byte-identical to HEAD (T-472), and the engine keeps only `listed`. The smaller sizes (MAX_SIZE_PX 9→7, MIN_SIZE_PX 2→1.5) were dropped too and never landed, so sizes stay 9 / 2 px.
2. Flying in. The look-out has no in-scene way out: the Object menu only opens a card, and the wheel only narrows the field of view. The existing ways are the camera menu's Focus preset and the shelf `actions` part (buttons that call any `setCamera` target). The scene now has:
   - a **Camera** panel (bar button "Camera") with three buttons: "From Earth (the opening view)" (`lookOut: "earth"`, the opening direction and 40°), "Fly to the cluster core" (orbit pose about the members' set, 10 pc out, azimuth 0, elevation 20) and "Close to γ Tauri" (orbit pose about the card, 1 pc out);
   - a trimmed camera menu: Focus only on the members (`setFocusChoices([MEMBERS_ID])`) and no Follow (`setFollowChoices([])`), so the glow sets add no Focus/Follow entries.

   Steps: press **Camera**, then **Fly to the cluster core**; press **From Earth** to come back. The built-in "Look out from" preset was not used: it always faces RA 0, Dec 0 (`cameraPresetsOf`), away from the cluster. No engine change.
3. Labels and menu.
   - (a) New generic layer option `FixedPointsInput.listed` (default true): `false` gives no Object-menu item and no label, while the set is still drawn and its selectable points still answer a tap. The glow's extra sets (halo, spikes, C's rich core) are unlisted in every variant.
   - (b) Aldebaran has one label: its set's ("Aldebaran (foreground)", at the star). The point's `showLabel` is false, and its card still opens on a tap.
   - (c) Cause: the members' set label (priority 60, drawn first) stood at the members' middle, within about 30 to 70 px of θ¹, θ² and γ Tau. The label layer (`SceneLabels.ts`: right, left or above, and hidden when all three overlap) then hid their labels. The members' base set is now unlisted in A, B and C alike (no middle label, no menu item; its Focus preset and the Camera panel still reach it). The label layer has no always-show option, so "persistent" can't be guaranteed if labels still collide (θ¹ and θ² are about 2 px apart at the opening view: one goes right, one left); not seen on screen.
4. User Check address: `http://localhost:5490/app.html?experience=hyades`.

**Reads.** Context Files: the three Star Explorer files fetched with `gh api repos/anipatke/star-explorer/contents/src/features/starMap/<file>` into the session scratchpad (not the repo); `hyadesScene.ts`, `starMapping.ts`, `src/api/fixedPoints.ts` (the layer's input type). Extra reads (path, reason): Star Explorer `starMarker.ts` (the default visual state: core opacity 1, multipliers 1); `packages/astraeus/src/app/FixedPointsView.ts` (how picture, additive and flicker are drawn: one sine per point, phase by vertex index, colour times texel); `src/api/viewerHandle.ts`, `pickerInput.ts`, `viewerLink.ts` (CameraPose), `planCamera.ts` (`setStartView`, `pose`), `app/address.ts`, `app/viewLink.ts` (address parameters, for a free `variant` name) — how a host switches and keeps the camera through public calls; `packages/astraeus-site/src/main.tsx`, `listChoice.ts`, `addressNavigation.ts` (the site's picker-to-address pattern); `src/stress.ts`, `src/catalogue.ts`, `tests/hyadesScene.test.ts` (shapes to reuse); `tests/packageBoundaries.test.ts` › `publicApiOffences` (a comment with the word "from" and a backticked file name read as an import; reworded); `packages/astraeus/tests/fixedPoints.test.ts` (case names). T-470 and T-472 evidence and Drift Notes.

**How the switch works (public calls only).** A set cannot be shown or hidden at runtime (no handle call names a set; views cannot name sets, T-470 limitation), so a switch is a new scene. The scene's picker (`Scene.setPicker`, the existing top-bar / phone-drawer control) offers A, B, C. `onVariantPick(handle, open)` (variantSwitch.ts) hears a press and hands `open` the variant and `handle.camera` at that moment. The site's `hyades` entry (as its `hostControl`) keeps that pose and opens `?experience=hyades&variant=<X>` through the site's existing navigation (`switchAddress`, boot cover, rebuild). The next build passes it as `startView`, and `buildHyadesScene` opens there with `scene.camera.setStartView(pose)` (either a sky pose or an orbit pose about a card star), so there is no ease from the opening view. Back/forward opens the variant at the Earth view.

**Membership (owner, 2026-12-04, after T-476's scale check): "Main cluster, all 927 as toggle (Recommended)".**
- **Default:** the site opens the main cluster: the 459 HR24 members within 9 pc of the HR24 centre (RA 66.70864584, Dec 16.08079780, dist50 47.19 pc). They are computed from the drawn positions by T-476's `rowsInsideSphere`, so the rule lives in one place.
- **New module** `src/experiences/hyades/membership.ts` holds `membershipFromSearch`, `rowsShown`, `membershipText`, `membershipBlock` and `onMembershipAction`.
- **The toggle:** a second `actions` block in the existing Camera panel, with buttons "Main cluster (459)" and "All catalogue candidates (927)". The shown one is greyed through `setEnabled`. It adds no new bar button, so the bar holds the A/B/C picker and Camera as before.
- **Address and switching:** the choice is carried in the address (`&members=all`). A press reopens the address with the camera carried, as the variant switch does. `switchAddress` keeps the other parameters, so variant and membership survive each other's switch.
- **Scale check and function default:** the scale check (`&scale=`) keeps its own membership choice and shows no toggle. `buildHyadesScene`'s own default stays "all", T-472's 927, so T-472's tests are unchanged; the site passes "main" unless the address says `all`.
- **Variant C:** the rich subset is the brightest at G ≤ 6, capped at floor(5% of rendered) (`curatedRichIndices`). Main cluster: 34 at G ≤ 6, ceiling 22, so the 22 brightest, down to G 5.511. All 927: 42 at G ≤ 6, under the ceiling of 46, so all 42. The stress hook is unchanged: `brightestIndices` with an explicit count, and `hybridSets` enforces the ceiling.
- **Cards:** the five member cards lie 1.4 to 6.8 pc from the centre, all inside 9 pc. Aldebaran is unchanged: its own set, foreground, never counted.
- **Set text** (`membershipText`, the members' set label and provenance notes):
  - Label "Hyades main cluster (459 of 927)", or "Hyades: all catalogue candidates (927)".
  - The notes give the set shown and the 9 pc rule, just over the 8.6 pc tidal radius.
  - They also say the other 468 are wider catalogue candidates. Their median membership probability is 0.27 against 0.66 inside, computed from the data, so they are "not called tidal-tail members".
  - Measured outer median: 0.27, mean 0.31, maximum 0.61.

**Owner look, 2026-12-04 (relayed by the coordinator): "Yea ok, style wise C. But can we adjust the star sizes?"**
- "Style wise C" is the owner's visual preference; the benchmark (T-474) still decides.
- The owner chose "Add a live size slider (Recommended)". It applies to A, B and C alike; the owner tunes it on the preview and phone, and the coordinator then fixes the value for the speed tests.
- Two further asks: "earth needs a label lol" and "can we give it a bright blue / green colour zoomed out?".

**Size controls** (`src/experiences/hyades/sizeControls.ts`, the shared scale in `starMapping.ts`):
- `StarSizes { maxPx, minPx }`, with `DEFAULT_SIZES` = today's MAX_SIZE_PX 9 and MIN_SIZE_PX 2. The ranges are `SIZE_RANGES` (brightest 4 to 16 px in 0.5 steps, faintest 0.5 to 4 px in 0.25 steps), and `clampSizes` holds any value inside its range and on its step.
- `sizePxFromG(gMag, sizes)` and `dotsFromPhotometry(stars, sizes)` take the ends; the `starGlow.ts` builders thread them through, so B and C's glow keeps Star Explorer's ratios from the core. Defaults are unchanged, so T-472's tests and the stress builders' behaviour are unchanged.
- The shelf has no slider part, so the sliders are a `customBlock` ("hyades-sizes") in the existing Camera panel. No new bar button, so the bar is the A/B/C picker plus Camera as before.
- Each slider row is at least 44 px high (`var(--astraeus-hit, 44px)`), styled under its own class with the viewer's tokens, and shows its value ("9 px"). A note gives the defaults.
- Values travel in the address as `&maxPx=&minPx=`. A slider's release reopens with the new sizes, carrying the camera; variant and membership stay in the address. The layer cannot resize points live, so a release rebuilds the scene; there is no engine change.

**Earth marker** (`EARTH_MARKER_*` in `hyadesScene.ts`):
- Why the body's own label doesn't help: an Earth label is drawn only within 500 Earth radii (`planBodies.labelReach`: the default when no reach is set), far closer than parsecs. Lengthening it would label Earth but cannot colour its dot, and the owner asked for a blue-green dot.
- So the marker is a one-point unlisted set at the scene's centre: #3ee6c8 at 6 px, larger than the faintest stars, unaffected by the size sliders. Its selectable point "Earth" has `showLabel` on and an illustrative provenance.
- It is a display aid: never counted, outside the A/B/C mapping and C's subset, the same in every variant.
- The site turns it on with `earthMarker: true`; the function default is off, so T-472's and T-476's scenes and tests are unchanged. It is not added in the side-on scale view, which has its own Earth mark.
- In the opening view the camera stands at this point, which is then behind the near plane (`projectToScreen` returns null), so neither the dot nor the label shows. This is reasoned from the code, not seen on screen.

**Size defaults (owner, 2026-12-04, after tuning the sliders): "I think for this demo 6px and 1px looks good".**
- `starMapping.ts`: MAX_SIZE_PX 9 → 6 and MIN_SIZE_PX 2 → 1, so `DEFAULT_SIZES` is { 6, 1 }. This is the one default for A, B and C, the scene, the sliders' starting values and T-474's stress builders; the sliders stay.
- Tests whose expectations changed (assertions only, no setup changed; rule 5), all in `tests/hyadesSizesAndEarth.test.ts`:
  - › "default to the owner's 6 and 1 px, …" (renamed from "today's 9 and 2"): `DEFAULT_SIZES` is { 6, 1 };
  - › "drive the shared mapping": `sizePxFromG(9)` is 3.5 (was 5.5);
  - › "fill the viewer's block once ready …": the handed-over sizes are { 7, 1 } (the faintest is the new default 1).
- `tests/hyadesScene.test.ts` reads the constants, so it needed no change.
- Gates: typecheck, eslint and prettier on the two files clean; `npx vitest run packages/astraeus-demo-hyades packages/astraeus-site/tests`: 50 files, 550 passed.

**Bar (owner, 2026-12-04): "but lets remove A /B /C from the header C is the design we want, I want the main cluster /all as a toggle and Fly to core adn fly to earth on the top bar. slider can be another button that opens just the slides".**
- C is the owner's visual choice. The A/B/C comparison still runs in T-474 as the brief says, so A and B stay reachable by address.
- **Variant:** no visible A/B/C control. `variantFromSearch` defaults to C (`DEFAULT_VARIANT`), and `&variant=A|B|C` is still honoured. `variantPicker` and `onVariantPick` are removed. `buildHyadesScene`'s own default stays A, so T-472's tests are unchanged.
- **Toggle:** the scene's picker is now the membership toggle (`membershipPicker`): "Main cluster (459)" / "All 927", with short labels "Main" / "All" for a phone. A press reopens with the camera carried (`onMembershipPick`). This replaces the Camera panel's two `actions` buttons (`membershipBlock` and `onMembershipAction` removed).
- **Fly buttons** (`hyadesBar.ts`):
  - "Fly to core" (short "Core") and "Fly to Earth" (short "Earth") are panel buttons; the shelf has no plain bar-button part.
  - `onFly` hears the visitor open one, closes it again at once (`setOpen(false)`) and calls `setCamera` with `FLY_TARGETS`: the members' middle from 10 pc, or the opening Earth view. Every press works.
  - Each panel holds a one-line explainer ("Flying to the cluster core."), seen at most for a moment.
- **Sizes:** "Sizes" opens a panel holding only the slider block.
- **Camera panel:** removed from the normal scene, and "Close to γ Tauri" was dropped with it. The scale check (`&scale=`) keeps T-476's Camera panel (which still has "Close to γ Tauri") and its scale picker.
- **Fit:** the bar has the toggle plus three buttons with short labels. Not verified on screen at 1280x720 or 375x667: the bar's own collapsing (short labels, the picker going to the phone drawer) is the engine's, and the coordinator looks.
- **Correction to my earlier handoff:** the site was **not** turning the Earth marker on. Prettier had wrapped the options object, so my `earthMarker: true` edit never applied, and the earlier evidence wrongly said it was on. It is on now in `main.tsx`.
- **Tests:** `tests/hyadesBar.test.ts` (new, 5 tests):
  - › "holds the main/all toggle, Fly to core, Fly to Earth and Sizes, with short labels for a phone; no A/B/C switch and no Camera panel" (all three variants);
  - › "opens the Sizes panel with the two sliders' block only";
  - › "flies to the cluster core (10 pc from the members' middle) and back to the opening Earth view";
  - › "keeps T-476's Camera panel and scale picker in the scale check, without the bar's parts";
  - › "turns a fly button's press into the camera move once the viewer is ready, closing its panel again, every time".
- **Tests:** `tests/hyadesVariants.test.ts`:
  - › "opens C without a variant in the address and still honours A and B there …";
  - › "a toggle press hands the next scene … which it opens at exactly" (sky and orbit poses);
  - › "is a two-state toggle in the bar's picker …".

  These replace the A/B/C picker and Camera-panel tests.
- **Changed expectation:** `tests/hyadesScale.test.ts` › "builds and passes scene.check in every mode …": the normal scene's picker id is now "members", was "variant" (assertion only, setup untouched).
- **Gates:** typecheck, eslint and prettier on the 9 changed files clean; `npx vitest run packages/astraeus-demo-hyades packages/astraeus-site/tests`: 51 files, 554 passed. No engine change, no browser run.

**Owner look approval: "love it"** (2026-12-04, recorded 2026-12-04T09:35Z, relayed by the coordinator), on the new bar. This is the owner's look of T-473.

**Moon toggle (owner, same day): "One other toggle, I think the moon is a great reference size, but from the earth view only can we add that?"**
- **One source of truth:** T-476's Moon marker is now a shared builder, `moonFigure(id, label, offsetDeg, where)` in `scaleCheck.ts`, with its south-west placement (`southWestOfCentre`). T-476's figure is built through it unchanged (its tests are unchanged and green).
- **Placement:** the normal scene's circle (`moonToggle.ts`, `hyadesMoon`, "Moon size (aid)") stands 5° south-west of the HR24 centre: just beyond γ Tau, the point of the V (about 1.8° out), beside the stars it is compared with. T-476's marker stood 17.5° out, past the cluster.
- **The toggle:** the bar's built-in `skyFigures` display switch, placed `top-bar` and named "Moon". It is a real on/off button, live with no rebuild, default off, `&moon=1` on, and only in the normal scene.
- **Earth view only (host-side; the engine cannot hide a sky figure by camera position):** `onMoon` turns the switch off when the camera leaves the Earth look-out (Fly to core, any orbit). Turned on away from Earth, it flies back to the Earth view and lets the poses on the way pass. Every change is written into the address in place (`history.replaceState`), so a later reopen (the toggle, sizes) keeps it.
- **Not a star:** a display aid, a sky figure; no fixed-point set changes.
- **Tests:** `tests/hyadesMoon.test.ts` (new, 10 tests):
  - the circle is 0.5° across, 5° south-west of the centre, labelled as an aid;
  - it sits behind the "Moon" switch, off by default and on with `moon`, the only figure, the stars unchanged;
  - it is not in the scale check;
  - the address round-trips;
  - a press at Earth is recorded and looking around from Earth keeps it on;
  - leaving Earth turns it off;
  - on away from Earth it flies back and stays on during the ease;
  - `atEarth`.
- **Gates:** typecheck, eslint and prettier on the 5 changed files clean; `npx vitest run packages/astraeus-demo-hyades packages/astraeus-site/tests`: 52 files, 563 passed. No engine change, no browser run. Not seen on screen: the switch's place in the phone bar.

**Moon as a text button (owner request relayed by the coordinator after C-228, 2026-12-04; repair builder session repair-o103-20261204).** The switch showed as an unlabelled icon in the bar. Now: a "Moon" panel button (`moonButton`, id `hyades-moon-button`, short label "Moon") sits in `BAR_PARTS` after Fly to Earth, made like Fly to core (a press closes the panel and acts); `onMoonButton(handle)` (`hyadesBar.ts`, wired in `packages/astraeus-site/src/main.tsx` beside `onFly`) flips the `skyFigures` switch with `setSwitch`. The switch itself moved to `place: "developer"` so the bar no longer shows its icon; `onMoon` is unchanged, so Earth-view-only behaviour and the `&moon=1` address state work as before (a host `setSwitch` reaches `onChange` like a visitor press). `onFly` now shares one press helper (`onPress`). Tests: `hyadesBar.test.ts` bar list and `BAR_PARTS` assertions include the Moon button; new case "turns a Moon button press into a flip of the Moon switch…"; `hyadesMoon.test.ts` placement assertion `top-bar` → `developer` (no setup changed). `npx vitest run packages/astraeus-demo-hyades`: 9 files, 99 passed; full gates in I-214/I-215 history. Not seen on screen: the owner judges the bar and phone menu on :5490.

**Done When → evidence.**

| Done When | Evidence |
|---|---|
| Textures and constants ported unchanged in the demo package, with a comment naming the source files; deviations beyond batching in Drift Notes | `packages/astraeus-demo-hyades/src/starGlowTextures.ts` (header names Star Explorer `src/features/starMap/starGlowTextures.ts`; same canvas sizes 128/256, core and halo stops, six rays from π/2 every π/3 plus the 0.4 horizontal pair, line width 1.5, 0.9→0 gradient; hand-over as PNG data URLs). `src/starGlow.ts` (header names `starGlow.ts` and `StarGlow.tsx`): HALO_TO_CORE_SIZE 5, SPIKES_TO_HALO_SIZE 1.8, HALO_BASE_OPACITY 0.9, SPIKE_BASE_OPACITY 0.8, TWINKLE_AMOUNT 0.14, TWINKLE_FAST_RATE 2.3. Tests in `tests/hyadesVariants.test.ts`: › "draws the core and halo gradients and the six-plus-two spikes as Star Explorer does" (recording canvas: sizes, every stop, 8 rays' angle and length, line width); › "keeps Star Explorer's ratios and opacities on the shared mapping's size…" (all 927 cores = A's dot, halos 5×, spikes 9× for the 5 members at G ≤ 4, halo light 0.9× and spike light 0.8× the star colour in linear light, core white). Every deviation is in Drift Notes; the visual ones go to the owner at the look (focus softness omitted, twinkle shape, no twinkle in size). |
| Twinkle off under `prefers-reduced-motion`; no Star Explorer palette, type, controls or cards | Twinkle is the layer's `flicker` (`TWINKLE` on core and halo, none on spikes): › "twinkles the core and halo by Star Explorer's 0.14 … spikes stay steady". The layer zeroes it under reduced motion: `packages/astraeus/tests/fixedPoints.test.ts` › "its shader patch lands on three's own point shader: size per point, wobble, clip clamp, stock log depth kept" (`flicker.value[0]` 0 with reducedMotion true), green, 27/27. Colours are the shared `starMapping.ts` stops; the switch is Astraeus's own picker; the cards are T-472's six (› "variant %s builds, passes scene.check and keeps the same six cards", A/B/C). No Star Explorer palette, font, control or card code was ported (review by diff). |
| Tests: C subset ≤ floor(0.05 × rendered); Hyades C is exactly the G ≤ 6 set; the switch keeps the camera pose; B's draw count doesn't grow with star count | › "never draws the glow on more than floor(5% of rendered) stars: at or under the ceiling builds, one over throws" (stress 1,000/2,000/5,000/10,000 × rich 0/50/100/250/500; at the ceiling builds, ceiling+1 throws; floors 1→0, 20→1, 927→46, 10,000→500; duplicate index throws). › "for the Hyades is exactly the 42 members at G <= 6, under the ceiling of 46…" (rich core positions equal the dots at exactly the G ≤ 6 indices; 5 rich spikes; Aldebaran's own dot + glow, outside the count). › "a press hands the next scene a sky pose from Earth / an orbit pose about a member card, which it opens at exactly" (fake handle: other picker and unknown value ignored; the carried pose becomes `scene.camera.pose` and the scene passes `check`) and › "opens in the Earth view toward the cluster when nothing is carried". › "does not grow its draw count with the star count: the same three sets for 1,000 and 10,000 stress points" (Hyades B: 6 sets, 3 per group, › "draws halo, spikes and core per group"). |
| Owner validation recorded after the look | First look recorded above (preferences, not acceptance). Pending the look after the repair at `http://localhost:5490/app.html?experience=hyades`. |
| Membership: main cluster default, all as a toggle; C's capped subset | `tests/hyadesVariants.test.ts` › "main cluster by default, all 927 as a toggle (owner, 2026-12-04)":
- "the main cluster is the 459 members within 9 pc…": the drawn-position radii, and the address choice.
- "keeps the five member cards (all inside 9 pc) and Aldebaran, outside the count, in every variant": A/B/C build and pass `check`.
- "variant C: the brightest at G <= 6, capped at floor(5%): 22 of the main cluster's 34 (down to G 5.51), all 42 of the 927": the rich positions are exactly the 22 brightest.
- "says which set is shown, the 9 pc rule, and that the outer candidates … are not called tidal-tail members".
- "the Camera panel's buttons switch it once the viewer is ready: the shown one greyed, the other hands over the choice and the camera": a stand-in handle; the next scene opens at the carried pose with `members: "all"`. |
| Size controls; Earth marker | `tests/hyadesSizesAndEarth.test.ts` (happy-dom), 12 tests:
- Clamping: › "default to today's 9 and 2 px, and hold any value inside its range and on its step".
- The address: › "round-trip through the address, keeping the other parameters".
- The mapping uses the values: › "drive the shared mapping: linear between the chosen ends".
- All three variants follow: › "variant A/B/C follows them, the glow keeping Star Explorer's ratios from the core".
- Stress builders: › "leave the stress builders' sizes on the default unless given".
- The sliders: › "are two 44 px sliders showing their values; a release hands over the new sizes, held in range".
- Wiring: › "fill the viewer's block once ready and hand the new sizes over with the camera; an unchanged release does nothing".
- The Earth marker: › "variant A/B/C: one bright blue-green point at Earth labelled \"Earth\", an unlisted display aid outside the stars" (#3ee6c8, 6 px, the members' sets identical without it) and › "is off unless asked …, and never in the side-on scale view". |
| Repair: labels/menu, Camera panel, engine `listed` | `packages/astraeus/tests/fixedPointsListed.test.ts` (new, made-up sets): › "listed %j throws bad-fixed-points at the call" ("no", 0, null); › "listed: false leaves the set out of the Object menu and draws no label for it; its selectable points keep their cards; a default or true set is unchanged". `tests/hyadesVariants.test.ts` › "variant %s: the glow's extra sets and the members' base set are unlisted (no menu item, no label)" (A/B/C: only Aldebaran's base set is listed); › "labels Aldebaran once (its set's label) and keeps the five member card labels"; › "offers the camera menu only Focus on the members, and a Camera panel: back to the Earth view, the cluster core (10 pc), close to γ Tau (1 pc)" (spies on `setFocusChoices` and `addParts`; `scene.check()` passes, so the actions' camera targets resolve). |

**Stress hook for T-474.** `starGlow.ts`: `variantSets(variant, group, stars, pictures, richIndices)`, `richSets` (B), `hybridSets(group, stars, richIndices, pictures)` (C; enforces the ceiling), `brightestIndices(gMag, count)` (0/50/100/250, 500 at 10k), `richCeiling(rendered)`. A `SyntheticStressSet` is a `Stars` as is. Pictures: `getStarPictures()` (browser canvas).

**Commands run (after the repair).**
- `npm run typecheck`: clean.
- eslint (use-typescript6) and `npx prettier --check` over the changed code and test files, plus CHANGELOG and `api-surface.lock.json`: clean.
- `npm run api:lock`: regenerated, +`FixedPointsInput.listed`.
- `npm run measure:example`: **1,854,551 / 531,744 B** against the branch cap of 1,854,800 / 531,820. That is +134 / +38 over T-470's 1,854,417 / 531,706.
- `npm run check:pack`: "engine budget: 1854551 B raw (limit 1854800), 531744 B gzip (limit 531820)".
- `npx vitest run packages/astraeus-demo-hyades packages/astraeus-site/tests` plus `packages/astraeus/tests/{apiImports,farPointsReach,fixedPoints,fixedPointsListed,patchedShaders,renamedInputs,sceneFrame,sceneInputCopies,viewDisposal}.test.ts`: **57 files, 841 passed**. These cover packageBoundaries, apiSurface, apiRules, apiReference, allowlistGrowth, releaseBreaks and publicBuild.
- Fixes during the repair: packageBoundaries read `title: "Where to look from",` as an import (now "Camera"), and apiReference's 48,000 B page limit was exceeded by the closeUp/listed JSDoc (the closeUp doc went with the revert).
- No `npm run build` and no browser run.

**Commands run (membership change).**
- `npm run typecheck`: clean.
- eslint (use-typescript6) and prettier on `starGlow.ts`, `membership.ts`, `hyadesScene.ts`, `hyadesVariants.test.ts` and `main.tsx`: clean.
- `npx vitest run packages/astraeus-demo-hyades packages/astraeus-site/tests`: **49 files, 537 passed**, including publicBuild, packageBoundaries and demoAbout.
- No engine change in this step, and no browser run.

**Commands run (sizes and Earth marker).**
- `npm run typecheck`: clean.
- eslint (use-typescript6) and prettier on `starMapping.ts`, `starGlow.ts`, `sizeControls.ts`, `hyadesScene.ts`, `hyadesSizesAndEarth.test.ts` and `main.tsx`: clean.
- Fixes during the run: `buildHyadesScene`'s complexity was 22, split into `shownMembers` and `addAids`. packageBoundaries read two comments ("from `sizes`") as imports; reworded.
- `npx vitest run packages/astraeus-demo-hyades packages/astraeus-site/tests`: **50 files, 550 passed**.
- No engine change, no browser run.

**Files changed (sizes and Earth marker).**
- Added: `src/experiences/hyades/sizeControls.ts`, `tests/hyadesSizesAndEarth.test.ts`.
- Edited:
  - `src/starMapping.ts`: `StarSizes`, `DEFAULT_SIZES`, `SIZE_RANGES`, `clampSizes`, the optional `sizes` argument.
  - `src/starGlow.ts`: sizes threaded through.
  - `src/experiences/hyades/hyadesScene.ts`: `sizes` and `earthMarker` options, the marker, the size block in the Camera panel, `shownMembers`/`addAids`.
  - `packages/astraeus-site/src/main.tsx`: sizes from the address, slider wiring, the marker on.

**Limitations (sizes and Earth marker).**
- Not seen on screen: the panel's height at 375x667 now that it holds 3 camera buttons, 2 membership buttons, 2 sliders and a note (it should scroll inside the panel), and the marker's absence in the opening view.

**Files changed (membership change).**
- Added: `packages/astraeus-demo-hyades/src/experiences/hyades/membership.ts`.
- Edited: `src/starGlow.ts` (`curatedRichIndices`), `src/experiences/hyades/hyadesScene.ts` (the `membership` option, the panel block, C's capped subset), `tests/hyadesVariants.test.ts` (new describe), `packages/astraeus-site/src/main.tsx` (membership from the address and the panel buttons).

**Files changed.**
- Added in `packages/astraeus-demo-hyades/`: `src/starGlowTextures.ts`, `src/starGlow.ts`, `src/experiences/hyades/variantSwitch.ts`, `tests/hyadesVariants.test.ts`.
- Added in the engine: `packages/astraeus/tests/fixedPointsListed.test.ts`.
- Edited:
  - `packages/astraeus-demo-hyades/src/experiences/hyades/hyadesScene.ts`: options, `hyadesSets`, the picker, `startView`, the Camera panel, camera choices, unlisted members set, Aldebaran's single label.
  - `packages/astraeus-site/src/main.tsx`: hyades entry.
  - `packages/astraeus/src/api/fixedPoints.ts`: `listed`, its check, and the object's `listed`/`showLabel`.
  - `packages/astraeus/api-surface.lock.json`, `packages/astraeus/CHANGELOG.md` (one "Added (experimental)" line).
- Existing tests unchanged; `starMapping.ts` and `hyadesScene.test.ts` match HEAD.

**Limitations.**
- The Camera panel's orbit poses (10 pc, 1 pc; azimuth 0, elevation 20) have not been seen on screen. Which side they view from and whether the point-target limits clamp the 1 pc pose are for the owner's look.
- The members' set no longer has an Object-menu item or card in the menu (its points' cards carry the same provenance).
- Nothing seen on screen: the look, the twinkle, the switch's cover flash and the restored pose are for the owner's look.
- The switch test uses a stand-in handle for `onPick`/`camera` and checks the next scene's start pose; that the viewer honours `setStartView` on a pose about a fixed point is the engine's (not re-proved here). The rebuild shows the site's boot cover for a moment.
- Large points: a G 3 star's spikes are 81 CSS px (243 device px at DPR 3); a GPU whose largest point size is smaller clamps them.
- The pictures are made on a canvas at build time (`document`); node tests pass stand-ins.

### Owner acceptance (2026-12-04T20:00:46Z)

Owner, 2026-12-05: chose "C: dots + glow on the brightest (Recommended)" as the stellar renderer, and answered "Accept all four (Recommended)" to signing off T-473 (the look, including the Moon button), T-474 (the phone and desktop bench tables), T-476 (the scale check verdict) and T-475 (the review and the C choice). This is recorded against C-229 (CLEAR) and marked done by the coordinator on the owner's instruction.

## Drift Notes

Deviations from Star Explorer (port otherwise unchanged):
1. **Batched, not per star**: one `addFixedPoints` set per picture (halo, spikes, core) instead of three sprites per star; B is 3 draws per group however many stars (members + Aldebaran = 6). Pictures are PNG data URLs from the same canvas code, not CanvasTextures.
2. **Size**: Star Explorer sizes are world units from luminosity (core 0.04 + b²·0.07); here the core is the shared mapping's dot size in screen px (A's dot), and Star Explorer's ratios are kept (halo 5×, spikes 1.8× halo). Sizes are screen-fixed, so stars do not grow as the camera nears them.
3. **Spike rule**: Star Explorer's luminosity ≥ 2 becomes G ≤ 4 (5 members — γ, δ¹, ε, θ¹, θ² Tau — and Aldebaran).
4. **Opacity**: set by colour (light × 0.9 halo, × 0.8 spikes, computed in linear light), equal to sprite opacity under additive blending. Core opacity 1, as Star Explorer's default state.
5. **Twinkle shape** (visual): Star Explorer multiplies two waves, sin(2.3t+φ)·sin(0.9t+1.7φ), amount 0.14; the layer has one wave per point: 0.14·sin(2πt/2.732 s + index·2.4). So it pulses more regularly and reaches ±0.14 every cycle. Star Explorer also puts 30% of the twinkle into the core's size; the layer cannot change size, so it is dropped. Star Explorer caps the core's opacity at 1 (a twinkle only dims it); here the core also brightens to 1.14. Phase is per index, not a hash of the id. Off under reduced motion (the layer), steady spikes as in Star Explorer.
6. **Focus softness omitted** (visual): Star Explorer softens each star by its distance from the orbit target every frame (core shrinks, halo grows, spikes hide past 0.7). Batched sets cannot do this without an engine change, so every star is drawn sharp. No preview boost or hover "lock-on" either (Astraeus's own selection is used).
7. **C draws the A dot under the glow** for the 42 rich members (the Task's "baseline points for every star"), so a rich star is a dot plus core, halo and, at G ≤ 4, spikes.
8. **Aldebaran**: follows the members' magnitude rule (glow in B and C, spikes since G 0.19), as its own sets, and is never counted in C's rendered number or ceiling.
9. **Menu and labels**: the glow's extra sets are unlisted (`listed: false`, added in the repair), so B and C show no more menu items or labels than A. The cards stay on the base set (B: the core set, C: the dots), so the tap target is A's dot size in every variant.
10. **Switch = new scene**: no runtime show/hide for sets, so a press rebuilds through the address (`&variant=`) and opens at the carried pose (`setStartView`); a brief boot cover shows.

For Design.md `Core layers and demos` (deferred to T-475, the integration Task): the Hyades entry takes `&variant=A|B|C` and `&members=all` (default: the main cluster within 9 pc of the HR24 centre, the owner's "Main cluster, all 927 as toggle"); variant C's subset is G ≤ 6 capped at 5% of shown; `astraeus-demo-hyades` holds the Star Explorer glow port (`starGlowTextures.ts`, `starGlow.ts`) and the switch (`variantSwitch.ts`); a demo switches renderers by rebuilding with a carried `setStartView` pose. The repair adds the experimental `FixedPointsInput.listed` (no menu item or label for a set that only adds to another's look); the Hyades members' set is unlisted, and the scene's Camera panel (`actions`) is how a visitor leaves the look-out. Engine-side follow-ups for a renderer decision, not made here: per-point opacity/size flicker and a two-wave shape, a distance-based softness, runtime show/hide of a set, a "Look out from" preset that can face a chosen direction (today RA 0, Dec 0), and a set label that is hidden while the set stays in the menu (left out: over the size cap with `closeUp`). Eye-like brightness was built and reverted by the owner; nothing of it remains.
