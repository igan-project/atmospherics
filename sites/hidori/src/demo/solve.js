// A small search for the hero of hidori's home. It isn't hidori: eleven events, three rooms, four hours.
// Most events placed first, then the later ones in the list left out first, then the fewest moved from the plan before.
const HOURS = [9, 10, 11, 12], ROOMS = [["Hall", 20], ["Studio", 6], ["Booth", 2]];
const EVENTS = [["All hands", 20, "Omar", [9, 10]], ["Training", 20, "Dana"], ["Interview", 2, "Omar"], ["Review", 6, "Ines"], ["Interview", 2, "Ines"], ["Demo", 6, "Noor"], ["Budget", 6, "Omar"], ["One to one", 2, "Noor"], ["Retro", 6, "Ines"], ["Planning", 6, "Noor"], ["Workshop", 20, "Dana"]];
const free = (who, w) => HOURS.filter(h => who !== "Dana" || h < w.dana), isShut = (w, r, h) => w.shut.some(s => s[0] === r && s[1] === h);
const options = (e, w) => { const [, seats, who, only] = EVENTS[e]; return free(who, w).filter(h => !only || only.includes(h)).flatMap(h => ROOMS.flatMap((x, r) => x[1] >= seats && !isShut(w, r, h) ? [[h, r]] : [])); };
const solve = (w, before) => { const n = EVENTS.length, O = EVENTS.map((_, e) => options(e, w)), order = [...O.keys()].sort((a, b) => O[a].length - O[b].length || a - b), off = (a, e) => before && before[e] && (before[e][0] !== a[0] || before[e][1] !== a[1]);
  const place = (skip, moves) => { const at = Array(n).fill(null), used = new Set, go = (i, left) => { if (i === n) return true; const e = order[i]; if (skip.includes(e)) return go(i + 1, left); for (const a of O[e]) { const cost = off(a, e) ? 1 : 0, k = [a.join("-"), a[0] + EVENTS[e][2]]; if (cost > left || k.some(x => used.has(x))) continue; k.forEach(x => used.add(x)); at[e] = a; if (go(i + 1, left - cost)) return true; k.forEach(x => used.delete(x)); at[e] = null; } return false; }; return go(0, moves) ? at : null; };
  const drops = k => k ? drops(k - 1).flatMap(d => [...Array(d.length ? d.at(-1) : n).keys()].reverse().map(x => [...d, x])) : [[]];
  for (let k = 0; k <= n; k++) for (const out of drops(k)) if (place(out, n)) for (let m = 0; ; m++) { const at = place(out, m); if (at) return { at, out: out.sort((a, b) => a - b), moved: at.flatMap((a, e) => a && off(a, e) ? [e] : []) }; } };
const and = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l.at(-1);
// Why an event has no place: what is in the way in each hour, in every room that is big enough.
const reason = (e, w, at) => { const [name, seats, who] = EVENTS[e], big = ROOMS.flatMap((x, r) => x[1] >= seats ? [r] : []), open = free(who, w), R = r => "the " + ROOMS[r][0].toLowerCase();
  const way = open.map(h => { const b = at.findIndex((a, i) => a && a[0] === h && EVENTS[i][2] === who); if (b >= 0) return `at ${h} ${who} has number ${b + 1}`; return `at ${h} ` + and(big.map(r => { const i = at.findIndex(a => a && a[0] === h && a[1] === r); return i >= 0 ? `${R(r)} has number ${i + 1}` : `${R(r)} is shut`; })); });
  if (open.length < HOURS.length) way.push(`from ${w.dana} ${who} has left`); const t = and(way);
  return `${name} (${e + 1}) needs ${who} and ${big.length === 1 ? R(big[0]) + ", the only room with " : ""}${seats} seats. ${t[0].toUpperCase() + t.slice(1)}.`; };
export { and, EVENTS, HOURS, reason, ROOMS, solve };
