// claude.ai dışında (dosyadan açılınca) dışa aktarma testi: node tests/disa-aktarma.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const URL_ = 'file://' + path.resolve(__dirname, '../src/Yazim-ve-Cozum-Atolyesi.html');
let hata = 0;
const bak = (ok, ad) => { console.log((ok ? 'GEÇTİ ' : 'KALDI ') + ad); if (!ok) hata++; };

async function ac(browser, { picker = true, init } = {}) {
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 390, height: 800 } });
  await ctx.route(/^https?:/, r => r.abort());
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  if (!picker) await page.addInitScript(() => { delete window.showSaveFilePicker; });
  if (init) await page.addInitScript(init);
  await page.goto(URL_);
  return page;
}

(async () => {
  // POSIX yerelinde Chromium Türkçe dosya adını "download" yapar; UTF-8 gerekir
  const browser = await chromium.launch({ env: { ...process.env, LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8' } });
  let page = await ac(browser, { picker: false });
  const tikla = act => page.evaluate(a => {
    const b = document.createElement('button'); b.dataset.act = a; document.body.appendChild(b); b.click(); b.remove();
  }, act);
  const imza = { 'exp-docx': 'PK', 'exp-pdf': '%PDF', 'exp-md': null, 'exp-html': '<', 'exp-txt': null, 'exp-json': '{', 'file-save': 'PK' };
  for (const [act, bas] of Object.entries(imza)) {
    try {
      const [d] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), tikla(act)]);
      const veri = fs.readFileSync(await d.path());
      bak(veri.length > 20 && /\.(docx|pdf|md|html|txt|json)$/.test(d.suggestedFilename()) && (!bas || veri.toString('utf8', 0, bas.length) === bas), `${act}: ${d.suggestedFilename()} (${veri.length} bayt)`);
    } catch (e) { bak(false, act + ': indirme başlamadı'); }
  }
  bak(page.errors.length === 0, 'sayfa hatası yok ' + page.errors.join(' | '));

  // claude.ai içinde downloads yeteneği yoksa: "indirildi" denmemeli
  page = await ac(browser, { picker: false, init: () => { window.claude = { use: async () => null }; } });
  let indi = false; page.on('download', () => { indi = true; });
  await tikla('exp-md'); await page.waitForTimeout(800);
  bak(!indi && /kullanılamıyor/.test(await page.textContent('#toast')), 'claude.ai içinde yetenek yoksa uyarı verir');

  // claude.ai içinde downloads yeteneği varsa: o kullanılır
  page = await ac(browser, { picker: false, init: () => { window.kayit = []; window.claude = { use: async n => n === 'downloads' ? { save: async o => window.kayit.push(o.filename) } : null }; } });
  await page.waitForTimeout(300); await tikla('exp-md'); await page.waitForTimeout(500);
  bak((await page.evaluate(() => window.kayit.length)) === 1, 'claude.ai indirme yolu aynen çalışır');

  await browser.close();
  process.exit(hata ? 1 : 0);
})();
