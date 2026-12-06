# @kpihx-labs/opencode-math

OpenCode V2 TUI-only plugin for LaTeX math rendering to Unicode directly inside the terminal, powered by the sovereign Rust WebAssembly core [`latex-to-unicode`](https://github.com/kpihx-labs/latex-to-unicode).

## V2 Behavior (TUI-only, Explore-only, Zero DB Mutation)

- Registers `context.markdown.registerCodeBlockRenderer("latex" | "math", ...)` via `@opencode/plugin/tui` (`./tui`).
- **TUI-only:** runs exclusively in the terminal client — `opencode.db`, Web KaTeX, Desktop, and exports keep canonical LaTeX intact.
- **Explore-scoped:** renders Unicode math when the active session's agent is `Explore`, and delegates to `render.defaultRender()` for all other agents.
- **Defensive registration:** `tryRegisterCodeBlockRenderer` in `tui.js` guards against missing `registerCodeBlockRenderer` and ignores `"already registered"` errors cleanly (e.g. when a built-in `opencode.latex` renderer already claimed `"latex"` or `"math"`).

## V1 vs V2 Status & Current Limitations

- **OpenCode V1:** supported all math delimiters (inline `$...$` / `\(...\)`, display `$$...$$` / `\[...\]`, and fenced blocks) via the server hook `experimental.text.complete`, at the cost of mutating `opencode.db`.
- **OpenCode V2 limitation:** the V2 TUI plugin API currently only exposes `context.markdown.registerCodeBlockRenderer`, which intercepts fenced ```` ```latex ```` and ```` ```math ```` blocks only — inline `$...$` / `\(...\)` and display `$$...$$` / `\[...\]` are not yet interceptable at render time.
- **Upstream roadmap:** an ongoing upstream PR to `anomalyco/opencode` adds `context.markdown.registerPreprocessor`, which will allow the V2 TUI plugin to render all math syntaxes cleanly without mutating `opencode.db`.

## Installation (`~/.config/opencode/cli.json`)

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "plugins": [
    "file://{env:HOME}/.agents/skills/k-opencode/scripts/plugins/tui/opencode-math"
  ]
}
```

## Deploy (GRAVÉ — no local-only artefacts)

`wasm-pkg/` is a **checked-in runtime artefact**. It must exist on every infra that
loads this plugin via `cli.json`. A past `wasm-pkg/.gitignore` containing `*`
silently dropped it from git and broke PVE (`Cannot find module
'./wasm-pkg/latex_to_unicode_wasm.js'`).

```bash
cd ~/.agents/skills/k-opencode/scripts/plugins/tui/opencode-math
bun install
# Prove the TUI entry resolves (wasm + @opencode/plugin + @opentui/core + solid-js):
bun -e 'await import("./tui.js"); console.log("OK")'
# Regenerate wasm only when latex-to-unicode itself changes:
make sync-wasm   # copies from ~/Labs/KpihX-Labs/latex-to-unicode/pkg-node
```

Full OpenCode deploy contract → `k-opencode/references/plugin-deploy.md`.
Kernel-wide rule (all skills, not only OpenCode) → `k-infras` Step 0c
*Runtime artefacts must ship*.

## License

MIT License. Copyright (c) 2026 Ivann H. KAMDEM POUOKAM (KpihX).
