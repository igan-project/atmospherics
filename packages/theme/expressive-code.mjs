/*
 * The code blocks of every igan docs site (Starlight's `expressiveCode` option): the two code themes,
 * and the frames drawn with the design's tokens. The rest of their look is in starlight.css.
 */

// NOTE: Plain hex colours, the tokens' own: Expressive Code works contrast out from them.
const theme = (type, { well, ink, keyword, string, comment }) => ({
  name: `igan-${type}`,
  type,
  colors: { "editor.background": well, "editor.foreground": ink },
  settings: [
    { settings: { background: well, foreground: ink } },
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: comment } },
    {
      scope: ["string", "string.quoted", "string.template", "punctuation.definition.string"],
      settings: { foreground: string },
    },
    {
      scope: ["keyword.control", "keyword.operator.new", "storage.type", "storage.modifier", "constant.language"],
      settings: { foreground: keyword },
    },
    { scope: ["storage.type.function.arrow", "keyword.operator"], settings: { foreground: ink } },
  ],
});

export const expressiveCode = {
  themes: [
    theme("dark", { well: "#1e1b1e", ink: "#eceae5", keyword: "#ff6a9b", string: "#93a0ff", comment: "#969190" }),
    theme("light", { well: "#ecebe6", ink: "#141214", keyword: "#b00046", string: "#2233d0", comment: "#5f5b5e" }),
  ],
  styleOverrides: {
    borderRadius: "0",
    borderWidth: "0px",
    codeFontFamily: "var(--code)",
    codeFontSize: "0.875rem",
    codeLineHeight: "1.65",
    codePaddingBlock: "1.1rem",
    codePaddingInline: "1.25rem",
    uiFontFamily: "var(--text)",
    uiFontSize: "var(--t-small)",
    frames: {
      frameBoxShadowCssValue: "none",
      editorTabBarBackground: "var(--well)",
      editorTabBarBorderBottomColor: "var(--ink)",
      editorTabBarBorderColor: "transparent",
      editorActiveTabBackground: "var(--ink)",
      editorActiveTabForeground: "var(--sheet)",
      editorActiveTabIndicatorTopColor: "transparent",
      editorActiveTabIndicatorBottomColor: "transparent",
      editorActiveTabBorderColor: "transparent",
      terminalTitlebarBackground: "var(--well)",
      terminalTitlebarBorderBottomColor: "var(--ink)",
      terminalTitlebarForeground: "var(--ink)",
    },
    // NOTE: A plus or minus, a tinted row, text at full strength: never red and green.
    textMarkers: {
      markBackground: "var(--sheet)",
      markBorderColor: "var(--voice-line)",
      insBackground: "var(--sheet)",
      insBorderColor: "var(--voice)",
      delBackground: "color-mix(in srgb, var(--ink) 8%, transparent)",
      delBorderColor: "transparent",
      insDiffIndicatorColor: "var(--ink)",
      delDiffIndicatorColor: "var(--ink)",
    },
  },
};
