# Yazım ve Çözüm Atölyesi

Tek dosyalık, çerçevesiz uygulama: `src/Yazim-ve-Cozum-Atolyesi.html`. Arayüz Türkçe.

## Kurallar
- Kullanıcıyla Türkçe, kısa ve dürüst konuş: neyin test edildiğini ve neyin denenmediğini söyle.
- localStorage anahtarlarını (`hikaye-atolyesi-*`) değiştirme.
- Betik içine `<body`, `<html`, `<!doctype`, `</style>`, `</title>`, `</body>` gibi düz etiket dizeleri yazma.
- Her değişiklikten önce yedek al (commit), sonra tarayıcıda test et.
- Yeni veri alanı eklerken `norm()` içinde varsayılan ver.
- Bu depo herkese açık: kişisel bilgi ve öğrenci adı koyma.

## Test
    node tests/disa-aktarma.js
    node tests/sekmeler.js
    node tests/yukle.js
    node tests/turler.js
