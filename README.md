# Proje Masası · Ofis Simülasyonu

Proje yöneticisi ve iş analisti rolünü oynadığın, tarayıcıda çalışan bir ofis simülasyonu. Kurgusal Ağyolu Teknoloji'de, Anadolu Lojistik'in 45 deposunu MPLS'ten SD-WAN'a taşıyan projeyi başlatmadan kapanışa kadar yönetiyorsun.

## Neler var?

- **Ofis masaüstü:** Görev panosu, e-posta, ekip sohbeti, takvim, toplantı odası, doküman alanı ve proje raporu.
- **Canlı müşteri toplantıları:** Kickoff, gereksinim görüşmesi ve değişiklik talebi görüşmesi. Müşteri karakterlerinin gizli bilgileri yalnızca doğru sorular sorulduğunda ortaya çıkıyor. Toplantı sonunda eğitmen gözüyle değerlendirme yapılıyor.
- **PMO standardına uygun dokümanlar:** Kickoff tutanağı, Proje Başlatma Belgesi, RACI matrisi, gereksinim dokümanı (ID ve MoSCoW ile), risk kaydı (olasılık × etki), haftalık durum raporu (RAG), değişiklik talebi (CCB) ve öğrenilen dersler raporu. Her dokümanda doküman kontrol başlığı bulunuyor.
- **Faz kapıları:** PMO müdürü üç faz kapısında zorunlu dokümanları inceliyor.
- **Kararlar ve olaylar:** Kapsam kayması, efor tahmini, pilot sorunları, kaynak krizi ve rastgele bir olay kartı. Risk kaydına önceden yazılan riskler olay anında avantaj sağlıyor.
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
