# HANDOFF.md

Cross-session context memory. Update this file at the end of every session.

## Current Version

**0.19.1, not published yet** (local: core 0.3.1, asset-packager 0.7.1, element 0.1.16, cli 0.2.8, pack-example 0.4.2,
pack-comic-chat 0.1.2, astro 0.1.18, react 0.1.8, vue 0.1.7, next 0.1.3;
npm still schema 0.3.0, asset-packager 0.7.0 and the previous versions of the rest)
Toolchain: Node 24 (`.nvmrc` 24.22.1) since 0.15.9, pnpm 12.31.0 since 2026-12-30; first git tag + GitHub release.

## Project Status

`toonstrip`: framework-embeddable canvas widget rendering a comic strip from
caller-supplied data, generalized from `grues-in-comic`'s comic pane (Zork/game/AI coupling
stripped). M0–M15 done, 11 packages on npm, site live at
**https://toonstrip.danielkimdev.com**. **Deploy:** Cloudflare Pages `toonstrip`; push to
`main` deploys prod (output `site/dist`; root `pnpm build` is the build).

## Last Session

2026-12-31 (`asset-packager` 0.7.1, not published): worker crash was `canvas.encode()` segfaulting when its canvas is garbage-collected (now `toBuffer()`; also hit real `toonstrip-pack build` runs), timeouts were a slow `register()` (same results, analyze about 5x faster). Bumped to 0.7.1, npm 0.7.0 still has both. **Publish `core` 0.3.1 before `asset-packager` 0.7.1**, which pins it; `CHANGELOG.md` still needs 0.19.0 and 0.19.1 entries. Prior: 2026-12-30 (pnpm 12, tooling only, no version bump or publish): `packageManager` 11.1.1 to 12.31.0 (#9), then the `minimatch` override floor to `^11.0.30` (CVE-2026-162207, Dependabot #118). Prior:
2026-12-30 (0.19.0 shader backdrops; local commits only, not pushed/published):
`PackedBackdrop` is now a union — image (as before) or `{type:"shader", file:"backdrops/x.glsl",
animated?, fallback?}`. Element renders GLSL (uniforms `R`/`T`) via WebGL into the backdrop
canvas, animates with rAF unless reduced-motion/`animated:false`, falls back to the solid
`fallback` colour without WebGL; CLI static render uses the fallback colour, `pack validate`
checks `gl_FragColor`. pack-example gained sky-meadow/sunset-hills/night-platform/new-year-fireworks,
pack-comic-chat halftone-sky/screentone-hills/focus-lines. Version bumps done (core, element, cli, both packs, astro/react/vue/next cascade); publish from Mac with `pnpm publish` per package, schema/asset-packager unchanged. Prior: 2026-12-25 (0.18.1): `asset-packager` compresses images and reads/writes WebP, `pack validate` checks image size, `element` loads pack files in parallel. Prior: 2026-12-25 (0.18.0): characters touch (`target`), with motion lines, impact bursts and an `action` camera. Prior: 2026-12-25 (0.17.0): packs can ship poses under their own names, and `pack-example` has ten of them. Details in `WORKLOG.md`. Prior: 2026-12-25 (0.16.1): `element` revalidates `pack.json` and versions pack file URLs, so a pack update is never drawn from an old browser cache; `astro`, `react`, `vue` bumped with it. Prior: 2026-12-25 (0.16.0): `pack-example` art replaced by a code-drawn cast (site and docs updated), 2px sheet gutter in `asset-packager`; both published from an interactive terminal, since npm asks for a second factor. Prior: 2026-12-15 (Dependabot #109/#110 css-what; no version bump, no publish): `css-what: ^8.1.0` override floor in pnpm-workspace.yaml (css-select 5/6 + svgo 4 pinned 6.2.2/7.0.0, CVE-2026-141399); lockfile now css-what 8.1.0 only. Build + lint pass; asset-packager sheets/anchor-guide 5s timeouts reproduce on unmodified main on this VM (pre-existing slowness flake, not the bump). Prior: 2026-12-09 (phone-width site fix; no version bump, no publish): site header nav now scrolls internally (`min-width: 0` on `nav` + `overflow-x: auto` on the ul, GitHub icon hidden ≤640px) and the homepage comparison table scrolls inside its wrapper — before, min-content forced 511px (header) then 412px (table) layout viewports on a 375px phone and pushed the GA consent banner below the fold. Verified by 375px device emulation against the local build (`innerWidth` 375, site build 46 pages); prod banner position re-checked after deploy. Prior: 2026-12-05 (CI red fix; no version bump, no publish): balloon-layout CI failures root-caused to font fallback — runner has no CJK font, so @napi-rs/canvas measures COMIC_FONT_FAMILY via DejaVu Sans (75.61px, fits=false) vs local Noto Sans CJK (70.55px, pass). Fixed by `23d59e6` (ci.yml: install fonts-noto-cjk after pnpm install); pushed after Daniel added the `workflow` scope to this VM's gh token (`gh auth refresh -s workflow`). First CI run on `de1d9d2` green (run 47476835257) — CI red since 2026-11-11 resolved. Prior: 2026-12-04 Dependabot #108 ws override (`92e4572`, alert fixed by rescan); 2026-12-03 glob/minimatch floors (`12f1e1a`). 2026-12-23 (basecamp prompt audit, docs only, no version bump): session start now reads only `HANDOFF.md`, `WORKLOG.md` on demand (`dfecbaf`); M7 pointer in `AGENTS.md` generalized. AGENTS.md audit, same day, docs only: `AGENTS.md` shortened, rules kept.

## Next Actions

0. Move `danielkimdev-astro` to `@toonstrip/astro` 0.1.17 (cascade in `UPSTREAM_SYNC.md`).
1. **M16 S0 is GO, confirmed at 4K** (MediaPipe, 9/9, 4.3% neck spread vs ±14%; heads
   0.7x of `spec.cell` 256). Next: start **S1** (`anchor-guide --measure`). S3's cut must
   be region-based — a scanline amputates a raised hand on face swap (`odyssey-poc/crossmix.png`). Details in `NOTES.md`.
2. Optional: try a realistic figure (Odysseus) drawn from code, the way `packages/pack-example-art`
   draws `pack-example` (189/189 joins; simple cartoon shapes only so far).
3. `.zip`-pack loader (unstarted); Odysseus `torso-NEUTRAL`
   touch-up; KO copy + axe/Lighthouse on `/ko/` (§13.6).

## Open Issues

- **Check the lockfile diff after any dependency change.** pnpm 12's one-time peer reshuffle is done (2026-12-31: unused React 19 dropped, `packages/react` tests on Vite 6), so later diffs should be small.
- **Dependabot #108**: patched in lockfile 2026-12-04 (ws 8.23.1 via override floor); alert closure pending Dependabot rescan.
- **Publish with `pnpm publish`, never `npm publish`** (`workspace:*` deps; verify with
  `npm view <pkg>@<version> dependencies`).
- `toonstrip pack validate` misses a missing torso (checks NEUTRAL only).
- Odyssey's `torso-NEUTRAL.png` has guide-line noise in its headroom, pulling its join off
  the true collar. Needs manual touch-up (auto-crop reverted, `WORKLOG.md` v0.15.7).
