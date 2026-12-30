import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadCastManifest, loadPackJson } from "../src/index.js";

describe("pack-example", () => {
  const pack = loadPackJson();

  it("declares its original cast with a license", () => {
    expect(pack.license).toBe("MIT");
    expect(pack.characters.map((c) => c.id)).toEqual(["pip", "dori", "station-cat"]);
  });

  it("keeps the meadow backdrop that 0.1 documents use", () => {
    expect(pack.backdrops.map((b) => b.id)).toContain("meadow");
  });

  it.each(["pip", "dori", "station-cat"])("%s has a sheet, faces and torsos", (id) => {
    const avatar = loadCastManifest().cast[id];
    expect(existsSync(avatar.sheet)).toBe(true);
    expect(avatar.faces.length).toBeGreaterThan(0);
    expect(avatar.torsos.length).toBeGreaterThan(0);
  });

  it("gives everyone a NEUTRAL face (minimum pose requirement)", () => {
    for (const avatar of Object.values(loadCastManifest().cast)) {
      expect(avatar.faces.some((f) => f.emotion === "NEUTRAL")).toBe(true);
    }
  });

  it("every backdrop file exists on disk with a size", () => {
    for (const backdrop of loadCastManifest().backdrops) {
      expect(existsSync(backdrop.file)).toBe(true);
      expect(backdrop.width ?? 512).toBeGreaterThan(0);
      expect(backdrop.height ?? 512).toBeGreaterThan(0);
    }
  });
});
