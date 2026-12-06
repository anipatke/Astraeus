// Journey "Catalogue" (O-080 T-335; O-112 T-517 the distance readout tile and the toggles-and-sliders panel; I-228 the toggles panel's Grid row presses), a step of `npm run check:browser`: the component catalogue page (components.html) at 1280x720 and at 375x667 with touch. Every shelf part in data/shelf-catalogue.json has its entry with its
// Run button big enough to press; the page fits its window with the words and the example of an entry clear of each other; starting an example draws one viewer that holds the part's own words, starting another
// stops the first (one viewer at a time), and stopping leaves none. The entries, their names, closed folds and import, add and shown lines are checked in tests/catalogueEntries.test.ts (O-086 T-392). Everything goes through driver.mjs and the page's own data- readouts; no screenshot is taken.
// Alone: ASTRAEUS_URL=<app.html url> ASTRAEUS_EVIDENCE_DIR=<new dir> node tools/validate/journey-catalogue.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as ui from "./driver.mjs";
import { appUrl, checkScript } from "./harness.mjs";

const SIZES = [
  { name: "desktop", width: 1280, height: 720 },
  { name: "phone", width: 375, height: 667, isMobile: true, hasTouch: true },
];
const catalogue = JSON.parse(readFileSync(new URL("../../data/shelf-catalogue.json", import.meta.url), "utf8"));
const PARTS = catalogue.parts.map((part) => part.export);
/** A word each example's own bar button or panel carries, found in the viewer's text (lower case): the part is really in the viewer. */
const ITS_WORDS = {
  panel: "about",
  customBlock: "own",
  explainer: "moves",
  actions: "fly",
  filterChips: "kinds",
  lookSliders: "sizes",
  switchToggles: "layers",
  colourKey: "key",
  chart: "chart",
  readoutTile: "distance",
  distanceReadout: "lantern",
};

/** The bar button that opens each example's own panel, as the bar shows it: full label, then short label (the chart and the tile open themselves). */
const BAR_BUTTONS = {
  panel: ["About Lantern", "About"],
  customBlock: ["Your own panel", "Own"],
  explainer: ["How it moves", "Moves"],
  actions: ["Fly to", "Fly"],
  filterChips: ["Kinds", "Kinds"],
  lookSliders: ["Sizes", "Sizes"],
  switchToggles: ["Layers", "Layers"],
  colourKey: ["Colour key", "Key"],
};
const fitNote = (name, part, fit) =>
  `${name}: ${part}'s panel holds a long word (scrollWidth ${fit?.scrollWidth} of clientWidth ${fit?.clientWidth}; past the edge: ${fit?.past.join(", ")})`;
const assertLongWordFits = (name, part, fit) => {
  assert.ok(fit !== null, `${name}: ${part} draws a panel`);
  assert.ok(fit.scrollWidth <= fit.clientWidth + 1 && fit.past.length === 0, fitNote(name, part, fit));
};

/** The distance readout (O-112 T-517): its own tile, inside the viewer at both sizes, measures the camera's distance from the invented object once the scene draws. */
async function checkDistanceReadout(page, name) {
  const far = "distanceReadout";
  await ui.pressCatalogueRun(page, far);
  await ui.waitForCatalogueState(page, far, "running");
  await page.waitForSelector(`[data-part="${far}"] [data-area="tile"]`, { timeout: 20000 });
  const farShown = await ui.catalogueTile(page, far);
  assert.ok(farShown.area && farShown.inside, `${name}: the distance tile has its own area inside the viewer box`);
  const measured = farShown.text.toLowerCase().includes("from lantern")
    ? farShown.text
    : await ui.waitForCatalogueTileChange(page, far, farShown.text);
  assert.ok(
    measured.toLowerCase().includes("from lantern"),
    `${name}: the distance tile measures from Lantern ("${measured}")`,
  );
  if (name === "phone") {
    assert.ok(farShown.strip && !farShown.card, "phone: the distance tile is a one-line strip");
    await ui.pressCatalogueTileStrip(page, far);
    await ui.waitForCatalogueTileSheet(page, far, true);
  } else assert.ok(farShown.card && farShown.leftHalf, "desktop: the distance tile is the full card at the top left");
  assertLongWordFits(name, far, await ui.catalogueLongWordFit(page, far));
  await ui.pressCatalogueRun(page, far);
  await ui.waitForCatalogueState(page, far, "idle");
}

/** The toggles example (O-112 I-228): its panel draws the scale aid's Grid row, and a press turns the grid's switch off and back on. */
async function checkSwitchToggles(page, name) {
  const part = "switchToggles";
  await ui.pressCatalogueRun(page, part);
  await ui.waitForCatalogueState(page, part, "running");
  await ui.pressCataloguePanelButton(page, part, BAR_BUTTONS[part]);
  const grid = await ui.waitForCatalogueSwitchToggle(page, part, "floorGrid", true);
  assert.ok(grid !== null && grid.shown, `${name}: the toggles panel draws its Grid row (${JSON.stringify(grid)})`);
  assert.equal(grid.text.trim(), "Grid", `${name}: the Grid row carries its own label`);
  await ui.pressCatalogueSwitchToggle(page, part, "floorGrid");
  const off = await ui.waitForCatalogueSwitchToggle(page, part, "floorGrid", false);
  assert.equal(off?.pressed, false, `${name}: pressing the Grid row turns the grid's switch off`);
  await ui.pressCatalogueSwitchToggle(page, part, "floorGrid");
  const on = await ui.waitForCatalogueSwitchToggle(page, part, "floorGrid", true);
  assert.equal(on?.pressed, true, `${name}: pressing it again turns the grid back on`);
  await ui.pressCatalogueRun(page, part);
  await ui.waitForCatalogueState(page, part, "idle");
}

await checkScript({ name: "journey-catalogue", viewports: SIZES }, async (page, { name }) => {
  await page.goto(new URL("components.html", appUrl()).href);
  const minButtonPx = name === "phone" ? 44 : 24;
  for (const part of PARTS) {
    const entry = await ui.catalogueEntry(page, part);
    assert.ok(
      entry.runHeightPx >= minButtonPx,
      `${name}: ${part}'s Run button is big enough to press (${entry.runHeightPx} px, need ${minButtonPx})`,
    );
  }
  const fit = await ui.catalogueFit(page);
  assert.equal(fit.sidewaysScrollPx, 0, `${name}: the page does not scroll sideways (${fit.sidewaysScrollPx} px)`);
  assert.deepEqual(fit.overlaps, [], `${name}: no entry's words and example cross`);
  assert.deepEqual(fit.outside, [], `${name}: every viewer box is inside the window's width`);

  // One viewer at a time: start the first, then the second (the first stops), then stop the second.
  const [first, second] = [PARTS[0], PARTS[PARTS.length - 2]];
  await ui.pressCatalogueRun(page, first);
  await ui.waitForCatalogueState(page, first, "running");
  assert.deepEqual(await ui.catalogueActive(page), [first], "the first example runs alone");
  assert.equal(await ui.catalogueViewerCount(page), 1, "one viewer is drawn");
  assert.ok(
    (await ui.catalogueEntry(page, first)).stage.toLowerCase().includes(ITS_WORDS[first]),
    `${first}: the viewer holds the part's own words`,
  );
  await ui.pressCatalogueRun(page, second);
  await ui.waitForCatalogueState(page, second, "running");
  assert.deepEqual(await ui.catalogueActive(page), [second], "starting another stops the first");
  assert.equal(await ui.catalogueViewerCount(page), 1, "still one viewer is drawn");
  assert.equal(
    (await ui.catalogueParts(page)).find((entry) => entry.part === first).state,
    "idle",
    "the first entry is idle again",
  );
  assert.ok(
    (await ui.catalogueEntry(page, second)).stage.toLowerCase().includes(ITS_WORDS[second]),
    `${second}: the viewer holds the part's own words`,
  );
  const running = await ui.catalogueFit(page);
  assert.equal(running.sidewaysScrollPx, 0, `${name}: the page does not scroll sideways while a viewer runs`);
  assert.deepEqual(running.overlaps, [], `${name}: nothing crosses while a viewer runs`);
  await ui.pressCatalogueRun(page, second);
  await ui.waitForCatalogueState(page, second, "idle");
  assert.equal(await ui.catalogueViewerCount(page), 0, "stopping leaves no viewer");

  // Every example starts (one after another, never two at once).
  for (const part of PARTS) {
    await ui.pressCatalogueRun(page, part);
    await ui.waitForCatalogueState(page, part, "running");
    assert.ok(
      (await ui.catalogueEntry(page, part)).stage.toLowerCase().includes(ITS_WORDS[part]),
      `${part}: the viewer holds the part's own words`,
    );
    assert.equal(await ui.catalogueViewerCount(page), 1, `${part}: one viewer is drawn`);
    // A long word in every wrapping text of the part's panel spills nothing sideways (O-097).
    if (BAR_BUTTONS[part] !== undefined) {
      await ui.pressCataloguePanelButton(page, part, BAR_BUTTONS[part]);
      assertLongWordFits(name, part, await ui.catalogueLongWordFit(page, part));
    }
  }
  // The tile and the chart (O-081): each runs with its own live parts.
  const chart = "chart";
  await ui.pressCatalogueRun(page, chart);
  await ui.waitForCatalogueState(page, chart, "running");
  await page.waitForSelector(`[data-part="${chart}"] [data-shelf-bar]`, { timeout: 20000 });
  const bars = await ui.catalogueChart(page, chart);
  assert.equal(bars.bars, 3, `${name}: the chart draws its three bars`);
  assert.ok(
    bars.dimmed >= 0 && bars.dimmed < bars.bars,
    `${name}: the chart lights at least one bar (${bars.dimmed} of ${bars.bars} dimmed)`,
  );
  assert.ok(bars.label.toLowerCase().includes("size"), `${name}: the chart's summary names its axis`);
  // The chart's own panel is open by itself: its mark labels never overprint, and a long word in its panel's text spills nothing (O-097).
  const marks = await ui.catalogueChartMarks(page, chart);
  assert.ok(marks.svg !== null && marks.labels.length >= 2, `${name}: the chart draws at least two mark labels`);
  for (const [i, a] of marks.labels.entries())
    for (const b of marks.labels.slice(i + 1)) {
      const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      // A text box includes the font's line gap, so labels one row apart touch by a pixel or two with the letters well apart: only a vertical overlap of over a quarter of the box counts.
      const quarter = Math.min(a.bottom - a.top, b.bottom - b.top) / 4;
      assert.ok(
        !(across > 0.5 && down > quarter),
        `${name}: chart mark labels "${a.text}" and "${b.text}" overprint (${across.toFixed(1)} x ${down.toFixed(1)} px)`,
      );
    }
  for (const label of marks.labels)
    assert.ok(
      label.left >= marks.svg.left - 0.5 && label.right <= marks.svg.right + 0.5,
      `${name}: chart mark label "${label.text}" is inside the chart (${label.left.toFixed(1)}..${label.right.toFixed(1)} of ${marks.svg.left.toFixed(1)}..${marks.svg.right.toFixed(1)})`,
    );
  assert.ok(
    new Set(marks.labels.map((label) => Math.round(label.top))).size >= 2,
    `${name}: the close marks use at least two label rows`,
  );
  assertLongWordFits(name, chart, await ui.catalogueLongWordFit(page, chart));
  const tile = "readoutTile";
  await ui.pressCatalogueRun(page, tile);
  await ui.waitForCatalogueState(page, tile, "running");
  await page.waitForSelector(`[data-part="${tile}"] [data-area="tile"]`, { timeout: 20000 });
  const shown = await ui.catalogueTile(page, tile);
  assert.ok(shown.area, `${name}: the tile has its own area`);
  assert.ok(shown.inside, `${name}: the tile is inside the viewer box`);
  assert.ok(shown.text.toLowerCase().includes("distance"), `${name}: the tile says what it shows`);
  const moved = await ui.waitForCatalogueTileChange(page, tile, shown.text);
  assert.notEqual(moved, shown.text, `${name}: the tile's value changes as time moves`);
  if (name === "phone") {
    assert.ok(shown.strip && !shown.card, "phone: the tile is a one-line strip");
    assert.ok(!shown.sheet, "phone: the sheet is shut until the strip is pressed");
    await ui.pressCatalogueTileStrip(page, tile);
    await ui.waitForCatalogueTileSheet(page, tile, true);
    assert.ok((await ui.catalogueTile(page, tile)).sheet, "phone: pressing the strip opens the sheet");
  } else {
    assert.ok(shown.card && !shown.strip, "desktop: the tile is the full card");
    assert.ok(shown.leftHalf, "desktop: the tile sits at the top left of the viewer");
  }
  assertLongWordFits(name, tile, await ui.catalogueLongWordFit(page, tile));
  await ui.pressCatalogueRun(page, tile);
  await ui.waitForCatalogueState(page, tile, "idle");
  assert.equal(await ui.catalogueViewerCount(page), 0, "stopping the tile example leaves no viewer");
  await checkDistanceReadout(page, name);
  await checkSwitchToggles(page, name);
  // A panel button that turns the camera (O-095 T-442): a phone's sheet closes so the move is seen; a button with no camera, and a wide screen, keep it open.
  const actions = "actions";
  await ui.pressCatalogueRun(page, actions);
  await ui.waitForCatalogueState(page, actions, "running");
  await ui.pressCataloguePanelButton(page, actions, BAR_BUTTONS.actions);
  assert.ok(await ui.waitForCatalogueActions(page, actions, true), `${name}: the actions panel opens`);
  await ui.pressCatalogueAction(page, actions, "wide");
  assert.ok(await ui.catalogueActionsShown(page, actions), `${name}: a button with no camera leaves the panel open`);
  await ui.pressCatalogueAction(page, actions, "lantern");
  if (name === "phone")
    assert.equal(
      await ui.waitForCatalogueActions(page, actions, false),
      false,
      "phone: a camera-turning button closes the sheet",
    );
  else
    assert.ok(await ui.catalogueActionsShown(page, actions), "desktop: a camera-turning button leaves the panel open");
  await ui.pressCatalogueRun(page, actions);
  await ui.waitForCatalogueState(page, actions, "idle");
  return { parts: PARTS.length, fit };
});
