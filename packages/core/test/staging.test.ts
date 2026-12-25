import { describe, expect, it } from "vitest";
import type { Body } from "@toonstrip/schema";
import { NAMED_POSE_ANGLE, type PackedPart } from "../src/cast-manifest.js";
import { figureFor, newCycle } from "../src/figure.js";
import type { PlacedBody } from "../src/render.js";
import { facesLeft, impactPoint, missingTargets, stageContacts } from "../src/staging.js";

const part = (over: Partial<PackedPart>): PackedPart => ({
  kind: "torso", index: 0, emotion: "NEUTRAL", angle: 0, intensity: 0, cx: 50, cy: 0, cxDelta: 0, cyDelta: 0, x: 50,
  figure: { x: 0, y: 0, width: 100, height: 200 }, aura: null, ...over,
});
const named = (pose: string, over: Partial<PackedPart>) => part({ emotion: "POSE", angle: NAMED_POSE_ANGLE, pose, ...over });
const avatar = {
  name: "Ann", type: "COMPLEX", torsoFirst: true, sheet: "", sheetWidth: 1, sheetHeight: 1, bodies: [],
  faces: [part({ kind: "face", cy: 100, figure: { x: 0, y: 0, width: 100, height: 100 } })],
  torsos: [part({}), named("punch", { reach: { x: 95, y: 40 } }), named("high-five", { reach: { x: 90, y: 10 }, receive: { x: 90, y: 10 } })],
};
const body = (character: string, over: Partial<Body> = {}): Body => ({ character, emotion: { angle: 0, intensity: 0 }, requested: true, ...over });
const place = (bodies: Body[], xs: number[]): PlacedBody[] => {
  const left = facesLeft(bodies);
  return bodies.map((b, i) => ({ speaker: b.character, figure: figureFor(avatar, [], newCycle(), b.pose)!, x: xs[i]!, y: 0, scale: 0.5, mirror: left[i]! }));
};

describe("facing", () => {
  it("turns the row inward when nobody asks for anything", () => {
    expect(facesLeft([body("a"), body("b"), body("c")])).toEqual([false, false, true]);
  });

  it("turns a pair to each other wherever they stand, and lets `facing` win", () => {
    expect(facesLeft([body("a"), body("b", { target: "a" }), body("c")])).toEqual([false, true, true]);
    expect(facesLeft([body("a"), body("b"), body("c", { target: "b" })])).toEqual([false, false, true]);
    expect(facesLeft([body("a", { facing: "left" }), body("b", { target: "a" })])).toEqual([true, true]);
  });

  it("ignores a body that targets itself", () => {
    expect(facesLeft([body("a", { target: "a" }), body("b")])).toEqual([false, true]);
  });
});

describe("contact", () => {
  it("brings the fist to the front of the target's face, from either side", () => {
    for (const order of [["a", "b"], ["b", "a"]]) {
      const bodies = order.map((id) => (id === "a" ? body("a", { pose: "punch", target: "b" }) : body("b")));
      const placed = place(bodies, [50, 250]);
      const [contact] = stageContacts(placed, bodies, 400);
      const target = placed[order.indexOf("b")]!;
      // The face spans the figure's 50px width; its front is 44% out from the centre.
      expect(contact!.x).toBeCloseTo(target.x + 25 + (target.mirror ? -22 : 22));
      expect((placed[0]!.x + placed[1]!.x) / 2).toBeCloseTo(150);
    }
  });

  it("joins two palms once, when both name each other", () => {
    const bodies = [body("a", { pose: "high-five", target: "b" }), body("b", { pose: "high-five", target: "a" })];
    const placed = place(bodies, [50, 250]);
    const contacts = stageContacts(placed, bodies, 400);
    expect(contacts).toHaveLength(1);
    expect(placed[0]!.x + 45).toBeCloseTo(placed[1]!.x + 5);
  });

  it("keeps every contact when they share a figure", () => {
    const punch = (id: string, target: string) => body(id, { pose: "punch", target });
    for (const bodies of [[punch("a", "b"), punch("b", "c"), body("c")], [punch("a", "b"), body("b"), punch("c", "b")]]) {
      const placed = place(bodies, [20, 170, 320]);
      const contacts = stageContacts(placed, bodies, 400);
      expect(contacts).toHaveLength(2);
      // Each striker's burst is at its own blow, not at the one it takes.
      for (const c of contacts) expect(impactPoint(c.striker, contacts).x).toBeCloseTo(c.x);
      for (const { striker, target, x } of contacts) {
        expect(x).toBeCloseTo(striker.x + (striker.mirror ? 2.5 : 47.5));
        // The near side of the face, so a blow from behind does not reach through.
        expect(x).toBeCloseTo(target.x + 25 + (striker.mirror ? 22 : -22));
      }
    }
  });

  it("keeps the pair inside the panel", () => {
    const bodies = [body("a", { pose: "punch", target: "b" }), body("b")];
    const placed = place(bodies, [-40, 0]);
    stageContacts(placed, bodies, 400);
    expect(Math.min(...placed.map((p) => p.x))).toBeGreaterThanOrEqual(0);
  });

  it("moves nobody for a pose without a reach or a target off stage", () => {
    for (const bodies of [[body("a", { target: "b" }), body("b")], [body("a", { pose: "punch", target: "z" }), body("b")]]) {
      const placed = place(bodies, [50, 250]);
      expect(stageContacts(placed, bodies, 400)).toEqual([]);
      expect(placed.map((p) => p.x)).toEqual([50, 250]);
    }
  });

  it("puts a lone figure's impact at its fist, or else at its face", () => {
    const [striker, struck] = place([body("a", { pose: "punch" }), body("b")], [0, 100]);
    expect(impactPoint(striker!, []).x).toBeCloseTo(47.5);
    expect(impactPoint(struck!, []).x).toBeCloseTo(100 + 25 - 22);
  });

  it("reports targets who are not on stage in that panel", () => {
    const silent = { ...body("b"), requested: false };
    const panels = [[body("a", { target: "b" }), body("b")], [body("a", { target: "b" }), silent]].map((bodies) => ({ backdrop: "x", bodies, speakers: [] }));
    expect(missingTargets({ version: 1, panels })).toEqual([{ panel: 1, character: "a", target: "b" }]);
  });
});
