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
  // hedef kelime: her alt türün kendi sayısı olmalı; kurmacada yaşa göre artmalı
  const hk = await p.evaluate(() => {
    const k = [];
    for (const g of GENRES) {
      if (g.hikaye) continue;
      for (const t of g.tur) if (!RAPOR_SAB[t] && !(HEDEF[g.id] || {})[t]) k.push(`${g.id}/${t}: hedef yok`);
    }
    for (const id of ['Hikâye ve roman', 'Çocuk kitabı']) {
      const y = (id === 'Çocuk kitabı' ? YASLAR_COCUK : YASLAR).slice(0, -1).map(a => hedefOner({ kitapTuru: id, okurYas: a, tur: '' }));
      if (y.some((v, i) => i && v <= y[i - 1])) k.push(id + ': yaşla artmıyor ' + y);
    }
    return k;
  });
  hk.forEach(x => console.log('KALDI', x)); hata += hk.length;
  // ekrandan: tür, alt tür, yaş değişimi; elle yazılan sayı yaş değişince korunur
  const w = () => p.evaluate(() => P.hedefKelime);
  const git = async id => p.evaluate(id => { document.querySelector(`[data-act=tur-set][data-v="${id}"]`).click(); tab = 'fikir'; LV.fikir = 'butun'; render(); }, id);
  const olc = [];
  await p.evaluate(() => document.querySelector('[data-act=proj-new]').click());
  await git('Mektup, dilekçe ve başvuru'); olc.push(await w());
  await git('Hikâye ve roman'); olc.push(await w());
  await git('Çocuk kitabı'); await p.selectOption('#f_okurYas', { index: 0 }); olc.push(await w());
  await p.fill('#f_hedefKelime', '333'); await p.selectOption('#f_okurYas', { index: 3 }); olc.push(await w());
  console.log('hedef (dilekçe, hikâye, 0–2 yaş, elle):', olc.join(' | '));
  if (olc.join() !== '150,550,50,333') hata++;
  console.log(`tür uygunluk sorunu: ${sonuc.length}, sayfa hatası: ${E.length}`, E.slice(0, 3));
  await b.close();
  process.exit(sonuc.length || E.length || hata ? 1 : 0);
})();
