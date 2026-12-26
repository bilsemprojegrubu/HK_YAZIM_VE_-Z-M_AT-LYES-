// Her yazı türünün (ve alt türünün) istem ve ekranlarının türe uygunluğu: node tests/turler.js
const { chromium } = require('playwright');
const path = require('path');
let hata = 0;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.route(/^https?:/, r => r.abort());
  const E = []; p.on('pageerror', e => E.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../src/Yazim-ve-Cozum-Atolyesi.html'));
  const sonuc = await p.evaluate(() => {
    const kotu = [];
    for (const g of GENRES) {
      document.querySelector(`[data-act=tur-set][data-v="${g.id}"]`).click();
      for (const alt of g.tur) {
        P = norm({ id: 't', ad: 'Deneme', kitapTuru: g.id, tur: alt, sablon: !!g.hikaye && g.id === 'Hikâye ve roman', hikayeler: [{ id: 'h', baslik: 'Bir', sahneler: [{ baslik: 'a', ozet: 'b' }], metin: 'x' }] });
        turUyum(P); store.projects = [P]; store.active = 't'; selStory = 'h';
        const s = P.hikayeler[0];
        const istem = [promptAll(s), promptNext(s), promptCont(s), promptEdit(s, 'x'), jsonHead()].join('\n');
        if (!g.hikaye) {
          for (const k of ['HİKÂYE DOSYASI', 'bilim macerası', 'Deney ve veri', 'bilge karakter', 'Evde Yap:', 'ÖNCEKİ HİKÂYELER', 'Şablon akışı', 'Hikâyede yer', 'Bu hikâyenin'])
            if (istem.includes(k)) kotu.push(`${g.id}/${alt}: istemde "${k}"`);
          if (!ANLATICI_G.has(g.id) && /Anlatıcı:|Zaman kipi:/.test(istem)) kotu.push(`${g.id}: anlatıcı/kip`);
        }
        for (const [t] of visTabs()) for (const lv of ['butun', 'hikaye']) {
          tab = t; if (t in LV) LV[t] = lv; render();
          const m = document.getElementById('main');
          const metin = m.innerText + [...m.querySelectorAll('[placeholder]')].map(x => x.placeholder).join(' ');
          if (!g.hikaye) for (const k of ['Şablon bölümleri', 'Evde Yap', 'Şablondaki gibi', 'Mert’in repliklerini', 'etkinlikleri ekle'])
            if (metin.includes(k)) kotu.push(`${g.id}: ${t}/${lv} ekranda "${k}"`);
        }
      }
    }
    return [...new Set(kotu)];
  });
  sonuc.slice(0, 30).forEach(x => console.log('KALDI', x));
  const ozel = await p.evaluate(() => {
    const dene = (tur, alt) => { P = norm({ id: 'x', kitapTuru: tur, tur: alt, sablon: false }); return formatSpec(norm({ hikayeler: [{}] }).hikayeler[0] || { bolumler: {} }); };
    return [dene('Mektup, dilekçe ve başvuru', 'Özgeçmiş (CV)'), dene('Mektup, dilekçe ve başvuru', 'Dilekçe'), dene('Şiir ve derleme', 'Haiku / kısa şiir')];
  });
  console.log(ozel.join('\n'));
  // ekrandan alt tür değişimi
  await p.evaluate(() => { document.querySelector('[data-act=tur-set][data-v="Mektup, dilekçe ve başvuru"]').click(); tab = 'fikir'; LV.fikir = 'butun'; render(); });
  await p.selectOption('#f_tur', 'E-posta');
  const d = await p.evaluate(() => [P.tur, P.hedefKelime, P.ton]);
  console.log('seçim:', d.join(' | '));
  if (d[0] !== 'E-posta' || d[1] !== 120) hata++;
  console.log(`tür uygunluk sorunu: ${sonuc.length}, sayfa hatası: ${E.length}`, E.slice(0, 3));
  await b.close();
  process.exit(sonuc.length || E.length || hata ? 1 : 0);
})();
