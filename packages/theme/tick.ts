/**
 * Writes a clock's new text, wrapping only the characters that changed in `.igan-tick` so they drop
 * in (theme.css); the rest stay put. With reduced motion, or the first time, it's a plain write.
 */
export const tick = (element: HTMLElement, text: string): void => {
  const previous = element.textContent ?? "";

  if (!previous || previous.length !== text.length || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.textContent = text;
    return;
  }

  const nodes: Node[] = [];
  let same = "";

  for (let index = 0; index < text.length; index++) {
    if (text[index] === previous[index]) {
      same += text[index];
      continue;
    }

    if (same) nodes.push(document.createTextNode(same));
    same = "";

    const changed = document.createElement("span");

    changed.className = "igan-tick";
    changed.textContent = text[index]!;
    nodes.push(changed);
  }

  if (same) nodes.push(document.createTextNode(same));
  element.replaceChildren(...nodes);
};
