# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Current design direction

- Brand: Timing Service / 天時鐘錶珠寶, a luxury watch retailer in Tsim Sha Tsui, Hong Kong.
- Visual direction: editorial luxury retail, charcoal and champagne-gold, strong watch photography, precise square-edged UI.
- The public website must include both dark and light themes, with dark as the default.
- Primary conversion: private product inquiry and in-store viewing appointment.
- The public website supports selectable Simplified and Traditional Chinese, defaults to Simplified Chinese, and persists the visitor's preference locally.
- Product cards link to dedicated hash-routed detail pages, with a separate complete catalogue view.
