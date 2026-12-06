// The viewer's clock does not move before the scene's first frame is drawn (0.14.6 repair): the viewer opens it held at the opening time (App's `buildRuntime`),
// the scene takes the hold over in the commit that mounts it (`holdForFirstDraw`) and its first drawn frame lets go once on screen (`frameDrawn`), so the first frame shows the
// opening time (setTime or the timeline's start) and playback runs on from there, however long the opening pictures take. A host's seek, pause or rate change
// before then still lands; after the first draw nothing changes. A viewer without a drawing scene lets the clock play once mounted.
import { afterEach, describe, expect, it, vi } from "vitest";
import { Scene, earth, moon } from "astraeus";
import { definitionOf } from "../src/api/definitionOf";
import { openClock, openHeldClock } from "../src/app/openClock";
import { createFrameState, frameDrawn, holdForFirstDraw, runFrame } from "../src/app/sceneFrame";
import { stepPacing } from "../src/presentation/pacing";
import { makeContext } from "./helpers/frameContext";

const START = Date.parse("2026-01-01T00:00:00Z");
const HOUR = 3_600_000;
const samples = Array.from({ length: 7 }, (_, i) => ({ time: START + i * HOUR, positionKm: [120_000, i * 1000, 0] }));
const definition = () =>
  definitionOf(
    new Scene()
      .addBody(earth)
      .addBody(moon)
      .addTrajectory({ id: "probe", label: "Probe", samples })
      .addEvents([{ id: "pass", label: "Pass", time: START + 3 * HOUR, type: "flyby", object: "probe" }])
      .setTimeline({
        start: START,
        end: START + 6 * HOUR,
        rates: [60, 600],
        rate: 600,
        pacing: [{ near: { type: "flyby", withinSeconds: 1200 }, rate: 60 }],
      })
      .setTime("2026-01-01T00:00:00Z"),
  );

let monotonic = 1000;
afterEach(() => vi.restoreAllMocks());

/** A frame context on the opened clock, with `loading` opening pictures still on their way (they hold the first draw). */
function opened(loading: number) {
  vi.spyOn(performance, "now").mockImplementation(() => monotonic);
  // As the viewer mounts: the opening hold (`buildRuntime`), the scene's hold in its mount commit, then the viewer's mount effect lets the opening one go.
  const clock = openClock(definition());
  const releaseOpening = clock.hold();
  const { ctx } = makeContext({ clock });
  const state = createFrameState(ctx.controls.policy.id);
  state.picturesLoading = loading;
  monotonic += 300; // the viewer and scene render
  holdForFirstDraw(clock, state);
  releaseOpening();
  return { clock, frame: { ...ctx, state } };
}

/** One render frame: the scene's frame, then the renderer's draw when the frame decided to draw (`LayeredRender`), which takes `renderMs` of real time. */
function draw(frame: ReturnType<typeof opened>["frame"], renderMs = 0) {
  runFrame(frame);
  monotonic += renderMs;
  if (frame.state.drawThisFrame) frameDrawn(frame.state);
}

describe("the clock before the first drawn frame", () => {
  it("stays at the opening time while the opening pictures load, then plays on from it", () => {
    const { clock, frame } = opened(2);
    expect(clock.playing, "it opens playing").toBe(true);
    for (let i = 0; i < 5; i++) {
      monotonic += 1500; // seconds of real time pass while the pictures load
      draw(frame);
      expect(frame.state.drawThisFrame).toBe(false);
      expect(clock.now(), "no time passes before the first frame is drawn").toBe(START);
    }
    frame.state.picturesLoading = 0;
    draw(frame, 700); // the first draw compiles the scene's shaders
    expect(frame.state.drawThisFrame, "the first frame is drawn").toBe(true);
    expect(clock.now(), "the first frame shows the opening time, and playback starts once it is on screen").toBe(START);
    monotonic += 1000;
    expect(clock.now(), "after the first draw it plays on from the opening time at its rate").toBe(START + 600_000);
    expect(clock.playing).toBe(true);
  });

  it("without pictures, the first frame is drawn at the opening time", () => {
    const { clock, frame } = opened(0);
    monotonic += 2000; // the scene took two seconds to build
    expect(clock.now()).toBe(START);
    draw(frame);
    expect(frame.state.drawThisFrame).toBe(true);
    monotonic += 100;
    expect(clock.now()).toBe(START + 60_000);
  });

  it("a seek, pause or rate change before the first draw still lands, and time runs from it after", () => {
    const { clock, frame } = opened(1);
    const set = START + 2 * HOUR;
    monotonic += 500;
    clock.seek(set);
    monotonic += 500;
    clock.setRate(60);
    monotonic += 500;
    draw(frame);
    expect(clock.now(), "the host's time lands and holds").toBe(set);
    expect(clock.rate).toBe(60);
    frame.state.picturesLoading = 0;
    draw(frame);
    monotonic += 1000;
    expect(clock.now()).toBe(set + 60_000);

    const paused = opened(1);
    monotonic += 500;
    paused.clock.pause();
    paused.frame.state.picturesLoading = 0;
    draw(paused.frame);
    monotonic += 1000;
    expect(paused.clock.playing).toBe(false);
    expect(paused.clock.now(), "paused before the first draw, it stays at the opening time").toBe(START);
    paused.clock.play();
    monotonic += 1000;
    expect(paused.clock.now()).toBe(START + 600_000);
  });

  // I-224 restated this case: it once said a scene mounted after the opening hold is gone does not hold. That is the state React StrictMode leaves for its replayed
  // effect, so the rule is now keyed on the frame state's drawn frames, not the opening hold: a scene that has drawn nothing holds, whenever it mounts.
  it("a scene mounted after the opening hold is gone still holds until its first drawn frame, and one unmounted before drawing lets go", () => {
    vi.spyOn(performance, "now").mockImplementation(() => monotonic);
    const clock = openClock(definition());
    clock.hold()();
    const state = createFrameState("true-scale");
    holdForFirstDraw(clock, state);
    expect(clock.held, "its frame state has drawn nothing yet").toBe(true);
    monotonic += 1000;
    expect(clock.now()).toBe(START);

    const again = openClock(definition());
    const releaseOpening = again.hold();
    const unmount = holdForFirstDraw(again, createFrameState("true-scale"));
    releaseOpening();
    unmount();
    expect(again.held, "an unmounted scene lets go").toBe(false);
  });

  it("an effect replayed after its cleanup (React StrictMode) holds again until the first drawn frame", () => {
    vi.spyOn(performance, "now").mockImplementation(() => monotonic);
    const clock = openClock(definition());
    const releaseOpening = clock.hold();
    const state = createFrameState("true-scale");
    const cleanup = holdForFirstDraw(clock, state); // the scene's layout effect
    releaseOpening(); // the viewer's mount effect
    cleanup(); // StrictMode cleans the effects up...
    holdForFirstDraw(clock, state); // ...and runs them again
    releaseOpening();
    monotonic += 1000;
    expect(clock.held).toBe(true);
    expect(clock.now(), "no time passes before the first frame is drawn").toBe(START);
    frameDrawn(state);
    monotonic += 1000;
    expect(clock.now()).toBe(START + 600_000);
  });

  // I-228 pass (C-244 observation): the replay above dropped every hold for an instant between the effect's cleanup and its rerun, a few hundred ms of scene time under load.
  it("a scene that takes the opening hold over keeps the clock held through a replayed effect, and its first drawn frame lets both go", () => {
    vi.spyOn(performance, "now").mockImplementation(() => monotonic);
    const { clock, release, takeOver } = openHeldClock(definition());
    const state = createFrameState("true-scale");
    const cleanup = holdForFirstDraw(clock, state, takeOver); // the scene's layout effect takes the opening hold over
    release(); // the viewer's mount effect: the opening hold is the scene's now
    expect(clock.held).toBe(true);
    cleanup(); // StrictMode cleans the effects up: no instant with nothing held
    expect(clock.held, "the opening hold outlives the cleaned-up effect").toBe(true);
    monotonic += 1000;
    holdForFirstDraw(clock, state, takeOver); // ...and runs them again
    release();
    expect(clock.now(), "no time passes across the replay").toBe(START);
    frameDrawn(state);
    expect(clock.held, "the first drawn frame lets every hold go").toBe(false);
    monotonic += 1000;
    expect(clock.now()).toBe(START + 600_000);
  });

  it("a viewer whose scene took no hold lets the opening hold go once mounted", () => {
    const { clock, release } = openHeldClock(definition());
    expect(clock.held).toBe(true);
    release();
    expect(clock.held).toBe(false);
  });

  it("once its frame state has drawn, a remounted or rebuilt scene does not hold the clock", () => {
    vi.spyOn(performance, "now").mockImplementation(() => monotonic);
    const state = createFrameState("true-scale");
    const first = openClock(definition());
    holdForFirstDraw(first, state);
    frameDrawn(state);
    const remounted = holdForFirstDraw(first, state);
    expect(first.held, "a remount after the first draw").toBe(false);
    remounted();
    const rebuilt = openClock(definition()); // a rebuild opens a new clock on the same frame state
    holdForFirstDraw(rebuilt, state);
    expect(rebuilt.held, "a rebuild after the first draw").toBe(false);
    monotonic += 1000;
    expect(rebuilt.now()).toBe(START + 600_000);
  });

  it("pacing does not move a held clock", () => {
    const { clock } = opened(1);
    const def = definition();
    const view = { last: { timeUtcMs: clock.now(), rate: clock.rate, nowMs: monotonic } };
    monotonic += 2; // within the pacing step's slack
    stepPacing(clock, def.pacing!, view, monotonic);
    expect(clock.now()).toBe(START);
  });
});
