import { test, expect, mock } from "bun:test";
import { transform_markdown, latex_to_unicode, latex_to_unicode_block } from "../wasm-pkg/latex_to_unicode_wasm.js";

mock.module("@opencode/plugin/tui", () => ({
  Plugin: {
    define: (def) => def,
  },
}));

mock.module("@opentui/core", () => ({
  TextRenderable: class FakeTextRenderable {
    constructor(owner, opts) {
      this.owner = owner;
      this.opts = opts;
    }
  },
}));

const pluginModule = await import("../tui.js");
const { createLatexBlockRenderer, isExploreSession } = pluginModule;
const pluginDef = pluginModule.default;

test("smoke conversion", () => {
  const res = latex_to_unicode("\\int_0^1 x dx = 1/2");
  expect(res).toBe("∫₀¹ x dx = 1/2");
});

test("markdown full transformation", () => {
  const md = "Formule: $\\alpha + \\beta = 10$";
  const res = transform_markdown(md);
  expect(res).toBe("Formule: α + β = 10");
});

test("TUI renderer activates ONLY for Explore sessions and leaves Colab untouched", () => {
  let activeAgent = "Explore";
  const fakeContext = {
    ui: { router: { current: () => ({ type: "session", sessionID: "ses_1" }) } },
    data: {
      session: {
        get: () => ({ id: "ses_1", agent: activeAgent }),
        message: { list: () => [] },
      },
    },
    renderer: { nativeScene: { id: "scene" } },
    theme: { text: { base: "#ffffff" } },
  };

  expect(isExploreSession(fakeContext)).toBe(true);
  const renderer = createLatexBlockRenderer(fakeContext, { convert: latex_to_unicode_block });
  const defaultSentinel = { kind: "default" };
  const fakeRender = { defaultRender: () => defaultSentinel };

  const exploreOut = renderer({ text: "\\frac{a}{b} + \\alpha" }, fakeRender);
  expect(exploreOut).not.toBe(defaultSentinel);
  expect(exploreOut.opts.content).toContain("α");

  activeAgent = "Colab";
  expect(isExploreSession(fakeContext)).toBe(false);
  const colabOut = renderer({ text: "\\frac{a}{b} + \\alpha" }, fakeRender);
  expect(colabOut).toBe(defaultSentinel);
});

test("setup does not crash when built-in opencode.latex already registered latex/math", () => {
  const registered = [];
  const fakeContext = {
    ui: { router: { current: () => null } },
    data: { session: { get: () => undefined, message: { list: () => [] } } },
    renderer: { nativeScene: { id: "scene" } },
    theme: { text: { base: "#ffffff" } },
    markdown: {
      registerCodeBlockRenderer(lang) {
        if (lang === "latex") {
          throw new Error("Markdown code-block renderer already registered: latex");
        }
        registered.push(lang);
        return () => {};
      },
    },
  };

  const cleanup = pluginDef.setup(fakeContext);
  expect(registered).toEqual(["math"]);
  expect(typeof cleanup).toBe("function");
  cleanup();
});
