/**
 * Browser-side counterpart to `@toonstrip/pack-comic-chat`'s `loadCastManifest`
 * (fs-based, Node-only). A pack here is a URL — `pack.json` plus the
 * character/backdrop files it points at, fetched over HTTP rather than read
 * off disk — assembling the same `Cast` shape `@toonstrip/core`'s `renderPanel`
 * consumes either way (see NOTES.md "M3": this loader is new work, not a port).
 */
import {
  isShaderBackdrop,
  type Cast,
  type CastManifest,
  type PackedAvatar,
  type PackedBackdrop,
  type ShaderBackdropSource,
  type SheetImage,
} from "@toonstrip/core";

interface PackJson {
  name: string;
  version: string;
  license: string;
  characters: { id: string; name: string; manifest: string; sheet: string }[];
  backdrops: PackedBackdrop[];
}

/** Resolves `path` against `baseUrl`; `baseUrl` may itself be relative (e.g. "/packs/comic-chat/"). */
function resolveUrl(baseUrl: string, path: string): string {
  const withSlash = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const absoluteBase = new URL(withSlash, document.baseURI);
  return new URL(path, absoluteBase).toString();
}

/**
 * A pack file's URL, carrying the pack's version. Hosts may cache these files
 * for a long time; a new pack version must not be drawn with the old one's art.
 */
function packFileUrl(pack: { baseUrl: string; json: PackJson }, path: string): string {
  const url = new URL(resolveUrl(pack.baseUrl, path));
  if (pack.json.version) url.searchParams.set("v", pack.json.version);
  return url.toString();
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`fetch ${url} failed: ${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

function loadImage(url: string): Promise<SheetImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`failed to load image ${url}`));
    img.src = url;
  });
}

/**
 * Loads exactly the characters/backdrops a document needs from a list of
 * registered pack base URLs. Per the dev plan §6, an id declared by more than
 * one registered pack is a hard error, not a silent first-match — collisions
 * are a pack-authoring mistake the caller needs to know about immediately.
 */
export async function loadCastFromPacks(
  packBaseUrls: readonly string[],
  characterIds: readonly string[],
  backdropIds: readonly string[],
): Promise<Cast> {
  if (packBaseUrls.length === 0 && (characterIds.length > 0 || backdropIds.length > 0)) {
    throw new Error(
      "comic-strip: document references characters/backdrops but no packs are registered (set .packs)",
    );
  }

  const packs = await Promise.all(
    packBaseUrls.map(async (baseUrl) => ({
      baseUrl,
      // Revalidated every time: a stale index would hide a new version's characters.
      json: await fetchJson<PackJson>(resolveUrl(baseUrl, "pack.json"), { cache: "no-cache" }),
    })),
  );

  const cast: Record<string, PackedAvatar> = {};
  const sheets = new Map<string, SheetImage>();
  const loadCharacter = async (id: string): Promise<void> => {
    const matches = packs
      .map((pack) => ({ pack, entry: pack.json.characters.find((c) => c.id === id) }))
      .filter((m): m is { pack: (typeof packs)[number]; entry: NonNullable<typeof m.entry> } => !!m.entry);
    if (matches.length === 0) {
      throw new Error(`comic-strip: no registered pack declares character "${id}"`);
    }
    if (matches.length > 1) {
      throw new Error(
        `comic-strip: character "${id}" is declared by more than one registered pack ` +
          `(${matches.map((m) => m.pack.baseUrl).join(", ")})`,
      );
    }
    const { pack, entry } = matches[0];
    const sheetUrl = packFileUrl(pack, entry.sheet);
    const [avatar, image] = await Promise.all([
      fetchJson<PackedAvatar>(packFileUrl(pack, entry.manifest)),
      loadImage(sheetUrl),
    ]);
    cast[id] = { ...avatar, sheet: sheetUrl };
    sheets.set(id, image);
  };

  const backdrops = new Map<string, SheetImage>();
  const shaderBackdrops = new Map<string, ShaderBackdropSource>();
  const loadBackdrop = async (id: string): Promise<PackedBackdrop> => {
    const matches = packs
      .map((pack) => ({ pack, entry: pack.json.backdrops.find((b) => b.id === id) }))
      .filter((m): m is { pack: (typeof packs)[number]; entry: NonNullable<typeof m.entry> } => !!m.entry);
    if (matches.length === 0) {
      throw new Error(`comic-strip: no registered pack declares backdrop "${id}"`);
    }
    if (matches.length > 1) {
      throw new Error(
        `comic-strip: backdrop "${id}" is declared by more than one registered pack ` +
          `(${matches.map((m) => m.pack.baseUrl).join(", ")})`,
      );
    }
    const { pack, entry } = matches[0];
    const fileUrl = packFileUrl(pack, entry.file);
    if (isShaderBackdrop(entry)) {
      // The element renders the shader into `backdrops` itself; here we
      // only fetch its source, like a character manifest.
      const res = await fetch(fileUrl);
      if (!res.ok) throw new Error(`fetch ${fileUrl} failed: ${res.status} ${res.statusText}`);
      shaderBackdrops.set(id, { entry, source: await res.text() });
    } else {
      backdrops.set(id, await loadImage(fileUrl));
    }
    return { ...entry, file: fileUrl };
  };

  // All at once: one after another, each file would wait for a round trip the last one already made.
  const [, backdropEntries] = await Promise.all([
    Promise.all(characterIds.map(loadCharacter)),
    Promise.all(backdropIds.map(loadBackdrop)),
  ]);

  const manifest: CastManifest = { version: 1, cast, backdrops: backdropEntries };
  return { manifest, sheets, backdrops, shaderBackdrops };
}
