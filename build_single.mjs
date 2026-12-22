import fs from 'node:fs'; // Builds release/ProbenFolge.html: one file, no request possible.
let h = fs.readFileSync('index.html', 'utf8');
const bare = f => fs.readFileSync(f, 'utf8').replace(/^if \(typeof module.*\r?\n?/gm, ''), js = `${bare('core.js')}\n${bare('app.js')}`;
new Function(js.replace(/\basync /g, '').replace(/\bawait /g, '')); // stops on names used twice
const put = (a, b) => { if (h.split(a).length !== 2) throw Error('not found: ' + a); h = h.replace(a, () => b); };
put('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'">`);
put('<link rel="stylesheet" href="style.css">', `<style>${fs.readFileSync('style.css', 'utf8')}</style>`);
put('<script type="module" src="app.js"></script>', `<script type="module">\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`);
fs.mkdirSync('release', { recursive: true }); fs.writeFileSync('release/ProbenFolge.html', h); console.log(h.length);
