import { describe, expect, it } from "vitest";
import type { Body, Panel } from "@toonstrip/schema";
import { NAMED_POSE_ANGLE, type CastManifest, type PackedPart } from "../src/cast-manifest.js";
import { figureFor, newCycle, type Cast } from "../src/figure.js";
import { missingPoses } from "../src/pose.js";
import { applyHeadroom, BALLOON_HEADROOM, layoutAvatars, selectFigures } from "../src/render.js";

const part = (over: Partial<PackedPart>): PackedPart => ({
  kind: "torso", index: 0, emotion: "NEUTRAL", angle: 0, intensity: 0, cx: 50, cy: 0, cxDelta: 0, cyDelta: 0, x: 50,
  figure: { x: 0, y: 0, width: 100, height: 200 }, aura: null, ...over,
});
const face = part({ kind: "face", cy: 100, figure: { x: 0, y: 0, width: 100, height: 100 } });
const wave = part({ emotion: "WAVE", angle: 1001, intensity: 1 });
/** Lying down: half the height, the neck at its left end, the head on its side. */
const fallen = part({
  emotion: "POSE", angle: NAMED_POSE_ANGLE, intensity: 1, pose: "fallen", cx: 0, cy: 50, headTilt: -Math.PI / 2, lift: 20,
  figure: { x: 0, y: 0, width: 200, height: 100 },
});
/** An arm reaching 80 above the neck line, then the head above that. */
const cheer = part({ emotion: "POSE", angle: NAMED_POSE_ANGLE, pose: "cheer", cy: 150, figure: { x: 0, y: 0, width: 100, height: 350 } });

const manifest: CastManifest = {
  version: 1,
  backdrops: [],
  cast: { ann: { name: "Ann", type: "COMPLEX", torsoFirst: true, sheet: "", sheetWidth: 1, sheetHeight: 1, faces: [face], torsos: [part({}), wave, fallen, cheer], bodies: [] } },
};
const ann = manifest.cast.ann!;
const cast = { manifest, sheets: new Map([["ann", {}]]), backdrops: new Map() } as unknown as Cast;
const panel = (over: Partial<Body>): Panel => ({
  backdrop: "x", speakers: [], bodies: [{ character: "ann", emotion: { angle: 0, intensity: 0 }, requested: true, ...over }],
});
const torsoFor = (pose?: string) => selectFigures(panel({ pose }), cast, new Map())[0]!.figure.torso;

describe("named poses", () => {
  it("draws the torso the pack ships under that name", () => {
    expect(torsoFor("fallen")).toBe(fallen);
    expect(torsoFor("wave")).toBe(wave);
  });

  it("draws the usual torso for a pose the pack lacks, and never a named one unasked", () => {
    expect(torsoFor("swim").emotion).toBe("NEUTRAL");
    expect(torsoFor("constructor").emotion).toBe("NEUTRAL");
    expect(torsoFor().emotion).toBe("NEUTRAL");
  });

  it("reports the poses that fell back, once each", () => {
    const doc = { version: 1 as const, panels: ["swim", "swim", "wave", "fallen", "shrug", undefined].map((pose) => panel({ pose })) };
    expect(missingPoses(doc, manifest)).toEqual([{ character: "ann", pose: "swim" }, { character: "ann", pose: "shrug" }]);
  });

  it("turns the head about the neck and keeps it inside the figure's box", () => {
    const figure = figureFor(ann, [], newCycle(), "fallen")!;
    // Upright the head spans x -50..50 above the neck; on its side it spans 100 to the left of it.
    expect(figure.torsoPos.x).toBeCloseTo(100);
    expect(figure.width).toBeCloseTo(300);
    expect(figure.height).toBeCloseTo(100);
  });

  it("sizes a pose by the character's resting height and holds it off the ground", () => {
    const place = (pose?: string) => layoutAvatars(selectFigures(panel({ pose }), cast, new Map()), 900, 300, { fill: 0.5, reveal: 1, backdrop: 1 })[0]!;
    const standing = place(), down = place("fallen");
    expect(down.scale).toBeCloseTo(standing.scale);
    expect(standing.y + standing.figure.height * standing.scale).toBeCloseTo(300);
    expect(down.y + (down.figure.height + 20) * down.scale).toBeCloseTo(300);
  });

  it("clears the balloon band with the head, not with a raised arm", () => {
    const raised = { ...cheer, cy: 250 }; // the head is now 150 below the fist
    const figure = figureFor({ ...ann, torsos: [part({}), raised] }, [], newCycle(), "cheer")!;
    expect(figure.posed!.headTop).toBeCloseTo(150);
    const item = { speaker: "ann", figure, x: 0, y: -100, scale: 0.5, mirror: false };
    applyHeadroom([item], 340);
    expect(item.y + figure.posed!.headTop * item.scale).toBeCloseTo(340 * BALLOON_HEADROOM);
  });
});
