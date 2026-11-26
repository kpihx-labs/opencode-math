/**
 * opencode-math — TUI-only LaTeX → Unicode renderer for OpenCode V2.
 *
 * Scope:
 *   - Runs ONLY in the TUI (`@opencode/plugin/tui`), NEVER on the server,
 *     so `opencode.db` / Web / Desktop / exports retain canonical LaTeX.
 *   - Active ONLY when the viewed session's active agent is `Explore`.
 */

import { Plugin } from "@opencode/plugin/tui";
import { TextRenderable } from "@opentui/core";
import { latex_to_unicode_block } from "./wasm-pkg/latex_to_unicode_wasm.js";

const TARGET_AGENT = "explore";

export function resolveSessionAgent(context) {
  const route = context?.ui?.router?.current?.();
  if (!route || route.type !== "session" || !route.sessionID) return null;

  const session = context?.data?.session?.get?.(route.sessionID);
  if (typeof session?.agent === "string" && session.agent) {
    return session.agent;
  }

  const messages = context?.data?.session?.message?.list?.(route.sessionID);
  if (Array.isArray(messages)) {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const msg = messages[i];
      const agent = msg?.agent ?? msg?.info?.agent;
      if (typeof agent === "string" && agent) return agent;
    }
  }
  return null;
}

export function isExploreSession(context) {
  const agent = resolveSessionAgent(context);
  return typeof agent === "string" && agent.toLowerCase() === TARGET_AGENT;
}

export function createLatexBlockRenderer(context, deps = {}) {
  const convert = deps.convert ?? latex_to_unicode_block;
  const TextCtor = deps.TextRenderable ?? TextRenderable;

  return (token, render) => {
    if (!isExploreSession(context)) {
      return render.defaultRender();
    }
    const raw = typeof token?.text === "string" ? token.text.trim() : "";
    if (!raw) return render.defaultRender();

    let rendered;
    try {
      rendered = convert(raw);
    } catch {
      return render.defaultRender();
    }
    if (!rendered || rendered === raw) {
      return render.defaultRender();
    }

    const owner = context?.renderer?.nativeScene ?? context?.renderer;
    const fg = context?.theme?.text?.base;
    return new TextCtor(owner, { content: rendered, ...(fg ? { fg } : {}) });
  };
}

export default Plugin.define({
  id: "kpihx.opencode-math",
  setup(context) {
    const renderer = createLatexBlockRenderer(context);
    const unregLatex = context.markdown.registerCodeBlockRenderer("latex", renderer);
    const unregMath = context.markdown.registerCodeBlockRenderer("math", renderer);
    return () => {
      unregLatex?.();
      unregMath?.();
    };
  },
});
