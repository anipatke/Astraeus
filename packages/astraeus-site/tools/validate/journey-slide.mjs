// Journey "Slide" (O-116 T-536), a step of `npm run check:browser` (full tier): ?experience=synthetic-slide, the made-up scene with `panning` on (dev server only), at 1280x800 with a mouse and keys and 390x844 with touch.
// The object keeps its place under the pointer while it is slid, beside Earth and at a star thousands of light-years away; turning, zooming, taps, saved poses, copied links, keys and "Back to centre" are read from
// the viewer's own handle and the canvas's data- readouts. Everything goes through driver.mjs; no screenshot is taken.
// Alone: ASTRAEUS_URL=<app.html url> ASTRAEUS_EVIDENCE_DIR=<new dir> node tools/validate/journey-slide.mjs
import assert from "node:assert/strict";
import * as ui from "./driver.mjs";
import { appUrl, checkScript } from "./harness.mjs";

const SIZES = [
  // Reduced motion here, so each way back lands at once; the phone keeps the glides.
  { name: "desktop", width: 1280, height: 800, reducedMotion: "reduce" },
  { name: "phone", width: 390, height: 844, isMobile: true, hasTouch: true },
];
/** The body readout is the picture's own, so a drag is followed to about a pixel. */
const NEAR_PX = 2;
/** A name tag is placed on whole pixels beside its star. */
const LABEL_PX = 3;
const EARTH_RADII_PER_LY = 9.4607304725808e12 / 6371;

await checkScript({ name: "journey-slide", viewports: SIZES }, async (page, { name }) => {
  const touch = (await openScene(page, appUrl("experience=synthetic-slide"))) === "touch";
  const canvas = (await ui.canvasBoxes(page))[0];
  const seen = {};
  /** Earth's centre in page px. */
  const earthAt = async () => {
    const body = await ui.sceneBody(page, "earth");
    return { x: canvas.x + body.x * canvas.width, y: canvas.y + body.y * canvas.height };
  };
  /** The point once it stands still to a tenth of a pixel (a glide's last thousandths take seconds and change no picture). */
  const settled = (read) =>
    ui.waitUntilStable(
      page,
      async () => {
        const at = await read();
        return at === null ? null : { x: Math.round(at.x * 10) / 10, y: Math.round(at.y * 10) / 10 };
      },
      { reads: 4, every: 100 },
    );
  const close = (a, b, px, what) =>
    assert.ok(
      Math.hypot(a.x - b.x, a.y - b.y) <= px,
      `${name}: ${what} (${JSON.stringify(a)}, expected ${JSON.stringify(b)})`,
    );
  const by = (at, dx, dy) => ({ x: at.x + dx, y: at.y + dy });
  const slide = (at, dx, dy, button = "right") =>
    touch ? ui.twoFingers(page, at, dx, dy) : ui.dragScene(page, at, dx, dy, button);
  /** Back to the opening picture by the button, checked each time. */
  const recentre = async (home) => {
    await ui.pressRecentre(page);
    close(await settled(earthAt), home, NEAR_PX, "Back to centre returns Earth to where it was");
    assert.equal(await ui.recentreShown(page), false, `${name}: the button goes once the view is centred`);
    // The pose tells the glide's last thousandths too, so it is centred a moment after the picture stands still.
    await ui.waitUntil(
      page,
      () => ui.hostCamera(page),
      (pose) => pose.offsetEarthRadii === undefined,
      { timeout: 8000, what: `${name}: a centred pose without an offset` },
    );
  };

  // Centred: no button, no offset.
  const home = await settled(earthAt);
  const opening = await ui.hostCamera(page);
  assert.equal(await ui.recentreShown(page), false, `${name}: no Back to centre before a slide`);
  assert.equal(opening.offsetEarthRadii, undefined, `${name}: the opening pose has no offset`);

  // A click or a still touch: nothing selected, nothing slid, no menu.
  const selected = await ui.selectedObjectValue(page);
  for (const button of touch ? ["fingers"] : ["middle", "right"]) await slide(home, 0, 0, button);
  close(await settled(earthAt), home, 0.5, "a click or a still two-finger touch moves nothing");
  assert.equal(await ui.infoOpen(page), false, `${name}: a click or a still two-finger touch opens no card`);

  // A slide carries Earth with the pointer; the button shows, fits, and takes it back at the same angles and distance.
  const [dx, dy] = touch ? [60, 110] : [210, -120];
  for (const button of touch ? ["fingers"] : ["middle", "right"]) {
    await slide(home, dx, dy, button);
    close(await settled(earthAt), by(home, dx, dy), NEAR_PX, `a ${button} drag carries Earth with it`);
    const fit = await ui.recentreFit(page);
    seen.button = fit;
    assert.ok(
      fit.insideWindow && fit.topmost && fit.overlaps.length === 0,
      `${name}: Back to centre is in the window, on top and clear of the interface (${JSON.stringify(fit)})`,
    );
    if (touch) assert.ok(fit.heightPx >= 44, `${name}: Back to centre is big enough to press (${fit.heightPx} px)`);
    const pose = await ui.hostCamera(page);
    assert.equal(pose.offsetEarthRadii?.length, 3, `${name}: a slid pose has its offset`);
    assert.deepEqual(
      [pose.focus, pose.azimuthDeg, pose.elevationDeg, pose.distance],
      [opening.focus, opening.azimuthDeg, opening.elevationDeg, opening.distance],
      `${name}: a slide turns and zooms nothing`,
    );
    await recentre(home);
  }
  assert.equal(await ui.selectedObjectValue(page), selected, `${name}: no slide or click selected anything`);
  assert.equal(await ui.openedMenus(page), 0, `${name}: no browser menu opened over the scene`);

  // A saved pose gives the same picture.
  await slide(home, dx, dy);
  const slid = await settled(earthAt);
  const saved = await ui.hostCamera(page);
  await recentre(home);
  await ui.hostSetCamera(page, saved);
  close(await settled(earthAt), slid, 1, "a saved pose brings the slid picture back");

  // The slide is kept while time runs: Earth moves round the Sun and stays where it was put.
  await ui.ensurePlaying(page);
  await page.waitForTimeout(1000);
  await ui.ensurePaused(page);
  close(await settled(earthAt), slid, 1, "the view keeps its offset while Earth moves on");

  if (touch) {
    // One gesture slides and pinches: closer, and slid.
    await recentre(home);
    await ui.twoFingers(page, home, 40, 60, 40, 90);
    await settled(earthAt);
    const pinched = await ui.hostCamera(page);
    assert.ok(pinched.distance < opening.distance, `${name}: the pinch zoomed in (${pinched.distance})`);
    assert.ok(pinched.offsetEarthRadii !== undefined, `${name}: the same gesture slid the view`);
  } else {
    // Turning and zooming keep the slide. The offset is rounded to suit the distance, so it is compared to a thousandth.
    await ui.dragScene(page, { x: canvas.x + canvas.width * 0.4, y: canvas.y + canvas.height * 0.6 }, 120, 30, "left");
    await page.mouse.wheel(0, -300);
    await settled(earthAt);
    const turned = await ui.hostCamera(page);
    assert.notEqual(turned.azimuthDeg, saved.azimuthDeg, `${name}: a left drag turns the slid view`);
    assert.ok(turned.distance < saved.distance, `${name}: the wheel zooms the slid view`);
    turned.offsetEarthRadii.forEach((v, i) =>
      assert.ok(Math.abs(v - saved.offsetEarthRadii[i]) < 1e-3, `${name}: turning and zooming keep the slide`),
    );

    // I-237: between two open side panels, and with one, just above the phone width, the button is on top, whole and clear of both.
    for (const width of [701, 760, 900, 961, 1280]) {
      await ui.resizeViewport(page, { width, height: 800 });
      for (const [info, note] of [
        [true, true],
        [true, false],
        [false, false],
      ]) {
        if ((await ui.infoOpen(page)) !== info) await ui.toggleInfo(page);
        await ui.hostSetPanel(page, note ? "slide-note" : undefined);
        const open = await ui.waitUntil(
          page,
          async () => [await ui.infoOpen(page), (await ui.openStoryPanelIds(page)).length === 1],
          ([left, right]) => left === info && right === note,
          { timeout: 4000, what: `${name}: the side panels at ${width} px (${info}, ${note})` },
        );
        const fit = await ui.recentreFit(page);
        assert.ok(
          fit.insideWindow && fit.topmost && fit.overlaps.length === 0,
          `${name}: at ${width} px with panels ${open} Back to centre is whole and uncovered (${JSON.stringify(fit)})`,
        );
      }
    }
    await ui.resizeViewport(page, { width: 1280, height: 800 });

    // A copied link opens on the same picture.
    const before = await settled(earthAt);
    const link = await ui.copyViewLink(page);
    seen.link = new URL(link).searchParams.get("view");
    assert.equal(seen.link.split(",").length, 7, `${name}: a slid view's address has seven parts (${seen.link})`);
    await openScene(page, link);
    close(await settled(earthAt), before, 1, "a copied link opens on the same picture");

    // The keyboard: Tab reaches the scene, an arrow slides it a tenth of its height, Home returns.
    await ui.hostSetCamera(page, opening);
    await settled(earthAt);
    const tab = await ui.tabToScene(page);
    assert.deepEqual(tab, { reached: true, ring: true }, `${name}: Tab reaches the scene and shows it has the focus`);
    await ui.pressKey(page, "ArrowRight");
    close(await settled(earthAt), by(home, -canvas.height / 10, 0), NEAR_PX, "Right arrow moves the view right");
    await ui.pressKey(page, "Home");
    close(await settled(earthAt), home, NEAR_PX, "Home returns to centre");
    await ui.pressKey(page, "ArrowDown");
    await settled(earthAt);
    await recentre(home);
    assert.ok(await ui.sceneHasKeyboard(page), `${name}: the keyboard stays with the scene when the button goes`);
  }

  // Thousands of light-years away: the star keeps under the pointer, its name still answers a tap, and that tap brings it back.
  await ui.hostSetCamera(page, {
    focus: "slide-far",
    azimuthDeg: 30,
    elevationDeg: 10,
    distance: 2500 * EARTH_RADII_PER_LY,
  });
  const star = () => ui.labelCentre(page, "slide-far");
  /** The star's name once it shows and then stands still: a glide hides it on the way, and a hidden name is no place (I-240). */
  const starAt = async (what) => {
    await ui.waitUntil(page, star, (at) => at !== null, {
      timeout: 15000,
      what: `${name}: the far star's name ${what}`,
    });
    const at = await settled(star);
    assert.ok(at !== null, `${name}: the far star's name still shows ${what}`);
    return at;
  };
  const starHome = await starAt("at the opening of the far view");
  const [fx, fy] = touch ? [40, 90] : [-180, 110];
  await slide({ x: canvas.x + canvas.width / 2, y: canvas.y + canvas.height / 2 }, fx, fy, "middle");
  close(
    await starAt("after the drag"),
    by(starHome, fx, fy),
    LABEL_PX,
    "a star thousands of light-years away follows the drag",
  );
  await ui.tapLabel(page, "slide-far");
  await ui.waitForPicked(page, "slide-far");
  close(await starAt("after the tap"), starHome, LABEL_PX, "tapping the slid star's name brings it back to centre");
  assert.equal(await ui.openedMenus(page), 0, `${name}: no browser menu opened`);
  return seen;
});

/** Opens the scene paused with Earth drawn; returns the page's pointer. */
async function openScene(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => window.astraeusHost?.camera !== undefined, null, { timeout: 60000 });
  await ui.waitUntil(
    page,
    () => ui.sceneBody(page, "earth"),
    (body) => body?.inView === true && body.as === "sphere",
    { timeout: 30000, what: "Earth drawn as a globe in view" },
  );
  await ui.ensurePaused(page);
  await ui.watchMenus(page);
  return ui.scenePointer(page);
}
