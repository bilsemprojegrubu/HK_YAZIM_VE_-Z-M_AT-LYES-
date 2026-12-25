// Tüm yazı türlerinde sekme sırası ve her sekmenin hatasız açılması: node tests/sekmeler.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await page.route(/^https?:/, r => r.abort());
  const hatalar = [];
  page.on('pageerror', e => hatalar.push(e.message));
  await page.goto('file://' + path.resolve(__dirname, '../src/Yazim-ve-Cozum-Atolyesi.html'));
  const turler = await page.evaluate(() => GENRES.map(g => g.id));
  const beklenen = ['coz','fikir','tema','karakter','kurgu','mekan','betimle','gorsel','yaz','onsoz','kitap'];
  let kotu = 0;
  for (const t of turler) {
    const ids = await page.evaluate(t => {
      document.querySelector(`[data-act=tur-set][data-v="${t}"]`)?.click();
      P.tur = t; render(); return visTabs().map(x => x[0]);
    }, t);
    const sirali = beklenen.filter(x => ids.includes(x));
    if (ids.join() !== sirali.join()) { kotu++; console.log('SIRA', t, ids.join()); }
    for (const id of ids) await page.evaluate(id => { tab = id; render(); }, id);
    if (t === turler[0]) console.log(t, ids.join(' > '));
  }
  console.log(`${turler.length} tür, sıra hatası: ${kotu}, sayfa hatası: ${hatalar.length}`, hatalar.slice(0, 3));
  await browser.close();
  process.exit(kotu || hatalar.length ? 1 : 0);
})();
