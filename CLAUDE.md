# CLAUDE.md

2Vault: Manifest V3 Chrome extension that digests bookmarks into an Obsidian vault via an LLM. Commands are in package.json. Shared workspace conventions, testing policy and the agent guide live in the parent `../CLAUDE.md`; vault API details in `../docs/VAULT-API.md`.

- Run tests with `bun run test` (Vitest). `bun test` invokes bun's own runner and gives wrong results.
- `bun run test:e2e` runs against `dist/`: `bun run build` first. Run it for user-facing UI, user-flow and extension-lifecycle changes and before releases; unit tests suffice for internal refactors and type-only changes.
- `tests/unit/repo-rules.test.ts` enforces: no claude-mem logs in CLAUDE.md files, no inline SVG in UI (use `react-icons`), no emoji in source.

## Why these choices
- Obsidian Local REST API plugin: stable, widely installed HTTP API.
- X and LinkedIn are scraped by DOM content scripts, not their APIs: avoids the $100/mo X API cost and captures rendered content.
- LLM access goes through OpenRouter so users bring one key and models swap without code changes.

## Gotchas
- Social DOM selectors are fragile and change without notice. Wrap extraction in try/catch with raw-text fallback and keep selectors versioned.
- MV3 service workers are ephemeral: no in-memory state, persist through `chrome.storage`.
- A silently failing cross-origin fetch from the service worker is usually a missing `host_permissions` entry.
- `chrome.storage.sync` is capped at 100KB; `local` at 10MB. The vault-context cache expires after 1 hour: stale folder/tag suggestions after a vault restructure are that cache, not a logic bug.
- LLM client has two modes: BYOK (current) and Managed proxy (deferred to Phase 4). The proxy path is not live.
