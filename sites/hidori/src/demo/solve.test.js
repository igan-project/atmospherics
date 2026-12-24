// Checks all eight days of the home page's plan against a second method: `pnpm test`.
import { EVENTS, HOURS, reason, ROOMS, solve } from "./solve.js";

// independent check: hour by hour, every choice of who is in which room; keeps the fewest moves for each set of placed events
const brute=(w,before)=>{const ok=(e,h,r)=>{const[,s,p,o]=EVENTS[e];return ROOMS[r][1]>=s&&(!o||o.includes(h))&&(p!=="Dana"||h<w.dana)&&!w.shut.some(x=>x[0]===r&&x[1]===h)};let m=new Map([[0,0]]);
 for(const h of HOURS){const nx=new Map,C=[-1,...EVENTS.keys()],sets=[];for(const a of C)for(const b of C)for(const d of C){const l=[[a,0],[b,1],[d,2]].filter(x=>x[0]>=0);if(new Set(l.map(x=>EVENTS[x[0]][2])).size<l.length||l.some(([e,r])=>!ok(e,h,r)))continue;sets.push([l.reduce((k,[e])=>k|1<<e,0),l.filter(([e,r])=>{const q=before?.[e];return q&&(q[0]!==h||q[1]!==r)}).length])}for(const[mask,c]of m)for(const[k,x]of sets){if(mask&k)continue;const n=mask|k,cc=c+x;if(!(nx.get(n)<=cc))nx.set(n,cc)}m=nx}
 const pop=x=>x.toString(2).replace(/0/g,"").length,best=Math.max(...[...m.keys()].map(pop));
 // drop order: compare largest dropped first
 return[...m].filter(([k])=>pop(k)===best).map(([k,v])=>[EVENTS.map((_,e)=>e).filter(e=>!(k>>e&1)),v]).sort((a,b)=>{const x=[...a[0]].reverse(),y=[...b[0]].reverse();for(let i=0;i<x.length;i++)if(x[i]!==y[i])return y[i]-x[i];return 0})[0]};
const base=solve({dana:11,shut:[]});let bad=0,n=0,worst=0;
for(const dana of [11,12])for(let s=0;s<4;s++){const w={dana,shut:[...(s&1?[[1,10]]:[]),...(s&2?[[0,9]]:[])]},first=dana===11&&!s;const t=performance.now(),r=solve(w,first?null:base.at),ms=performance.now()-t,b=brute(w,first?null:base.at);worst=Math.max(worst,ms);n++;
 const same=b[0].join()===r.out.join()&&(first||b[1]===r.moved.length);const u=new Set;const valid=r.at.every((a,e)=>{if(!a)return true;const[,seats,who,only]=EVENTS[e];const k1=a.join(),k2=a[0]+who;const v=ROOMS[a[1]][1]>=seats&&(!only||only.includes(a[0]))&&(who!=="Dana"||a[0]<dana)&&!w.shut.some(x=>x[0]===a[1]&&x[1]===a[0])&&!u.has(k1)&&!u.has(k2);u.add(k1).add(k2);return v});
 if(!same||!valid){bad++;console.log("BAD",JSON.stringify(b))}console.log(`Dana<${dana} studio10:${!!(s&1)} hall9:${!!(s&2)}`,ms.toFixed(1)+"ms","out",r.out.map(x=>x+1).join()||"-","moved",r.moved.map(x=>x+1).join()||"-","|",r.at.map((a,i)=>i+1+(a?ROOMS[a[1]][0][0]+a[0]:"x")).join(" "));r.out.map(e=>reason(e,w,r.at)).forEach(t=>console.log("    ",t))}
console.log(n,"states, bad",bad,"slowest",worst.toFixed(1));
if (bad) process.exit(1);
