/**
 * Writes packed images small. Every strip that uses a character downloads its
 * whole sheet, so size is load time.
 *
 * Flat art fits a 256-colour palette at about a quarter of the size, but
 * painted art bands. Which kind an image is gets measured, not declared: the
 * palette is used only when the result is close enough to the original.
 */

import sharp from "sharp";

export type ImageFormat = "png" | "webp";

export const IMAGE_FORMATS: readonly ImageFormat[] = ["png", "webp"];

/** Closeness (PSNR, in dB) a palette must reach. Flat art lands at 46 to 55, painted art mostly below. */
const MIN_PALETTE_PSNR = 46;

const rgba = (image: Buffer): Promise<Buffer> => sharp(image).ensureAlpha().raw().toBuffer();

/** PSNR over the pixels either image draws, colour weighted by alpha as it is when composited. */
export function psnr(a: Uint8Array, b: Uint8Array): number {
  let error = 0;
  let count = 0;
  for (let i = 0; i < a.length; i += 4) {
    const alphaA = a[i + 3]!;
    const alphaB = b[i + 3]!;
    if (alphaA === 0 && alphaB === 0) continue;
    count += 4;
    error += (alphaA - alphaB) ** 2;
    for (let c = 0; c < 3; c++) error += ((a[i + c]! * alphaA - b[i + c]! * alphaB) / 255) ** 2;
  }
  return error === 0 ? Infinity : 10 * Math.log10(255 ** 2 / (error / count));
}

/** Re-encodes a full-colour PNG as small as it goes without a visible change. */
export async function encodeImage(png: Buffer, format: ImageFormat): Promise<Buffer> {
  const palette = await sharp(png)
    .png({ palette: true, quality: 90, dither: 0, effort: 10, compressionLevel: 9 })
    .toBuffer();
  const flat = psnr(await rgba(png), await rgba(palette)) >= MIN_PALETTE_PSNR;
  if (format === "webp") {
    return flat
      ? sharp(palette).webp({ lossless: true, effort: 6 }).toBuffer()
      : sharp(png).webp({ quality: 90, smartSubsample: true }).toBuffer();
  }
  return flat ? palette : sharp(png).png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();
}
