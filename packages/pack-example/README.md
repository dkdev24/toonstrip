# @toonstrip/pack-example

A small, wholly original toonstrip asset pack, drawn entirely from code (no
image model): Pip the frog (`pip`), Dori the owl (`dori`) and the station cat
(`station-cat`), each with nine faces, seven resting torsos and ten poses, plus seven backdrops:
`meadow`, `ticket-office`, `umbrella-wall`, `station-night`, `platform-bench`,
`office-window` and `plain-wall`. It also proves the toonstrip pack contract
isn't coupled to `@toonstrip/pack-comic-chat`'s decoded-Comic-Chat origin.
Zero runtime dependencies.

Poses a document can ask for: `wave`, `point`, `shrug`, `point-self`,
`double-point`, `walk`, `run`, `jump`, `sit`, `think`, `cheer`, `high-five`,
`punch`, `hurt`, `fallen`. All but the first three need `@toonstrip/schema` and
`@toonstrip/core` 0.2.0 or later.

Part of [toonstrip](https://github.com/dkdev24/toonstrip), a
framework-embeddable comic-strip renderer. Docs, playground, and
changelog: [toonstrip.danielkimdev.com](https://toonstrip.danielkimdev.com).

## Install

```
npm install @toonstrip/pack-example
```

## Usage

**Node (`@toonstrip/core`):**

```ts
import { loadCastManifest } from "@toonstrip/pack-example";

const manifest = loadCastManifest(); // CastManifest, sheet/backdrop paths are absolute
```

**Browser (`@toonstrip/element`) / Astro (`@toonstrip/astro`):** don't
import this package's JS directly — pass it by name to the integration/element
instead, so its `pack.json` + `characters/` + `backdrops/` files get served
over HTTP.

## Validate

```
npx @toonstrip/cli pack validate node_modules/@toonstrip/pack-example
```

## Building your own pack

The drawing code is in
[`packages/pack-example-art`](https://github.com/dkdev24/toonstrip/tree/main/packages/pack-example-art):
each pose is a small SVG function, and `@toonstrip/asset-packager` turns the
results into sheets and manifests. See
[`docs/packs.md`](https://github.com/dkdev24/toonstrip/blob/main/docs/packs.md)
in the repo for the full contract and a step-by-step "add a character"
walkthrough.

## Upgrading from 0.1

`pip` and `meadow` keep their ids, so existing documents still render, with the
new art. `dori` and `station-cat` are new ids: if another pack you register
already uses one of them, loading fails with a duplicate-id error.

## License

MIT
