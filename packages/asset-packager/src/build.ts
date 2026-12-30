/**
 * `build`: source pack -> a directory that passes `toonstrip pack validate`.
 *
 * Output tree (dev plan §6):
 *
 *     out/
 *       pack.json
 *       characters/<id>/{<id>.json, sheet.png}
 *       backdrops/<id>.png
 *       NOTICE
 *       README.md
 *
 * Images are `.webp` instead when that format is asked for.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { analyze, type Analysis } from "./analyze.js";
import { encodeImage, IMAGE_FORMATS, type ImageFormat } from "./encode.js";
import { packCharacter, type PackedCharacter } from "./pack.js";
import { renderJoinPreview } from "./preview.js";
import { toCanvas } from "./image.js";
import { noticeFile, readmeFile } from "./templates.js";
import type { Diagnostic } from "./validate.js";

export interface BuildOptions {
  /** Source pack directory (the one holding `source.json`). */
  source: string;
  /** Output pack directory. Created if missing; existing files are overwritten. */
  out: string;
  /** Write a join-preview PNG here. */
  preview?: string;
  /** Image format to write. Defaults to `source.json`'s `format`, then `png`. */
  format?: ImageFormat;
  /** Build even when validation reported errors. Off by default. */
  force?: boolean;
}

export interface BuildResult {
  ok: boolean;
  errors: Diagnostic[];
  warnings: Diagnostic[];
  /** Files written, relative to `out`. */
  files: string[];
  characters: PackedCharacter[];
  analysis: Analysis;
}

function write(out: string, relative: string, data: string | Buffer, files: string[]): void {
  const path = join(out, relative);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
  files.push(relative);
}

export async function buildPack(options: BuildOptions): Promise<BuildResult> {
  const analysis = await analyze(options.source);
  const { report, source, measured } = analysis;
  const format = options.format ?? source.json.format ?? "png";
  if (!IMAGE_FORMATS.includes(format)) {
    throw new Error(`unknown image format "${format}" (use ${IMAGE_FORMATS.join(" or ")})`);
  }
  if (!report.ok && !options.force) {
    return {
      ok: false,
      errors: report.errors,
      warnings: report.warnings,
      files: [],
      characters: [],
      analysis,
    };
  }

  const files: string[] = [];
  const packed: PackedCharacter[] = [];
  for (const character of source.characters) {
    const parts = measured.parts.get(character.id) ?? [];
    if (parts.length === 0) continue;
    const result = await packCharacter(character, parts, source.spec);
    result.avatar.sheet = `sheet.${format}`;
    result.sheet = await encodeImage(result.sheet, format);
    packed.push(result);
    write(options.out, `characters/${character.id}/sheet.${format}`, result.sheet, files);
    write(
      options.out,
      `characters/${character.id}/${character.id}.json`,
      `${JSON.stringify(result.avatar, null, 2)}\n`,
      files,
    );
  }

  const backdrops: { id: string; file: string; width: number; height: number }[] = [];
  for (const item of measured.backdrops) {
    const relative = `backdrops/${item.backdrop.id}.${format}`;
    write(options.out, relative, await encodeImage(toCanvas(item.raster).toBuffer("image/png"), format), files);
    backdrops.push({
      id: item.backdrop.id,
      file: relative,
      width: item.raster.width,
      height: item.raster.height,
    });
  }

  const packJson = {
    name: source.json.name,
    version: source.json.version,
    license: source.json.license,
    ...(source.json.description ? { description: source.json.description } : {}),
    characters: packed.map((p) => ({
      id: p.id,
      name: p.avatar.name,
      manifest: `characters/${p.id}/${p.id}.json`,
      sheet: `characters/${p.id}/sheet.${format}`,
    })),
    backdrops,
  };
  write(options.out, "pack.json", `${JSON.stringify(packJson, null, 2)}\n`, files);
  write(options.out, "NOTICE", noticeFile(source.json), files);
  write(
    options.out,
    "README.md",
    readmeFile(source.json, packed.map((p) => p.id), backdrops.map((b) => b.id)),
    files,
  );

  if (options.preview && packed.length > 0) {
    const png = await renderJoinPreview(packed);
    mkdirSync(dirname(options.preview), { recursive: true });
    writeFileSync(options.preview, png);
  }

  return {
    ok: report.ok,
    errors: report.errors,
    warnings: report.warnings,
    files,
    characters: packed,
    analysis,
  };
}
