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

2026-12-05 (CI red fix; no version bump, no publish): balloon-layout CI failures root-caused to font fallback — runner has no CJK font, so @napi-rs/canvas measures COMIC_FONT_FAMILY via DejaVu Sans (75.61px, fits=false) vs local Noto Sans CJK (70.55px, pass). Fix committed locally as `23d59e6` (ci.yml: install fonts-noto-cjk after pnpm install) but **push blocked**: this VM's OAuth token lacks `workflow` scope (push rejected; Contents API 404; SSH blocked by egress proxy). Unblock: `gh auth refresh -s workflow` or push from Daniel's machine, then watch first CI run. Prior: 2026-12-04 Dependabot #108 ws override (`92e4572`, alert fixed by rescan); 2026-12-03 glob/minimatch floors (`12f1e1a`) — both in WORKLOG.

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
- **GitHub CI red since 2026-11-11**: 2 `balloon-layout` tests fail on runners (CJK font missing → DejaVu fallback measures ~7% wider). Fix committed locally (`23d59e6`, fonts-noto-cjk in ci.yml); push blocked on `workflow` token scope — see Last Session.
- **Publish with `pnpm publish`, never `npm publish`** (`workspace:*` deps; verify with
  `npm view <pkg>@<version> dependencies`).
- `toonstrip pack validate` misses a missing torso (checks NEUTRAL only).
- Odyssey's `torso-NEUTRAL.png` has guide-line noise in its headroom, pulling its join off
  the true collar. Needs manual touch-up (auto-crop reverted, `WORKLOG.md` v0.15.7).
