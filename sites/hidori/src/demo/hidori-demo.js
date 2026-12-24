// What the page shows for one day: the table's body and the sentences. Used at build for the first day, and in the browser after a change.
// Pressing a box never moves the page: every card and the result also hold, unseen, what they say on the other days, so they are always as big as the biggest.
import { and, EVENTS, HOURS, reason, ROOMS, solve } from "./solve.js";
const FIRST = solve({ dana: 11, shut: [] }).at, nums = l => and(l.map(e => e + 1)), WORD = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven"];
const day = m => ({ dana: m & 1 ? 12 : 11, shut: [...(m & 2 ? [[1, 10]] : []), ...(m & 4 ? [[0, 9]] : [])] });
const DAYS = [...Array(8).keys()].map(m => { const w = day(m); return { w, ...solve(w, m ? FIRST : null) }; });
const card = ({ w, at, moved }, r, h) => { const i = at.findIndex(a => a && a[0] === h && a[1] === r); if (i < 0) return w.shut.some(s => s[0] === r && s[1] === h) ? ["shut", "<span class='w'>Shut</span>"] : ["free", "<span class='w'>Free</span>"]; const m = moved.includes(i); return [m ? "moved" : "", `<svg viewBox="0 0 ${i > 8 ? 150 : 84} 100" aria-hidden="true"><use href="#n${i + 1}"/></svg><span><b class="vh">${i + 1}</b> ${EVENTS[i][0]}</span><small>${EVENTS[i][2]}${m ? "<i>, moved</i>" : ""}</small>`]; };
const cell = (m, r, h) => { const [c, now] = card(DAYS[m], r, h), rest = [...new Set(DAYS.map(d => card(d, r, h)[1]))].filter(x => x !== now); return `<td role="cell" class="${c}"><div class="st"><div>${now}</div>${rest.map(x => `<div class="z" aria-hidden="true">${x.replace(/<b.*?b> /, "")}</div>`).join("")}</div></td>`; };
const line = ({ out }) => out.length ? `${WORD[11 - out.length]} placed. Number${out.length > 1 ? "s" : ""} ${nums(out)} ${out.length > 1 ? "aren’t" : "isn’t"}.` : "All eleven placed.";
const why = ({ w, at, out, moved }) => (out.length ? out.map(e => `<p>${reason(e, w, at)}</p>`).join("") : "<p>It fits. He measured.</p>") + (moved.length ? `<p>Moved, as few as possible: ${nums(moved)}.</p>` : "");
const show = m => ({ body: ROOMS.map(([n, s], r) => `<tr role="row"><th scope="row" role="rowheader"><b>${n}</b> <span>${s} seats</span></th>${HOURS.map(h => cell(m, r, h)).join("")}</tr>`).join(""), line: line(DAYS[m]), why: why(DAYS[m]), leaves: DAYS[m].w.dana });
export { DAYS, EVENTS, line, show, why };
