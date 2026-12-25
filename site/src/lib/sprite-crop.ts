export interface SpriteSource {
  thumb: { width: number; height: number; x: number; y: number };
  sheetUrl: string;
  sheetWidth: number;
  sheetHeight: number;
}

/**
 * CSS to crop a character/backdrop thumbnail out of its pack sheet via
 * `background-position`, scaled to `size` px on the thumb's longer edge
 * (never upscaled beyond 2x, so pixels stay crisp).
 */
export function spriteCropStyle(source: SpriteSource, size: number): string {
  const scale = Math.min(size / Math.max(source.thumb.width, source.thumb.height), 2);
  // Unrounded: whole-pixel rounding shifts the crop enough to clip an edge or show the next part.
  const px = (n: number) => `${(n * scale).toFixed(2)}px`;
  return [
    `width:${px(source.thumb.width)}`,
    `height:${px(source.thumb.height)}`,
    `background-image:url(${source.sheetUrl})`,
    `background-size:${px(source.sheetWidth)} ${px(source.sheetHeight)}`,
    `background-position:-${px(source.thumb.x)} -${px(source.thumb.y)}`,
  ].join(";");
}
