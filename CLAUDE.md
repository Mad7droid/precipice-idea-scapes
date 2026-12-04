# Precipice contributor guide

Precipice is a local-first visual workspace. The web app, optional macOS app,
publication service, hosted MCP connector, and built-in desktop MCP live in this repository.

## Start here

- [README.md](README.md) explains the product and local setup.
- [docs/codebase-architecture.md](docs/codebase-architecture.md) describes the current system.
- [docs/security-and-local-data.md](docs/security-and-local-data.md) defines data boundaries.
- [docs/library.md](docs/library.md) covers the sidebar, templates and library workflows.
- [docs/desktop.md](docs/desktop.md) covers the macOS target and Keychain boundary.
- [docs/mcp.md](docs/mcp.md) covers agent setup, review, OAuth, and native transport.
- [docs/README.md](docs/README.md) distinguishes maintained guides from historical specs.
- [docs/publishing-runbook.md](docs/publishing-runbook.md) covers the hosted publication service.

## Architectural rules

- Route document changes through `applyAction` in `src/core/reducer.ts`; preserve undo and
  validation semantics.
- Keep persistence behind `ScapeRepository`. Browser and desktop libraries are separate local
  stores; library import creates new IDs and never overwrites existing work.
- Web API keys are tab-session data. Desktop API keys may use the macOS Keychain through the
  restricted Tauri commands. Never persist either in files, IndexedDB, or logs.
- Public publishing receives a bounded read-only projection, never a local library or API key.
- Keep the native bridge narrow. Remote content must not receive Tauri permissions.
- Treat exports, screenshots, fixtures, and documentation as potential disclosure paths.
- Capture public screenshots from fictional data in an isolated browser library. Follow
  [screenshot provenance](docs/screenshots/README.md); never use a personal desktop screenshot.
- Build public links with `src/publish/url.ts`, never the editor's current origin.

## Working conventions

- Use TypeScript, absolute `@/` imports, Prettier defaults, and colocated Vitest tests.
- Preserve the design tokens in `src/design/tokens.css`; do not add ad hoc visual constants.
- Keep user-visible changes recorded in `CHANGELOG.md`.
- Before pushing UI changes, save before/after captures in the local
  `.context/Screenshot Library/YYYY-MM-DD-change-name/` and update its index with the branch,
  commit, surface, viewport, states checked and remaining limitations. Keep this library local
  and gitignored. Follow `docs/screenshots/README.md` for any captures intended for publication.
- Composer and AI-connection changes must pass `pnpm qa:composer` and the acceptance matrix
  in `docs/composer-qa.md`. Verify interactions and provider discovery as well as appearance;
  don't report live-account or microphone flows as passed from mocked tests alone.
- Do not commit `.env` files, private Scapes, `Precipice-library.json`, credentials, database
  copies, signing material, or build artifacts.

## Verification

Run the checks that match the change:

```sh
pnpm verify
pnpm test:mcp
pnpm desktop:build                 # desktop changes on macOS
cargo test --manifest-path src-tauri/Cargo.toml
```

Before changing deployment, publishing, or security behavior, update the relevant docs and
verify that `.github/workflows/` still exercises the intended path.


MCP Apps preview content and capabilities belong in tool-result `_meta`, never model-visible
content. Preserve connection/host/scope/revision checks and keep confirmation tools app-only.
Public preview sharing is a separate explicit disclosure action using the bounded publication
projection. Keep release verification and client acceptance status in `docs/releases/`.
