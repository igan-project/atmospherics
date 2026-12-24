// vitest-report's hero: the jaw slides shut on something, touches it, and the touch gives the number. Without this script, or with reduced motion, the finished picture stands there.
// Caliper.astro puts it inline. It also writes the headline before the first paint: without scripts the page claims no width.
(() => {
  const gauge = document.querySelector(".gauge"), jaw = gauge.querySelector(".jb"), num = gauge.querySelector(".num"), svg = num.querySelector("svg");
  const measure = document.createElement("span"); measure.className = "measure"; measure.textContent = `${Math.round(num.getBoundingClientRect().width).toLocaleString("en")} pixels wide`;
  document.querySelector(".caliper .say").replaceChildren("This number is ", measure);
  const calm = matchMedia("(prefers-reduced-motion: reduce)"); if (!jaw.animate) return;
  const MS = 1300, TOUCH = 940; let playing = [], blank, forget = () => {};
  const stop = () => { forget(); playing.forEach(a => a.cancel()); playing = []; blank?.remove(); blank = null; };
  const intro = async () => {
    // The same blocks without their digits. They are as wide as the number: only the reading is missing.
    const W = Math.round(num.getBoundingClientRect().width), n = String(W).length, w = W / n, g = W < 400 ? 3 : 5;
    blank = svg.cloneNode(false); blank.removeAttribute("id"); blank.setAttribute("viewBox", `0 0 ${W} 220`); blank.style.cssText = "position:absolute;inset:0";
    blank.innerHTML = Array.from({ length: n }, (_, k) => { const x = k * w + (k ? g : 0), X = (k + 1) * w - (k < n - 1 ? g : 0), o = k % 2; return `<path class="cut green" d="M${x} ${o ? 3 : 10}L${X} ${o ? 9 : 0}L${X} ${o ? 214 : 220}L${x} ${o ? 220 : 212}Z"/>`; }).join("");
    num.append(blank);
    const far = gauge.clientHeight * .5, push = Math.max(2, W * .005), t = ms => ms / MS;
    const x = (ms, px, easing = "linear") => ({ offset: t(ms), transform: `translateX(${px}px)`, easing }), s = (ms, px, easing = "linear") => ({ offset: t(ms), transform: `scaleX(${1 - px / W})`, easing });
    const press = [[TOUCH, 0, "ease-out"], [TOUCH + 60, push, "ease-in-out"], [TOUCH + 200, 0], [MS, 0]];
    svg.style.transformOrigin = blank.style.transformOrigin = "0 50%"; const o = { duration: MS, fill: "both" };
    const mine = playing = [
      jaw.animate([x(0, far), x(120, far, "cubic-bezier(.45, 0, .25, 1)"), x(760, 14, "cubic-bezier(.3, 0, .7, 1)"), ...press.map(([m, p, e]) => x(m, -p, e))], o),
      ...[svg, blank].map(e => e.animate([s(0, 0), ...press.map(p => s(...p))], o)),
      svg.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: t(TOUCH + 20) }, { opacity: 1, offset: t(TOUCH + 21) }, { opacity: 1, offset: 1 }], o),
      blank.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: t(TOUCH + 20) }, { opacity: 0, offset: t(TOUCH + 21) }, { opacity: 0, offset: 1 }], o)];
    mine.forEach(a => a.pause()); const drop = () => { if (playing === mine) stop(); };
    // A phone's toolbar collapsing fires resize too: only a new size of what was measured ends the motion
    // (the caliper follows the width only).
    const size = () => num.offsetWidth, was = size(), resized = () => { if (size() !== was) drop(); };
    addEventListener("resize", resized); forget = () => removeEventListener("resize", resized);
    let ok = false; try { ok = await Promise.race([Promise.all([...gauge.querySelectorAll("img")].map(i => i.decode())).then(() => true), new Promise(r => setTimeout(r, 1500))]); } catch {}
    if (!ok || playing !== mine) return drop();
    const start = document.timeline.currentTime + 80; mine.forEach(a => { a.play(); a.startTime = start; }); mine[0].finished.then(drop, () => {});
  };
  // Pointing at the jaw: it lets go, and measures again. The number is the same.
  jaw.addEventListener("pointerenter", e => { if (e.pointerType !== "mouse" || calm.matches || playing.length) return; const far = gauge.clientHeight * .06, mine = playing = [jaw.animate([{ transform: "none", easing: "cubic-bezier(.3, 0, .3, 1)" }, { transform: `translateX(${far}px)`, offset: .4, easing: "cubic-bezier(.5, 0, .4, 1)" }, { transform: "none" }], 620)]; mine[0].finished.then(() => { if (playing === mine) playing = []; }, () => {}); });
  calm.addEventListener("change", () => calm.matches && stop());
  if (!calm.matches && scrollY < gauge.offsetHeight) intro();
})();
