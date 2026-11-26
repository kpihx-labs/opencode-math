/**
 * Server entry intentionally does nothing in OpenCode V2.
 *
 * Keeping the server entry a no-op ensures `opencode.db` always stores
 * canonical LaTeX for Web/Desktop KaTeX and exports, while `./tui` renders
 * fenced `latex`/`math` blocks as Unicode in the terminal for `Explore` only.
 */
export default {
  id: "kpihx.opencode-math",
  async setup() {},
};
