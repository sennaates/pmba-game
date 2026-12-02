# Proje Masası · Ofis Simülasyonu

Proje yöneticisi ve iş analisti rolünü oynadığın, tarayıcıda çalışan bir ofis simülasyonu. Kurgusal Ağyolu Teknoloji'de, Anadolu Lojistik'in 45 deposunu MPLS'ten SD-WAN'a taşıyan projeyi başlatmadan kapanışa kadar yönetiyorsun.

## Neler var?

- **Ofis masaüstü:** Görev panosu, e-posta, ekip sohbeti, takvim, toplantı odası, doküman alanı ve proje raporu.
- **Canlı müşteri toplantıları:** Kickoff, gereksinim görüşmesi ve değişiklik talebi görüşmesi. Müşteri karakterlerinin gizli bilgileri yalnızca doğru sorular sorulduğunda ortaya çıkıyor. Toplantı sonunda eğitmen gözüyle değerlendirme yapılıyor.
- **PMO standardına uygun dokümanlar:** Kickoff tutanağı, Proje Başlatma Belgesi, RACI matrisi, gereksinim dokümanı (ID ve MoSCoW ile), risk kaydı (olasılık × etki), haftalık durum raporu (RAG), değişiklik talebi (CCB) ve öğrenilen dersler raporu. Her dokümanda doküman kontrol başlığı bulunuyor.
- **Faz kapıları:** PMO müdürü üç faz kapısında zorunlu dokümanları inceliyor.
- **Kararlar ve olaylar:** Kapsam kayması, efor tahmini, pilot sorunları, kaynak krizi ve rastgele bir olay kartı. Risk kaydına önceden yazılan riskler olay anında avantaj sağlıyor.
- **Metodoloji seçimi:** Şelale, Scrum, Hibrit ya da Kanban. Seçim; daily standup, sprint review ve retrospektif, WIP limiti, değişikliklerin maliyeti ve faz kapılarının toleransı gibi kuralları değiştirir.
- **Saat ve mesai:** Mesai 09:00–18:00. Toplantı, doküman, karar gibi her işin bir süresi var; ekip bu sürede çalışır. 18:00’de ekip eve gider, istersen fazla mesai istersin (1,5 kat maliyet, motivasyon etkisi).
- **İş yönetimi:** Teslimatların iş kalemleri ekip tahminleriyle senaryodan gelir; önceliklendirme, atama, sprinte alma ve engel çözme senindir. Tahmin tutmazsa ekip ek iş açar.
- **Gerçek agile:** Scrum/Hibrit’te kabul kriterli, story point’li işler; sprint planlama (kapasite ve velocity), sprint board, daily, müşteriyle sprint review, retrospektif. Sprint ortasında kapsam değiştirmenin bir bedeli var.
- **Planlama ekranı:** Gantt, TL bazında bütçe ve kazanılmış değer analizi (PV/EV/AC, CPI/SPI, EAC, S-eğrisi), sprint burndown ve velocity, kişi bazlı kaynak yükü.
- **Toplantıya ekip daveti:** Müşteri toplantılarına network, yazılım, presales gibi ekip üyelerini çağırabilirsin; teknik sorulara onlar cevap verir.
- **Ekip ofisi ve portföy:** Piksel bir ofiste 8 kişilik ekip (network, yazılım, test, satış, pazarlama, presales). Aynı anda üç proje: SD-WAN, Şehir Hastanesi NAC POC’si ve Belediye ağ izleme portalı. İşleri sürükleyip bırakarak atarsın; enerji, uzmanlık, engeller ve son tarihler gerçek zamanlı işler.
- **Gün gün akan takvim:** “Günü bitir” ile zaman ilerler. Görevler gününde gelir, geciken görev ve işler müşteriyi ve patronu etkiler. Geciken işlerde müşteri şikâyet eder, telafi yolunu sen seçersin.
- **Patron:** Genel müdür her hafta tabloyu değerlendirir. Memnuniyeti düşerse kızar, ekipten birini çıkarabilir, çok düşerse seni projeden alır.
- **İşe alım, işten çıkarma, mentorluk:** Junior ya da kıdemli aday alabilirsin; junior’lara mentor atarsan daha hızlı öğrenirler.
- **Kesin doğru yok, başarısızlık var:** Kararların sonuçları bağlama ve biraz şansa göre değişir. Proje yarıda durdurulabilir ya da başarısız biter; sonunda post-mortem raporu çıkar.
- **Proje sağlığı:** Kapsam, zaman, bütçe, müşteri memnuniyeti ve takım morali göstergeleri; oyun sonunda performans değerlendirmesi.

## Çalıştırma

Statik dosyalardan oluşuyor (`index.html`, `data.js`, `app.js`). Herhangi bir statik sunucuyla açılabilir:

```bash
python3 -m http.server 8000
```

Canlı toplantılar, sesli karakterler, dikte ve yapay zekâ değerlendirmesi, sayfanın Claude artifact olarak açıldığı ortamda çalışır (`window.claude`). Bu ortam yoksa oyun otomatik olarak **senaryo moduna** geçer: toplantılar çoktan seçmeli kararlarla, dokümanlar öz değerlendirmeyle oynanır.

İlerleme tarayıcının `localStorage` alanında saklanır.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `index.html` | Arayüz iskeleti ve stiller |
| `data.js` | Senaryo: karakterler, görevler, toplantılar, doküman şablonları, PMO standardı |
| `app.js` | Oyun motoru ve uygulamalar |

Şirketler, kişiler ve rakamlar kurgusaldır.
