// node test/unit.cjs : the exact search against trying every order, written separately.
const { MAX, clock, readPieces, readTimes, alike, plan, solve, blockers } = require("../core.js");
let ok = 0, bad = 0; const t = (n, a, b = true) => { const x = JSON.stringify(a), y = JSON.stringify(b); x === y ? ok++ : (bad++, console.log("FAIL", n, x, "expected", y)); };
let z = 7; const rnd = n => { z = z + 0x6D2B79F5 | 0; let q = Math.imul(z ^ z >>> 15, 1 | z); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) % n; };
const O = o => ({ start: 1080, pause: null, first: null, last: null, times: new Map(), ...o }), E = s => (readPieces(s).errors ?? []).map(e => e.n + e.t);

// reading
t("clock", ["18:00", "9", "18.30", "18 Uhr", "24:00", "7:5", "x"].map(clock), [1080, 540, 1110, 1080, null, null, null]);
{ const D = readPieces("A; 20; Mia, Ben\nB;15 min;alle\n\nC\t10\tStreicher x12\tMIA".replace("\t10\t", ";10;").replace("\t", ",")); t("pieces", [D.pieces.map(p => [p.title, p.min, [...p.who]]), D.people.map(p => [p.name, p.size])], [[["A", 20, ["mia", "ben"]], ["B", 15, ["mia", "ben", "streicher"]], ["C", 10, ["streicher", "mia"]]], [["Mia", 1], ["Ben", 1], ["Streicher", 12]]]); }
t("pasted columns", readPieces("A\t20\tMia\tBen\nB\t5\tMia").pieces.map(p => p.who.size), [2, 1]);
t("names that end in x or digits stay names", readPieces("A;5;Max, Felix 2, Geist3\nB;5;Max").people.map(p => [p.name, p.size]), [["Max", 1], ["Felix 2", 1], ["Geist3", 1]]);
t("size given once is enough", readPieces("A;5;Chor\nB;5;Chor x8, Eva").people.map(p => p.size), [8, 1]);
t("errors", [E(""), E("A;5;x"), E("A;;Mia\nB;0;Mia\nC;1.5;Mia"), E(";5;Mia\nB;5"), E("A;5;Mia\na;5;Mia"), E("A;5;alle\nB;5;all"), E("A;5;Chor x8\nB;5;Chor x9"), E("A;5;Chor x0\nB;5;Mia"), E(Array.from({ length: MAX + 1 }, (_, i) => `S${i};5;Mia`).join("\n"))], [["0few"], ["0few"], ["1minutes", "2minutes", "3minutes"], ["1title", "2nobody"], ["2twice"], ["0onlyAll"], ["2sizes"], ["1size"], ["0many"]]);
{ const P = [{ key: "mia" }, { key: "ben" }], T = s => { const r = readTimes(s, P, 1080); return r.errors ? r.errors.map(e => e.n + e.t) : [...r.times].map(([k, v]) => [k, v.from, v.to === Infinity ? null : v.to]); };
  t("times", [T("Mia;18:30\nben;;20:00"), T("Mia;18:30;1:00"), T("Eva;18"), T("Mia;x"), T("Mia"), T("Mia;19;18"), T("Mia;19\nMIA;18")], [[["mia", 1110, null], ["ben", 0, 1200]], [["mia", 1110, 1500]], ["1unknown"], ["1time"], ["1time"], ["1turned"], ["2timeTwice"]]); }
t("possible typing mistakes", alike(["Mia", "Mai", "Julia", "Juliea", "Ben", "Wache 1", "Wache 2", "Jo", "Jon"].map(n => ({ name: n, key: n.toLowerCase() }))), [["Mia", "Mai"], ["Julia", "Juliea"]]);

// one by hand: Mia A C, Ben B
{ const D = readPieces("A;10;Mia\nB;20;Ben\nC;5;Mia"), a = plan(D, [0, 1, 2], O()), b = solve(D, O()); t("by hand", [a.total, a.calls.map(c => [c.come, c.go, c.wait]), b.total, b.order], [20, [[1080, 1115, 20], [1090, 1110, 0]], 0, [0, 2, 1]]);
  const p = plan(D, [0, 1, 2], O({ pause: { after: 10, min: 15 } })); t("break is no waiting", [p.total, p.slots.map(s => [s.from, s.pauseBefore]), p.end], [20, [[1080, false], [1105, true], [1125, false]], 1130]);
  t("no break after the last piece", plan(D, [0, 1, 2], O({ pause: { after: 35, min: 15 } })).end, 1115); }
{ const D = readPieces("A;10;Chor x8\nB;20;Ben\nC;5;Chor"); t("groups count per person", plan(D, [0, 1, 2], O()).total, 160); }

// every order, minute by minute, with breaks, first, last and times
function slow(D, opt) {
  const n = D.pieces.length; let best = Infinity; const o = [], used = new Set();
  const cost = () => { const who = []; let work = 0, clock = opt.start, paused = false; for (const j of o) { if (opt.pause && !paused && work >= opt.pause.after) { clock += opt.pause.min; paused = true; } for (let i = 0; i < D.pieces[j].min; i++) who.push([clock + i, D.pieces[j].who]); clock += D.pieces[j].min; work += D.pieces[j].min; }
    let sum = 0; for (const p of D.people) { const on = who.map(([, w]) => w.has(p.key)), a = on.indexOf(true), b = on.lastIndexOf(true), T = opt.times.get(p.key); if (T && who.some(([m], i) => on[i] && (m < T.from || m + 1 > T.to))) return Infinity; for (let i = a; i <= b; i++) if (!on[i]) sum += p.size; } return sum; };
  const go = () => { if (o.length === n) { if ((opt.first === null || o[0] === opt.first) && (opt.last === null || o[n - 1] === opt.last)) best = Math.min(best, cost()); return; } for (let j = 0; j < n; j++) if (!used.has(j)) { used.add(j); o.push(j); go(); o.pop(); used.delete(j); } };
  go(); return best;
}
let diff = 0, none = 0, tight = 0; const N = 500;
for (let r = 0; r < N; r++) {
  const n = 2 + rnd(5), P = 2 + rnd(6), text = Array.from({ length: n }, (_, j) => `S${j};${1 + rnd(6)};` + (Array.from({ length: P }, (_, p) => rnd(2) ? `P${p}` : "").filter(Boolean).join(",") || "P0")).join("\n").replace(/\bP1\b/, "P1 x3");
  const D = readPieces(text); if (D.errors) throw Error(text);
  const times = new Map(); if (rnd(2)) for (const p of D.people) if (!rnd(3)) { const from = 1080 + rnd(8); times.set(p.key, { from, to: rnd(2) ? Infinity : from + 6 + rnd(18) }); }
  const first = rnd(4) ? null : rnd(n), last = rnd(4) ? null : (first === null ? rnd(n) : (first + 1 + rnd(n - 1)) % n), opt = O({ pause: rnd(2) ? { after: 1 + rnd(12), min: 1 + rnd(5) } : null, first, last, times });
  const a = slow(D, opt), b = solve(D, opt); if (a === Infinity) none++; if (times.size) tight++;
  if ((b ? b.total : Infinity) !== a || (b && (b.clash.length || new Set(b.order).size !== n || (first !== null && b.order[0] !== first) || (last !== null && b.order.at(-1) !== last)))) { diff++; if (diff < 4) console.log(text, opt, a, b?.total); }
}
t(N + " small rehearsals equal to trying every order", diff, 0); console.log("with times", tight, "without any order", none); t("the hard cases occur", none > 20 && tight > 100);
{ const D = readPieces("A;10;Mia\nB;10;Ben"), times = new Map([["mia", { from: 0, to: 1085 }]]); t("who is the reason", [solve(D, O({ times })), blockers(D, O({ times }))], [null, ["Mia"]]); }
{ const D = readPieces("A;10;Mia\nB;10;Mia"); t("ties keep the typed order", solve(D, O()).order, [0, 1]); }
{ const D = readPieces(Array.from({ length: MAX }, (_, j) => `S${j};${5 + j};` + Array.from({ length: 60 }, (_, p) => rnd(5) < 2 ? `P${p}` : "").filter(Boolean).join(",")).join("\n")), t0 = Date.now(), r = solve(D, O()); console.log("largest input ms", Date.now() - t0, "waiting", r.total, "typed", plan(D, D.pieces.map((_, i) => i), O()).total); t("largest input under 4 s", Date.now() - t0 < 4000); }
console.log(ok, "ok", bad, "failed"); process.exit(bad ? 1 : 0);
