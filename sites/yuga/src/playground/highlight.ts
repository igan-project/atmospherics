/*
 * Colours the playground's JavaScript as the docs' code blocks are coloured (expressive-code's
 * `github-dark-default`): a small tokenizer, enough for the code a playground holds, not a parser.
 */

const tokens = new RegExp(
  [
    /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))/,
    /(?<string>"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\.|[^`\\])*`?)/,
    /(?<constant>\b(?:true|false|null|undefined|NaN|Infinity)\b|\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?\b)/,
    /(?<keyword>\b(?:async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|finally|for|from|function|if|import|in|instanceof|let|new|of|return|static|super|switch|this|throw|try|typeof|var|void|while|yield)\b)/,
    /(?<call>[A-Za-z_$][\w$]*(?=\s*\())/,
    /(?<operator>=>|[=!<>]=?=?|[-+*/%&|^~?]=?|\.{3})/,
  ]
    .map(({ source }) => source)
    .join("|"),
  "g"
);

const escape = (text: string) => text.replace(/[&<>]/g, (char) => `&#${char.charCodeAt(0)};`);

/** The code as HTML, each token in a `<span class="…">` named after its group. */
export const highlight = (code: string): string => {
  let html = "";
  let at = 0;

  for (const match of code.matchAll(tokens)) {
    const [kind] = Object.entries(match.groups!).find(([, value]) => value !== undefined)!;

    html += `${escape(code.slice(at, match.index))}<span class="${kind}">${escape(match[0])}</span>`;
    at = match.index + match[0].length;
  }

  // NOTE: A last empty line still takes its height, as it does in the textarea above it.
  return `${html}${escape(code.slice(at))}\n`;
};
