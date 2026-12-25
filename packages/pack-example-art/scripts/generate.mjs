/**
 * Draws every pose and backdrop from code, packs them with
 * `@toonstrip/asset-packager`, and installs the result in
 * `packages/pack-example`. Run: node scripts/generate.mjs
 */
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPack } from "@toonstrip/asset-packager";
import sharp from "sharp";
import { BACKDROPS } from "../art/backdrops.mjs";
import { EXPRESSIONS } from "../art/kit.mjs";
import { CAST, frame, partCanvas, poseCanvas, poseDecl, raster, svg } from "../art/render.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "build/source");
const packed = join(root, "build/pack");
const target = join(root, "../pack-example");
const { version } = JSON.parse(await readFile(join(target, "package.json"), "utf8"));
const FACES = Object.keys(EXPRESSIONS);

await rm(source, { recursive: true, force: true });
for (const character of CAST) {
  const dir = join(source, "characters", character.id);
  await mkdir(dir, { recursive: true });
  for (const [kind, names] of [["face", FACES], ["torso", character.poses]]) {
    for (const name of names) await writeFile(join(dir, `${kind}-${name}.png`), await (await partCanvas(character, kind, name)).encode("png"));
  }
  for (const pose of Object.keys(character.named)) await writeFile(join(dir, `torso-${pose}.png`), await (await poseCanvas(character, pose)).encode("png"));
}
await mkdir(join(source, "backdrops"), { recursive: true });
for (const [id, draw] of Object.entries(BACKDROPS)) {
  await writeFile(join(source, "backdrops", `${id}.png`), await (await raster(svg(0, 0, 1000, 1000, draw()), 1024)).encode("png"));
}

await writeFile(join(source, "source.json"), JSON.stringify({
  name: "example",
  version,
  license: "MIT",
  description: "A frog, an owl and a cat at a lost property office. Drawn entirely from code.",
  attribution: "Original code-drawn art by Daniel Kim. No image model was used.",
  spec: { cell: 512, backdropSize: 1024 },
  characters: CAST.map((c) => ({
    id: c.id, name: c.name, type: "COMPLEX", torsoFirst: true,
    anchors: { face: frame(c, "face").join, torso: frame(c, "torso").join },
    poses: Object.fromEntries(Object.entries(c.named).map(([name, pose]) => [name, poseDecl(c, pose)])),
  })),
  backdrops: Object.keys(BACKDROPS).map((id) => ({ id })),
}, null, 2));

const report = await buildPack({ source, out: packed, preview: join(root, "build/joins.png") });
for (const d of [...report.errors, ...report.warnings]) console.log(`${d.level}: ${d.file ?? ""} ${d.message}`);
if (!report.ok) process.exit(1);
// The art is flat colour, so a 256-colour palette is about a quarter of the size and looks the same.
const images = [...CAST.map((c) => `characters/${c.id}/sheet.png`), ...Object.keys(BACKDROPS).map((id) => `backdrops/${id}.png`)];
await Promise.all(images.map(async (file) => {
  const path = join(packed, file);
  await writeFile(path, await sharp(await readFile(path)).png({ palette: true, quality: 90, dither: 0, effort: 10, compressionLevel: 9 }).toBuffer());
}));
// The package keeps its own README and NOTICE.
for (const part of ["characters", "backdrops", "pack.json"]) {
  await rm(join(target, part), { recursive: true, force: true });
  await cp(join(packed, part), join(target, part), { recursive: true });
}
console.log(`packed ${CAST.length} characters, ${Object.keys(BACKDROPS).length} backdrops, ${report.warnings.length} warnings`);
