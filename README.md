# @kpihx-labs/opencode-math

OpenCode V2 TUI-only plugin for LaTeX math rendering to Unicode directly inside the terminal, powered by the sovereign Rust WebAssembly core [`latex-to-unicode`](https://github.com/kpihx-labs/latex-to-unicode).

## V2 Behavior (TUI-only, Explore-only, Zero DB Mutation)

- Registers `context.markdown.registerCodeBlockRenderer("latex" | "math", ...)` via `@opencode/plugin/tui` (`./tui`).
- **TUI-only:** runs exclusively in the terminal client — `opencode.db`, Web KaTeX, Desktop, and exports keep canonical LaTeX intact.
- **Explore-scoped:** renders Unicode math when the active session's agent is `Explore`, and delegates to `render.defaultRender()` for all other agents.

## Installation (`~/.config/opencode/cli.json`)

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "plugins": [
    "file://{env:HOME}/.agents/skills/k-opencode/scripts/plugins/tui/opencode-math"
  ]
}
```

## License

MIT License. Copyright (c) 2026 Ivann H. KAMDEM POUOKAM (KpihX).
