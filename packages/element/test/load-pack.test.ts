// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadCastFromPacks } from "../src/load-pack.js";

const PACK_A_JSON = {
  name: "pack-a",
  version: "1.0.0",
  license: "MIT",
  characters: [{ id: "dan", name: "Dan", manifest: "characters/dan/dan.json", sheet: "characters/dan/sheet.png" }],
  backdrops: [{ id: "pastoral", file: "backdrops/pastoral.png", width: 400, height: 340 }],
};

const DAN_MANIFEST = {
  name: "dan",
  type: "hero",
  torsoFirst: true,
  sheet: "characters/dan/sheet.png",
  sheetWidth: 100,
  sheetHeight: 100,
  faces: [],
  torsos: [],
  bodies: [],
};

function mockFetch(routes: Record<string, unknown>) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(String(input));
    const entry = Object.entries(routes).find(([path]) => url.pathname.endsWith(path));
    if (!entry) return { ok: false, status: 404, statusText: "not found" } as Response;
    return {
      ok: true,
      status: 200,
      json: async () => entry[1],
      text: async () => String(entry[1]),
    } as Response;
  });
}

beforeEach(() => {
  // jsdom's Image never fires load/error on its own; resolve immediately.
  vi.stubGlobal(
    "Image",
    class {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      crossOrigin = "";
      set src(_v: string) {
        queueMicrotask(() => this.onload?.());
      }
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("loadCastFromPacks", () => {
  it("requests every file at once instead of one after another", async () => {
    const requested: string[] = [];
    vi.stubGlobal("fetch", mockFetch({ "/pack.json": PACK_A_JSON, "/characters/dan/dan.json": DAN_MANIFEST }));
    vi.stubGlobal(
      "Image",
      class {
        // Never finishes, so a loader that waits for one image never asks for the next.
        set src(v: string) {
          requested.push(new URL(v).pathname);
        }
      },
    );
    void loadCastFromPacks(["https://cdn.example/a"], ["dan"], ["pastoral"]);
    await vi.waitFor(() => expect(requested).toHaveLength(2));
    expect(requested.sort()).toEqual(["/a/backdrops/pastoral.png", "/a/characters/dan/sheet.png"]);
  });

  it("loads a character and backdrop from a single pack", async () => {
    vi.stubGlobal(
      "fetch",
      mockFetch({
        "/pack.json": PACK_A_JSON,
        "/characters/dan/dan.json": DAN_MANIFEST,
      }),
    );
    const cast = await loadCastFromPacks(["https://cdn.example/pack-a/"], ["dan"], ["pastoral"]);
    expect(cast.manifest.cast.dan).toBeDefined();
    expect(cast.sheets.has("dan")).toBe(true);
    expect(cast.backdrops.has("pastoral")).toBe(true);
  });

  it("never serves a new pack version from an old cache", async () => {
    const fetchMock = mockFetch({ "/pack.json": PACK_A_JSON, "/characters/dan/dan.json": DAN_MANIFEST });
    vi.stubGlobal("fetch", fetchMock);
    const cast = await loadCastFromPacks(["https://cdn.example/pack-a/"], ["dan"], ["pastoral"]);
    // The index is revalidated; everything it points at carries the pack version.
    expect(fetchMock).toHaveBeenCalledWith("https://cdn.example/pack-a/pack.json", { cache: "no-cache" });
    expect(fetchMock).toHaveBeenCalledWith("https://cdn.example/pack-a/characters/dan/dan.json?v=1.0.0", undefined);
    expect(cast.manifest.cast.dan.sheet).toBe("https://cdn.example/pack-a/characters/dan/sheet.png?v=1.0.0");
    expect(cast.manifest.backdrops[0].file).toBe("https://cdn.example/pack-a/backdrops/pastoral.png?v=1.0.0");
  });

  it("throws when no registered pack declares the id", async () => {
    vi.stubGlobal("fetch", mockFetch({ "/pack.json": PACK_A_JSON }));
    await expect(loadCastFromPacks(["https://cdn.example/pack-a/"], ["nobody"], [])).rejects.toThrow(
      /no registered pack declares character "nobody"/,
    );
  });

  it("throws on a collision between two packs", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("pack-a")) return { ok: true, status: 200, json: async () => PACK_A_JSON } as Response;
        if (url.includes("pack-b")) return { ok: true, status: 200, json: async () => PACK_A_JSON } as Response;
        return { ok: false, status: 404, statusText: "not found" } as Response;
      }),
    );
    await expect(
      loadCastFromPacks(["https://cdn.example/pack-a/", "https://cdn.example/pack-b/"], ["dan"], []),
    ).rejects.toThrow(/declared by more than one registered pack/);
  });

  it("fetches a shader backdrop's GLSL source instead of an image", async () => {
    const pack = {
      ...PACK_A_JSON,
      backdrops: [
        { id: "sky", type: "shader", file: "backdrops/sky.glsl", animated: true, fallback: "#a8d4f0" },
      ],
    };
    const glsl = "precision highp float;uniform vec2 R;uniform float T;void main(){gl_FragColor=vec4(1.);}";
    vi.stubGlobal(
      "fetch",
      mockFetch({ "/pack.json": pack, "/characters/dan/dan.json": DAN_MANIFEST, "/backdrops/sky.glsl": glsl }),
    );
    const cast = await loadCastFromPacks(["https://cdn.example/pack-a/"], ["dan"], ["sky"]);
    expect(cast.backdrops.has("sky")).toBe(false); // the element renders it
    expect(cast.shaderBackdrops?.get("sky")?.source).toBe(glsl);
    expect(cast.shaderBackdrops?.get("sky")?.entry.fallback).toBe("#a8d4f0");
  });

  it("throws when characters are needed but no packs are registered", async () => {
    await expect(loadCastFromPacks([], ["dan"], [])).rejects.toThrow(/no packs are registered/);
  });
});
