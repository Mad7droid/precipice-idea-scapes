# Composer release QA

Run `pnpm qa:composer` for the focused functional gate, then `pnpm verify`, `pnpm test:mcp`
and `cargo test --locked --manifest-path src-tauri/Cargo.toml` for a release. CI's normal
`pnpm test` includes all composer tests and deterministic intent evals.

## Repeatable evals

`src/ai/router/intentGate.evals.test.ts` covers confidence boundaries, missing/failed
classification, alternatives, write/web-search separation and selected-provider preservation.
Typed and Live requests use the same gate. These are synthetic controlled results, not measured
LLM accuracy. `pnpm eval:routing` evaluates the existing synthetic phrase corpus locally.
`pnpm eval:routing --live` additionally uses `TYPESAFE_API_KEY` from the invoking environment;
only run it explicitly with an authorized test key. Never record keys or private prompts.

The component/transport suites cover accepted and refused submissions, retained drafts,
late routing results, router errors, explicit ambiguity choice, instruction commit on outside
click, chevron state, provider switching, external sign-in discovery while Claude is selected,
native requests and usage-limit guidance. Add a regression test when fixing a new failure.

## Visual and interaction acceptance

Use fictional content. Save dated before/after captures and a result entry in the local
`.context/Screenshot Library/`, including build/version, viewport, platform and limitations.
Never commit private library or account screenshots.

| Surface | Required checks |
| --- | --- |
| Web canvas and Scapi panel | Empty and multiline draft; summary fits its content; hover stays compact; Send stays visible; no voice controls. |
| Narrow/wide desktop panel | Summary truncates before Mic/Live/Send; typing and routing do not move fixed actions; opening Options preserves the layout. |
| Options and Instructions | Panel stays inside viewport; chevrons reflect open/closed state; outside click saves instructions; Escape abandons their draft. |
| Submission | Accepted request clears; missing connection/lease/busy rejection keeps the draft; edited or unmounted drafts cannot send late. |
| Ambiguous intent | No model request until Answer/Edit is chosen; Cancel keeps the draft; typing invalidates an earlier confirmation; uncertain Live stops for confirmation. |
| Model discovery | Connect ChatGPT while Claude is selected, return to app, select GPT, send and confirm provider attribution. Switch back to Claude. |
| Missing connection | Picker offers Connect ChatGPT where supported; Manage AI connections opens AI settings. MCP canvas access alone is not a model subscription. |
| Errors | Claude usage limit identifies Claude and suggests another connected model; no silent provider/billing fallback. |
| Proposal approval | One proposal body; compact approval above composer; Cancel changes nothing; Apply runs once; Undo remains available. |

On macOS, repeat the panel checks in the installed WKWebView build after a canvas answer:
open Scapi, turn the answer into an edit, cancel, and toggle panel width. Check that transcript,
approval and textarea fill the panel and that no horizontal page scrollbar appears. Avoid
`display: contents` at the panel's percentage-width boundary; browser-only checks missed
this native layout regression.

Send a fictional creation request with actual automatic layout enabled, then use the edit's
Undo action. Verify both created objects and layout changes revert together. The applier
regression suite covers the shared transaction; a mocked canvas that ignores layout cannot.

## Environment limits

Run `pnpm qa:mobile` for the focused compact layout/composer gate.
Mobile regressions: `src/design/Sheet.test.tsx` checks keyboard/action-bar geometry and
`src/app/Editor.focus.test.tsx` checks that expanding Outline persists at compact width.
These DOM tests do not certify physical keyboard, safe-area or touch behavior. Before a
mobile release, capture 375/390/430 px portrait and landscape views, open each sheet,
expand/collapse Outline, type a multiline prompt, open Options/Instructions, and check
that Send and Close remain reachable with the keyboard open.

GPT subscription models require a ChatGPT model connection in the Mac app or the loopback
developer preview (`127.0.0.1`). A hosted browser build cannot use a local Codex process as a
generation provider. A Codex MCP badge means canvas access only. Hosted agent setup also
requires `VITE_MCP_URL` at build time. Keep these distinct when debugging missing models.

A successful build or mocked transport test is not proof of real account quota, OAuth consent,
microphone permission, speech transcription, mobile keyboard behavior or public deployment.
Record those checks as unverified until observed. Do not publish while required synthetic
checks fail. A desktop release must have a bumped version, production build configuration,
verified app signature and a verified installable image.
