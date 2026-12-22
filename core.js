// ProbenFolge engine: the order of pieces in one rehearsal with the least waiting.
// A person comes for the first own piece and leaves after the last one. Waiting = minutes of pieces in between without them.
// Breaks do not count as waiting. Times are minutes since midnight of the rehearsal day.

const MAX = 18; // pieces: every set of finished pieces is looked at once, 2^18 sets
const clock = s => { const m = /^(\d{1,2})(?:[:.](\d{2}))?(?: ?(?:uhr|h))?$/i.exec(String(s).trim()); return m && +m[1] < 24 && +(m[2] ?? 0) < 60 ? +m[1] * 60 + +(m[2] ?? 0) : null; };
const plain = s => s.toLowerCase().normalize("NFKC").replace(/\s+/g, " ").trim();
const ALL = /^(alle|all|everyone|everybody|tutti)$/i;

// Lines "piece; minutes; name, name x12". Every problem is reported, nothing is skipped.
function readPieces(text) {
  const errors = [], pieces = [], people = new Map(), err = (n, t, x = "") => errors.push({ n, t, x });
  String(text).replace(/^\uFEFF/, "").split(/\r\n|\r|\n/).forEach((raw, i) => {
    if (!raw.replace(/[;\t]/g, "").trim()) return;
    const n = i + 1, c = raw.split(raw.includes("\t") ? "\t" : ";").map(s => s.trim()), title = c[0], min = /^\d{1,3}$/.test((c[1] ?? "").replace(/ ?min\.?$/i, "")) ? parseInt(c[1], 10) : NaN;
    if (!title) return err(n, "title");
    if (!(min >= 1 && min <= 600)) return err(n, "minutes", c[1] ?? "");
    if (pieces.some(p => plain(p.title) === plain(title))) return err(n, "twice", title);
    const names = c.slice(2).join(",").split(/[,;]/).map(s => s.trim()).filter(Boolean); if (!names.length) return err(n, "nobody", title);
    const who = new Set(); let all = false;
    for (const name of names) {
      if (ALL.test(name)) { all = true; continue; }
      const own = /^(.*\S)(?:\s+x|\s*×)\s*(\d{1,3})$/i.exec(name), label = own ? own[1] : name, size = own ? +own[2] : 1, key = plain(label); // "Strings x12" is a group of 12
      if (own && !size) { err(n, "size", name); continue; }
      const old = people.get(key);
      if (!old) people.set(key, { key, name: label, size, sized: !!own }); else if (own && old.sized && old.size !== size) { err(n, "sizes", label); continue; } else if (own) { old.size = size; old.sized = true; }
      who.add(key);
    }
    pieces.push({ title, min, who, all, line: n });
  });
  if (!errors.length) { if (pieces.length < 2) err(0, "few"); else if (pieces.length > MAX) err(0, "many"); else if (!people.size) err(0, "onlyAll"); }
  if (errors.length) return { errors };
  for (const p of pieces) if (p.all) for (const k of people.keys()) p.who.add(k);
  return { pieces, people: [...people.values()] };
}
// Lines "name; from; to", one of the two may be empty. A time more than 12 hours before the start is after midnight.
function readTimes(text, people, start) {
  const errors = [], times = new Map(), clockAt = s => { const v = clock(s); return v !== null && v < start - 720 ? v + 1440 : v; };
  String(text).split(/\r\n|\r|\n/).forEach((raw, i) => {
    if (!raw.replace(/[;\t]/g, "").trim()) return;
    const c = raw.split(/[;\t]/).map(s => s.trim()), key = plain(c[0]), n = i + 1, from = c[1] ? clockAt(c[1]) : 0, to = c[2] ? clockAt(c[2]) : Infinity;
    if (!people.some(p => p.key === key)) errors.push({ n, t: "unknown", x: c[0] });
    else if (times.has(key)) errors.push({ n, t: "timeTwice", x: c[0] });
    else if (c.length > 3 || from === null || to === null || (!c[1] && !c[2])) errors.push({ n, t: "time", x: c.slice(1).join("; ") });
    else if (to <= from) errors.push({ n, t: "turned", x: c[0] });
    else times.set(key, { from, to });
  });
  return errors.length ? { errors } : { times };
}
// Names that may be the same person: one letter apart. Only a question for the user.
function alike(people) {
  const near = (a, b) => { if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 3) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return /\d/.test((x[0] ?? "") + (y[0] ?? "")) ? false : x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2)); };
  const out = []; people.forEach((p, i) => people.slice(i + 1).forEach(q => { if (near(p.key, q.key)) out.push([p.name, q.name]); })); return out;
}

// opt: {start, pause: {after, min} | null, first, last (piece numbers or null), times: Map}
// The break starts after the piece with which `after` minutes of work are reached, never after the last piece.
const startOf = (opt, work) => opt.start + work + (opt.pause && work >= opt.pause.after ? opt.pause.min : 0);
function plan(D, order, opt) {
  let work = 0; const slots = order.map((j, k) => { const from = startOf(opt, work); work += D.pieces[j].min; return { j, from, to: from + D.pieces[j].min, pauseBefore: k > 0 && !!opt.pause && work - D.pieces[j].min >= opt.pause.after && work - D.pieces[j].min - D.pieces[order[k - 1]].min < opt.pause.after }; });
  const clash = [], calls = D.people.map(p => {
    const own = slots.map((s, k) => D.pieces[s.j].who.has(p.key) ? k : -1).filter(k => k >= 0), a = own[0], b = own.at(-1), t = opt.times?.get(p.key);
    if (t) for (const k of own) if (slots[k].from < t.from || slots[k].to > t.to) clash.push({ name: p.name, j: slots[k].j });
    return { ...p, come: slots[a].from, go: slots[b].to, wait: slots.slice(a, b + 1).reduce((s, x) => s + (D.pieces[x.j].who.has(p.key) ? 0 : D.pieces[x.j].min), 0), pieces: own.length };
  });
  return { order, slots, calls, clash, total: calls.reduce((s, c) => s + c.wait * c.size, 0), end: slots.at(-1).to };
}
// Exact: rest[S] = least waiting still to come once the pieces in S are finished. What was played before S does not change it.
function solve(D, opt) {
  const n = D.pieces.length, full = (1 << n) - 1, min = D.pieces.map(p => p.min), groups = new Map();
  for (const p of D.people) { let need = 0; D.pieces.forEach((q, j) => { if (q.who.has(p.key)) need |= 1 << j; }); groups.set(need, (groups.get(need) ?? 0) + p.size); }
  const needs = [...groups].filter(([m]) => m & (m - 1)), win = min.map((_, j) => { let from = 0, to = Infinity; for (const [k, t] of opt.times ?? []) if (D.pieces[j].who.has(k)) { from = Math.max(from, t.from); to = Math.min(to, t.to); } return [from, to]; });
  const work = new Int32Array(full + 1); for (let S = 1; S <= full; S++) { const j = 31 - Math.clz32(S & -S); work[S] = work[S & (S - 1)] + min[j]; }
  const rest = new Float64Array(full + 1).fill(Infinity), pick = new Int8Array(full + 1).fill(-1), off = new Float64Array(n); rest[full] = 0;
  for (let S = full - 1; S >= 0; S--) {
    let here = 0; off.fill(0);
    for (const [need, size] of needs) if (need & S && need & ~S) { here += size; for (let m = need & ~S; m; m &= m - 1) off[31 - Math.clz32(m & -m)] += size; }
    const from = startOf(opt, work[S]);
    for (let j = 0; j < n; j++) {
      const T = S | 1 << j; if (T === S || rest[T] === Infinity || from < win[j][0] || from + min[j] > win[j][1]) continue;
      if (opt.first !== null && opt.first !== undefined && (S === 0) !== (j === opt.first)) continue;
      if (opt.last !== null && opt.last !== undefined && (T === full) !== (j === opt.last)) continue;
      const c = rest[T] + min[j] * (here - off[j]); if (c < rest[S]) { rest[S] = c; pick[S] = j; } // ties: the piece entered first
    }
  }
  if (rest[0] === Infinity) return null;
  const order = []; for (let S = 0; S !== full; S |= 1 << pick[S]) order.push(pick[S]);
  return plan(D, order, opt);
}
// No order fits: whose times alone are the reason?
const blockers = (D, opt) => [...opt.times?.keys() ?? []].filter(k => { const times = new Map(opt.times); times.delete(k); return solve(D, { ...opt, times }); }).map(k => D.people.find(p => p.key === k).name);

if (typeof module !== "undefined") module.exports = { MAX, clock, readPieces, readTimes, alike, plan, solve, blockers };
