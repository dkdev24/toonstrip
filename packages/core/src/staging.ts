/**
 * What happens *between* figures: who faces whom, how a striking pose is
 * brought into contact with its target, and the marks drawn around the action.
 *
 * No pose is drawn as a pair. A torso says where it touches (`reach`) and where
 * it can be touched (`receive`), and this file closes the gap, so any punch
 * works against any character.
 */
import type { Body, ComicStripDocument, Line } from "@toonstrip/schema";
import type { PlacedBody } from "./render.js";

type Point = { x: number; y: number };

/** A body earns the stage if requested, or if it speaks this panel. */
export function isSpeaker(body: Body, speakers: readonly Line[]): boolean {
  if (body.requested) return true;
  return speakers.some((line) => line.speaker === body.character);
}

/** Where `body` finds its target in the row, or -1. Nobody is their own target. */
function targetIndex(body: Body, bodies: readonly Body[]): number {
  if (body.target === undefined || body.target === body.character) return -1;
  return bodies.findIndex((b) => b.character === body.target);
}

/**
 * Which bodies are mirrored to face left. `facing` wins; then a body turns to
 * its target, or to whoever targets it; everyone else turns towards the middle:
 * the leftmost faces right, the rightmost faces left, and an exact tie (an odd
 * row's middle) faces right.
 */
export function facesLeft(bodies: readonly Body[]): boolean[] {
  return bodies.map((body, i) => {
    if (body.facing) return body.facing === "left";
    const target = targetIndex(body, bodies);
    const other = target >= 0 ? target : bodies.findIndex((b) => b.target === body.character && b !== body);
    return other >= 0 ? other < i : bodies.length - 1 - i < i;
  });
}

/** Targets that are not on stage in the same panel. The figure still draws, alone. */
export function missingTargets(doc: ComicStripDocument): { panel: number; character: string; target: string }[] {
  return doc.panels.flatMap((panel, i) => {
    const stage = panel.bodies.filter((b) => isSpeaker(b, panel.speakers));
    return stage.flatMap((b) =>
      b.target !== undefined && targetIndex(b, stage) < 0 ? [{ panel: i, character: b.character, target: b.target }] : []);
  });
}

/** A point in figure space, in panel space. */
function onPanel({ figure, x, y, scale, mirror }: PlacedBody, point: Point): Point {
  return { x: x + (mirror ? figure.width - point.x : point.x) * scale, y: y + point.y * scale };
}

function reachOf(item: PlacedBody): Point | undefined {
  const { torso, torsoPos } = item.figure;
  return torso.reach && onPanel(item, { x: torsoPos.x + torso.reach.x, y: torsoPos.y + torso.reach.y });
}

/**
 * Where a figure is touched: the pose's own point, or else the side of the face
 * nearest `striker` (its front, with nobody there), which every figure has.
 */
function receiveOf(item: PlacedBody, striker?: PlacedBody): Point {
  const { torso, torsoPos, face, faceX, headHeight, posed } = item.figure;
  // Struck from behind when both look the same way.
  const side = striker?.mirror === item.mirror ? -1 : 1;
  return onPanel(item, torso.receive
    ? { x: torsoPos.x + torso.receive.x, y: torsoPos.y + torso.receive.y }
    : { x: faceX + side * face.figure.width * 0.44, y: ((posed?.headTop ?? 0) + headHeight) / 2 });
}

export interface Contact {
  striker: PlacedBody;
  target: PlacedBody;
  /** Where they meet, in panel space. */
  x: number;
  y: number;
}

/**
 * Close the gap between each reaching pose and its target. Both sides move half
 * the way, along the ground only, and stay inside the panel. Figures already in
 * contact move as one group, so a second blow never pulls the first one apart.
 * `placed` and `bodies` run in step. A pose without a `reach` touches nobody.
 */
export function stageContacts(placed: PlacedBody[], bodies: readonly Body[], width: number): Contact[] {
  const pairs: { striker: PlacedBody; target: PlacedBody }[] = [];
  const groups = new Map(placed.map((item) => [item, [item]]));
  const move = (group: PlacedBody[], dx: number) => group.forEach((item) => { item.x += dx; });
  for (const [i, body] of bodies.entries()) {
    const striker = placed[i]!;
    const target = placed[targetIndex(body, bodies)];
    const reach = reachOf(striker);
    if (!target || !reach) continue;
    const ours = groups.get(striker)!;
    const theirs = groups.get(target)!;
    // Already joined: two figures reaching for each other, or a ring of them.
    if (ours === theirs) continue;
    const gap = receiveOf(target, striker).x - reach.x;
    move(ours, gap / 2);
    move(theirs, -gap / 2);
    const group = [...ours, ...theirs];
    for (const item of group) groups.set(item, group);
    const left = Math.min(...group.map((p) => p.x));
    const right = Math.max(...group.map((p) => p.x + p.figure.width * p.scale));
    move(group, right - left > width ? (width - left - right) / 2 : Math.max(0, -left) - Math.max(0, right - width));
    pairs.push({ striker, target });
  }
  return pairs.map((pair) => ({ ...pair, ...reachOf(pair.striker)! }));
}

/**
 * Where a body's `impact` bursts: at the contact, or for a figure that meets
 * nobody on stage, at its own fist or the spot where it was hit.
 */
export function impactPoint(item: PlacedBody, contacts: readonly Contact[]): Point {
  return contacts.find((c) => c.striker === item) ?? contacts.find((c) => c.target === item) ?? reachOf(item) ?? receiveOf(item);
}

/**
 * Strokes trailing from the figure's back. They start behind its middle, so a
 * figure at the panel's edge still shows them round its outline. Fixed offsets,
 * so a repaint draws the same lines.
 */
export function drawSpeedLines(ctx: CanvasRenderingContext2D, item: PlacedBody, width: number, uiScale: number): void {
  const w = item.figure.width * item.scale;
  const h = item.figure.height * item.scale;
  const middle = item.x + w / 2;
  const away = item.mirror ? 1 : -1;
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const y = item.y + h * (0.24 + i * 0.105);
    ctx.beginPath();
    ctx.moveTo(middle, y);
    ctx.lineTo(middle + away * (w / 2 + width * (0.08 + ((i * 3) % 7) * 0.025)), y);
    // A white edge keeps the stroke readable on a night backdrop.
    const line = (i % 3 === 0 ? 3 : 1.6) * uiScale;
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = line + 2 * uiScale;
    ctx.stroke();
    ctx.strokeStyle = "#000";
    ctx.lineWidth = line;
    ctx.stroke();
  }
  ctx.restore();
}

/** A spiky burst. */
export function drawImpact(ctx: CanvasRenderingContext2D, { x, y }: Point, r: number): void {
  const star = (radius: number) => {
    ctx.beginPath();
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 - Math.PI / 2;
      const d = i % 2 ? radius * 0.56 : radius * (i % 4 ? 0.86 : 1.12);
      ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.closePath();
  };
  ctx.save();
  ctx.strokeStyle = "#000";
  ctx.lineWidth = r * 0.07;
  ctx.lineJoin = "round";
  star(r);
  ctx.fillStyle = "#f7c948";
  ctx.fill();
  ctx.stroke();
  star(r * 0.55);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.restore();
}
