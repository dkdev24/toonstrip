# HANDOFF.md

Cross-session context memory. Update this file at the end of every session.

## Current Version

**0.15.9** (repo; npm: schema 0.1.3, core 0.1.9, element 0.1.11, astro 0.1.13, packs 0.1.1,
asset-packager **0.4.0** (unpublished, see Next Actions), cli 0.2.4, react 0.1.3,
vue 0.1.2, next 0.1.2)
Toolchain: Node 24 (`.nvmrc` 24.22.1) since 0.15.9; first git tag + GitHub release.

## Project Status

`toonstrip`: framework-embeddable canvas widget rendering a comic strip from
caller-supplied data, generalized from `grues-in-comic`'s comic pane (Zork/game/AI coupling
stripped). M0–M15 done, 11 packages on npm, site live at
**https://toonstrip.danielkimdev.com**. **Deploy:** Cloudflare Pages `toonstrip`; push to
`main` deploys prod (output `site/dist`; root `pnpm build` is the build).

## Last Session

2026-12-04 (Dependabot #108; no version bump, no publish): `ws: ^8.23.0` override added; lockfile resolves ws 8.23.1 (was 8.22.2 via jsdom@25.0.1 test/dev chain; ancient `ws@0.3.5` from another chain is outside the alert's >= 8.0.0 range) (`92e4572`, pushed → prod deploy; site live). Local build (incl. site), lint, tests green (asset-packager 37/37 with 120s timeout; known 5s-timeout flake on this slow VM). GitHub CI still red on the pre-existing balloon-layout failures (same 2 tests since 2026-11-11, pass locally). Alert closure pending Dependabot rescan. Prior: 2026-12-03 glob/minimatch override floors (`12f1e1a`; alerts #105/#106/#107 closed by rescan); 2026-11-12 overrides first added — both in WORKLOG.

## Next Actions

1. **Publish `@toonstrip/asset-packager@0.4.0`** (`pnpm publish`, never `npm publish`;
   ships `anchor-guide` plus the earlier `faceScale`/join fixes).
2. **M16 S0 is GO, confirmed at 4K** (MediaPipe, 9/9, 4.3% neck spread vs ±14%; heads
   0.7x of `spec.cell` 256). Next: start **S1** (`anchor-guide --measure`). S3's cut must
   be region-based — a scanline amputates a raised hand on face swap (`odyssey-poc/crossmix.png`). Details in `NOTES.md`.
3. `.zip`-pack loader / per-pose anchor overrides (unstarted); Odysseus `torso-NEUTRAL`
   touch-up; KO copy + axe/Lighthouse on `/ko/` (§13.6).

## Open Issues

- **Dependabot #108**: patched in lockfile 2026-12-04 (ws 8.23.1 via override floor); alert closure pending Dependabot rescan.
- **GitHub CI red since 2026-11-11**: 2 `balloon-layout` tests fail on runners (text measurement), pass locally. Unrelated to deps; not yet investigated.
- **Publish with `pnpm publish`, never `npm publish`** (`workspace:*` deps; verify with
  `npm view <pkg>@<version> dependencies`).
- `toonstrip pack validate` misses a missing torso (checks NEUTRAL only).
- Odyssey's `torso-NEUTRAL.png` has guide-line noise in its headroom, pulling its join off
  the true collar. Needs manual touch-up (auto-crop reverted, `WORKLOG.md` v0.15.7).
