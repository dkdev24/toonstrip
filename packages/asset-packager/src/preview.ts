/**
 * The join preview: every character's NEUTRAL figure and each of its named
 * poses, on a plain background, with the join point crossed and labelled. A
 * pose's `reach` is a filled blue dot, its `receive` a ring.
 *
 * This exists because a wrong anchor produces a *valid* pack — the validator
 * cannot tell a chin from an eyebrow. A floating or buried head is obvious in
 * one glance at this image and invisible in the manifest (dev plan §14).
 *
 * Figures are assembled by `@toonstrip/core` itself, so what this shows is
 * what a strip will draw, head tilt included.
 */

import { drawFigure, figureFor, newCycle, type PackedAvatar } from "@toonstrip/core";
import { createCanvas, loadImage } from "./image.js";
import type { PackedCharacter } from "./pack.js";

const CARD = { width: 240, height: 300, pad: 16 };

export async function renderJoinPreview(packed: PackedCharacter[]): Promise<Buffer> {
  const cards = packed.flatMap((character) => {
    const named = character.avatar.torsos.flatMap((t) => (t.pose ? [t.pose] : []));
    return [undefined, ...new Set(named)].map((pose) => ({ character, pose }));
  });
  const columns = Math.min(4, Math.max(1, cards.length));
  const rows = Math.ceil(cards.length / columns);
  const canvas = createCanvas(columns * CARD.width, rows * CARD.height);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const sheets = new Map(
    await Promise.all(packed.map(async (c) => [c.id, await loadImage(c.sheet)] as const)),
  );

  for (const [i, { character, pose }] of cards.entries()) {
    const originX = (i % columns) * CARD.width;
    const originY = Math.floor(i / columns) * CARD.height;
    ctx.strokeStyle = "#d8d2c4";
    ctx.strokeRect(originX + 0.5, originY + 0.5, CARD.width - 1, CARD.height - 1);

    const avatar: PackedAvatar = character.avatar;
    const figure = figureFor(avatar, [], newCycle(), pose);
    ctx.fillStyle = "#111";
    ctx.font = "12px sans-serif";
    if (!figure) {
      ctx.fillText(`${character.id}: no NEUTRAL pair`, originX + CARD.pad, originY + CARD.pad + 12);
      continue;
    }

    const scale = Math.min(
      (CARD.width - CARD.pad * 2) / figure.width,
      (CARD.height - CARD.pad * 2 - 20) / figure.height,
      1,
    );
    const drawX = originX + (CARD.width - figure.width * scale) / 2;
    const drawY = originY + CARD.pad + 16;
    // @napi-rs/canvas satisfies the calls drawFigure makes; its types are not the DOM's.
    drawFigure(
      ctx as unknown as CanvasRenderingContext2D,
      sheets.get(character.id) as unknown as CanvasImageSource,
      figure, drawX, drawY, scale,
    );

    // The join itself: where the torso says its neck is.
    const jx = drawX + (figure.torsoPos.x + figure.torso.cx) * scale;
    const jy = drawY + (figure.torsoPos.y + figure.torso.cy) * scale;
    ctx.strokeStyle = "#d81b60";
    ctx.beginPath();
    ctx.moveTo(jx - 8, jy);
    ctx.lineTo(jx + 8, jy);
    ctx.moveTo(jx, jy - 8);
    ctx.lineTo(jx, jy + 8);
    ctx.stroke();

    for (const [point, radius] of [[figure.torso.reach, 4], [figure.torso.receive, 8]] as const) {
      if (!point) continue;
      ctx.beginPath();
      ctx.arc(drawX + (figure.torsoPos.x + point.x) * scale, drawY + (figure.torsoPos.y + point.y) * scale, radius, 0, Math.PI * 2);
      ctx.strokeStyle = ctx.fillStyle = "#1565c0";
      if (radius === 4) ctx.fill();
      else ctx.stroke();
    }

    ctx.fillStyle = "#111";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(pose ? `${character.id}: ${pose}` : character.id, originX + CARD.pad, originY + CARD.pad + 4);
    if (pose) continue;
    ctx.font = "10px sans-serif";
    ctx.fillStyle = "#555";
    const origins = `face: ${character.joins.face?.origin ?? "-"} / torso: ${character.joins.torso?.origin ?? "-"}`;
    ctx.fillText(origins, originX + CARD.pad, originY + CARD.height - CARD.pad + 4);
  }

  return canvas.toBuffer("image/png");
}
