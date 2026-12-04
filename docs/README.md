# Documentation

Maintained guides for the current source tree:

| Guide                                                     | Purpose                                                                   |
| --------------------------------------------------------- | ------------------------------------------------------------------------- |
| [Product and setup](../README.md)                         | Browser and desktop workflows, features, screenshots                      |
| [Library and templates](library.md)                       | Sidebar, creation, filters, publication management and instructions       |
| [Release 0.1.6](releases/0.1.6.md)                        | Deployment record, verification and client acceptance status              |
| [Desktop](desktop.md)                                     | Build/install, Keychain, sign-in, local data and acceptance checks        |
| [Agents and MCP](mcp.md)                                  | Local and hosted client setup, review, scopes and deployment              |
| [Publishing](publishing-runbook.md)                       | Hosted snapshots, configuration, limits and sharing checks                |
| [Architecture](codebase-architecture.md)                  | Runtime boundaries and implementation map                                 |
| [Security and local data](security-and-local-data.md)     | Storage, credentials, disclosure and agent trust                          |
| [Security policy](../SECURITY.md)                         | Private vulnerability reporting and repository hygiene                    |
| [Dictation interactions](dictation-ux-research.md)        | Mobbin references, shortcuts, motion and shared speech-input behavior     |
| [Design language](design-language.md)                     | Visual principles and current component rules                             |
| [Workspace UX contracts](workspace-contracts.md)          | Appearance, Inbox, promotion, organization, session and search boundaries |
| [UX implementation plan](ux-and-design-evolution-plan.md) | Combined scope and acceptance gates                                       |
| [UX implementation record](ux-implementation-record.md)   | Implemented scope, measured checks and remaining acceptance limits        |
| [Local preview guide](ux-design-preview.html)             | Actual-app comparison and workflow acceptance checklist                   |
| [Screenshot provenance](screenshots/README.md)            | Public demo images and safe capture procedure                             |
| [Composer QA](composer-qa.md)                             | Functional release gates, intent evals, provider discovery and visual checks |

[Desktop AI connections](desktop-ai-connections.md) describes the ChatGPT/Claude plan
candidate, its test coverage and release gates.

[Jev architecture review](jev-architecture-review.md) describes the routing and live
voice pipeline, its limitations, and proposed changes for review. The
[original Jev routing plan](jev-routing-plan.md) and
[combined voice and routing plan](voice-and-routing-plan.md) are historical designs;
parts are implemented and parts have been superseded by the current source.

[Scapi UX reference](scapi-ux-patterns.html) documents the built-in assistant’s interactions;
it is separate from the external MCP preview UI.

[CHANGELOG.md](../CHANGELOG.md) records user-visible changes. [CLAUDE.md](../CLAUDE.md) gives
contributor rules. [NOTES.md](../NOTES.md) and the original
[persistence](ws-a-persistence.md), [canvas](ws-b-canvas.md), [AI](ws-c-ai.md), and
[objects](ws-d-objects.md) workstreams are historical design records; their scope limits are
not current feature restrictions. Source contracts and tests take precedence over old plans.

Docs describe implementation, not a guarantee that every hosted deployment or locally installed
app has been updated. Desktop installation and hosted deployment are separate release steps.
