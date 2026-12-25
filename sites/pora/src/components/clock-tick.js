// pora's hero: the clock ticks to nine, and the tick knocks the 27th out of line. Without this script, or with reduced motion, the finished picture stands there.
// CutClock.astro puts it inline, and has the CSS this repeats: the strips' transition (130ms) and delays (16ms a strip).
(() => {
  const demo = document.querySelector(".demo"), clock = demo.querySelector(".clock"), strip = clock.querySelector(".w3"), hands = [...clock.querySelectorAll(".k i")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)"); if (!strip.animate) return;
  // The clock is seen at an angle, so a turn on its face is not a turn on the page: A lays the face on the page.
  const A = [147.064, 22.427, -.953, -140.019], det = A[0] * A[3] - A[1] * A[2];
  const turn = minutes => { const r = minutes * Math.PI / 30, c = Math.cos(r), s = Math.sin(r), [a, b, d, e] = A, x = [a * c - d * s, b * c - e * s], y = [a * s + d * c, b * s + e * c]; return `matrix(${[(x[0] * e - y[0] * b) / det, (x[1] * e - y[1] * b) / det, (y[0] * a - x[0] * d) / det, (y[1] * a - x[1] * d) / det].map(v => v.toFixed(5)).join()},0,0)`; };
  const MS = 1400, HIT = 560, FALL = 700, LAND = 930;
  let playing = [], before, forget = () => {};
  const stop = () => { forget(); playing.forEach(a => a.cancel()); playing = []; before?.remove(); before = null; };
  // Hands: [ms, minutes past nine]
  const move = (list, ms, delay = 0) => hands.map(h => h.animate(list.map(([t, m, easing = "ease-out"]) => ({ offset: t / ms, transform: turn(m), easing })), { duration: ms, delay, fill: "backwards" }));
  const intro = async () => {
    const d = strip.querySelector(".o").getBoundingClientRect().top - clock.querySelector(".w4 .o").getBoundingClientRect().top;
    if (!(d > 4)) return; // the 27th isn't the one that moves: the visitor's choice was restored
    // The strip as it was: blue, Wednesday the 27th. It covers the moved one until that lands.
    const o = strip.querySelector(".o"); before = o.cloneNode(true); before.style.cssText = "background:var(--plate-blue)!important;transition:none"; before.querySelectorAll(".wd").forEach(e => e.style.display = "inline"); before.querySelectorAll(".th").forEach(e => e.style.display = "none"); strip.append(before); hands.splice(0, Infinity, ...clock.querySelectorAll(".k i"));
    const y = (v, r = 0) => `translateY(${(v - 1) * d}px) rotate(${r}deg)`, at = (t, transform, easing = "linear") => ({ offset: t / MS, transform, easing });
    const mine = playing = [
      ...move([[0, -1, "linear"], [400, -1, "ease-in-out"], [510, -1.7, "ease-in"], [HIT, .55], [610, -.25], [665, .1], [720, 0, "linear"], [MS, 0]], MS),
      strip.animate([at(0, y(0)), at(HIT, y(0), "ease-out"), at(HIT + 45, y(.16, -1.8), "ease-in-out"), at(FALL, y(.1, .5), "cubic-bezier(.5, 0, 1, .7)"), at(LAND, y(1), "cubic-bezier(0, .4, .5, 1)"), at(LAND + 75, y(.9, .35), "cubic-bezier(.5, 0, 1, .6)"), at(LAND + 150, y(1), "ease-out"), at(LAND + 190, y(.98), "ease-in"), at(LAND + 230, y(1)), at(MS, y(1))], { duration: MS, fill: "both" }),
      before.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: LAND / MS }, { opacity: 0, offset: (LAND + 30) / MS }, { opacity: 0, offset: 1 }], { duration: MS, fill: "both" })];
    strip.style.transformOrigin = "50% 0"; mine.forEach(a => a.pause());
    const drop = () => { if (playing === mine) stop(); };
    // A phone's toolbar collapsing fires resize too: only a new size of what was measured ends the motion
    // (the clock's size can follow the window's height: svh in CutClock.astro).
    const size = () => `${clock.offsetWidth} ${clock.offsetHeight}`, was = size(), resized = () => { if (size() !== was) drop(); };
    addEventListener("resize", resized); forget = () => removeEventListener("resize", resized);
    const src = f => { const i = new Image(); i.src = f; return i.decode(); }, url = e => getComputedStyle(e).backgroundImage.slice(5, -2); let ok = false;
    try { ok = await Promise.race([Promise.all([src(url(hands[0].parentNode)), src(url(hands[0]))]).then(() => true), new Promise(r => setTimeout(r, 1500))]); } catch {}
    if (!ok || playing !== mine) return drop();
    const start = document.timeline.currentTime + 80; mine.forEach(a => { a.play(); a.startTime = start; }); mine.at(-1).finished.then(drop, () => {});
  };
  const jolt = (list, ms, delay) => { if (!calm.matches && !playing.length) { const mine = playing = move(list, ms, delay); mine[0].finished.then(() => { if (playing === mine) playing = []; }, () => {}); } };
  // The strips land, and the landing shakes the hand. Pointing at the clock makes it try to tick: it stays nine.
  demo.addEventListener("change", e => { if (e.target.name !== "scope") return; stop(); jolt([[0, 0], [40, .3], [100, -.22], [170, .12], [240, -.05], [300, 0]], 300, 130 + { one: 48, fol: 112, all: 112 }[e.target.value]); });
  clock.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") jolt([[0, 0, "ease-in-out"], [140, -.3, "ease-in"], [190, .15], [250, -.06], [310, 0]], 310); });
  calm.addEventListener("change", () => calm.matches && stop());
  if (!calm.matches && scrollY < demo.offsetHeight / 2) intro();
})();
