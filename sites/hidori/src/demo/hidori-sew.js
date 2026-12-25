// hidori's hero: one hand sews the day together, and sews again what a choice has changed.
// Without this script, or with reduced motion, the finished picture stands there.
(() => {
  const site = document.querySelector(".site"), plan = document.getElementById("plan-body"), line = document.getElementById("line"), man = site.querySelector(".man"), hand = man.querySelector(".hand"), first = man.querySelector(".card"), scroller = site.querySelector(".day");
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), EYE = [+hand.dataset.x, +hand.dataset.y], TIP = [.0211, .0167], NS = "http://www.w3.org/2000/svg";
  const GO = 340, FLY = 200, BACK = 400, TIGHT = 130, UNDO = 130, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = x => x * x * (3 - 2 * x), out = x => 1 - (1 - x) ** 3, mix = (a, b, p) => a + (b - a) * p, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), F = n => n.toFixed(1);
  const svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "thr"); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = '<path class="o"/><path class="c"/><path class="o"/><path class="c"/>'; man.before(svg); const [so, sc, wo, wc] = svg.children;

  let day, stitches = new Map(), events = new Map(), cards = new Map([[11, { el: first, slot: 0 }]]), run = null, frame = 0, then = 0;
  // The needle's tip leads: the hand is placed by it, and turned around it. The eye follows, and the thread follows the eye.
  // LEFT and RIGHT are how far the wrist turns, in degrees. OUT is the hand's outline in fractions of its picture, to keep it on the screen.
  const LEFT = -40, RIGHT = 22, RAD = Math.PI / 180, OUT = [[.454, .211], [.489, .229], [.601, .408], [.978, .857], [.981, .869], [.96, .892], [.839, .959], [.766, .981], [.39, .717], [.351, .731]];
  const tip = { x: 0, y: 0, s: 1, r: 0, vx: 0, vy: 0, vr: 0 }, eye = { x: 0, y: 0 }, turn = (x, y, r) => { const c = Math.cos(r * RAD), s = Math.sin(r * RAD); return [x * c - y * s, x * s + y * c]; };
  // On a narrow screen the wrist turns further rather than leave the edge.
  const beyond = (x, y, s, a) => Math.max(...OUT.map(o => x + turn((o[0] - TIP[0]) * day.w * s, (o[1] - TIP[1]) * day.h * s, a)[0])) - day.edge + 4;
  const keepIn = () => { while (tip.r < 60 && beyond(tip.x, tip.y, tip.s, tip.r) > 0) tip.r += .5; };
  const follow = () => { const [x, y] = turn((EYE[0] - TIP[0]) * day.w * tip.s, (EYE[1] - TIP[1]) * day.h * tip.s, tip.r); eye.x = tip.x + x; eye.y = tip.y + y; };
  const hole = { x: 0, y: 0 }, bend = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));

  // What the table says now, and where the thread has to go through it.
  const read = () => {
    const o = site.getBoundingClientRect(), box = e => { const r = e.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
    const phone = innerWidth < 768, wide = innerWidth >= 1024, at = new Map(), seams = [], cells = [...plan.rows].flatMap((row, r) => { const l = [...row.querySelectorAll("td")].map((el, c) => ({ el, r, c, ...box(el), n: el.matches(".free, .shut") ? 0 : +el.querySelector(".vh").textContent })); return r % 2 ? l.reverse() : l; }).filter(c => c.n);
    if (phone) cells.reverse();
    cells.forEach(c => at.set(c.n, c));
    // With enlarged text the table scrolls in its box: what is scrolled out of it gets no stitch.
    const from = box(scroller).x - 12, to = from + scroller.clientWidth + 24, seen = x => x >= from && x <= to;
    cells.slice(1).forEach((b, i) => {
      const a = cells[i], S = [], add = (P, Q, via) => S.push({ P, Q, via });
      if (a.r === b.r) {
        const [l, r] = a.c < b.c ? [a, b] : [b, a], x = (l.x + l.w + r.x) / 2, [dx, dy] = phone ? [8, 3] : [15, 6];
        if (r.c - l.c > 1) { const y = l.y + l.h * .74, e = phone ? 4 : 9, p = [l.x + l.w - e, y], q = [r.x + e, y - (phone ? 3 : 6)]; a.c < b.c ? add(p, q) : add(q, p); }
        else for (const k of [.3, .55, .8]) add([x - dx, a.y + a.h * k + dy], [x + dx, a.y + a.h * k - dy]);
      } else if (phone) { const left = a.c === 0, x = left ? a.x + 7 : a.x + a.w - 7, g = left ? a.x - 11 : a.x + a.w + 11; add([x, a.y + a.h * .3], [x, b.y + b.h * .7], g); }
      else { const [u, d] = a.y < b.y ? [a, b] : [b, a], y = (u.y + u.h + d.y) / 2, q = a.x + a.w * .62; for (const k of [0, 1, 2]) add([q + k * 20 - 5, y + 11], [q + k * 20 + 5, y - 11]); }
      const held = S.filter(q => seen(q.P[0]) && seen(q.Q[0]));
      if (held.length) seams.push({ key: `${l3(a)}|${l3(b)}`, a: a.n, b: b.n, S: held });
    });
    const last = cells.at(-1), end = phone ? [last.x + 7, last.y + last.h * .6] : [last.x + last.w - 14, last.y + last.h * .66];
    end[0] = clamp(end[0], from + 18, to - 18);
    const w = hand.offsetWidth, h = hand.offsetHeight, m = box(man), rest = [m.x + hand.offsetLeft + w * EYE[0], m.y + hand.offsetTop + h * EYE[1]];
    return { phone, wide, at, seams, end, w, h, tip: [m.x + hand.offsetLeft + w * TIP[0], m.y + hand.offsetTop + h * TIP[1]], rest, m, first: cells[0], edge: o.width, work: phone ? .5 : wide ? .6 : .75, fits: line.textContent.startsWith("All") };
  }, l3 = c => `${c.n}.${c.r}.${c.c}`;

  // The thread's shape between its last hole and the eye: four points, given as distances from the straight line.
  const chord = i => [.17, .33, .5, .83][i];
  const wants = resting => {
    const d = [eye.x - hole.x, eye.y - hole.y], off = p => p.map((q, i) => [q[0] - hole.x - d[0] * chord(i), q[1] - hole.y - d[1] * chord(i)]);
    if (!resting) { const s = clamp(Math.hypot(...d) * .1, 0, 34); return [[0, s * .6], [0, s], [0, s], [0, s * .5]]; }
    const { x, y } = hole, X = eye.x, Y = eye.y;
    if (day.phone) return off([[2, y - 4], [3, y - 45], [9, mix(y, Y, .52)], [mix(9, X, .3), Y + 62]]);
    if (!day.wide) { const g = day.edge - 9; return off([[g, y + 4], [g + 4, y - 30], [g, mix(y, Y, .55)], [g - 20, Y + 26]]); }
    if (day.fits) return [[0, 0], [0, 3], [0, 4], [0, 2]];
    const W = X - x; return off([[x + W * .16, y - 78], [x + W * .28, y + 36], [x + W * .48, y - 12], [X - W * .1, Y + 92]]);
  };
  const wire = () => { const p = bend.map((b, i) => [mix(hole.x, eye.x, chord(i)) + b.x, mix(hole.y, eye.y, chord(i)) + b.y]), [a, b, m, e] = p, d = `M${F(hole.x)} ${F(hole.y)}C${[a, b, m].map(q => F(q[0]) + " " + F(q[1])).join(" ")} ${F(2 * m[0] - b[0])} ${F(2 * m[1] - b[1])} ${F(e[0])} ${F(e[1])} ${F(eye.x)} ${F(eye.y)}`; wo.setAttribute("d", d); wc.setAttribute("d", d); };
  const sewn = now => {
    let d = "", busy = false;
    for (const [k, s] of stitches) {
      if (now < s.on) { busy = true; continue; }
      const { P, Q, via } = s; let a = P, b = Q, loop = 0;
      if (s.off <= now) { const p = (now - s.off) / UNDO; if (p >= 1) { stitches.delete(k); continue; } busy = true; if (via) { continue; } a = [mix(P[0], Q[0], p * p), mix(P[1], Q[1], p * p)]; loop = 9 * p * (1 - p); }
      else if (s.off < 1 / 0) busy = true;
      if (now - s.on < TIGHT) { busy = true; loop = (1 - out((now - s.on) / TIGHT)) * clamp(far(P, Q) * .5, 0, 22); }
      d += via ? `M${F(a[0])} ${F(a[1])}C${F(via)} ${F(a[1])} ${F(via)} ${F(mix(a[1], b[1], .12))} ${F(via)} ${F(mix(a[1], b[1], .5))}S${F(via)} ${F(b[1])} ${F(b[0])} ${F(b[1])}` : `M${F(a[0])} ${F(a[1])}Q${F((a[0] + b[0]) / 2 + loop * .5)} ${F((a[1] + b[1]) / 2 + loop)} ${F(b[0])} ${F(b[1])}`;
    }
    so.setAttribute("d", d); sc.setAttribute("d", d); return busy;
  };
  const pose = (el, p) => { el.style.transform = p.x || p.y || p.r || p.s !== 1 ? `translate(${F(p.x)}px,${F(p.y)}px) rotate(${p.r.toFixed(2)}deg) scale(${p.s.toFixed(3)})` : ""; };
  // An event flies to its place, lies there loose, and straightens when its seam is pulled tight.
  const settle = now => {
    let busy = false;
    for (const e of events.values()) {
      if (!e.from) continue; const f = out(clamp((now - e.t) / FLY)), h = now - e.held, p = e.now = {};
      for (const k of ["x", "y", "r", "s"]) p[k] = mix(e.from[k], e.loose[k], f);
      if (h > 0) { const q = clamp(h / 170), g = 1 - q * (1 + 1.9 * (1 - q)); for (const k of ["x", "y", "r"]) p[k] = p[k] * g; }
      if (h >= 170) { e.from = e.now = null; pose(e.el, { x: 0, y: 0, r: 0, s: 1 }); e.el.style.zIndex = ""; } else { busy = true; pose(e.el, p); }
    }
    for (const c of cards.values()) if (c.from) { const f = out(clamp((now - c.t) / 260)); if (f >= 1) { c.from = null; c.el.style.transform = ""; } else { busy = true; pose(c.el, { x: c.from.x * (1 - f), y: c.from.y * (1 - f), r: 0, s: mix(c.from.s, 1, f) }); } }
    return busy;
  };
  const lay = () => { hand.style.transform = `translate(${(eye.x - day.rest[0]).toFixed(2)}px,${(eye.y - day.rest[1]).toFixed(2)}px) rotate(${tip.r.toFixed(2)}deg) scale(${tip.s.toFixed(3)})`; wire(); };

  // Where the hand is at a time: a smooth curve through the holes, that starts with the speed it already has.
  const along = (K, t) => { if (t >= K.at(-1).t) return { ...K.at(-1), vx: 0, vy: 0 }; let i = 1; while (K[i].t <= t) i++; const a = K[i - 1], b = K[i], T = b.t - a.t, p = clamp((t - a.t) / T), q = p * p, c = q * p, h = k => (2 * c - 3 * q + 1) * a[k] + (c - 2 * q + p) * T * a["v" + k] + (3 * q - 2 * c) * b[k] + (c - q) * T * b["v" + k], v = k => ((6 * q - 6 * p) * (a[k] - b[k])) / T + (3 * q - 4 * p + 1) * a["v" + k] + (3 * q - 2 * p) * b["v" + k]; return { x: h("x"), y: h("y"), r: h("r"), s: mix(a.s, b.s, soft(p)), vx: v("x"), vy: v("y"), vr: v("r") }; };
  const tick = () => {
    const now = performance.now(), dt = Math.min(50, now - then); then = now;
    if (run) {
      const t = now - run.t0, H = run.H; let i = run.i; while (i + 1 < H.length && H[i + 1].t <= t) i++;
      // The frame in which a stitch appears shows the tip in its hole.
      Object.assign(tip, along(run.K, i > run.i ? H[i].t : t)); run.i = i; hole.x = H[i].x; hole.y = H[i].y; keepIn(); follow();
      if (t >= run.K.at(-1).t) run = null;
    }
    const want = wants(!run || now - run.t0 > run.home); let moving = 0;
    for (let left = dt; left > 0; left -= 8) { const h = Math.min(8, left) / 1000;
      bend.forEach((b, i) => { for (const [k, w] of [["x", want[i][0]], ["y", want[i][1]]]) { b["v" + k] += ((w - b[k]) * 420 - b["v" + k] * 30) * h; b[k] += b["v" + k] * h; } }); }
    bend.forEach((b, i) => moving = Math.max(moving, Math.abs(b.x - want[i][0]), Math.abs(b.y - want[i][1]), Math.abs(b.vx) / 30, Math.abs(b.vy) / 30));
    const busy = sewn(now) | settle(now); lay();
    if (run || busy || moving > .3) frame = requestAnimationFrame(tick); else finish();
  };

  const pile = () => { // the events without a place lie beside the hand
    const gone = (line.textContent.startsWith("All") ? [] : line.textContent.match(/\d+/g).map(Number)).sort((a, b) => b - a), was = new Map(cards);
    for (const [n, c] of was) if (!gone.includes(n)) { c.el === first ? first.setAttribute("hidden", "") : c.el.remove(); cards.delete(n); }
    gone.forEach(n => { if (cards.has(n)) return; let el = first; if (n === 11) first.removeAttribute("hidden"); else { el = first.cloneNode(true); el.removeAttribute("hidden"); el.classList.add("two"); el.style.transform = ""; const u = el.querySelector("use"); u.setAttribute("href", "#n" + n); first.after(el); u.setAttribute("x", 0); const b = u.getBBox(); u.setAttribute("x", 98 - b.x - b.width / 2); } cards.set(n, { el, fresh: true }); });
  };
  const middle = el => { const o = site.getBoundingClientRect(), m = man.getBoundingClientRect(); return { x: m.left - o.left + el.offsetLeft + el.offsetWidth / 2, y: m.top - o.top + el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth }; };

  let size; const shape = () => [site.offsetWidth, site.offsetHeight, plan.offsetTop, plan.offsetWidth, man.offsetTop].join();
  // The finished picture, at once.
  function finish() {
    cancelAnimationFrame(frame); frame = 0; run = null; plan.querySelectorAll("td").forEach(d => { d.style.transform = d.style.zIndex = ""; }); hand.style.transform = ""; hand.style.willChange = "";
    size = shape(); pile(); cards.forEach(c => { c.el.style.transform = ""; c.from = null; c.fresh = false; }); day = read();
    stitches = new Map(day.seams.flatMap(s => s.S.map((q, i) => [s.key + i, { ...q, on: -1e9, off: 1 / 0 }]))); events = new Map([...day.at].map(([n, c]) => [n, { el: c.el, x: c.x + c.w / 2, y: c.y + c.h / 2, w: c.w }]));
    [hole.x, hole.y] = day.end; Object.assign(tip, { x: day.tip[0], y: day.tip[1], s: 1, r: 0, vx: 0, vy: 0, vr: 0 }); follow(); wants(true).forEach((w, i) => Object.assign(bend[i], { x: w[0], y: w[1], vx: 0, vy: 0 })); sewn(0); wire();
  }

  const sew = opening => {
    const now = performance.now(), old = events, oldCards = new Map([...cards].map(([n, c]) => [n, middle(c.el)])); let next;
    pile(); next = read(); day = next; events = new Map(); hand.style.willChange = "transform";
    for (const [n, c] of day.at) {
      const at = { x: c.x + c.w / 2, y: c.y + c.h / 2, w: c.w }, e = { el: c.el, ...at, held: 1 / 0 }, o = old.get(n), q = o?.now || { x: 0, y: 0, r: 0, s: 1 }, k = day.phone ? .6 : 1, k0 = oldCards.get(n), loose = { x: ((n * 5) % 7 - 3) * 1.3 * k, y: (3 + n % 3) * k, r: (n % 2 ? 1 : -1) * (1.5 + n % 3 * .5), s: 1 };
      if (opening) { if (n !== day.first.n) Object.assign(e, { from: loose, loose, t: -1e9 }); }
      else if (o && Math.hypot(o.x - e.x, o.y - e.y) < 3) { if (o.from) Object.assign(e, { from: o.from, loose: o.loose, t: o.t }); }
      else if (o || k0) Object.assign(e, { from: o ? { x: o.x + q.x - e.x, y: o.y + q.y - e.y, r: q.r, s: 1 } : { x: k0.x - e.x, y: k0.y - e.y, r: -5, s: k0.w / c.w }, loose, t: now });
      if (e.from) { c.el.style.zIndex = 1; pose(c.el, now - e.t < FLY ? e.from : e.loose); } events.set(n, e);
    }
    for (const [n, c] of cards) if (c.fresh) { c.fresh = false; const o = old.get(n); if (o && !opening) { const m = middle(c.el), q = o.now || { x: 0, y: 0 }; c.from = { x: o.x + q.x - m.x, y: o.y + q.y - m.y, s: o.w / m.w }; c.t = now; } }
    // Seams that don't hold any more come undone, from the thread's end backwards. Only the missing ones are sewn.
    const keep = new Set(opening ? [] : day.seams.flatMap(s => s.S.map((_, i) => s.key + i))); let u = 0; if (opening) stitches.clear();
    for (const [k, s] of [...stitches].reverse()) if (!keep.has(k) || s.off < 1 / 0 || s.on > now) { if (s.on > now) stitches.delete(k); else if (s.off === 1 / 0) { s.off = now + Math.min(60, u++ * 4); stitches.delete(k); stitches.set("-" + k + now, s); } }
    const todo = day.seams.filter(s => s.S.some((_, i) => !stitches.has(s.key + i)));
    const W = [], K0 = { ...tip, t: 0 }, H = [{ t: 0, x: hole.x, y: hole.y }]; let p = [tip.x, tip.y], r = tip.r, w = 0;
    const step = (q, a, d) => { w += 24 + .45 * far(p, q) + 3 * Math.abs(a - r); p = q; r = a; W.push({ q, r, w, ...d }); };
    // The angle at which the needle points from one end of a stitch to the other, as far as a wrist goes and the screen is wide.
    const aim = (n, f) => { let a = (Math.atan2(f[1] - n[1], f[0] - n[0]) - Math.atan2((TIP[1] - EYE[1]) * day.h, (TIP[0] - EYE[0]) * day.w)) / RAD; a = clamp(((a + 540) % 360) - 180, day.phone ? LEFT / 2 : LEFT, RIGHT); while (a < 60 && beyond(n[0], n[1], day.work, a) > 0) a += 2; return a; };
    for (const s of todo) {
      // The tip goes in at the end that is nearer to the hand, the lower or the right one, so that the stitch lies in front of it.
      let S = s.S.map((q, i) => { const up = Math.abs(q.P[1] - q.Q[1]) > Math.abs(q.P[0] - q.Q[0]), [n, f] = (up ? q.P[1] > q.Q[1] : q.P[0] > q.Q[0]) ? [q.P, q.Q] : [q.Q, q.P]; return { ...q, k: s.key + i, n, f, a: aim(n, f), long: q.via || far(q.P, q.Q) > 60 }; }).filter(q => !stitches.has(q.k));
      if (far(p, S.at(-1).n) < far(p, S[0].n)) S.reverse();
      S.forEach((q, i) => { if (q.long) { step(q.f, q.a, { hole: q.f }); if (q.via) step([q.via, (q.P[1] + q.Q[1]) / 2], q.a, {}); } step(q.n, q.a, { hole: q.n, stitch: q, held: i === S.length - 1 && s }); });
    }
    if (todo.length || run) { if (far(p, day.end) > 1) step(day.end, aim(day.end, [day.end[0] - 5, day.end[1] + 2]), { hole: day.end }); } else W.push({ q: [tip.x + (day.phone ? 14 : 34), tip.y - (day.phone ? 12 : 26)], r: 0, w: 1, only: true }); // nothing to sew: one tug at the thread
    const n = todo.length, tug = W[0].only, go = tug ? 130 : GO, span = tug ? 0 : opening ? 1700 : clamp(w * 1.1, 200, 920), w0 = W[0].w, w1 = W.at(-1).w - w0 || 1, K = [K0];
    // Before each hole the needle draws back along its own line, and then goes in.
    for (const k of W) { k.t = go + (k.w - w0) / w1 * span; const s = tug ? 1 : day.work, d = turn(TIP[0] - EYE[0], (TIP[1] - EYE[1]) * day.h / day.w, k.r), l = Math.hypot(...d), u = [d[0] / l, d[1] / l], T = k.t - K.at(-1).t, b = Math.min(day.phone ? 7 : 12, T * .16), e = Math.min(70, T * .45);
      if (k.hole) K.push({ t: k.t - e, x: k.q[0] - u[0] * b, y: k.q[1] - u[1] * b, s, r: k.r, vr: 0 }); K.push({ t: k.t, x: k.q[0], y: k.q[1], s, r: k.r, vr: 0, ...k.hole && { vx: u[0] * .14, vy: u[1] * .14 } }); }
    const home = K.at(-1).t; K.push({ t: home + (tug ? 300 : BACK), x: day.tip[0], y: day.tip[1], s: 1, r: 0, vx: 0, vy: 0, vr: 0 });
    for (let i = 1; i < K.length - 1; i++) { const a = K[i - 1], c = K[i], b = K[i + 1], g = 2.4 / Math.max(1, Math.min(c.t - a.t, b.t - c.t)); if (c.vx === undefined) for (const k of ["x", "y"]) { const v = (b[k] - a[k]) / (b.t - a.t), top = g * Math.min(far([a.x, a.y], [c.x, c.y]), far([c.x, c.y], [b.x, b.y])); c["v" + k] = clamp(v, -top, top); } }
    W.forEach((k, i) => { const { t } = k; if (k.hole) H.push({ t, x: k.hole[0], y: k.hole[1] }); if (k.stitch) stitches.set(k.stitch.k, { ...k.stitch, on: now + t, off: 1 / 0 }); if (k.held) for (const m of [k.held.a, k.held.b]) { const e = events.get(m); if (e.from && e.held === 1 / 0) e.held = now + t + 70; } });
    for (const e of events.values()) if (e.from && e.held === 1 / 0) e.held = now + FLY;
    run = { t0: now, K, H, home, i: 0 }; then = now; cancelAnimationFrame(frame); sewn(now); settle(now); lay(); frame = requestAnimationFrame(tick);
  };

  let asked = false, waiting = false, early = 0;
  const change = () => { asked = true; waiting = false; calm.matches ? finish() : sew(false); };
  new MutationObserver(change).observe(plan, { childList: true });
  new ResizeObserver(() => { if (shape() === size) return; finish(); if (waiting) loosen(); else if (performance.now() < early && !asked) open(); }).observe(site);
  scroller.addEventListener("scroll", () => finish());
  calm.addEventListener("change", () => calm.matches && finish()); addEventListener("pageshow", e => e.persisted && finish());
  finish(); if (calm.matches || scrollY > site.offsetHeight / 2) return;
  // The opening: nothing is sewn yet, and the thread comes out of the first event.
  const loosen = () => { const c = day.first; stitches.clear(); sewn(0); hole.x = c.x + (day.phone ? c.w * .5 : 40); hole.y = c.y + c.h * .74; for (const [n, x] of day.at) if (n !== c.n) pose(x.el, { x: ((n * 5) % 7 - 3) * (day.phone ? .8 : 1.3), y: (3 + n % 3) * (day.phone ? .6 : 1), r: (n % 2 ? 1 : -1) * (1.5 + n % 3 * .5), s: 1 }); wants(false).forEach((w, i) => Object.assign(bend[i], { x: w[0], y: w[1] })); wire(); };
  waiting = true; loosen(); size = "";
  const open = () => { loosen(); plan.querySelectorAll("td").forEach(d => d.style.transform = ""); const { x, y } = hole; sew(true); hole.x = x; hole.y = y; };
  // WebKit calls its fonts ready before it has started them, so they are asked for by name. If the page still changes size early on, the opening starts again.
  const fonts = ['1rem "Special Gothic"', '1rem "Special Gothic Expanded One"'].map(f => document.fonts.load(f));
  Promise.race([Promise.all([hand.decode(), document.fonts.ready, ...fonts]).then(() => true, () => false), new Promise(r => setTimeout(r, 1500, false))]).then(ok => { waiting = false; if (asked) return; if (!ok) return finish(); early = performance.now() + 500; open(); });
})();
