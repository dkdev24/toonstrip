/**
 * The questions the image-model trials failed on, asked of the packed files:
 * does every head land on every body, does a gesture survive a face swap, and
 * is the art safe to mirror?
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas } from "@napi-rs/canvas";
import { drawFigure } from "@toonstrip/core";
import { describe, expect, it } from "vitest";
import { validatePack } from "@toonstrip/cli";
import { EXPRESSIONS, at, spin } from "../art/kit.mjs";
import { CAST, frame, raster, svg } from "../art/render.mjs";
import { figureOf, loadPack } from "../scripts/load-pack.mjs";

const dir = join(dirname(fileURLToPath(import.meta.url)), "../../pack-example");
const pack = await loadPack(dir);
const CELL = 512;
const pixels = (canvas) => canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;

/** Share of drawn pixels whose colour or alpha differs clearly between two canvases. */
function difference(a, b) {
  const p = pixels(a), q = pixels(b);
  let drawn = 0, off = 0;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 128 && q[i + 3] < 128) continue;
    drawn++;
    if (Math.max(...[0, 1, 2, 3].map((c) => Math.abs(p[i + c] - q[i + c]))) > 96) off++;
  }
  return off / drawn;
}

describe.each(CAST)("$id", (character) => {
  const { avatar, sheet } = pack.characters.get(character.id);
  const scale = CELL / character.window, pad = 160, size = CELL + pad * 2;
  const f = frame(character, "torso");
  // A frame wide enough for any tilted head above any body, cut at the same floor as the torso.
  const view = { x: f.x - pad / scale, y: f.y - (2 * pad) / scale, edge: size / scale };
  const neck = { x: (character.neck[0] - view.x) * scale, y: (character.neck[1] - view.y) * scale };
  const whole = (head, body) => raster(svg(view.x, view.y, view.edge, view.edge, body + head), size);

  it("has every face and pose", () => {
    expect(avatar.faces.map((p) => p.emotion).sort()).toEqual(Object.keys(EXPRESSIONS).sort());
    expect(avatar.torsos.map((t) => t.pose).filter(Boolean).sort()).toEqual(Object.keys(character.named).sort());
    expect(avatar.torsos).toHaveLength(character.poses.length + Object.keys(character.named).length);
  });

  it("composites every face on every body as if drawn in one piece", async () => {
    let worst = 0;
    for (const face of avatar.faces) for (const [i, torso] of avatar.torsos.entries()) {
      const named = character.named[torso.pose];
      const pose = avatar.torsos.filter((t, j) => j < i && t.emotion === torso.emotion).length ? `${torso.emotion}-2` : torso.emotion;
      const figure = figureOf(avatar, face, torso);
      const composed = createCanvas(size, size);
      // Put the packed torso's own socket on the neck, and let the renderer place the face.
      drawFigure(composed.getContext("2d"), sheet, figure, neck.x - torso.cx - figure.torsoPos.x, neck.y - torso.cy - figure.torsoPos.y, 1);
      const expected = named
        // Move the drawing so its own neck lands where the resting one is, and turn the head about it.
        ? whole(spin(named.tilt, character.neck, character.head(face.emotion)), at(character.neck[0] - named.neck[0], character.neck[1] - named.neck[1], named.svg))
        : whole(character.head(face.emotion), character.body(pose));
      worst = Math.max(worst, difference(composed, await expected));
    }
    console.log(`${character.id}: worst of ${avatar.faces.length * avatar.torsos.length} combinations, ${(worst * 100).toFixed(2)}% of pixels differ`);
    expect(worst).toBeLessThan(0.02);
  }, 120_000);

  it("never hides a gesturing arm behind the head", async () => {
    const still = pixels(await whole("", character.body("NEUTRAL")));
    let worst = 0;
    for (const emotion of Object.keys(EXPRESSIONS)) {
      const head = pixels(await whole(character.head(emotion), ""));
      for (const pose of character.poses.filter((p) => !p.startsWith("NEUTRAL"))) {
        const body = pixels(await whole("", character.body(pose)));
        let arm = 0, hidden = 0;
        for (let i = 0; i < body.length; i += 4) {
          const changed = body[i + 3] > 128 && (still[i + 3] <= 128 || Math.abs(body[i] - still[i]) + Math.abs(body[i + 1] - still[i + 1]) + Math.abs(body[i + 2] - still[i + 2]) > 60);
          if (!changed) continue;
          arm++;
          if (head[i + 3] > 128) hidden++;
        }
        worst = Math.max(worst, hidden / arm);
      }
    }
    console.log(`${character.id}: at most ${(worst * 100).toFixed(1)}% of a gesturing arm is behind a head`);
    expect(worst).toBeLessThan(0.05);
  }, 120_000);

  it("carries no lettering, which mirroring would reverse", () => {
    for (const markup of [...Object.keys(EXPRESSIONS).map(character.head), ...character.poses.map(character.body), ...Object.values(character.named).map((p) => p.svg)]) expect(markup).not.toContain("<text");
  });

  it("keeps a clear gutter round every part on the sheet", () => {
    const canvas = createCanvas(avatar.sheetWidth, avatar.sheetHeight);
    canvas.getContext("2d").drawImage(sheet, 0, 0);
    const data = pixels(canvas);
    for (const { figure: r } of [...avatar.faces, ...avatar.torsos]) {
      if (r.x + r.width >= avatar.sheetWidth) continue;
      for (let y = r.y; y < r.y + r.height; y++) expect(data[(y * avatar.sheetWidth + r.x + r.width) * 4 + 3]).toBe(0);
    }
  });
});

it("reaches at matching heights, so a punch lands and palms meet", () => {
  const heights = (pose) => CAST.map(({ id }) => {
    const { avatar } = pack.characters.get(id);
    const torso = avatar.torsos.find((t) => t.pose === pose);
    const { height, posed } = figureOf(avatar, avatar.faces.find((f) => f.emotion === "NEUTRAL"), torso);
    expect(height).toBeGreaterThan(0);
    return (torso.figure.height - torso.reach.y + posed.lift) / posed.standingHeight;
  });
  for (const pose of ["punch", "high-five"]) expect(Math.max(...heights(pose)) - Math.min(...heights(pose))).toBeLessThan(0.08);
});

it("passes the toonstrip pack validator, image sizes included", async () => {
  expect(await validatePack(dir)).toEqual({ ok: true, errors: [], warnings: [] });
});
