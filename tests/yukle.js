// "Uygulamayı yükle": düğme, manifest, çevrimdışı açılış. node tests/yukle.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const KOK = path.resolve(__dirname, '..');
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
let hata = 0; const bak = (ok, ad) => { console.log((ok ? 'GEÇTİ ' : 'KALDI ') + ad); if (!ok) hata++; };
const sunucu = http.createServer((q, r) => {
  let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html';
  try { const d = fs.readFileSync(path.join(KOK, p)); r.setHeader('content-type', TIP[path.extname(p)] || 'text/plain'); r.end(d); }
  catch (e) { r.statusCode = 404; r.end(); }
}).listen(0, async () => {
  const u = `http://localhost:${sunucu.address().port}/src/Yazim-ve-Cozum-Atolyesi.html`;
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 800 } });
  await c.route(/fonts\./, x => x.abort());
  const p = await c.newPage(), E = []; p.on('pageerror', e => E.push(e.message));
  await p.goto(u); await p.evaluate(() => navigator.serviceWorker.ready);
  bak(await p.isVisible('#installbtn'), 'düğme görünür');
  bak(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '390 px: yatay taşma yok');
  const s = await c.newCDPSession(p);
  const m = await s.send('Page.getAppManifest');
  bak(m.url.endsWith('/manifest.webmanifest') && m.errors.length === 0, 'manifest okunuyor ' + JSON.stringify(m.errors));
  await p.screenshot({ path: process.argv[2] || '/dev/null', type: 'png' });
  await p.click('#installbtn');
  bak(!(await p.getAttribute('#toast', 'hidden') === ''), 'tıklayınca yönlendirme çıkar');
  await p.reload(); await c.setOffline(true); await p.reload();
  bak(/Atölyesi/.test(await p.title()) && await p.isVisible('#installbtn'), 'internet yokken açılır');
  const f = await b.newPage(); await f.goto('file://' + KOK + '/src/Yazim-ve-Cozum-Atolyesi.html');
  bak(!(await f.isVisible('#installbtn')), 'indirilen dosyada düğme gizli');
  bak(E.length === 0, 'sayfa hatası yok ' + E.join('|'));
  await b.close(); sunucu.close(); process.exit(hata ? 1 : 0);
});
