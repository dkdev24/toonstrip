# How `@toonstrip/pack-example` is drawn

Private workspace package. It draws a frog (`pip`), an owl (`dori`) and a cat
(`station-cat`), nine faces, seven resting torsos and ten
named poses each, and seven backdrops, then
packs them into `packages/pack-example`. Everything is SVG built in code. It is
separate from that package so the published one keeps no build dependencies.

## Why code

`NOTES.md` ("M15", "Post-M15", "M16") records what went wrong with image-model
sheets. Here is the same list with the pose data in our hands:

| Earlier problem | Here |
|---|---|
| Heads and bodies did not meet, and scale drifted from pose to pose | One neck point per resting character and one per named pose, in the drawing's own coordinates, written to `source.json` as the anchor |
| Bodies grew heads, faces grew necks | Head and body are separate functions |
| A raised hand was cut off by the head/body split | Nothing is ever split |
| Figures came out facing the camera, so mirroring looked wrong | Every figure is turned three-quarters to screen right |
| Heads too small for `spec.cell` | Any size: the source is vector, rasterised at 1024 px |
| Fake transparency | Real alpha |

## Commands

```sh
node scripts/generate.mjs   # art -> build/source -> packages/pack-example
node scripts/preview.mjs    # contact sheets in build/
npx vitest run              # joins, gestures, mirroring, sheet gutters
```

`test/pack.test.mjs` draws each of the 459 face and torso combinations in one
piece and compares it with what `@toonstrip/core` composites from the pack.

## Adding a character

Copy `art/frog.mjs`. A character is its `neck` point, the `window` (how many
drawing units a canvas covers), `head(emotion)` and `body(pose)`. The shared
expressions in `art/kit.mjs` do most of the acting. Named poses (`run`, `sit`)
are in `art/poses.mjs`, each with its own neck, head tilt and height off the
ground, plus the hand that `reach`es in a punch or high five. Add it to `CAST` in
`art/render.mjs`, regenerate, and look at the contact sheet.

## Limits

- Simple, bold cartoon shapes suit this. A realistic human cast is untested.
- Two characters can be drawn punching or giving a high five, but the renderer
  spaces them evenly, so their hands do not meet.
- The renderer draws everyone at the same height, so the cat sits on a suitcase
  to stay smaller than the owl, and the frog stands as tall as the owl.
- Mirroring moves the frog's pocket to the other side.
