/** Contact sheets from the packed files, composited by `@toonstrip/core` itself. */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas } from "@napi-rs/canvas";
import { drawFigure } from "@toonstrip/core";
import { figureOf, loadPack } from "./load-pack.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pack = await loadPack(join(root, "../pack-example"));
await mkdir(join(root, "build"), { recursive: true });

for (const [id, { avatar, sheet }] of pack.characters) {
  const cell = 250, faces = avatar.faces.length, torsos = avatar.torsos.length;
  const canvas = createCanvas(faces * cell, torsos * cell);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#e8eef0";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  avatar.torsos.forEach((torso, row) => avatar.faces.forEach((face, col) => {
    const figure = figureOf(avatar, face, torso);
    const scale = Math.min((cell - 16) / figure.height, (cell - 8) / figure.width);
    // Every other column is mirrored, the way the renderer turns a figure round.
    drawFigure(ctx, sheet, figure, col * cell + (cell - figure.width * scale) / 2, (row + 1) * cell - figure.height * scale, scale, col % 2 === 1);
  }));
  await writeFile(join(root, `build/${id}-all.png`), canvas.toBuffer("image/png"));
}
const size = 420, ids = [...pack.backdrops.keys()], sheet = createCanvas(size * 3, size * Math.ceil(ids.length / 3)), ctx = sheet.getContext("2d");
ids.forEach((id, i) => ctx.drawImage(pack.backdrops.get(id), (i % 3) * size, Math.floor(i / 3) * size, size, size));
await writeFile(join(root, "build/backdrops.png"), sheet.toBuffer("image/png"));
