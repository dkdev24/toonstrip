/** Reads a packed directory into the shapes `@toonstrip/core` draws from. */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { loadImage } from "@napi-rs/canvas";
import { figureFor } from "@toonstrip/core";

export async function loadPack(dir) {
  const json = JSON.parse(await readFile(join(dir, "pack.json"), "utf8"));
  const characters = new Map(), backdrops = new Map();
  for (const c of json.characters) {
    characters.set(c.id, { avatar: JSON.parse(await readFile(join(dir, c.manifest), "utf8")), sheet: await loadImage(join(dir, c.sheet)) });
  }
  for (const b of json.backdrops) {
    if (b.type === "shader") continue; // GLSL, not a raster image
    backdrops.set(b.id, await loadImage(join(dir, b.file)));
  }
  return { json, characters, backdrops };
}

/** The renderer's own join for one chosen face and torso. */
export const figureOf = (avatar, face, torso) =>
  figureFor({ ...avatar, faces: [face], torsos: [torso] }, [], { face: -1, torso: -1 }, torso.pose);
