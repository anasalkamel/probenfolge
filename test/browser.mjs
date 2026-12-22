// The built file offline in Edge, desktop and phone. Usage: node test/browser.mjs <folder for pictures>
import path from 'node:path'; import { pathToFileURL } from 'node:url';
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core');
const dir = process.argv[2] ?? 'test', url = pathToFileURL(path.resolve('release/ProbenFolge.html')).href, b = await chromium.launch({ channel: 'msedge' });
let ok = 0, bad = 0; const t = (n, a, e = true) => { JSON.stringify(a) === JSON.stringify(e) ? ok++ : (bad++, console.log('FAIL', n, JSON.stringify(a), 'expected', JSON.stringify(e))); };
for (const [name, w, h, locale] of [['desk', 1240, 900, 'en-GB'], ['phone', 390, 844, 'de-DE']]) {
  const de = locale === 'de-DE', c = await b.newContext({ offline: true, viewport: { width: w, height: h }, locale, colorScheme: de ? 'dark' : 'light' }), p = await c.newPage(), err = [], req = [];
  p.setDefaultTimeout(5000); p.on('pageerror', e => err.push(String(e))); p.on('console', m => m.type() === 'error' && err.push(m.text())); p.on('request', r => /^(http|ws)/.test(r.url()) && req.push(r.url()));
  const over = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth), fill = async o => { for (const k in o) await p.fill('#' + k, o[k]); await p.click('#go'); }, errors = () => p.locator('#result .bad').allInnerTexts(), titles = () => p.locator('.order li:not(.break) span:nth-child(2)').evaluateAll(l => l.map(e => e.firstChild.textContent)), odd = async () => /undefined|NaN|\[object|null/.test(await p.innerText('body'));
  await p.goto(url); t(name + ' start', [await p.getAttribute('html', 'lang'), await over(), await odd()], [locale.slice(0, 2), false, false]);
  await p.click('#go'); t(name + ' empty form', (await errors()).length, 1);
  await p.click('#demo'); const best = await p.innerText('#sum'), order = await titles(); await p.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
  t(name + ' demo', [order.length, await p.locator('.break').count(), await p.locator('#calls tbody tr').count() >= 9, (await p.innerText('#compare')).includes(de ? 'geht mit diesen Angaben nicht' : 'is not possible'), await over(), await odd()], [9, 1, true, true, false, false]); console.log(name, best, '|', await p.innerText('#compare'));
  // moving, and back
  await p.locator('[data-move="0"][data-by="1"]').click(); t(name + ' moved', [(await titles())[1], await p.evaluate(() => document.activeElement.dataset.move)], [order[0], '1']);
  await p.click('[data-to=best]'); t(name + ' back to best', [await titles(), await p.innerText('#sum')], [order, best]);
  await p.click('[data-to=typed]'); t(name + ' as typed', [(await titles())[0].slice(-7), await p.locator('#compare .bad').count()], [de ? '1 Markt' : ' Market', 0]);
  await p.locator('[data-move="1"][data-by="-1"]').click(); t(name + ' a move against somebody\'s time is said', (await p.locator('#compare .bad').innerText()).includes('Capulet')); await p.click('[data-to=best]'); t(name + ' sentences', /\.\./.test(await p.innerText('#result')), false);
  await p.click('#lang'); t(name + ' language keeps the plan', [(await titles()).slice(0, -1), await odd()], [order.slice(0, -1), false]); await p.click('#lang');
  // copying: either copied or shown for selection
  await p.click('[data-out=copy]'); await p.waitForTimeout(200); t(name + ' copy says something', (await p.innerText('#said')).length > 4);
  // old plan disappears as soon as something is typed
  await p.fill('#start', '19:00'); t(name + ' old plan gone', await p.locator('#result *').count(), 0);
  await p.click('#clear');
  await fill({ pieces: 'A;10;Mia\nB;20;Ben\nC;5;Mia' }); t(name + ' nobody waits', [await p.innerText('#sum'), await titles()], [de ? 'So wartet niemand zwischen seinen Stücken.' : 'In this order nobody waits between their pieces.', ['A', 'C', 'B', de ? 'Ende' : 'End']]);
  await p.selectOption('#first', 'A'); await p.selectOption('#last', 'C'); await p.click('#go'); t(name + ' first and last', [await p.innerText('#sum'), (await titles()).slice(0, 3)], [de ? 'So warten alle zusammen 20 Minuten.' : 'In this order everybody together waits 20 minutes.', ['A', 'B', 'C']]);
  await p.locator('[data-move="2"][data-by="-1"]').click(); // the pinned last piece moved forward: nobody waits, but the wish is broken
  const c1 = await p.innerText('#compare'); t(name + ' a broken wish is said, a lower figure is not called impossible', [await p.innerText('#sum') === (de ? 'So wartet niemand zwischen seinen St\u00fccken.' : 'In this order nobody waits between their pieces.'), c1.includes(de ? 'Zuletzt' : 'Last'), c1.includes(de ? 'Mit Ihren Angaben' : 'With your entries'), /Weniger als|Less than/.test(c1)], [true, true, true, false]);
  await p.selectOption('#last', 'A'); await p.click('#go'); t(name + ' same first and last', (await errors()).length, 1); await p.selectOption('#first', ''); await p.selectOption('#last', '');
  await fill({ times: 'Mia;;18:05' }); t(name + ' no way', [(await p.innerText('#result')).includes('Mia'), await p.locator('.order').count()], [true, 0]);
  await fill({ times: 'Eva;19' }); t(name + ' unknown person', (await errors())[0].includes('Eva')); await fill({ times: '' });
  await fill({ after: '10' }); t(name + ' half a break', (await errors()).length, 1); await fill({ len: '15' }); t(name + ' break', await p.locator('.break').count(), 1);
  await fill({ pieces: 'A;10;<img src=x onerror=alert(1)>\n<b>B</b>;20;Julia\nC;5;Juila' }); t(name + ' text stays text, similar names asked', [await p.locator('#result img, #result .order b b').count(), (await errors())[0].includes('Julia / Juila')], [0, true]);
  await fill({ pieces: 'A  x;10;Mia\nB;20;Ben\nC;5;Mia' }); await p.selectOption('#first', { index: 1 }); await p.click('#go'); t(name + ' title with two spaces can be first', await p.locator('.order').count(), 1);
  await fill({ pieces: 'A; 1\t10\tMia\nB\t20\tBen' }); await p.selectOption('#first', { index: 1 }); await p.click('#go'); t(name + ' title with a semicolon in pasted cells', await p.locator('.order').count(), 1); await p.selectOption('#first', '');
  await fill({ pieces: 'A;10;Mia\nB;zehn;Ben\n;5;Mia' }); t(name + ' every bad line named, no plan', [(await errors()).length, await p.locator('.order').count()], [2, 0]);
  if (!de) { await p.click('#demo'); await p.emulateMedia({ media: 'print' }); t('print shows the plan only', [await p.isVisible('.order'), await p.isVisible('#form'), await p.isVisible('.moves')], [true, false, false]); await p.pdf({ path: `${dir}/print.pdf`, format: 'A4' }); await p.emulateMedia({ media: null }); }
  t(name + ' no error, no request', [err, req], [[], []]); await c.close();
}
await b.close(); console.log(ok, 'ok', bad, 'failed'); process.exit(bad ? 1 : 0);
