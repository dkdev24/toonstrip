import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, afterEach } from "vitest";
import { validatePack } from "../src/pack-validate.js";

const REAL_PACK_DIR = fileURLToPath(new URL("../../pack-comic-chat", import.meta.url));

describe("validatePack", () => {
  it("accepts the real pack-comic-chat pack", async () => {
    const result = await validatePack(REAL_PACK_DIR);
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.warnings).toEqual([]);
  });

  it("accepts a shader backdrop and rejects one that never writes gl_FragColor", async () => {
    const dir = mkdtempSync(join(tmpdir(), "toonstrip-pack-"));
    try {
      mkdirSync(join(dir, "backdrops"), { recursive: true });
      const pack = (file: string) =>
        JSON.stringify({
          name: "shader-pack",
          version: "1.0.0",
          license: "MIT",
          characters: [],
          backdrops: [{ id: "sky", type: "shader", file, fallback: "#a8d4f0" }],
        });
      writeFileSync(join(dir, "pack.json"), pack("backdrops/sky.glsl"));
      writeFileSync(
        join(dir, "backdrops", "sky.glsl"),
        "precision highp float;uniform vec2 R;uniform float T;void main(){gl_FragColor=vec4(1.);}",
      );
      expect((await validatePack(dir)).ok).toBe(true);

      writeFileSync(join(dir, "backdrops", "sky.glsl"), "void main(){}");
      const broken = await validatePack(dir);
      expect(broken.ok).toBe(false);
      expect(broken.errors.some((e) => e.includes("gl_FragColor"))).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("rejects a directory with no pack.json", async () => {
    const result = await validatePack(tmpdir());
    expect(result.ok).toBe(false);
    expect(result.errors[0]).toMatch(/pack\.json not found/);
  });

  describe("against a deliberately broken pack", () => {
    let dir: string;

    afterEach(() => {
      rmSync(dir, { recursive: true, force: true });
    });

    it("fails when a character is missing its NEUTRAL face, and warns about a heavy sheet", async () => {
      dir = mkdtempSync(join(tmpdir(), "toonstrip-pack-"));
      mkdirSync(join(dir, "characters", "bob"), { recursive: true });
      writeFileSync(
        join(dir, "pack.json"),
        JSON.stringify({
          name: "broken",
          version: "1.0.0",
          license: "MIT",
          characters: [
            { id: "bob", name: "Bob", manifest: "characters/bob/bob.json", sheet: "characters/bob/sheet.png" },
          ],
          backdrops: [],
        }),
      );
      writeFileSync(
        join(dir, "characters", "bob", "bob.json"),
        JSON.stringify({ faces: [{ kind: "face", emotion: "HAPPY" }], torsos: [], bodies: [] }),
      );
      writeFileSync(join(dir, "characters", "bob", "sheet.png"), Buffer.alloc(401 * 1024));

      const result = await validatePack(dir);
      expect(result.warnings).toEqual([expect.stringMatching(/"bob": sheet is 401 KB/)]);
      expect(result.ok).toBe(false);
      expect(result.errors.some((e) => e.includes("NEUTRAL"))).toBe(true);
    });
  });
});
