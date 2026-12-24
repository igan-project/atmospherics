// yuga's hero: scissors cut the 02 out of the strip. Without this script, or with reduced motion, the finished picture stands there.
// The page puts it inline (pages/index.astro). It reads the cut's slope (.1477), the loose piece's clip (18.8%) and its
// resting angle (-7deg) from ../styles/home.css: change them here too. The page is always loaded in full (components/Head.astro).
(() => {
  const night = document.querySelector(".night"), snip = night.querySelector(".snip"), up = snip.querySelector(".up"), out = night.querySelector(".out"), box = night.closest("section");
  const calm = matchMedia("(prefers-reduced-motion: reduce)"); if (!up.animate) return;
  const MS = 1800, STEP = 15, clamp = x => Math.max(0, Math.min(1, x)), soft = x => x * x * (3 - 2 * x), mix = (a, b, p) => a + (b - a) * p;
  // [ms, how far down the cut the screw is (1 = the strip's height), how far the blades are shut in degrees]
  const KEYS = [[0, -.60, -7], [170, -.10, -7], [330, .06, 25], [450, .20, -3], [610, .30, 27], [730, .45, -2], [900, .50, 37.9], [1190, .50, 37.9], [1480, .465, -2.5], [1640, .47, 0], [MS, .47, 0]];
  const FREE = 900, DROP = 1000, CATCH = 1250, OPEN = 41.25, UNIT = .1494;
  const at = t => { let i = 1; while (KEYS[i][0] < t) i++; const a = KEYS[i - 1], b = KEYS[i], p = soft((t - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], p), mix(a[2], b[2], p)]; };
  // The blades cross where they cut: near the screw when open, at the tips when shut.
  const reach = shut => UNIT * Math.min(3.35, .1 / Math.sin((OPEN - shut) * Math.PI / 360));
  let playing = [], forget = () => {};
  const stop = () => { forget(); playing.forEach(a => a.cancel()); playing = []; snip.style.zIndex = ""; };
  const frames = () => {
    const css = getComputedStyle(night), W = night.clientWidth, h = night.clientHeight, k = h * .1477, cl = W * parseFloat(css.getPropertyValue("--cl")) / 100, cr = W * parseFloat(css.getPropertyValue("--cr")) / 100;
    const w = out.offsetWidth, ch = out.offsetHeight, x1 = out.offsetLeft + w, y1 = out.offsetTop;
    // The hole's shape, as a matrix on the loose piece: 1px over the left cut, a hair short of the right one, which was made before.
    const a0 = (cr + k - cl) / (.812 * w), d0 = h / ch, c0 = (.188 * a0 * w - k) / ch, x0 = cr + k - 1;
    const S = [], U = [], O = []; let cut = 0;
    for (let t = 0; t <= MS; t += STEP) {
      const [y, shut] = at(t), offset = t / MS, dy = (y - .47) * h; cut = Math.max(cut, t >= FREE ? 1 : Math.min(1, y + reach(shut)));
      S.push({ offset, transform: `translate(${-dy * .1477}px,${dy}px)` }); U.push({ offset, transform: `rotate(${shut}deg)` });
      const hang = clamp((t - FREE) / (DROP - FREE)), f = clamp((t - DROP) / (CATCH - DROP)), s = soft(f), after = Math.max(0, t - CATCH) / 1000;
      // Behind the blades the cut gapes: the piece turns about the point the blades have reached.
      const gape = 4.6 * soft(cut) * (1 - f); let r = gape, x = mix(x0, x1, s), Y = y1 * f * f;
      if (f < 1) { const g = gape * Math.PI / 180, px = cl - k * cut - x0, py = h * cut; x += (px - (px * Math.cos(g) - py * Math.sin(g))) * (1 - f); Y += (py - (px * Math.sin(g) + py * Math.cos(g))) * (1 - f) + 3 * hang * (1 - f); r -= 5 * soft(hang) + 6.5 * f * f; }
      else r = -7 - (4.5 * Math.cos(after * 15) + 1.2 * Math.sin(after * 15)) * Math.exp(-after * 6.5) * (1 - soft(clamp(after / .55)));
      O.push({ offset, rotate: "0deg", transform: `translate(${x - x1}px,${Y - y1}px) rotate(${r}deg) matrix(${mix(a0, 1, s)},0,${mix(c0, 0, s)},${mix(d0, 1, s)},0,0)` });
    }
    return [[snip, S], [up, U], [out, O]];
  };
  const intro = async () => {
    playing = frames().map(([el, f]) => el.animate(f, { duration: MS, fill: "both" })); const mine = playing; mine.forEach(a => a.pause()); snip.style.zIndex = 2;
    const drop = () => { if (playing === mine) stop(); };
    // A phone's toolbar collapsing fires resize too: only a new size of what was measured ends the motion
    // (the strip's height can follow the window's: 100svh in home.css).
    const size = () => `${night.clientWidth} ${night.clientHeight}`, was = size(), resized = () => { if (size() !== was) drop(); };
    addEventListener("resize", resized); forget = () => removeEventListener("resize", resized);
    const ready = Promise.all([...snip.querySelectorAll("img")].map(i => i.decode())); let ok = false;
    try { ok = await Promise.race([ready.then(() => true), new Promise(r => setTimeout(r, 1500))]); } catch {}
    if (!ok || playing !== mine) return drop();
    const start = document.timeline.currentTime + 120; mine.forEach(a => { a.play(); a.startTime = start; });
    // From the catch on, 02 lies over the blades, as in the finished picture.
    const tick = snip.animate([{}, {}], { duration: 120 + CATCH }); mine.push(tick); tick.finished.then(() => { if (playing === mine) snip.style.zIndex = ""; }, () => {});
    mine[2].finished.then(drop, () => {});
  };
  // Small answers, only when asked, never over each other.
  const turn = (el, list, duration) => { if (calm.matches || playing.length) return; const a = el.animate(list.map(d => ({ transform: `rotate(${d}deg)`, easing: "ease-in-out" })), { duration }); playing = [a]; a.finished.then(() => { if (playing[0] === a) playing = []; }, () => {}); };
  const act = { h: () => turn(up, [0, -4, 27, 0], 340), d: () => turn(out, [0, -6, 3.5, -1.5, 0], 760), x: () => turn(out, [0, -2.2, 2, -1.8, 1.5, -1.1, .7, 0], 380) };
  box.addEventListener("change", e => { if (e.target.name === "q") act[e.target.value]?.(); });
  snip.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") act.h(); });
  calm.addEventListener("change", () => calm.matches && stop());
  if (!calm.matches && scrollY < night.offsetHeight) intro();
})();
