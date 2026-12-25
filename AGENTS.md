# AGENTS.md

`toonstrip` — a framework-embeddable library that renders a comic strip (panels,
characters, poses, emotions, balloons, backdrops) from caller-supplied data as a live,
responsive, canvas-based widget. Extraction + generalization of the comic-pane half of
`grues-in-comic`, with all Zork/game/AI-inference coupling stripped out. See
`TOONSTRIP_DEV_PLAN.md` for the full mission, non-goals, and port/leave-behind plan.

## System Documents

- `HANDOFF.md`: read at the start of every session; update at the end (current version, Last Session, Next Actions, Open Issues). **Max 50 lines**, checked before saving. A snapshot, not a log: move outdated content into a new `WORKLOG.md` entry.
- `WORKLOG.md`: history. Do not load at session start; read only when version history matters. Append one entry per version milestone, or for content moved out of `HANDOFF.md`; never edit past entries. Version `x.x.x`: patch = small changes, minor = new subsystems, major = engine-complete milestones.
- `AGENTS.md` (this file): **max 80 lines**, only what every session needs. Put detail in a linked document.

## Scope

Consult `TOONSTRIP_DEV_PLAN.md` for scope on the milestone in progress. For the public site the scope
is `SITE_DEV_PLAN.md` and its UI/UX guide `DESIGN.md`.

## Working Agreements

- Non-goals in `TOONSTRIP_DEV_PLAN.md` §0 are hard boundaries: no AI content generation,
  no affect-inference-from-text, no game/session/turn engine, no Zork/IR/importer
  coupling. Do not reintroduce these while porting from `grues-in-comic`.
- License is MIT; default asset pack (15-character roster + 3 backdrops) carries the same
  MIT/Microsoft terms as the original Comic Chat art — preserve attribution per the dev
  plan's §13.
- **Before changing `packages/core/src/{balloon,balloon-layout,figure,pose,layout,render}.ts`,
  read `UPSTREAM_SYNC.md`.** This repo and `grues-in-comic` each carry their own copy of
  the shared rendering logic and drift apart unless a fix is manually ported both ways;
  a `packages/core` fix must also cascade through `@toonstrip/element`/`@toonstrip/astro`
  and into `danielkimdev-astro` — that doc is the checklist for all of it.
- **Asset pack images go through `toonstrip-pack build`**, which compresses them. Before adding or
  changing a pack, `toonstrip pack validate <dir> --strict` must pass (sheet 400 KB, backdrop 200 KB).
- **Publish with `pnpm publish` (from inside the package directory), never plain
  `npm publish`.** This is a pnpm workspace — internal deps use `"workspace:*"`, which
  `pnpm publish` resolves to the real current version before publishing and plain `npm
  publish` does not, which breaks standalone installs (`EUNSUPPORTEDPROTOCOL`).
  After publishing, `npm view <pkg>@<version> dependencies` to confirm no `workspace:*`
  leaked through.
