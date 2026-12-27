// The steps of `npm run check:browser` and which tier each belongs to (O-086 T-388). Read by run-browser.mjs and by the limits test.
/** The steps: edit here. `tier` is "quick" (the everyday check) or "full" (adds the long journeys; the full tier runs every step). `public` steps run against a scratch ASTRAEUS_PUBLIC_BUILD=1 build; `noBrowser` ones are handed its directory; an `example` step builds the examples and previews the named one. */
export const STEPS = [
  {
    name: "smoke",
    tier: "quick",
    script: "browser-smoke.mjs",
    env: { ASTRAEUS_SKIP_VIEWS: "synthetic-journey,synthetic-belt" },
    scene: "every public page and demo view except the made-up journey and the made-up belt, desktop and phone",
  },
  {
    name: "orbit-lines",
    tier: "full",
    script: "browser-smoke.mjs",
    env: { ASTRAEUS_VIEWS: "synthetic-belt" },
    scene:
      "synthetic-belt (made-up, true scale) with the camera on Earth and time playing, desktop and phone: Earth's centre stays within 2 px of its orbit line at close zoom (O-099)",
  },
  {
    name: "synthetic-journey",
    tier: "full",
    script: "browser-smoke.mjs",
    env: { ASTRAEUS_VIEWS: "synthetic-journey" },
    scene:
      "the made-up 1977-to-170-AU journey, desktop and phone side by side: moons, Saturn's orbit line, the phone near-Saturn sequence",
  },
  {
    name: "smoke-public-showers",
    tier: "quick",
    script: "browser-smoke.mjs",
    public: true,
    env: { ASTRAEUS_VIEWS: "showers", ASTRAEUS_SIZES: "desktop" },
    scene: "showers views on the scratch public build, desktop size: stream dots drawn for each shipped stream file",
  },
  {
    name: "planets-phone",
    tier: "quick",
    script: "journey-planets-phone.mjs",
    scene: "planets on a phone: switch planet, focus Io, open a place card",
  },
  {
    name: "meteor-shower",
    tier: "full",
    script: "journey-meteor-shower.mjs",
    scene: "showers (Perseids): play, seek, open a story panel",
  },
  {
    name: "views",
    tier: "full",
    script: "journey-views.mjs",
    scene:
      "synthetic-views (made-up, two probes, three views) at desktop and phone size: the view buttons fit and clear their neighbours, a visitor switch and a host setView move each probe's drawn line, and the camera rules (follow moves Earth on screen, stay holds it still)",
  },
  {
    name: "look-out",
    tier: "full",
    script: "journey-look-out.mjs",
    scene:
      "synthetic-lookout (made-up, Sun, Earth and Mars): opens looking out from Earth, the menu offers Look out from Earth and Mars clear of the controls, Focus returns; two made-up sky figures, an outline and four switches, the site trace control (Stay, Fade and Stay-then-Hide, each waiting for the `sky-trace:<id>` line set in `data-sky-lines` to appear and go), labels do not overlap; desktop and phone size",
  },
  {
    name: "two-viewers",
    tier: "full",
    script: "journey-two-viewers.mjs",
    scene:
      "synthetic-two-viewers (made-up Sun, Earth, belt and marker, two viewers one above the other) at desktop and phone size: both canvases inside the window and clear of each other and drawing, the first taken down leaves the second drawing without a console error or WebGL warning, the second survives a lost and restored graphics context, the second taken down leaves no canvas, and a page whose browser refuses WebGL shows the viewer's short message inside the window, no canvas, and its ready rejected with no-webgl",
  },
  {
    name: "group-labels",
    tier: "full",
    script: "journey-group-labels.mjs",
    scene:
      "synthetic-group-labels (made-up Sun, planet, two swarms of four brightness groups each, one ring, host labels) at 1440x900 and 390x844: both swarm labels shown and none of the eight groups' names, each label's rectangle within 24 px of its swarm's dots' box, a drag from a label turns the camera and selects nothing, a tap selects the swarm and opens its card on the wide layout only",
  },
  {
    name: "slide",
    tier: "full",
    script: "journey-slide.mjs",
    scene:
      "synthetic-slide (made-up, true scale, `panning` on): Earth with its Moon, and stars thousands of light-years away, at desktop and phone size: middle, right and two-finger drags carry the object with the pointer, a left drag and the wheel keep the slide, clicks select nothing and open no browser menu, names stay tappable, a saved pose and a copied link give the same picture, the arrow keys, Home and Back to centre",
  },
  {
    name: "catalogue",
    tier: "full",
    script: "journey-catalogue.mjs",
    scene:
      "components.html (the component catalogue) at desktop and phone size: Run buttons big enough, the page fits its window, one viewer at a time holds the part's words, each part's live chart and tile readouts, a long word in every wrapping text of each part's panel spilling nothing sideways, the chart's mark labels not overprinting, and a phone's panel sheet closing when its button turns the camera",
  },
  {
    name: "hello-scene",
    tier: "quick",
    script: "check-hello-scene.mjs",
    example: "hello-scene",
    env: { HELLO_STORY: "1" },
    scene:
      "examples/hello-scene from the packed tarballs: the made-up story (anchors, events, one panel, looking at the probe), Earth and Moon drawn, time set, desktop and phone",
  },
  {
    name: "hello-react",
    tier: "quick",
    script: "check-hello-scene.mjs",
    example: "hello-react",
    scene:
      "examples/hello-react (AstraeusScene) from the packed tarballs: Earth, Moon and the followed path drawn, time set, desktop and phone",
  },
  {
    name: "hello-planets",
    tier: "quick",
    script: "check-hello-planets.mjs",
    example: "hello-planets",
    scene:
      "examples/hello-planets from the packed tarballs: the Sun to Mars drawn, the page's own sliders and scale button drive the viewer, Earth's distance from the Sun, no overlap, desktop and phone",
  },
  {
    name: "hello-sky",
    tier: "quick",
    script: "check-hello-sky.mjs",
    example: "hello-sky",
    scene:
      "examples/hello-sky from the packed engine and constellations tarballs: looks out from Earth toward Orion, three story steps (turn, select, trace Orion, the trace cleared on leaving), Orion hidden until traced, its card, the ecliptic switch, no overlap, desktop and phone",
  },
];

export const TIERS = ["quick", "full"];

/**
 * The steps to run, in list order. `steps` names (any tier) win over `tier`; `add` names (any tier) join the tier's steps instead (O-094 T-424: `--tier quick --step look-out`);
 * `skipExamples` leaves out the packed `example` steps (hello-*). An unknown tier or step name throws a RangeError naming it.
 */
export function selectSteps({ tier = "full", steps = [], add = [], skipExamples = false, all = STEPS } = {}) {
  const unknown = [...steps, ...add].find((name) => !all.some((s) => s.name === name));
  if (unknown !== undefined)
    throw new RangeError(`unknown step "${unknown}" (steps: ${all.map((s) => s.name).join(", ")})`);
  let chosen;
  if (steps.length > 0) chosen = all.filter((s) => steps.includes(s.name));
  else {
    if (!TIERS.includes(tier)) throw new RangeError(`unknown tier "${tier}" (tiers: ${TIERS.join(", ")})`);
    chosen = all.filter((s) => tier === "full" || s.tier === tier || add.includes(s.name));
  }
  return skipExamples ? chosen.filter((s) => s.example === undefined) : chosen;
}

/** The total limit of a tier-plus-steps run (`--tier quick --step ...`): `browser.quickLookOutTotal` covers quick + look-out, and each other added step adds its own step limit. */
export function addedStepsLimit(limits, add) {
  const extra = add
    .filter((name) => name !== "look-out")
    .reduce((sum, name) => sum + (limits.browser.steps[name] ?? 0), 0);
  return limits.browser.quickLookOutTotal + extra;
}
