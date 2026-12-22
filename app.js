// Page. build_single.mjs joins core.js and this file.
const TEXT = {
  de: { other: 'English', title: 'ProbenFolge: Probenplan mit möglichst wenig Warten', h1: 'Wer probt wann, damit niemand unnötig wartet?', lead: 'Tragen Sie ein, wer in welcher Szene oder welchem Stück gebraucht wird. ProbenFolge findet die Reihenfolge, bei der alle zusammen am wenigsten warten.',
    demo: 'Beispiel laden', clear: 'Leeren', pieces: 'Szenen oder Stücke', piecesD: 'Eine Zeile je Stück: Titel; Minuten; Namen. Mit „alle“ sind alle genannten Personen gemeint. Eine Gruppe schreiben Sie mit Anzahl, zum Beispiel „Streicher x12“.',
    start: 'Beginn', after: 'Pause nach (Minuten Probe)', len: 'Pause dauert (Minuten)', first: 'Zuerst', last: 'Zuletzt', any: 'egal', times: 'Wer kann nicht die ganze Zeit?', timesD: 'Eine Zeile je Person: Name; ab; bis. Eine der beiden Zeiten darf fehlen, zum Beispiel „Mia; 18:30“ oder „Ben; ; 20:00“.', go: 'Reihenfolge berechnen',
    line: n => `Zeile ${n}: `, inTimes: 'Zeiten, ',
    e: { title: () => 'Der Titel fehlt.', minutes: x => x ? `„${x}“ ist keine Minutenzahl von 1 bis 600.` : 'Die Minuten fehlen.', twice: x => `„${x}“ gibt es schon. Bitte jeden Titel nur einmal verwenden.`, nobody: x => `Bei „${x}“ fehlen die Namen.`, size: x => `„${x}“: Die Anzahl muss mindestens 1 sein.`, sizes: x => `„${x}“ steht mit zwei verschiedenen Anzahlen da.`, few: () => 'Bitte mindestens zwei Stücke eintragen.', many: () => `Höchstens ${MAX} Stücke. Bitte nur eine Probe auf einmal planen.`, onlyAll: () => 'Bitte bei mindestens einem Stück einzelne Namen nennen.', unknown: x => `„${x}“ kommt in keinem Stück vor.`, timeTwice: x => `„${x}“ steht zweimal da.`, time: x => `„${x}“ kann ich nicht als Zeit lesen. Bitte so schreiben: Name; 18:30; 20:00.`, turned: x => `Bei „${x}“ liegt das Ende vor dem Anfang.`, start: () => 'Bitte einen Beginn wie 18:00 eintragen.', pause: () => 'Bitte für die Pause beide Felder ausfüllen (ganze Minuten) oder beide leer lassen.', same: () => 'Dasselbe Stück kann nicht zuerst und zuletzt kommen.' },
    alike: l => `Ist das dieselbe Person? ${l}. Dann schreiben Sie den Namen bitte überall gleich.`,
    big: m => `So warten alle zusammen ${m}.`, none: 'So wartet niemand zwischen seinen Stücken.', min: n => `${n} ${n === 1 ? 'Minute' : 'Minuten'}`, hours: n => `${n} ${n === 1 ? 'Stunde' : 'Stunden'}`, best: m => `Weniger als ${m} geht mit diesen Angaben nicht.`, bestIs: m => `Mit Ihren Angaben sind mindestens ${m} nötig.`, typed: m => `In der eingetragenen Reihenfolge wären es ${m}.`, typedBad: 'Die eingetragene Reihenfolge passt nicht zu Ihren Angaben (Zeiten, „Zuerst“ oder „Zuletzt“).', ends: 'Diese Reihenfolge hält „Zuerst“ oder „Zuletzt“ nicht ein.', typedIs: 'Das ist die eingetragene Reihenfolge.',
    clash: l => `Diese Reihenfolge passt nicht zu den Zeiten von ${l}.`, noWay: 'Mit diesen Zeiten gibt es keine passende Reihenfolge.', cause: l => `Es ginge, wenn eine dieser Personen mehr Zeit hätte: ${l}.`, noCause: 'Es liegt nicht an einer Person allein. Prüfen Sie Beginn, Pause, „Zuerst“ und „Zuletzt“ und die Zeiten.', check: 'Prüfen Sie auch „Zuerst“, „Zuletzt“, Beginn und Pause.',
    order: 'Ablauf', pause: 'Pause', end: 'Ende', up: x => `${x} nach oben`, down: x => `${x} nach unten`, toBest: 'Beste Reihenfolge', toTyped: 'Wie eingetragen', people: 'Wer kommt wann?', cols: ['Person', 'Kommt', 'Geht', 'Wartet', 'Verlauf'], legend: ['probt', 'wartet'], copy: 'Als Text kopieren', copied: 'Kopiert.', noCopy: 'Kopieren ging nicht. Bitte den Text im Feld markieren.', print: 'Drucken', text: (n, a, b) => `${n}: ${a} bis ${b}`,
    factsH: 'Gut zu wissen', facts: ['Gerechnet wird die Wartezeit zwischen dem ersten und dem letzten eigenen Stück. Pausen zählen nicht als Warten.', 'Eine Gruppe wie „Streicher x12“ zählt mit jeder Person. Eine Viertelstunde Warten sind dann drei Stunden.', 'Ob eine Reihenfolge künstlerisch sinnvoll ist, weiß ProbenFolge nicht. Verschieben Sie die Stücke mit den Pfeilen, die Wartezeit wird neu berechnet.', 'Umbau, Verspätungen und Anfahrt sind nicht enthalten. Planen Sie dafür Minuten ein.', 'Gibt es mehrere beste Lösungen, zeigt ProbenFolge eine davon.', 'Ihre Eingaben bleiben auf diesem Gerät. Es wird nichts gesendet oder gespeichert. Rollennamen reichen aus.', 'ProbenFolge ist mit erfundenen Proben geprüft, aber noch bei keiner echten.'] },
  en: { other: 'Deutsch', title: 'ProbenFolge: a rehearsal schedule with as little waiting as possible', h1: 'Who rehearses when, so that nobody waits for nothing?', lead: 'Enter who is needed in which scene or piece. ProbenFolge finds the order in which everybody together waits least.',
    demo: 'Load an example', clear: 'Clear', pieces: 'Scenes or pieces', piecesD: 'One line each: title; minutes; names. “all” means everyone you have named. Write a group with its size, for example “Strings x12”.',
    start: 'Start', after: 'Break after (minutes of rehearsal)', len: 'Break lasts (minutes)', first: 'First', last: 'Last', any: 'any', times: 'Who cannot be there the whole time?', timesD: 'One line per person: name; from; to. One of the two may be missing, for example “Mia; 18:30” or “Ben; ; 20:00”.', go: 'Find the order',
    line: n => `Line ${n}: `, inTimes: 'Times, ',
    e: { title: () => 'The title is missing.', minutes: x => x ? `“${x}” is not a number of minutes from 1 to 600.` : 'The minutes are missing.', twice: x => `“${x}” is already there. Please use each title once.`, nobody: x => `“${x}” has no names.`, size: x => `“${x}”: the size must be at least 1.`, sizes: x => `“${x}” appears with two different sizes.`, few: () => 'Please enter at least two pieces.', many: () => `At most ${MAX} pieces. Please plan one rehearsal at a time.`, onlyAll: () => 'Please name people in at least one piece.', unknown: x => `“${x}” is in none of the pieces.`, timeTwice: x => `“${x}” is there twice.`, time: x => `I cannot read “${x}” as a time. Please write: name; 18:30; 20:00.`, turned: x => `For “${x}” the end is before the beginning.`, start: () => 'Please enter a start such as 18:00.', pause: () => 'Please fill in both break fields (whole minutes) or leave both empty.', same: () => 'The same piece cannot be first and last.' },
    alike: l => `Is this the same person? ${l}. If so, please spell the name the same way everywhere.`,
    big: m => `In this order everybody together waits ${m}.`, none: 'In this order nobody waits between their pieces.', min: n => `${n} ${n === 1 ? 'minute' : 'minutes'}`, hours: n => `${n} ${n === 1 ? 'hour' : 'hours'}`, best: m => `Less than ${m} is not possible with these entries.`, bestIs: m => `With your entries the least possible is ${m}.`, typed: m => `In the order you typed it would be ${m}.`, typedBad: 'The order you typed does not fit your entries (times, “First” or “Last”).', ends: 'This order does not keep to “First” or “Last”.', typedIs: 'This is the order you typed.',
    clash: l => `This order does not fit the times of ${l}.`, noWay: 'No order fits these times.', cause: l => `It would work if one of these people had more time: ${l}.`, noCause: 'It is not down to one person alone. Check start, break, “First”, “Last” and the times.', check: 'Also check “First”, “Last”, start and break.',
    order: 'Running order', pause: 'Break', end: 'End', up: x => `Move ${x} up`, down: x => `Move ${x} down`, toBest: 'Best order', toTyped: 'As typed', people: 'Who comes when?', cols: ['Person', 'Comes', 'Leaves', 'Waits', 'Course'], legend: ['rehearses', 'waits'], copy: 'Copy as text', copied: 'Copied.', noCopy: 'Copying did not work. Please select the text in the box.', print: 'Print', text: (n, a, b) => `${n}: ${a} to ${b}`,
    factsH: 'Good to know', facts: ['What counts is the waiting between a person’s first and last own piece. Breaks do not count as waiting.', 'A group such as “Strings x12” counts with every person. A quarter of an hour of waiting is then three hours.', 'ProbenFolge does not know whether an order makes artistic sense. Move pieces with the arrows and the waiting is calculated again.', 'Changing the set, delays and travel are not included. Add minutes for them.', 'If there are several best solutions, ProbenFolge shows one of them.', 'What you enter stays on this device. Nothing is sent or saved. Role names are enough.', 'ProbenFolge has been checked with made-up rehearsals, but not yet at a real one.'] },
};
const DEMO = {
  de: ['Szene 1 Markt; 20; Romeo, Benvolio, Tybalt, Wache\nSzene 2 Ball; 30; alle\nSzene 3 Balkon; 25; Julia, Romeo\nSzene 4 Pater; 15; Romeo, Pater\nSzene 5 Amme; 15; Julia, Amme\nSzene 6 Duell; 25; Romeo, Mercutio, Tybalt, Benvolio\nSzene 7 Gift; 20; Julia, Pater\nSzene 8 Eltern; 15; Julia, Amme, Capulet', 'Capulet; 18:15'],
  en: ['Scene 1 Market; 20; Romeo, Benvolio, Tybalt, Watch\nScene 2 Ball; 30; all\nScene 3 Balcony; 25; Juliet, Romeo\nScene 4 Friar; 15; Romeo, Friar\nScene 5 Nurse; 15; Juliet, Nurse\nScene 6 Duel; 25; Romeo, Mercutio, Tybalt, Benvolio\nScene 7 Poison; 20; Juliet, Friar\nScene 8 Parents; 15; Juliet, Nurse, Capulet', 'Capulet; 18:15'],
};
const $ = q => document.querySelector(q), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
let lang = (navigator.language || 'de').startsWith('de') ? 'de' : 'en', W = TEXT[lang], now = null;
const time = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const span = m => m < 90 ? W.min(m) : W.hours(Math.floor(m / 60)) + (m % 60 ? ' ' + W.min(m % 60) : '');

function words() {
  W = TEXT[lang]; document.documentElement.lang = lang; document.title = W.title; $('#lang').textContent = W.other;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = W[e.dataset.t];
  $('#facts').innerHTML = W.facts.map(f => `<li>${f}</li>`).join(''); ends();
}
// The lists "first" and "last" follow the titles that are typed.
function ends() {
  const titles = $('#pieces').value.split(/\r\n|\r|\n/).map(l => l.split(l.includes('\t') ? '\t' : ';')[0].trim()).filter(Boolean).slice(0, 40);
  for (const id of ['first', 'last']) { const old = $('#' + id).value; $('#' + id).innerHTML = `<option value="">${W.any}</option>` + titles.map(t => `<option value="${esc(t)}"${t === old ? ' selected' : ''}>${esc(t)}</option>`).join(''); }
}
const drop = () => { now = null; $('#result').innerHTML = ''; };
function calc() {
  drop();
  const errs = [], D = readPieces($('#pieces').value), start = clock($('#start').value), num = id => { const v = $(id).value.trim(); return v === '' ? null : /^\d{1,3}$/.test(v) && +v > 0 ? +v : NaN; }, a = num('#after'), b = num('#len');
  for (const e of D.errors ?? []) errs.push((e.n ? W.line(e.n) : '') + W.e[e.t](e.x));
  if (start === null) errs.push(W.e.start());
  if ((a === null) !== (b === null) || Number.isNaN(a) || Number.isNaN(b)) errs.push(W.e.pause());
  const T = D.errors || start === null ? { times: new Map() } : readTimes($('#times').value, D.people, start); for (const e of T.errors ?? []) errs.push(W.inTimes + W.line(e.n) + W.e[e.t](e.x));
  const at = id => { const v = $(id).value; return v && !D.errors ? D.pieces.findIndex(p => p.title === v) : null; }, first = at('#first'), last = at('#last');
  if (first !== null && first === last) errs.push(W.e.same());
  if (errs.length) { $('#result').innerHTML = `<div class="card" role="alert">${errs.slice(0, 8).map(e => `<p class="bad">${esc(e)}</p>`).join('')}</div>`; return; }
  const opt = { start, pause: a ? { after: a, min: b } : null, first, last, times: T.times }, best = solve(D, opt), typed = plan(D, D.pieces.map((_, i) => i), opt);
  if (!best) {
    const l = blockers(D, opt); $('#result').innerHTML = `<div class="card" role="alert"><p class="big">${W.noWay}</p><p>${l.length ? esc(W.cause(l.join(', '))) + ' ' + W.check : W.noCause}</p></div>`; return;
  }
  now = { D, opt, best, typed, order: best.order }; draw();
}
function draw(focus) {
  const { D, opt, best, typed, order } = now, r = plan(D, order, opt), same = (x, y) => x.join() === y.join(), names = [...new Set(r.clash.map(c => c.name))], t0 = opt.start, all = r.end - t0, warn = alike(D.people);
  const pct = m => (100 * m / all).toFixed(2) + '%', kept = o => (opt.first === null || o[0] === opt.first) && (opt.last === null || o.at(-1) === opt.last), fits = !typed.clash.length && kept(typed.order), good = !r.clash.length && kept(order);
  const compare = [r.clash.length ? `<span class="bad">${esc(W.clash(names.join(', ')))}</span>` : '', kept(order) ? '' : `<span class="bad">${W.ends}</span>`, good && r.total === best.total ? (best.total ? W.best(span(best.total)) : '') : W.bestIs(span(best.total)), same(order, typed.order) ? W.typedIs : fits ? W.typed(span(typed.total)) : W.typedBad].filter(Boolean).join(' ');
  const people = [...r.calls].sort((x, y) => x.come - y.come || x.go - y.go || x.name.localeCompare(y.name, lang)), label = c => c.sized ? `${c.name} (${c.size})` : c.name;
  const bar = c => r.slots.filter(s => s.from >= c.come && s.to <= c.go).map(s => `<i class="${D.pieces[s.j].who.has(c.key) ? 'on' : 'off'}" style="left:${pct(s.from - t0)};width:${pct(s.to - s.from)}"></i>`).join('');
  $('#result').innerHTML = `<div class="card">${warn.length ? `<p class="bad">${esc(W.alike(warn.slice(0, 4).map(([x, y]) => `${x} / ${y}`).join(', ')))}</p>` : ''}<p class="big" id="sum">${r.total ? W.big(span(r.total)) : W.none}</p><p id="compare">${compare}</p></div>
  <div class="card"><h2>${W.order}</h2><ol class="order">${r.slots.map((s, k) => `${s.pauseBefore ? `<li class="break"><b>${time(s.from - opt.pause.min)}</b><span>${W.pause}</span></li>` : ''}<li><b>${time(s.from)}</b><span>${esc(D.pieces[s.j].title)}<small>${W.min(D.pieces[s.j].min)}</small></span><span class="moves noprint"><button type="button" data-move="${k}" data-by="-1" aria-label="${esc(W.up(D.pieces[s.j].title))}"${k ? '' : ' disabled'}>↑</button><button type="button" data-move="${k}" data-by="1" aria-label="${esc(W.down(D.pieces[s.j].title))}"${k < order.length - 1 ? '' : ' disabled'}>↓</button></span></li>`).join('')}<li><b>${time(r.end)}</b><span>${W.end}</span></li></ol>
    <div class="row noprint"><button type="button" class="link" data-to="best"${same(order, best.order) ? ' disabled' : ''}>${W.toBest}</button><button type="button" class="link" data-to="typed"${same(order, typed.order) ? ' disabled' : ''}>${W.toTyped}</button></div></div>
  <div class="card long"><h2>${W.people}</h2><div class="scroll" tabindex="0" role="region" aria-label="${W.people}"><table id="calls"><thead><tr>${W.cols.map((h, i) => `<th${i === 3 ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${people.map(c => `<tr><td>${esc(label(c))}</td><td>${time(c.come)}</td><td>${time(c.go)}</td><td class="n">${c.wait ? c.wait + ' min' : ''}</td><td><div class="bar" aria-hidden="true">${bar(c)}</div></td></tr>`).join('')}</tbody></table></div>
    <ul class="legend"><li><i class="on"></i>${W.legend[0]}</li><li><i class="off"></i>${W.legend[1]}</li></ul>
    <div class="row noprint"><button type="button" class="btn" data-out="copy">${W.copy}</button><button type="button" class="btn ghost" data-out="print">${W.print}</button><span id="said" role="status"></span></div><textarea id="plain" rows="6" readonly hidden aria-label="${W.copy}"></textarea></div>`;
  now.text = [...r.slots.map(s => `${s.pauseBefore ? `${time(s.from - opt.pause.min)} ${W.pause}\n` : ''}${time(s.from)} ${D.pieces[s.j].title}`), `${time(r.end)} ${W.end}`, '', ...people.map(c => W.text(label(c), time(c.come), time(c.go)))].join('\n');
  if (focus) ($(focus + ':not(:disabled)') ?? $('.moves button:not(:disabled)'))?.focus();
}
function demo() { $('#pieces').value = DEMO[lang][0]; $('#times').value = DEMO[lang][1]; $('#start').value = '18:00'; $('#after').value = '80'; $('#len').value = '15'; ends(); $('#first').value = ''; $('#last').value = ''; calc(); }

$('#lang').onclick = () => { lang = lang === 'de' ? 'en' : 'de'; const again = now; words(); if (again) draw(); else drop(); };
$('#demo').onclick = demo;
$('#clear').onclick = () => { for (const id of ['pieces', 'times', 'after', 'len']) $('#' + id).value = ''; $('#start').value = '18:00'; ends(); drop(); };
$('#form').addEventListener('submit', e => { e.preventDefault(); calc(); });
$('#form').addEventListener('input', e => { if (e.target.id === 'pieces') ends(); drop(); }); // no old plan next to new entries
$('#result').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !now) return;
  if (b.dataset.move) { const k = +b.dataset.move, to = k + +b.dataset.by, o = [...now.order]; [o[k], o[to]] = [o[to], o[k]]; now.order = o; draw(`[data-move="${to}"][data-by="${b.dataset.by}"]`); }
  else if (b.dataset.to) { now.order = now[b.dataset.to].order; draw('[data-to]'); }
  else if (b.dataset.out === 'print') print();
  else if (b.dataset.out === 'copy') { try { await navigator.clipboard.writeText(now.text); $('#said').textContent = W.copied; } catch { const t = $('#plain'); t.hidden = false; t.value = now.text; t.select(); $('#said').textContent = W.noCopy; } }
});
words();
