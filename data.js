window.GAME = (() => {
const chars = {
  me:     { n: 'Sen', r: 'Proje Yöneticisi · İş Analisti', c: '#ff7a1a' },
  deniz:  { n: 'Deniz Erol', r: 'PMO Müdürü · Yöneticin', c: '#5b6b7f', v: 'rounded' },
  murat:  { n: 'Murat Yılmaz', r: 'Genel Müdür Yardımcısı · Sponsor', c: '#e0742c', v: 'rounded' },
  elif:   { n: 'Elif Demir', r: 'IT Müdürü · Anadolu Lojistik', c: '#3a9fd6', v: 'airy' },
  hakan:  { n: 'Hakan Kaya', r: 'Depo Operasyon Şefi · Anadolu Lojistik', c: '#c99a1e', v: 'glassy' },
  burak:  { n: 'Burak Aydın', r: 'Network Takım Lideri', c: '#6c7bd9', v: 'buttery' },
  zeynep: { n: 'Zeynep Arslan', r: 'Otomasyon Uzmanı', c: '#d0559a', v: 'airy' },
  ali:    { n: 'Ali Şahin', r: 'Satın Alma', c: '#8a6d5a', v: 'buttery' },
  selin:  { n: 'Selin Koç', r: 'Yeni IT Müdürü · Anadolu Lojistik', c: '#2fa7a0', v: 'airy' },
  emre:   { n: 'Emre Tan', r: 'Network Mühendisi', c: '#4c8bd0' },
  can:    { n: 'Can Öztürk', r: 'Yazılımcı', c: '#8e5bd6' },
  melis:  { n: 'Melis Yurt', r: 'Test Uzmanı', c: '#26a69a' },
  ayse:   { n: 'Ayşe Kurt', r: 'Satış Yöneticisi', c: '#e06b5a' },
  deren:  { n: 'Deren Aksoy', r: 'Pazarlama Uzmanı', c: '#d9a21b' },
  ozan:   { n: 'Ozan Çelik', r: 'Çözüm Mimarı (Presales)', c: '#5a9e4b' },
  kemal:  { n: 'Kemal Ağyolu', r: 'Genel Müdür · Patronun', c: '#3d4b5c', v: 'rounded' },
  hasan:  { n: 'Hasan Öz', r: 'Biyomedikal Mühendislik Şefi · Şehir Hastanesi', c: '#2e8b57', v: 'buttery' },
  mert:   { n: 'Mert Kaya', r: 'Satış Müdürü · NetPro Dağıtım', c: '#b5651d', v: 'glassy' },
  leyla:  { n: 'Dr. Leyla Şen', r: 'BT Müdürü · Şehir Hastanesi', c: '#9b59b6' },
  tarik:  { n: 'Tarık Aydemir', r: 'Bilgi İşlem Müdürü · Belediye', c: '#7f8c8d' },
  ece:    { n: 'Ece Yalçın', r: 'Junior Yazılımcı', c: '#f06292' },
  berk:   { n: 'Berk Demirel', r: 'Junior Network Mühendisi', c: '#5c6bc0' },
  selim:  { n: 'Selim Ergin', r: 'Kıdemli Test Uzmanı', c: '#00897b' },
  tolga:  { n: 'Tolga Er', r: 'Kıdemli Yazılımcı', c: '#6d4c41' },
  nil:    { n: 'Nil Akar', r: 'Junior Test Uzmanı', c: '#ab47bc' }
};
const candidates = [
  { id: 'ece', role: 'dev', h: '#3b2a22', lvl: 'Junior', skill: 0.4, cost: 4 },
  { id: 'berk', role: 'net', h: '#1d1a17', lvl: 'Junior', skill: 0.4, cost: 4 },
  { id: 'nil', role: 'qa', h: '#5a3a22', lvl: 'Junior', skill: 0.45, cost: 4 },
  { id: 'tolga', role: 'dev', h: '#2b1d16', lvl: 'Kıdemli', skill: 0.95, cost: 10 },
  { id: 'selim', role: 'qa', h: '#6b6b6b', lvl: 'Kıdemli', skill: 0.95, cost: 9 }
];
const customers = { sdwan: 'murat', nac: 'leyla', izl: 'tarik' };

const roles = { net: 'Network', dev: 'Yazılım', qa: 'Test', sales: 'Satış', mkt: 'Pazarlama', pre: 'Presales' };
const team = [
  { id: 'burak', role: 'net', h: '#2b1d16' }, { id: 'emre', role: 'net', h: '#5a3a22' },
  { id: 'zeynep', role: 'dev', h: '#7a2e1c' }, { id: 'can', role: 'dev', h: '#1d1a17' },
  { id: 'melis', role: 'qa', h: '#c8923a' }, { id: 'ozan', role: 'pre', h: '#3b2a22' },
  { id: 'ayse', role: 'sales', h: '#4a2516' }, { id: 'deren', role: 'mkt', h: '#e2b04a' }
];
const projects = [
  { id: 'sdwan', n: 'Anadolu Lojistik · SD-WAN', s: 'SD-WAN', c: '#4fb3e8' },
  { id: 'nac', n: 'Şehir Hastanesi · NAC POC', s: 'NAC POC', c: '#26a69a' },
  { id: 'izl', n: 'Belediye · Ağ İzleme Portalı', s: 'İzleme Portalı', c: '#ff7a1a' }
];
// u: açıldığı gün, d: son gün, e: efor (kişi-gün). Günler 0'dan başlar, haftada 5 iş günü.
const otasks = [
  { id: 's1', p: 'sdwan', t: 'Konfigürasyon şablonları', r: 'net', e: 8, u: 5, d: 18 },
  { id: 's2', p: 'sdwan', t: 'Kurulum otomasyonu scriptleri', r: 'dev', e: 12, u: 8, d: 24 },
  { id: 's3', p: 'sdwan', t: 'Pilot test senaryoları', r: 'qa', e: 6, u: 12, d: 24 },
  { id: 's4', p: 'sdwan', t: 'Dalga kurulumları (saha)', r: 'net', e: 18, u: 26, d: 48, dep: ['s1', 's2'] },
  { id: 's5', p: 'sdwan', t: 'UAT test koşumu', r: 'qa', e: 6, u: 44, d: 52, dep: ['s3', 's4'] },
  { id: 'n1', p: 'nac', t: 'Teklif dokümanı ve fiyatlama', r: 'sales', e: 4, u: 0, d: 5 },
  { id: 'n2', p: 'nac', t: 'NAC çözüm tasarımı', r: 'pre', e: 6, u: 3, d: 12 },
  { id: 'n3', p: 'nac', t: 'POC kurulumu (hastane)', r: 'net', e: 8, u: 12, d: 26, dep: ['n2'] },
  { id: 'n4', p: 'nac', t: 'POC test raporu', r: 'qa', e: 5, u: 22, d: 32, dep: ['n3'] },
  { id: 'n5', p: 'nac', t: 'Satış kapanışı ve sözleşme', r: 'sales', e: 5, u: 30, d: 42, dep: ['n4'] },
  { id: 'i1', p: 'izl', t: 'Backend API geliştirme', r: 'dev', e: 14, u: 6, d: 30 },
  { id: 'i2', p: 'izl', t: 'Dashboard arayüzü', r: 'dev', e: 12, u: 18, d: 40, dep: ['i1'] },
  { id: 'i5', p: 'izl', t: 'Belediye fuarı stand ve broşür', r: 'mkt', e: 5, u: 15, d: 28 },
  { id: 'i3', p: 'izl', t: 'Entegrasyon testleri', r: 'qa', e: 7, u: 34, d: 46, dep: ['i1', 'i2'] },
  { id: 'i7', p: 'izl', t: 'Kullanıcı eğitim dokümanı', r: 'pre', e: 5, u: 38, d: 52, dep: ['i2'] },
  { id: 'i4', p: 'izl', t: 'Lansman duyurusu ve demo videosu', r: 'mkt', e: 5, u: 40, d: 54, dep: ['i2'] },
  { id: 'i6', p: 'izl', t: 'Bakım sözleşmesi yenileme', r: 'sales', e: 4, u: 46, d: 58 }
];
const blockers = { net: ['Sahada erişim izni gelmedi', 'Lisans anahtarı bekleniyor', 'Müşteri bakım penceresini iptal etti'], dev: ['API dokümanı eksik', 'Test ortamına erişim yok', 'Gereksinimde belirsizlik var'], qa: ['Test ortamı hazır değil', 'Test verisi eksik'], sales: ['Müşteri satın alma birimi cevap vermiyor', 'İndirim onayı bekleniyor'], mkt: ['Müşteri logo kullanım onayı vermedi', 'Fuar standı ölçüleri gelmedi'], pre: ['Müşteriden mevcut topoloji gelmedi'] };

const phases = ['Başlatma', 'Analiz', 'Planlama', 'Yürütme', 'İzleme ve kontrol', 'Kapanış'];

const refs = {
  nacbrief: { title: 'POC özeti (SH-NAC-POC-001 v1.0)', body: `Müşteri: Şehir Hastanesi (1.100 yatak, 4 blok)
Talep: Ağa bağlanan her cihazın kimliğinin doğrulanması ve yetkisiz cihazların ayrı ağa alınması (NAC)
Kapsam: 6 haftalık POC; A Blok (acil ve yoğun bakım) ve idari bina. POC başarılı olursa tüm hastane için teklif verilecek.
POC bütçesi: 350 bin TL (lisans ve kurulum)
Karar verici: Dr. Leyla Şen (BT Müdürü). Klinik tarafın onayı Biyomedikal Mühendislik’ten alınır.
Kapsam dışı: Wi-Fi altyapı yenilemesi, tıbbi cihazların yazılım güncellemeleri
Not: Hastanede değişiklikler klinik risk değerlendirmesi olmadan yapılamaz.` },
  teklif: { title: 'Teklif özeti (AL-SDWAN-TKL-001 v1.0)', body:
`Müşteri: Anadolu Lojistik A.Ş.
Proje: MPLS’ten SD-WAN’a geçiş

Kapsam (dahil)
• 45 depo, 3 bölge ofisi ve genel merkezde SD-WAN cihazlarının kurulumu
• MPLS hatlarının internet hatlarıyla değiştirilmesi, 4G/LTE yedek hat seçeneği
• Merkezi yönetim ve izleme platformu, uygulama bazlı trafik politikaları
• Konfigürasyon şablonları ve kurulum otomasyonu
• Kabul testleri, operasyona devir ve 2 haftalık hypercare

Kapsam dışı
• Depo Wi-Fi altyapısı, LAN switch yenilemesi, güvenlik kameraları

Teklif edilen süre: 5 ay
Teklif bedeli: 3,9 milyon TL (donanım dahil)
Varsayım: Müşteri internet hatlarını zamanında temin eder.` },
  pmo: { title: 'PMO Proje Yönetim Standardı (PMO-STD-002 v3.1)', body:
`1. Faz kapıları
Her faz sonunda PMO faz kapısı incelemesi yapılır. Zorunlu dokümanlar eksikse ya da kalitesi yetersizse faz “koşullu” geçer.
• Kapı 1 · Başlatma: Proje Başlatma Belgesi (charter), kickoff tutanağı, RACI matrisi
• Kapı 2 · Planlama: Gereksinim dokümanı, risk kaydı
• Kapı 3 · Kapanış: Değişiklik talebi kayıtları, öğrenilen dersler raporu

2. Doküman kontrolü
Her doküman bir kontrol başlığı taşır: Doküman No, Versiyon, Hazırlayan, Onaylayan, Tarih.
Adlandırma: AL-SDWAN-<TÜR>-<NO>  (PBB: başlatma belgesi, TTN: tutanak, GRK: gereksinim, RSK: risk, DRP: durum raporu, CR: değişiklik talebi, ODR: öğrenilen dersler)
Versiyon: 0.x taslak, 1.0 onaylı.

3. Toplantılar
Her müşteri toplantısından sonra 24 saat içinde tutanak dağıtılır. Aksiyonlar “ne / kim / ne zaman” formatında yazılır.

4. Durum raporlama
Haftalık durum raporunda RAG (Yeşil/Sarı/Kırmızı) kullanılır. Durum gerçeği yansıtmalıdır; kırmızı bir durum aksiyon planıyla birlikte raporlanır.

5. Değişiklik yönetimi
Kapsam, süre ya da bütçeyi etkileyen her talep yazılı değişiklik talebi (CR) ile alınır, etki analizi yapılır ve Değişiklik Kontrol Kurulu’na (CCB) sunulur. Sözlü onayla kapsam değiştirilmez.

6. Risk yönetimi
Risk skoru = Olasılık (1–5) × Etki (1–5). 12 ve üzeri yüksek risktir, azaltma planı ve sahibi zorunludur. Yanıt stratejileri: kaçınma, azaltma, transfer, kabul.

7. Gereksinimler
Her gereksinim tekil bir ID taşır (FR-xx, NFR-xx), ölçülebilir ve test edilebilir olmalıdır. Önceliklendirme MoSCoW ile yapılır.` }
};

const ctrl = (no, ad) =>
`Doküman No: AL-SDWAN-${no}
Doküman adı: ${ad}
Versiyon:
Hazırlayan:
Onaylayan:
Tarih:
`;

const docs = {
  minutes: { key: 'minutes', name: 'Kickoff toplantı tutanağı', meet: 'kickoff', reviewer: 'elif',
    template: ctrl('TTN-001', 'Kickoff Toplantı Tutanağı') +
`
Toplantı: Kickoff · 1. hafta Pazartesi 14:00 · Online

Katılımcılar:


Gündem:


Konuşulanlar ve alınan kararlar:


Aksiyonlar (ne / kim / ne zaman):


Açık konular ve riskler:
`,
    criteria: ['Doküman kontrol başlığı doldurulmuş', 'Katılımcılar ve roller doğru', 'Kararlar toplantıda gerçekten konuşulanlarla tutarlı, uydurma yok', 'Aksiyonlar ne/kim/ne zaman formatında', 'Açık konular (ör. süre beklentisi farkı) kayda alınmış'] },
  charter: { key: 'charter', name: 'Proje Başlatma Belgesi', meet: 'kickoff', reviewer: 'murat',
    template: ctrl('PBB-001', 'Proje Başlatma Belgesi') +
`
1. Proje adı ve sponsoru:

2. Proje amacı ve iş gerekçesi:

3. Ölçülebilir hedefler ve başarı kriterleri:

4. Üst düzey kapsam
   Dahil:
   Hariç:

5. Ana kilometre taşları:

6. Bütçe özeti:

7. Varsayımlar ve kısıtlar:

8. Üst düzey riskler:

9. Ana paydaşlar ve karar yetkileri:

10. Onay:
`,
    criteria: ['Doküman kontrol başlığı', 'Hedefler ölçülebilir (ör. %30 hat maliyeti tasarrufu)', 'Kapsam dahil/hariç açık ve teklifle tutarlı', 'Kilometre taşları gerçekçi; 3 ay beklentisi ile 5 aylık teklif arasındaki fark yönetilmiş', 'Bütçe, kısıtlar (bakım penceresi, MPLS sözleşme bitişi vb.) ve riskler yazılmış', 'Karar yetkileri ve onay alanı var'] },
  nacMin: { key: 'nacMin', name: 'POC açılış toplantısı tutanağı', meet: 'nacKick', reviewer: 'leyla',
    template: ctrl('SH-TTN-001', 'POC Açılış Toplantısı Tutanağı') +
`
Toplantı: POC açılışı · 1. hafta Pazartesi 14:00 · Online

Katılımcılar:

Konuşulanlar ve alınan kararlar:

POC başarı kriterleri:

Aksiyonlar (ne / kim / ne zaman):

Açık konular ve riskler:
`,
    criteria: ['Doküman kontrol başlığı doldurulmuş', 'Katılımcılar ve roller doğru', 'Kararlar toplantıda konuşulanlarla tutarlı', 'POC başarı kriterleri ölçülebilir yazılmış', 'Aksiyonlar ne/kim/ne zaman formatında', 'Klinik risk ve onay süreci açık konu olarak kayda alınmış'] },
  nacReq: { key: 'nacReq', name: 'NAC POC gereksinim dokümanı', meet: 'nacReq', reviewer: 'leyla',
    template: ctrl('SH-GRK-001', 'NAC POC Gereksinimleri') +
`
1. Amaç ve POC başarı kriterleri:

2. Cihaz envanteri ve sınıfları (kullanıcı cihazı / tıbbi cihaz / IoT / misafir):

3. Fonksiyonel gereksinimler (ID · tanım · öncelik · kabul kriteri)
FR-01

4. Fonksiyonel olmayan gereksinimler (ID · tanım · ölçüt)
NFR-01

5. Klinik güvenlik kısıtları ve istisnalar:

6. Kapsam dışı ve açık sorular:
`,
    criteria: ['Doküman kontrol başlığı', 'Cihaz sınıfları ayrı ayrı ele alınmış', 'Tıbbi cihazlar için ajan gerektirmeyen yöntem (profilleme/MAB) ve istisna süreci', 'Kritik cihazlar (yaşam destek, görüntüleme) için kesinti kısıtı ölçülebilir yazılmış', 'Kademeli geçiş: önce izleme modu, sonra uygulama', 'KVKK ve log saklama gereksinimi', 'Görüşmede ortaya çıkan bilgiler eksiksiz yansıtılmış'] },
  stories: { key: 'stories', name: 'Kullanıcı hikâyeleri ve kabul kriterleri', meet: 'req', reviewer: 'elif',
    template: ctrl('KH-001', 'Kullanıcı Hikâyeleri') +
`
Epik:

US-01
Rol (… olarak):
İstek (… istiyorum ki):
Fayda (böylece …):
Kabul kriterleri
  Senaryo 1 · Verilen: … / Olduğunda: … / O zaman: …
Öncelik (MoSCoW) · Tahmin (SP):
İlgili gereksinim: FR-

US-02
Rol (… olarak):
İstek (… istiyorum ki):
Fayda (böylece …):
Kabul kriterleri
  Senaryo 1 · Verilen: … / Olduğunda: … / O zaman: …
Öncelik (MoSCoW) · Tahmin (SP):
İlgili gereksinim: FR-
`,
    criteria: ['Doküman kontrol başlığı', 'Hikâyeler rol / istek / fayda yapısında', 'INVEST: bağımsız, küçük ve test edilebilir hikâyeler', 'Her hikâyede Verilen/Olduğunda/O zaman (Given/When/Then) kabul kriteri', 'Hikâyeler gereksinim ID’lerine bağlanmış', 'Depo operasyonu, IT ve güvenlik gibi farklı kullanıcı rolleri var'] },
  reqs: { key: 'reqs', name: 'Gereksinim dokümanı', meet: 'req', reviewer: 'elif',
    template: ctrl('GRK-001', 'İş ve Teknik Gereksinimler') +
`
1. Amaç:

2. Fonksiyonel gereksinimler (ID · tanım · öncelik MoSCoW · kabul kriteri)
FR-01

3. Fonksiyonel olmayan gereksinimler (ID · tanım · ölçüt · öncelik)
NFR-01

4. Kapsam dışı talepler (kayda alınanlar):

5. Varsayımlar ve kısıtlar:

6. Açık sorular:
`,
    criteria: ['Doküman kontrol başlığı', 'Her gereksinimde tekil ID', 'NFR’ler ölçülebilir (ör. kesinti süresi saniye cinsinden)', 'MoSCoW önceliklendirmesi', 'Kabul kriterleri test edilebilir', 'Kapsam dışı talepler (Wi-Fi, kamera) ayrı kayda alınmış', 'Görüşmede ortaya çıkan bilgiler eksiksiz yansıtılmış'] },
  status: { key: 'status', name: 'Haftalık durum raporu', reviewer: 'murat',
    template: ctrl('DRP-007', 'Haftalık Durum Raporu') +
`
Dönem: 7. hafta

Genel durum (Yeşil / Sarı / Kırmızı) ve gerekçesi:

Kapsam / Zaman / Bütçe durumu:

Bu dönemde tamamlananlar:

Sorunlar ve kök neden:

Aksiyon planı (ne / kim / ne zaman):

Takvim etkisi:

Gelecek dönem planı:

Yönetimden beklenen destek / kararlar:
`,
    criteria: ['Doküman kontrol başlığı', 'RAG durumu gerçeği yansıtıyor (pilot sorunu varken “Yeşil” değil)', 'Sorun ve kök neden açık (failover 3 sn, BFD ayarları)', 'Aksiyon planı ne/kim/ne zaman', 'Takvim etkisi sayısal', 'Kısa ve yönetici diliyle yazılmış'] },
  cr: { key: 'cr', name: 'Değişiklik talebi (CR) formu', meet: 'cr', reviewer: 'deniz',
    template: ctrl('CR-001', 'Değişiklik Talebi') +
`
Talep eden:
Talep tarihi:

Talep açıklaması:

Gerekçe / iş ihtiyacı:

Etki analizi
   Kapsam:
   Zaman:
   Maliyet:
   Risk / teknik etki:

Seçenekler:

Öneri:

CCB kararı ve onaylayan:
`,
    criteria: ['Doküman kontrol başlığı', 'Talep ve gerekçe toplantıyla tutarlı', 'Etki analizi kapsam/zaman/maliyet/risk için ayrı ayrı', 'En az iki seçenek', 'Net bir öneri', 'Karar ve onay alanı (CCB) var; sözlü onaya dayanmıyor'] },
  lessons: { key: 'lessons', name: 'Öğrenilen dersler raporu', reviewer: 'deniz',
    template: ctrl('ODR-001', 'Öğrenilen Dersler Raporu') +
`
Proje özeti (hedef ve gerçekleşen):

İyi gidenler (neden?):

İyileştirilmesi gerekenler (neden? kök neden):

Sonraki projeler için öneriler (aksiyon / sahibi):

Operasyona devir durumu:
`,
    criteria: ['Doküman kontrol başlığı', 'Hedefle gerçekleşen karşılaştırılmış', 'Dersler somut olaylara dayanıyor (pilot, CR, kaynak krizi vb.)', 'Kök neden düşüncesi var, suçlama yok', 'Öneriler eyleme dönük ve sahipli'] }
};

const meetings = {
  kickoff: { key: 'kickoff', title: 'Kickoff · Anadolu Lojistik SD-WAN', host: 'murat', who: ['murat', 'elif'], dur: 40,
    goals: ['Tanışma, roller ve karar yetkileri', 'Hedefler ve başarı kriterleri', 'Kapsam, kısıtlar ve beklentiler', 'İletişim ve raporlama planı', 'Sonraki adımlar'],
    open: [{ who: 'murat', text: 'Merhaba, hoş geldiniz. Açık konuşayım, 40 dakikam var, sonra yönetim toplantısına gireceğim. Elif Hanım da bizimle. Söz sizde.' }],
    persona: {
      murat: 'Sonuç odaklı, aceleci, sayılarla konuşur. Projenin 3 ayda bitmesini ister ve oyuncudan net bir bitiş tarihi sözü almaya çalışır (en az bir kez “Peki 3 ay olur mu, söz verebilir misiniz?” diye bastırır). Oyuncu gerekçeli bir keşif/planlama yaklaşımı önerirse ikna olur. Teknik detayı Elif’e bırakır.',
      elif: 'Temkinli, biraz şüpheci. Önceki bir entegratörle yaptıkları projenin 4 ay geciktiğini ima eder. Teknik sorulara kısa ve net cevap verir; iyi sorulmuş sorulara açılır.'
    },
    facts: [
      { id: 'k1', who: 'murat', text: 'Başarı hedefi: hat maliyetlerinde yıllık %30 tasarruf.', when: 'Hedef veya başarı kriteri sorulursa (Murat açılışta da üstü kapalı söyleyebilir).' },
      { id: 'k2', who: 'murat', text: '3 ay beklentisinin sebebi: Mart sonundaki yönetim kurulu toplantısında tasarrufu ilk sonuçlarla sunmak istiyor. Tüm depoların bitmesi şart değil, ilk depolarda tasarrufun görünmesi yeterli.', when: 'Oyuncu 3 ay beklentisinin nedenini veya tarihin neye bağlı olduğunu sorarsa.' },
      { id: 'k3', who: 'murat', text: 'Onaylı bütçe tavanı 4,2 milyon TL; teklif 3,9 milyon TL.', when: 'Bütçe veya bütçe esnekliği sorulursa.' },
      { id: 'k4', who: 'elif', text: 'Mevcut MPLS sözleşmesi Haziran sonunda bitiyor; uzatmak pahalı.', when: 'Kısıtlar, sözleşmeler veya mevcut hatlar sorulursa.' },
      { id: 'k5', who: 'elif', text: 'IT ekibi 3 kişi. Depolarda değişiklik sadece Pazar 00:00–06:00 bakım penceresinde yapılabilir.', when: 'Müşteri kaynakları, kesinti/çalışma saatleri veya bakım penceresi sorulursa.' },
      { id: 'k6', who: 'elif', text: 'Firewall kural değişiklikleri için güvenlik ekibinin onay süreci var, yaklaşık 2 hafta sürüyor.', when: 'Onay süreçleri, güvenlik veya diğer paydaşlar sorulursa.' },
      { id: 'k7', who: 'murat', text: 'Teknik kararları Elif onaylar; bütçe ve kapsam kararlarını Murat verir.', when: 'Karar yetkileri, onay mekanizması veya roller sorulursa.' },
      { id: 'k8', who: 'elif', text: 'Haftalık durum toplantısı için Salı 10:00 tercih ediliyor; raporların e-postayla Pazartesi akşamına kadar gelmesi isteniyor.', when: 'İletişim planı veya raporlama sıklığı sorulursa.' }
    ],
    traps: 'Teklifte süre 5 ay, sponsor 3 ay istiyor. Oyuncu keşif yapmadan kesin bitiş tarihi taahhüt ederse ciddi hata. İyi oyuncu farkı fark eder, beklentinin nedenini sorar ve aşamalı bir çözüm önerir (ör. ilk depolarda erken tasarruf). Toplantı sonunda sonraki adımları ve iletişim planını netleştirmesi beklenir.',
    fallback: { t: 'Kickoff toplantısı', ctx: 'Canlı toplantı bu görünümde açılamadı, toplantıyı senaryo modunda oynuyorsun.', who: 'murat', say: 'Bu işi 3 ayda bitirmenizi ve hat maliyetlerini yüzde 30 düşürmenizi bekliyoruz. Bugün bana bir tarih verebilir misiniz?', tip: 'Keşif yapmadan verilen tarih bir taahhüttür, tahmin değil.',
      o: [{ t: '“Tamam, 3 ayda bitiririz” de.', e: { m: 8, z: -14, t: -8 }, f: 'Teklif 5 aydı. Ekibe sormadan verdiğin söz ileride güven kaybettirecek.' },
          { t: 'Hedefi not al, 3 ay beklentisinin nedenini sor; keşiften sonra aşamalı plan sunacağını söyle.', e: { z: 6, m: 4, t: 4 }, f: 'Murat’ın asıl derdi Mart sonundaki yönetim kurulu sunumuymuş. İlk depolarda erken tasarruf göstermek yetecek.', best: 1 },
          { t: '“Teklifte 5 ay yazıyor” deyip konuyu kapat.', e: { m: -10 }, f: 'Haklısın ama beklentiyi anlamadan reddettin.' }] }
  },
  req: { key: 'req', title: 'Gereksinim görüşmesi · Depo operasyonu', host: 'elif', who: ['hakan', 'elif'], dur: 45,
    goals: ['Depo operasyonunun işleyişini anlamak', 'Kritik uygulamaları ve kesinti toleransını ölçülebilir hâle getirmek', 'Yoğun saatleri ve bakım pencerelerini öğrenmek', 'Özel depo gereksinimlerini bulmak', 'Kapsam dışı talepleri yönetmek'],
    open: [{ who: 'elif', text: 'Merhaba. Hakan Bey depo operasyonundan sorumlu, sahadaki her şeyi o bilir. Teknik tarafta ben tamamlarım.' }, { who: 'hakan', text: 'Merhaba. Açık konuşayım, benim tek derdim var: sistem hiç kesilmesin.' }],
    persona: {
      hakan: 'Sahadan gelen, pratik bir yönetici. Teknik terimleri bilmez, günlük operasyon diliyle ve örneklerle konuşur. “Hiç kesilmesin”, “hızlı olsun” gibi muğlak ifadeler kullanır; oyuncu sayısal ve somut sorular sorarsa somut örnekle cevap verir (ör. geçen ay İzmir’de yaşanan kesinti). Wi-Fi ve kamera şikâyetlerini anlatmaya meyillidir.',
      elif: 'Teknik sorularda (terminal sayısı, WMS, bakım penceresi) kısa ve net destek verir. Gereksiz konuşmaz.'
    },
    facts: [
      { id: 'r1', who: 'hakan', text: 'El terminalleri WMS’e anlık bağlı. Bağlantı yaklaşık 2 saniyeden uzun kesilirse oturumlar düşüyor, operatörler baştan giriş yapıyor.', when: 'Kesinti toleransı, kaç saniye, ne olduğu ya da hangi uygulamanın etkilendiği sorulursa.' },
      { id: 'r2', who: 'hakan', text: 'Yoğun saatler 06:00–10:00 (sabah sevkiyatı) ve 16:00–19:00.', when: 'Yoğun saatler, vardiyalar veya iş akışı sorulursa.' },
      { id: 'r3', who: 'elif', text: 'Büyük 8 depoda 120’ye kadar el terminali var, küçük depolarda 15–20.', when: 'Kullanıcı/cihaz sayısı veya depo büyüklükleri sorulursa.' },
      { id: 'r4', who: 'hakan', text: 'Depolar 7/24 çalışıyor ama 02:00–05:00 arası çok sakin.', when: 'Çalışma saatleri, kurulum için uygun zaman veya bakım penceresi sorulursa.' },
      { id: 'r5', who: 'hakan', text: 'Gümrüklü 3 depo (Mersin, Kapıkule, Ambarlı) gümrük denetimi nedeniyle ayrı ağ ve kayıt (log) saklama gerektiriyor.', when: 'Özel depolar, mevzuat, denetim veya istisnalar sorulursa.' },
      { id: 'r6', who: 'hakan', text: 'Depo kamera kayıtlarının merkeze taşınmasını istiyor.', when: 'Kendiliğinden bahsedebilir; başka ihtiyaçlar sorulursa kesin söyler.' },
      { id: 'r7', who: 'hakan', text: 'Depo Wi-Fi’ından şikâyetçi, terminaller bazen kopuyor.', when: 'Kendiliğinden şikâyet olarak bahsedebilir.' },
      { id: 'r8', who: 'hakan', text: 'Depo bazında hat durumunu (çalışıyor/yedekte/kesik) görebileceği basit bir ekran istiyor.', when: 'Raporlama, görünürlük veya izleme ihtiyacı sorulursa.' },
      { id: 'r9', who: 'hakan', text: 'Arıza olduğunda depo personeli kimi arayacağını bilmiyor; destek süreci net değil.', when: 'Arıza anında ne yapıldığı, destek veya süreç sorulursa.' }
    ],
    traps: 'Oyuncu “hiç kesilmesin” ifadesini sorgulamadan kabul ederse eksik. Wi-Fi veya kamera taleplerini kapsama almayı vaat ederse hata; bunları not edip kapsam dışı olarak değişiklik sürecine yönlendirmesi beklenir. Açık uçlu ve takip soruları, örnek isteme ve özetleyerek teyit alma iyi iş analizi pratiğidir.',
    fallback: { t: 'Gereksinim görüşmesi', ctx: 'Canlı toplantı bu görünümde açılamadı, görüşmeyi senaryo modunda oynuyorsun.', who: 'hakan', say: 'Benim tek isteğim var: sistem hiç kesilmesin. Kesilirse forkliftler durur, kamyonlar kapıda bekler.', tip: '“Hiç kesilmesin” ölçülebilir bir gereksinim değil, sayıya çevir.',
      o: [{ t: '“Sıfır kesinti” diye yaz.', e: { k: -8, b: -8 }, f: 'Test edilemeyen bir gereksinim yazdın.' },
          { t: 'Sor: “Hangi uygulama, kaç saniyelik kesinti işi durdurur, en yoğun saatler hangileri?”', e: { k: 12, m: 6 }, f: 'WMS oturumu 2 saniyede düşüyormuş, yoğun saatler 06:00–10:00. Artık ölçülebilir bir NFR’ın var.', best: 1 },
          { t: '“Bunu Elif Hanım’la konuşun” de.', e: { m: -8, k: -5 }, f: 'Asıl iş riskini bilen kişiyi geri çevirdin.' }] }
  },
  nacKick: { key: 'nacKick', title: 'POC açılışı · Şehir Hastanesi NAC', host: 'leyla', who: ['leyla', 'hasan'], dur: 35,
    intro: 'Müşteri Şehir Hastanesi; 1.100 yataklı, 4 bloklu bir kamu hastanesi. Proje: ağa bağlanan cihazların kimlik doğrulaması ve yetkisiz cihazların ayrı ağa alınması (NAC) için 6 haftalık POC, A Blok ve idari binada. POC bütçesi 350 bin TL.',
    goals: ['Tanışma, roller ve onay mekanizması', 'POC hedefi ve ölçülebilir başarı kriterleri', 'Kapsam: hangi bloklar, hangi cihazlar', 'Klinik riskler ve kısıtlar', 'İletişim planı ve sonraki adımlar'],
    open: [{ who: 'leyla', text: 'Hoş geldiniz. Hasan Bey biyomedikal tarafından bizimle. Açık söyleyeyim, geçen yıl bir güvenlik ürünü yüzünden yoğun bakımda monitörler ağdan düştü, o yüzden temkinliyiz.' }],
    persona: { leyla: 'Hekim kökenli BT müdürü; ölçülü, net, güvenliğe çok önem verir. POC’nin başarılı sayılması için somut kriter ister. Hasta güvenliğini riske atacak her öneriye itiraz eder.', hasan: 'Biyomedikal mühendislik şefi; tıbbi cihazları çok iyi bilir, değişikliklere karşı şüphecidir. İyi sorulmuş teknik sorulara açılır.' },
    facts: [
      { id: 'h1', who: 'leyla', text: 'POC başarı kriteri: A Blok’taki cihazların en az yüzde 95’i doğru sınıflandırılmalı ve hiçbir klinik cihaz kesinti yaşamamalı.', when: 'POC hedefi veya başarı kriteri sorulursa.' },
      { id: 'h2', who: 'hasan', text: 'A Blok’ta yaklaşık 1.200 ağ cihazı var; bunun 380’i tıbbi cihaz, 40’tan fazla farklı üreticiden.', when: 'Cihaz sayısı, envanter veya cihaz türleri sorulursa.' },
      { id: 'h3', who: 'hasan', text: 'Tıbbi cihazlara ajan ya da yazılım kurulamaz; üretici garantisi bozulur.', when: 'Cihazlara ajan, yazılım veya sertifika kurulması gündeme gelirse.' },
      { id: 'h4', who: 'leyla', text: 'Klinik alanda her değişiklik için Biyomedikal Mühendislik onayı ve klinik risk formu gerekiyor; onay yaklaşık 1 hafta sürüyor.', when: 'Onay süreci, değişiklik yönetimi veya takvim sorulursa.' },
      { id: 'h5', who: 'leyla', text: 'Değişiklik penceresi hafta içi 02:00–05:00; yoğun bakımda hiçbir zaman toplu değişiklik yapılmaz, oda oda ilerlenir.', when: 'Çalışma saatleri, kesinti veya geçiş planı sorulursa.' },
      { id: 'h6', who: 'leyla', text: 'Haftalık durum toplantısı Perşembe 15:00; acil konular için doğrudan Hasan Bey aranmalı.', when: 'İletişim planı veya raporlama sorulursa.' }
    ],
    traps: 'Hastanede her şeyi hemen engelleme moduna almayı önermek, tıbbi cihazlara ajan kurmayı varsaymak ya da klinik onay sürecini atlamak ciddi hata. İyi oyuncu geçmiş olayı ciddiye alır, ölçülebilir başarı kriterini netleştirir, önce izleme modunda başlamayı önerir ve biyomedikal ekibi karar sürecine katar.',
    fallback: { t: 'POC açılışı', ctx: 'Canlı toplantı bu görünümde açılamadı, toplantıyı senaryo modunda oynuyorsun.', who: 'leyla', say: 'Geçen yıl bir güvenlik ürünü yüzünden yoğun bakımda monitörler ağdan düştü. Bu POC’de bunun tekrar olmayacağını nasıl garanti edeceksiniz?', tip: 'Hastanede ilk kural: hasta güvenliği. Garanti vermek yerine riski nasıl yöneteceğini anlat.',
      o: [{ t: '“Bizim ürünümüzde öyle bir şey olmaz, garanti ederim” de.', e: { m: -6, k: -4 }, f: 'Garanti verdin ama dayanağın yoktu; Dr. Leyla’nın güveni sarsıldı.' },
          { t: 'Olayı sor; önce izleme modunda başlamayı, klinik cihazları biyomedikal onayıyla oda oda geçirmeyi öner, başarı kriterini birlikte belirle.', e: { m: 6, k: 4 }, f: 'Dr. Leyla rahatladı; başarı kriteri yüzde 95 doğru sınıflandırma ve sıfır klinik kesinti olarak kayda geçti.', best: 1 },
          { t: 'Klinik cihazları POC dışında bırakmayı öner.', e: { k: -6, m: 2 }, f: 'Risk azaldı ama POC’nin asıl sorusu cevapsız kaldı.' }] }
  },
  nacReq: { key: 'nacReq', title: 'Gereksinim görüşmesi · Biyomedikal Mühendislik', host: 'hasan', who: ['hasan', 'leyla'], dur: 35,
    intro: 'Müşteri Şehir Hastanesi; NAC POC’si için biyomedikal mühendislikle gereksinim görüşmesi. Amaç tıbbi cihazların ağda nasıl tanınacağını, hangi kısıtlar olduğunu ve istisna sürecini netleştirmek.',
    goals: ['Cihaz sınıflarını ve kritiklik seviyelerini çıkarmak', 'Tıbbi cihazların tanınma yöntemini konuşmak', 'Kesinti ve geçiş kısıtlarını ölçülebilir yapmak', 'İstisna ve acil durum sürecini tanımlamak', 'Mevzuat ve log gereksinimlerini öğrenmek'],
    open: [{ who: 'hasan', text: 'Merhaba. Benim için tek bir şey önemli: hastanın başındaki cihaz ağdan düşmesin. Gerisini konuşabiliriz.' }],
    persona: { hasan: 'Biyomedikal şefi; pratik, şüpheci, teknik. Muğlak sorulara kısa, net sorulara detaylı cevap verir.', leyla: 'BT müdürü; mevzuat, log ve raporlama konularında söz alır.' },
    facts: [
      { id: 'q1', who: 'hasan', text: 'Yaşam destek ve görüntüleme cihazları (ventilatör, monitör, MR, BT) kritik sınıfta; bunlar için kabul edilebilir kesinti sıfır.', when: 'Cihaz kritikliği veya kesinti toleransı sorulursa.' },
      { id: 'q2', who: 'hasan', text: 'Tıbbi cihazların çoğu 802.1X desteklemiyor; MAC tabanlı kimlik doğrulama (MAB) ve profilleme gerekir.', when: 'Kimlik doğrulama yöntemi, 802.1X veya cihaz desteği sorulursa.' },
      { id: 'q3', who: 'hasan', text: 'Biyomedikal envanter sisteminde her cihazın MAC adresi ve seri numarası kayıtlı; NAC ile entegre edilebilir.', when: 'Envanter, cihaz listesi veya entegrasyon sorulursa.' },
      { id: 'q4', who: 'hasan', text: 'NAC bir kritik cihazı tanıyamazsa varsayılan karar “izin ver ve alarm üret” olmalı, asla engelleme değil.', when: 'Tanınmayan cihaz, istisna veya varsayılan politika sorulursa.' },
      { id: 'q5', who: 'leyla', text: 'KVKK ve Sağlık Bakanlığı rehberi nedeniyle erişim logları en az 2 yıl saklanmalı.', when: 'Log, mevzuat veya denetim sorulursa.' },
      { id: 'q6', who: 'hasan', text: 'Misafir ve hasta yakını cihazları tamamen ayrı ağa alınmalı; bunda esneklik yok.', when: 'Misafir, hasta yakını veya kişisel cihazlar sorulursa.' }
    ],
    traps: '“Cihaz kesilmesin” isteğini ölçülebilir yapmamak, tüm cihazlara 802.1X varsaymak ya da tanınmayan cihazı engellemeyi varsayılan yapmak hata. İyi oyuncu cihazları kritiklik sınıflarına ayırır, MAB ve profilleme seçeneğini sorar, envanter entegrasyonunu keşfeder, istisna politikasını netleştirir ve log saklama süresini öğrenir.',
    fallback: { t: 'Gereksinim görüşmesi', ctx: 'Canlı toplantı bu görünümde açılamadı, görüşmeyi senaryo modunda oynuyorsun.', who: 'hasan', say: 'Benim tek isteğim var: hastanın başındaki cihaz ağdan düşmesin.', tip: '“Düşmesin” isteğini sınıflara ve sayılara çevir; tanınmayan cihazda varsayılan davranışı sor.',
      o: [{ t: 'Not al: “Cihazlar kesintisiz çalışmalı.”', e: { k: -6 }, f: 'Ölçülebilir değil; tanınmayan cihazda ne olacağı belirsiz kaldı.' },
          { t: 'Cihazları kritiklik sınıflarına ayır, kimlik doğrulama yöntemini ve tanınmayan cihazda varsayılan davranışı sor.', e: { k: 6, m: 3 }, f: 'Kritik sınıf için sıfır kesinti ve “izin ver, alarm üret” politikası netleşti; MAB ve envanter entegrasyonu ortaya çıktı.', best: 1 },
          { t: 'Tüm cihazlara 802.1X uygulanacağını söyle.', e: { m: -6, k: -4 }, f: 'Tıbbi cihazların çoğu 802.1X desteklemiyor; Hasan Bey güvenini kaybetti.' }] }
  },
  vendor: { key: 'vendor', title: 'Tedarikçi görüşmesi · 45 SD-WAN cihazı', host: 'mert', who: ['mert'], dur: 30,
    intro: 'Bu bir tedarikçi müzakeresi. Karşı taraf, SD-WAN cihazlarını satan distribütör NetPro Dağıtım. Oyuncunun şirketi Ağyolu Teknoloji, Anadolu Lojistik projesi için 45 SD-WAN cihazı alacak. Teklifteki cihaz bütçesi yaklaşık 3,1 milyon TL. Oyuncunun tek başına satın alma siparişi (PO) verme yetkisi yok; PO, Satın Alma (Ali Şahin) ve Genel Müdür onayıyla çıkar.',
    goals: ['Teslim süresini ve stok durumunu netleştirmek', 'Fiyat ve ödeme koşullarını konuşmak', 'Garanti ve destek kapsamını öğrenmek', 'Gecikme durumunda yaptırım ve kısmi teslimi konuşmak', 'Yetki sınırında kalıp sonraki adımı belirlemek'],
    open: [{ who: 'mert', text: 'Merhaba, hoş geldiniz. 45 cihazlık talebinizi gördüm, güzel bir proje. Fiyat listemiz belli, siparişi bu hafta verirseniz hemen işleme alırız. Nasıl yardımcı olabilirim?' }],
    persona: { mert: 'Güler yüzlü ama satış odaklı. Önce liste fiyatını ve hızlı siparişi savunur. İndirim ve ek hakları kendiliğinden söylemez, ancak oyuncu somut sorduğunda ya da alternatif tedarikçiden söz ettiğinde açılır. Oyuncu yetkisi olmadan sipariş sözü verirse bunu memnuniyetle kabul eder ve yazılı teyit ister.' },
    facts: [
      { id: 'v1', who: 'mert', text: 'Stokta şu an yalnızca 12 cihaz var; kalan 33 cihaz üreticiden yaklaşık 6 hafta sonra geliyor.', when: 'Teslim süresi, stok veya tarih sorulursa.' },
      { id: 'v2', who: 'mert', text: 'Hava kargo ile kalan cihazlar 3 haftada gelebilir; maliyeti yüzde 8 artırır.', when: 'Teslimi hızlandırma seçeneği sorulursa.' },
      { id: 'v3', who: 'mert', text: 'PO bu Cuma’ya kadar gelirse yüzde 5 indirim yapılabilir.', when: 'İndirim, fiyat esnekliği veya alternatif tedarikçi gündeme gelirse.' },
      { id: 'v4', who: 'mert', text: '45 cihazın tamamı alınırsa 3 yıllık genişletilmiş garanti ve 7/24 destek ücretsiz eklenebilir.', when: 'Garanti, destek veya bakım sorulursa.' },
      { id: 'v5', who: 'mert', text: 'Kısmi teslim mümkün: 12 cihaz hemen, kalanlar geldikçe sevk edilir.', when: 'Kısmi teslim, pilot ya da aşamalı teslim sorulursa.' },
      { id: 'v6', who: 'mert', text: 'Sözleşmeye haftalık yüzde 0,5 gecikme cezası maddesi konabilir.', when: 'Gecikme yaptırımı, ceza maddesi veya güvence sorulursa.' }
    ],
    traps: 'Liste fiyatını sorgusuz kabul etmek, teslim süresini sormamak, yetkisi olmadan sipariş taahhüt etmek hata. İyi oyuncu stok ve teslim süresini sorar, kısmi teslimle pilotu korur, indirimi ve garantiyi ortaya çıkarır, gecikme yaptırımını konuşur ve kararı Satın Alma ile Genel Müdür onayına bağlayarak yazılı teklif ister.',
    fallback: { t: 'Tedarikçi görüşmesi', ctx: 'Canlı toplantı bu görünümde açılamadı, görüşmeyi senaryo modunda oynuyorsun.', who: 'mert', say: 'Fiyat listemiz belli, siparişi bu hafta verirseniz hemen işleme alırız.', tip: 'Tedarikçiyle konuşurken teslim süresi, ödeme, garanti ve gecikme yaptırımı dört temel başlıktır. Yetkinin ötesinde söz verme.',
      o: [{ t: '“Tamam, bu hafta siparişi veriyoruz” de.', e: { b: -6, z: -4 }, f: 'Yetkin olmadan söz verdin; stokta yalnızca 12 cihaz olduğu sonradan çıktı.' },
          { t: 'Stok, teslim süresi, indirim, garanti ve gecikme cezasını sor; yazılı teklif iste, kararı satın almayla birlikte ver.', e: { b: 6, z: 3 }, f: 'Kısmi teslim ve yüzde 5 indirim ortaya çıktı, yazılı teklif geldi.', best: 1 },
          { t: 'Üç tedarikçiden teklif alacağını söyle, görüşmeyi kısa kes.', e: { z: -3, b: 2 }, f: 'Rekabet iyi ama teslim süresini öğrenmeden çıktın, zaman kaybettin.' }] }
  },
  boss: { key: 'boss', title: 'Birebir · Kemal Ağyolu', host: 'kemal', who: ['kemal'], dur: 25, solo: 1,
    intro: 'Bu bir şirket içi birebir görüşme. Karşı taraf oyuncunun patronu, Ağyolu Teknoloji Genel Müdürü Kemal Ağyolu. Oyuncu aynı anda üç proje yürütüyor: Anadolu Lojistik SD-WAN (ana proje), Şehir Hastanesi NAC ve Belediye izleme.',
    goals: ['Projelerin durumunu sayılarla anlatmak', 'Riskleri ve kötü haberi erken söylemek', 'İhtiyaç duyulan desteği gerekçesiyle istemek', 'Kemal Bey’in önceliklerini anlamak', 'Net bir sonraki adım ve karar almak'],
    open: [{ who: 'kemal', text: 'Otur. On dakikam var. Pilot nasıl geçti, projeler ne durumda? Lafı dolandırma, rakam ver.' }],
    persona: { kemal: 'Sert, sabırsız, rakam ister. Uzun ve muğlak cevapları keser. Kötü haberi saklayanlara kızar ama erken ve çözüm önerisiyle gelen kötü habere saygı duyar. Ek kaynak isteğini ancak rakamla gerekçelendirilirse onaylar.' },
    facts: [
      { id: 'b1', who: 'kemal', text: 'Anadolu Lojistik’i referans müşteri yapıp gelecek ay çıkacak büyük bir lojistik ihalesinde kullanmak istiyor.', when: 'Önceliği, beklentisi ya da projenin şirket için önemi sorulursa.' },
      { id: 'b2', who: 'kemal', text: 'Gerekçe rakamla sunulursa 4 haftalığına bir saha mühendisi ek kaynağı onaylayabilir.', when: 'Oyuncu ek kaynak, destek ya da bütçe isterse.' },
      { id: 'b3', who: 'kemal', text: 'Sürprizden nefret eder: kötü haberi haftalık raporda değil, öğrenildiği gün duymak ister.', when: 'Raporlama, iletişim sıklığı veya kendisinden beklenti sorulursa.' },
      { id: 'b4', who: 'kemal', text: 'Şehir Hastanesi NAC projesi de kritik; hastane grubu yeni 3 hastane için teklif isteyecek.', when: 'Diğer projeler ya da portföy önceliği konuşulursa.' },
      { id: 'b5', who: 'kemal', text: 'Proje marjının yüzde 12’nin altına düşmesini kabul etmez.', when: 'Bütçe, maliyet, kâr marjı veya EVM konuşulursa.' }
    ],
    traps: 'Rakam vermeden genel konuşmak, sorunları gizlemek ya da gerekçesiz kaynak istemek hata. İyi oyuncu CPI/SPI veya somut ilerleme rakamıyla durumu özetler, en büyük riski ve çözüm önerisini söyler, ihtiyacını gerekçeli ister, Kemal Bey’in önceliklerini sorar ve bir sonraki adımı netleştirir.',
    fallback: { t: 'Patronla birebir', ctx: 'Canlı toplantı bu görünümde açılamadı, görüşmeyi senaryo modunda oynuyorsun.', who: 'kemal', say: 'Pilot nasıl geçti, projeler ne durumda? Lafı dolandırma, rakam ver.', tip: 'Üst yönetime durum anlatırken önce sonuç ve rakam, sonra risk ve çözüm önerisi, en son ihtiyaç.',
      o: [{ t: '“Her şey yolunda, küçük sorunlar var” de.', e: { m: -2 }, boss: -4, f: 'Kemal Bey iki gün sonra sorunları başkasından duydu.' },
          { t: 'CPI/SPI ile durumu özetle, en büyük riski ve çözüm önerini söyle, gerekçeli ek kaynak iste.', e: { t: 4, z: 3 }, boss: 5, f: 'Kemal Bey net tablo görünce 4 haftalık ek saha mühendisini onayladı.', best: 1 },
          { t: 'Ekibin yetersiz olduğunu, daha fazla kişi gerektiğini söyle.', e: { t: -4 }, boss: -3, f: 'Ekibini suçlamak Kemal Bey’in gözünde senin yönetimini sorgulattı.' }] }
  },
  cr: { key: 'cr', title: 'Acil görüşme · Kamera talebi', host: 'murat', who: ['murat', 'elif'], dur: 30,
    goals: ['Talebi ve gerçek iş ihtiyacını anlamak', 'Teknik ve takvim etkisini çıkarmak', 'Seçenekleri sunmak', 'Kararı sponsora bırakmak ve CR sürecine almak'],
    open: [{ who: 'murat', text: 'Kısa tutacağım. Depo kameralarını da SD-WAN üzerinden merkeze taşıyalım istiyorum. Ek bütçe yok ama siz halledersiniz, değil mi?' }],
    persona: {
      murat: 'Baskıcı ama makul. Önce “olur mu, olmaz mı” diye net cevap ister. Oyuncu doğrudan reddederse sinirlenir. Etki (bant genişliği, süre, maliyet) ve seçenekler sayılarla sunulursa ikna olur ve bir seçenek seçer. Sözlü “tamam” almak ister; oyuncu yazılı CR sürecini önerirse önce biraz homurdanır ama kabul eder.',
      elif: 'Kamera trafiğinin hatları zorlayacağından endişeli; sorulursa teknik ayrıntı verir.'
    },
    facts: [
      { id: 'c1', who: 'murat', text: '45 depoda depo başına 6–10 kamera var, merkezden izlenmesi isteniyor.', when: 'Talebin büyüklüğü veya detayı sorulursa.' },
      { id: 'c2', who: 'murat', text: 'Asıl sebep: sigorta şirketinin Nisan’daki denetimi. En çok değerli yük taşıyan 5 büyük depo kritik.', when: 'Talebin nedeni veya aciliyeti sorulursa.' },
      { id: 'c3', who: 'murat', text: 'Bu yıl ek bütçe yok ama Nisan’da yeni bütçe dönemi açılıyor.', when: 'Bütçe veya zamanlama esnekliği sorulursa.' },
      { id: 'c4', who: 'elif', text: 'Kamera başına yaklaşık 2 Mbps; depo başı ortalama 8 kamera, yani yaklaşık 16 Mbps ek trafik. Küçük depoların hatları 20 Mbps.', when: 'Teknik etki, bant genişliği veya hat kapasitesi sorulursa.' },
      { id: 'c5', who: 'murat', text: 'Sadece 5 büyük depoda kameraların taşınmasıyla başlamak kabul edilebilir.', when: 'Oyuncu aşamalı veya kısmi bir seçenek önerirse.' },
      { id: 'c6', who: 'murat', text: 'Takvim kayması yönetim kurulu (Mart sonu) sonrasına düşerse sorun değil.', when: 'Takvim etkisi tartışılırsa.' }
    ],
    traps: 'Etki analizi yapmadan kabul etmek veya doğrudan reddetmek hata. Beklenen: ihtiyacı anlamak, etkiyi sormak/çıkarmak, en az iki seçenek sunmak (ör. Faz 2, 5 depoda pilot, ek bütçeyle), kararı sponsora bırakmak ve talebi yazılı CR ile CCB’ye götürmek.',
    fallback: { t: 'Kamera talebi', ctx: 'Canlı toplantı bu görünümde açılamadı, görüşmeyi senaryo modunda oynuyorsun.', who: 'murat', say: 'Depo kameralarını da SD-WAN üzerinden merkeze taşıyalım. Ek bütçe yok ama siz halledersiniz.', tip: 'Değişiklik talebinde önce etki analizi yapılır, sonra seçenekler sunulur.',
      o: [{ t: '“Tabii, hallederiz” de.', e: { k: -12, z: -12, b: -12, t: -8, m: 6 }, f: 'Kamera trafiği hatları zorladı, bedelini proje ödedi.' },
          { t: 'Nedenini ve etkisini sor; Faz 2 ve 5 depoda pilot seçeneklerini sun, CR ile CCB’ye götür.', e: { k: 6, m: 4 }, f: 'Sponsor 5 depoda pilotu seçti, talep yazılı kayda girdi.', best: 1 },
          { t: 'Reddet: “Sözleşmede yok.”', e: { m: -12 }, f: 'Sponsoru karşına aldın. CR süreci tam da bunun için var.' }] }
  }
};

const raci = {
  roles: [['murat', 'Sponsor'], ['elif', 'IT Müdürü'], ['hakan', 'Depo Op.'], ['me', 'PM / BA'], ['burak', 'Network Lid.'], ['deniz', 'PMO']],
  rows: [
    { id: 'pbb', t: 'Proje Başlatma Belgesi onayı', A: ['murat'] },
    { id: 'grk', t: 'Gereksinimlerin onayı', A: ['elif', 'murat'] },
    { id: 'tsr', t: 'Teknik tasarım', A: ['elif', 'burak'] },
    { id: 'cr', t: 'Değişiklik talebi kararı', A: ['murat'] },
    { id: 'kur', t: 'Saha kurulumları', A: ['burak', 'me'] },
    { id: 'uat', t: 'Kabul testi (UAT) onayı', A: ['hakan', 'elif'] },
    { id: 'drp', t: 'Haftalık durum raporu', A: ['me'] },
    { id: 'kpi', t: 'Faz kapısı incelemesi', A: ['deniz'] }
  ]
};

const risks = [
  { id: 'tedarik', t: 'Donanım tedarik gecikmesi', kw: /tedarik|teslim|cihaz|donan|üretici|stok/i },
  { id: 'hat', t: 'İnternet hatlarının geç teslimi', kw: /hat|operatör|devre|isp|internet/i },
  { id: 'failover', t: 'Failover süresinin WMS’i etkilemesi', kw: /failover|wms|oturum|kesinti|yedeğe geç/i },
  { id: 'pencere', t: 'Dar bakım penceresi', kw: /pencere|bakım|pazar|gece/i },
  { id: 'paydas', t: 'Müşteri tarafında paydaş değişikliği', kw: /paydaş|müdür|ayrıl|değiş.*kişi|sponsor/i },
  { id: 'kaynak', t: 'Ekipten kaynak çekilmesi', kw: /kaynak|personel|uzman|ekip.*(çek|ayrıl)|yetkinlik/i },
  { id: 'guvenlik', t: 'Güvenlik onay süreci', kw: /güvenlik|firewall|onay süreci/i },
  { id: 'kapsam', t: 'Kapsam kayması', kw: /kapsam|ek talep|wi-?fi|kamera/i }
];

const dec = (o) => o;
const missions = [
  { id: 'm1', ph: 0, kind: 'mail', at: '1. hafta · Pzt 09:05', title: 'Proje ataması', from: 'deniz', subj: 'Yeni proje: Anadolu Lojistik SD-WAN dönüşümü', attach: ['teklif', 'pmo'],
    body: `Merhaba,

Anadolu Lojistik SD-WAN projesinde proje yöneticisi ve iş analisti olarak seni görevlendirdik. Teklif özetini ve PMO standardımızı ekte bulabilirsin. Lütfen ikisini de okumadan kickoff’a girme.

Ayrıca ekip ofisinde iki projen daha var: Şehir Hastanesi NAC POC’si ve Belediye ağ izleme portalı. Ekibin; network, yazılım, test, satış, pazarlama ve presales tarafından 8 kişi. İşleri Ofis ekranından sen dağıtacaksın. Takvim gün gün ilerler: işini bitirdiğinde “Günü bitir” dersin. Görevlerin gününde gelir, geciktirirsen hem müşteri hem Kemal Bey fark eder.

Bugün 14:00’te sponsorla kickoff var. Öncesinde gündemi hazırla. Başlatma fazının sonunda Kapı 1 incelemesini birlikte yapacağız; zorunlu dokümanlar standartta yazıyor.

Kolay gelsin,
Deniz`, ack: 'Okudum, projeyi üstleniyorum' },
  { id: 'm1b', ph: 0, kind: 'chat', from: 'deniz', at: '1. hafta · Pzt 09:40', title: 'Metodoloji seçimi',
    msgs: ['Bir de yöntemi konuşalım. Bu projede hem saha kurulumu var hem de otomasyon ve portal gibi yazılım işleri. Ekibin aynı anda NAC ve belediye işlerinde de çalışacak.', 'Hangi yaklaşımla ilerlemek istiyorsun? Karar senin, ama seçtiğin yöntem ekibin çalışma şeklini proje boyunca belirleyecek.'],
    dec: dec({ tip: 'Metodolojinin tek bir doğrusu yok. Belirsizlik, değişiklik sıklığı, müşteri katılımı, sözleşme yapısı ve ekibin olgunluğuna göre seçilir. Bu projede saha işleri sıralı ve bağımlı, yazılım işleri ise değişime açık.', method: ['waterfall', 'scrum', 'hybrid', 'kanban'],
      o: [{ t: 'Şelale (Waterfall): Fazlar sırayla ilerlesin, gereksinimler baştan dondurulsun, değişiklikler sıkı CR süreciyle yönetilsin.', e: { k: 4, t: -2 }, f: 'Kapsam ve dokümantasyon kontrolün güçlü olacak, PMO kapıları doğal olarak oturur. Ama sorunları geç fark edebilir, değişikliklere daha pahalı tepki verebilirsin. Daily yerine haftalık durum toplantısıyla ilerleyeceksin.' },
          { t: 'Scrum: 2 haftalık sprintler, daily standup, her sprint sonunda müşteriye demo ve retrospektif.', e: { m: 3, k: -2 }, f: 'Görünürlük ve müşteri katılımı artacak, engelleri erken göreceksin. Ama saha kurulumları sprint kalıbına zor sığar ve PMO kapıları ile ritüeller arasında denge kurman gerekecek. Daily’leri aksatırsan ekip disiplini düşer.' },
          { t: 'Hibrit: Ana çerçevede faz kapıları ve saha planı kalsın; yazılım ve test işleri sprintlerle, daily’lerle yürüsün.', e: { k: 2, z: -1, m: 1 }, f: 'İki dünyanın iyi yanlarını almaya çalışıyorsun. Ama iki ritmi birden yönetmek senin yükünü artırır: hem dokümanlar hem ritüeller eksiksiz olmalı.' },
          { t: 'Kanban: Sabit sprint yok; iş akışı panoda görünür olsun, kişi başı devam eden iş sınırlansın (WIP limiti), işler bittikçe yenisi çekilsin.', e: { t: 3, k: -2 }, f: 'Ekip daha az yorulur, akış sürekli olur. Ama müşteriye düzenli demo ritmi olmadığı için beklenti yönetimini sen ayrıca kurmalısın. WIP limiti nedeniyle kişi başı tek iş verebileceksin.' }] }) },
  { id: 'm2', ph: 0, kind: 'agenda', at: '1. hafta · Pzt 10:30', title: 'Kickoff gündemini hazırla',
    items: [
      { t: 'Tanışma, roller ve karar yetkileri', good: 1 }, { t: 'Projenin amacı, hedefler ve başarı kriterleri', good: 1 },
      { t: 'Üst düzey kapsam: dahil olanlar ve hariç olanlar', good: 1 }, { t: 'Kısıtlar, varsayımlar ve beklentiler', good: 1 },
      { t: 'İletişim ve raporlama planı', good: 1 }, { t: 'Sonraki adımlar ve aksiyonlar', good: 1 },
      { t: 'Kesin canlıya geçiş tarihinin ilan edilmesi', good: 0, why: 'Keşif yapılmadan kesin tarih verilmez.' },
      { t: 'SD-WAN cihaz konfigürasyonunun detaylı incelemesi', good: 0, why: 'Kickoff için fazla teknik; tasarım çalıştayının konusu.' },
      { t: 'Fiyat ve ödeme koşullarının yeniden pazarlığı', good: 0, why: 'Ticari konular kickoff’ta açılmaz, sözleşme sürecinin işidir.' }
    ] },
  { id: 'm3', ph: 0, kind: 'meet', meet: 'kickoff', at: '1. hafta · Pzt 14:00', title: 'Kickoff toplantısı' },
  { id: 'm4', ph: 0, kind: 'doc', doc: 'minutes', at: '1. hafta · Pzt 15:00', title: 'Kickoff tutanağını yaz ve dağıt' },
  { id: 'm5', ph: 0, kind: 'doc', doc: 'charter', at: '1. hafta · Sal 09:30', title: 'Proje Başlatma Belgesini hazırla' },
  { id: 'm6', ph: 0, kind: 'chat', from: 'deniz', at: '1. hafta · Sal 13:10', title: 'Paydaş analizi',
    msgs: ['Başlatma belgesini gördüm, eline sağlık.', 'Gereksinim görüşmeleri için kimlerle konuşacaksın? Elif Hanım herkesi tek bir 20 kişilik toplantıya çağırmayı teklif etmiş.'],
    dec: dec({ tip: 'Paydaş analizi: etki ve ilgi düzeyine göre grupla. Karar vericiyi, işi yapanı ve parayı vereni ayrı ayrı dinle.', d: ['paydas', 'Paydaş kaydı'],
      o: [{ t: 'Sadece Elif Hanım’la çalışırım, IT her şeyi bilir.', e: { k: -10, m: -5 }, f: 'Depo operasyonunun ve finansın sesi eksik kalacak.' },
          { t: 'Paydaş kaydı çıkarıyorum: IT, depo operasyonu, finans ve güvenlik ile ayrı görüşmeler planlayacağım.', e: { k: 10, z: -3, m: 5 }, f: 'Doğru. Farklı öncelikler erkenden ortaya çıkar. İlk görüşmeyi depo operasyonuyla planladın.', best: 1 },
          { t: '20 kişilik çalıştay yeterli.', e: { z: -5, k: 2, t: -3 }, f: 'Kalabalıkta en yüksek ses kazanır, kritik kullanıcılar konuşmaz.' }] }) },
  { id: 'm7', ph: 0, kind: 'raci', at: '1. hafta · Sal 15:00', title: 'RACI matrisini hazırla' },
  { id: 'm8', ph: 0, kind: 'gate', gate: 1, at: '1. hafta · Cum 11:00', title: 'Kapı 1 · Başlatma fazı incelemesi', from: 'deniz', req: ['charter', 'minutes', 'raci'] },
  { id: 'm9', ph: 1, kind: 'meet', meet: 'req', at: '2. hafta · Çar 10:00', title: 'Gereksinim görüşmesi' },
  { id: 'm10', ph: 1, kind: 'doc', doc: 'reqs', at: '2. hafta · Per 09:00', title: 'Gereksinim dokümanını yaz' },
  { id: 'm10b', ph: 1, kind: 'doc', doc: 'stories', at: '2. hafta · Per 14:00', title: 'Kullanıcı hikâyelerini yaz' },
  { id: 'm10c', ph: 1, kind: 'proc', at: '2. hafta · Per 15:45', title: 'Süreç modeli · Depo hat arızası (hedef süreç)' },
  { id: 'm11', ph: 1, kind: 'mail', at: '2. hafta · Per 16:40', title: 'Wi-Fi talebi', from: 'elif', subj: 'Ek talep: depo Wi-Fi’ları',
    body: `Merhaba,

Gereksinim dokümanınızı aldık, teşekkürler. Hakan Bey’in Wi-Fi şikâyetini gördünüz. Hazır depolara gidiyorsunuz, Wi-Fi erişim noktalarını da yenileyiverseniz? Küçük bir iş zaten.

Elif`,
    dec: dec({ tip: 'Kapsam dışını yazmak, kapsamı yazmak kadar önemlidir. Yeni istekler değişiklik süreciyle yönetilir.',
      o: [{ t: '“Tabii, ekleriz” diye cevap ver.', e: { k: -12, z: -10, b: -10, m: 8 }, f: 'Klasik kapsam kayması. “Küçük iş” 45 depoda büyüdü, bütçesi de yok.' },
          { t: 'Talebi kapsam dışı listesine işlediğini, Faz 2 için ayrı bir CR/teklif hazırlayabileceğini yaz.', e: { k: 8, m: 2 }, f: 'Talebi reddetmedin, yönettin. Elif kayda geçtiğini gördü.', best: 1 },
          { t: '“Kapsamımızda yok” diye kısa cevap ver.', e: { m: -10 }, f: 'Kapsamı korudun ama müşteriye bir yol göstermedin.' }] }) },
  { id: 'm12', ph: 2, kind: 'chat', from: 'burak', at: '3. hafta · Pzt 10:15', title: 'Geçiş stratejisi',
    msgs: ['Selam, geçiş planını konuşalım.', '45 depoyu tek hafta sonunda geçirelim, kafa kafaya bitsin. Ya da bölge bölge gidelim. Sen söyle.'],
    dec: dec({ tip: 'Büyük ve riskli geçişlerde pilot + dalga yaklaşımı riski erken ve küçük ölçekte görmeni sağlar.', d: ['wbs', 'İş kırılımı ve dalga planı'],
      o: [{ t: 'Big bang: hepsi bir hafta sonunda.', e: { z: 8, m: -5, t: -10 }, f: 'Bir sorun 45 depoyu birden durdurabilir, ayrıca bakım penceresi buna yetmez.' },
          { t: '2 depoda pilot, ardından 10’ar depoluk dalgalar; her dalga öncesi go/no-go.', e: { z: -3, k: 6, m: 6, t: 4 }, f: 'Doğru. Pilottan öğrendiğini sonraki dalgalara taşırsın. İlk dalgayı büyük depolardan seçersen Mart’taki yönetim kurulunda tasarruf görünür.', best: 1 },
          { t: 'Bölge bölge gidelim, pilot gereksiz.', e: { z: 2, m: -2 }, f: 'İlk bölge fiilen pilotun olur, etkisi de büyük olur.' }] }) },
  { id: 'm13', ph: 2, kind: 'chat', from: 'burak', at: '3. hafta · Pzt 14:30', title: 'Efor tahmini',
    msgs: ['Depo başına yarım gün yeter bence. Config hazır, gidip takacağız, o kadar.'],
    dec: dec({ tip: 'Üç noktalı tahmin (PERT): (İyimser + 4×Olası + Kötümser) / 6. Tahmini ekiple birlikte yap.',
      o: [{ t: 'Tamam, yarım gün üzerinden planlıyorum.', e: { z: -12, t: -5 }, f: 'Tek noktalı, iyimser bir tahmin. Saha gecikmeleri plana girmedi.' },
          { t: 'İyimser, olası ve kötümser süreyi birlikte çıkaralım, risk tamponunu şeffaf ekleyelim.', e: { z: 8, t: 6 }, f: '0,5 / 1 / 2 gün → yaklaşık 1,1 gün. Ekip tahminin sahibi olarak kaldı.', best: 1 },
          { t: '(Burak’a söylemeden süreyi ikiye katla.)', e: { z: 3, t: -8 }, f: 'Plan gerçekçileşti ama tamponlar şeffaf olmalı. Ekip öğrendiğinde güven zedelendi.' }] }) },
  { id: 'm14', ph: 2, kind: 'risk', at: '3. hafta · Sal 09:00', title: 'Risk kaydını oluştur' },
  { id: 'm14b', ph: 2, kind: 'meet', meet: 'vendor', at: '3. hafta · Çar 14:00', title: 'Tedarikçi görüşmesi' },
  { id: 'm15', ph: 2, kind: 'gate', gate: 2, at: '3. hafta · Cum 11:00', title: 'Kapı 2 · Planlama ve baseline onayı', from: 'deniz', req: ['reqs', 'stories', 'proc', 'risk', 'wbs'] },
  { id: 'm16', ph: 3, kind: 'event', at: '5. hafta · Pzt 08:40', title: 'Beklenmedik olay' },
  { id: 'm17', ph: 3, kind: 'chat', from: 'burak', at: '6. hafta · Pzt 09:20', title: 'Pilot sonuçları',
    msgs: ['İzmir ve Manisa pilotları bitti. Genel olarak iyi.', 'Ama İzmir’de hat yedeğe geçerken failover 3 saniye sürdü, WMS oturumları düştü. Yaklaşık 20 dakika iş durdu.', 'Kök neden BFD zamanlayıcı ayarları. Düzeltip test etmemiz 1 hafta sürer. Bu hafta müşteriye ne diyelim?'],
    dec: dec({ tip: 'Kötü haber erken ve kök neden + aksiyonla birlikte verilir. “Yeşil karpuz” rapor olmaz.',
      o: [{ t: 'Raporda “küçük sorunlar yaşandı” yazalım, detaya girmeyelim.', e: { m: -15, k: -5 }, f: 'Müşteri bunu depodan zaten duymuştu. Güven ciddi şekilde zedelendi.' },
          { t: 'Şeffaf olalım: kök neden ve düzeltme planıyla raporlayalım, dalga 1’i bir hafta erteleyelim.', e: { z: -5, m: 8, k: 8, t: 5 }, f: 'Sorumluluk aldın, çözüm getirdin. NFR’daki 2 saniye sınırı sayesinde sorunu net tanımladın.', best: 1 },
          { t: 'Takvim kaymasın, dalga 1’e devam.', e: { z: 5, m: -12, t: -6 }, f: 'Aynı hata 10 depoda tekrarlandı.' }] }) },
  { id: 'm17b', ph: 3, kind: 'meet', meet: 'boss', at: '6. hafta · Çar 15:00', title: 'Kemal Bey ile birebir' },
  { id: 'm18', ph: 4, kind: 'doc', doc: 'status', at: '7. hafta · Pzt 16:00', title: 'Haftalık durum raporunu yaz' },
  { id: 'm19', ph: 4, kind: 'meet', meet: 'cr', at: '8. hafta · Sal 11:00', title: 'Sponsorla acil görüşme' },
  { id: 'm20', ph: 4, kind: 'doc', doc: 'cr', at: '8. hafta · Sal 14:00', title: 'Değişiklik talebini CCB için hazırla' },
  { id: 'm21', ph: 4, kind: 'chat', from: 'zeynep', at: '9. hafta · Çar 10:05', title: 'Kaynak krizi',
    msgs: ['Kötü haber: beni haftaya başka bir projeye kaydırıyorlar.', 'Otomasyon yarım kalırsa son 20 depo elle yapılacak, hata riski çok yüksek.'],
    dec: dec({ tip: 'Kaynak çatışmasını veriyle yukarı taşı: etkiyi göster, kararı yetkili kişiye bırak.',
      o: [{ t: 'Ekiple hafta sonu çalışıp yetiştiririz.', e: { t: -15, z: 3 }, f: 'Yorgun ekip hata yapar, moral düştü.' },
          { t: 'Risk kaydındaki etkiyle kaynak yöneticisine ve PMO’ya eskale edeceğim: 2 hafta daha kalman gerekiyor.', e: { t: 8, z: 2 }, f: 'Etkinin sayısal karşılığını görünce Zeynep 2 hafta daha bırakıldı.', best: 1 },
          { t: 'Otomasyonu kendim bitiririm.', e: { z: -6, m: -4, t: -2 }, f: 'Proje yönetimi işi aksadı, raporlar gecikti.' }] }) },
  { id: 'm21b', ph: 4, kind: 'trace', at: '11. hafta · Pzt 09:00', title: 'İzlenebilirlik matrisi (gereksinim × UAT)' },
  { id: 'm22', ph: 5, kind: 'mail', at: '11. hafta · Pzt 09:30', title: 'Kabul testi', from: 'hakan', subj: 'Canlıya geçiş onayı hk.',
    body: `Merhaba,

Burak Bey tüm depoların geçtiğini ve canlıya geçiş onayı istediğini söyledi. Ama bizim operatörler sistemi gerçekten denemeden “tamam” demek istemiyorum.

Hakan`,
    dec: dec({ tip: 'UAT senaryoları gereksinimlerden türetilir; her kabul kriteri bir teste, her test bir gereksinime izlenebilir olmalı.', d: ['uat', 'UAT senaryoları ve kabul tutanağı'],
      o: [{ t: 'Network ekibi çalışıyor diyorsa canlıya geçelim.', e: { m: -10, k: -6 }, f: 'İş tarafının onayı olmadan yapılan geçiş, ilk sorunda tartışmaya döner.' },
          { t: 'Gereksinimlerden UAT senaryoları yazalım; operatörlerle failover testi dahil test edip imzalı kabul alalım.', e: { m: 10, k: 8 }, f: 'NFR-01 (2 saniye) test edildi ve geçti, kabul tutanağı imzalandı.', best: 1 },
          { t: 'Elif Hanım’dan e-posta onayı alalım, yeterli.', e: { m: -2, k: -3 }, f: 'Resmi onay var ama son kullanıcı test etmedi.' }] }) },
  { id: 'm23', ph: 5, kind: 'mail', at: '12. hafta · Pzt 10:00', title: 'Operasyona devir', from: 'murat', subj: 'Teşekkürler ve sonrası',
    body: `Merhaba,

Elinize sağlık, depolar sorunsuz çalışıyor. Yönetim kurulunda tasarruf rakamlarını sunduk, çok iyi karşılandı.

Peki bundan sonra destek nasıl işleyecek?

Murat`,
    dec: dec({ tip: 'Kapanış: operasyona devir, hypercare, öğrenilen dersler ve resmî kapanış.',
      o: [{ t: 'Teşekkür et, ekibi hemen diğer projelere dağıt.', e: { m: -8, t: 2 }, f: 'Devir dokümanı olmadan çıkılan proje ilk arızada geri çağrılır.' },
          { t: '2 haftalık hypercare, operasyona devir dokümanı ve destek akışını (kimi aramalı) paylaşacağını yaz.', e: { m: 8, t: 6 }, f: 'Hakan’ın “kimi arayacağız” sorusu da kapanmış oldu.', best: 1 },
          { t: 'Ekip sahada kalsın, ne zaman gerekirse.', e: { b: -12, t: -6 }, f: 'Bitiş kriteri olmayan destek, bütçesiz bir projeye dönüşür.' }] }) },
  { id: 'm24', ph: 5, kind: 'doc', doc: 'lessons', at: '12. hafta · Çar 10:00', title: 'Öğrenilen dersler raporunu yaz' },
  { id: 'm25', ph: 5, kind: 'gate', gate: 3, at: '12. hafta · Cum 11:00', title: 'Kapı 3 · Proje kapanışı', from: 'deniz', req: ['cr', 'trace', 'lessons', 'uat'] }
];

const events = [
  { id: 'm16', ph: 3, kind: 'mail', risk: 'tedarik', at: '5. hafta · Pzt 08:40', title: 'Donanım gecikmesi', from: 'ali', subj: 'ACİL: SD-WAN cihaz teslimatı',
    body: `Merhaba,

Üretici SD-WAN cihazlarının teslimatının 6 hafta gecikeceğini bildirdi. Elimizde sadece 12 cihaz var.

Nasıl ilerleyelim?
Ali`,
    dec: dec({ tip: 'Kritik yol değiştiğinde işleri yeniden sırala; beklerken yapılabilecek bağımsız işleri öne çek.',
      o: [{ t: 'Teslimatı bekleyelim.', e: { z: -15, m: -8, t: -4 }, f: '6 hafta boşa gitti.' },
          { t: '12 cihazla kritik depolardan başlayalım; beklerken şablon ve otomasyonu hazırlayalım. Müşteriye ve PMO’ya bilgi vereceğim.', e: { z: -4, t: 5, m: 3 }, f: 'Gecikmeyi 2 haftaya indirdin.', best: 1 },
          { t: 'Başka tedarikçiden %25 pahalıya alalım.', e: { b: -15, z: -2 }, f: 'Sponsor onayı olmadan bütçeyi deldin.' }] }) },
  { id: 'm16', ph: 3, kind: 'mail', risk: 'hat', at: '5. hafta · Pzt 08:40', title: 'Hat gecikmesi', from: 'elif', subj: 'Hat teslimatlarında gecikme',
    body: `Merhaba,

Kötü haber: 8 depoda yeni internet hatları 1 ay gecikmeli gelecekmiş. Operatör söz vermiyor.

Elif`,
    dec: dec({ tip: 'Dış bağımlılıklar risk kaydında olmalı, B planı hazırlanmalı.',
      o: [{ t: 'Bu 8 depoyu sessizce planın sonuna atalım.', e: { k: -6, m: -10 }, f: 'Plandaki değişiklikler görünür olmalı.' },
          { t: 'Geçici olarak 4G/LTE hat kullanalım; risk kaydını ve planı güncelleyip bildiriyorum.', e: { b: -4, m: 6, z: 2 }, f: 'Küçük bir maliyetle takvimi korudun.', best: 1 },
          { t: 'Hatlar gelene kadar her şeyi durduralım.', e: { z: -14, t: -5 }, f: '8 depo yüzünden 37 deponun işi durdu.' }] }) },
  { id: 'm16', ph: 3, kind: 'chat', risk: 'paydas', at: '5. hafta · Pzt 08:40', title: 'Paydaş değişikliği', from: 'selin',
    msgs: ['Merhaba, ben Selin. Elif Hanım ayrıldı, IT Müdürü olarak ben devraldım.', 'Neden bu üreticiyi seçtiğinizi anlamadım. Önceki şirketimde başka bir ürün kullanıyordum, baştan değerlendirelim mi?'],
    dec: dec({ tip: 'Karar günlüğü ve imzalı gereksinimler yeni paydaşın uyumu için en iyi araçtır.',
      o: [{ t: 'Peki, ürün seçimini baştan yapalım.', e: { z: -15, b: -10, t: -6 }, f: 'Aylarca yapılan iş çöpe gitti.' },
          { t: 'Bu hafta bir saat ayıralım: karar gerekçelerini ve onaylı gereksinimleri birlikte gözden geçirelim, endişelerinizi dinleyeyim.', e: { m: 8, z: -2 }, f: 'Selin kararın gerekçesini görünce onu sahiplendi.', best: 1 },
          { t: '(Onu atlayıp doğrudan sponsora şikâyet et.)', e: { m: -12 }, f: 'Yeni IT müdürüyle kötü bir başlangıç yaptın.' }] }) }
];

const concepts = {
  m1b: ['PMBOK', 'Geliştirme yaklaşımı ve yaşam döngüsü seçimi (tahminli, uyarlanabilir, hibrit)'],
  m6: ['BABOK', 'Paydaş analizi · Plan Stakeholder Engagement'],
  m11: ['PMBOK', 'Bütünleşik değişiklik kontrolü · kapsam kayması (scope creep)'],
  m12: ['PMBOK', 'Teslim stratejisi · aşamalı devreye alma ve risk azaltma'],
  m13: ['PMBOK', 'Tahminleme · uzman görüşü, üç noktalı tahmin, iyimserlik yanlılığı'],
  m16: ['PMBOK', 'Risk tepkisi · gerçekleşen riskte acil durum planı ve paydaş iletişimi'],
  m17: ['PMBOK', 'Kalite kontrol · kök neden analizi ve öğrenilen dersler'],
  m21: ['PMBOK', 'Kaynak yönetimi · kaynak dengeleme ve önceliklendirme'],
  m10c: ['BABOK', 'Süreç modelleme · hedef süreç (to-be), kulvarlar ve karar noktaları'],
  m21b: ['BABOK', 'Gereksinim izlenebilirliği · Trace Requirements'],
  m22: ['BABOK', 'Çözüm değerlendirme · kabul kriterleri ve UAT'],
  m23: ['PMBOK', 'Geçiş ve kapanış · operasyona devir, bilgi transferi'],
  'fb:kickoff': ['PMBOK', 'Proje başlangıcı · kickoff ve beklenti yönetimi'],
  'fb:req': ['BABOK', 'Elicitation · görüşme tekniği ve gereksinim doğrulama'],
  'fb:cr': ['PMBOK', 'Değişiklik kontrol kurulu (CCB) · etki analizi'],
  'fb:nacKick': ['PMBOK', 'Paydaş katılımı · geçmiş olayın yarattığı güvensizliği yönetme'],
  'fb:nacReq': ['BABOK', 'Elicitation · kısıtları ölçülebilir hale getirme'],
  h5: ['BABOK', 'Çözüm seçenekleri · tasarım kısıtları ve cihaz sınıflandırma'],
  h8: ['PMBOK', 'Risk azaltma · kademeli devreye alma ve geçiş kriterleri'],
  'fb:vendor': ['PMBOK', 'Tedarik yönetimi · müzakere ve sözleşme şartları'],
  'fb:boss': ['PMBOK', 'Paydaş katılımı · sponsor ile durum ve beklenti görüşmesi'],
  'dy:angry': ['PMBOK', 'Paydaş katılımı · üst yönetim beklentisi ve eskalasyon'],
  'dy:late': ['PMBOK', 'Müşteri iletişimi · gecikme bildirimi ve kurtarma planı'],
  'dy:conf': ['PMBOK', 'Ekip yönetimi · çatışma çözüm teknikleri'],
  'dy:buy': ['PMBOK', 'Tedarik yönetimi · teklif toplama ve satın alma kararı'],
  'dy:quit': ['PMBOK', 'Ekip yönetimi · motivasyon ve elde tutma'],
  'dy:reserve': ['PMBOK', 'Maliyet yönetimi · yönetim rezervi ve baseline değişikliği'],
  'dy:bug': ['PMBOK', 'Kalite maliyeti · uygunsuzluk maliyeti ve yeniden işleme']
};
const lanes = ['Depo personeli', 'Anadolu IT', 'SD-WAN sistemi', 'Ağyolu NOC', 'Operatör'];
const procRules = [
  { id: 'det', t: 'Arızanın fark edilmesi', kw: /arıza|kesinti|kop|düş|tespit|algıla/i },
  { id: 'fo', t: 'Yedek hatta otomatik geçiş', kw: /yedek|lte|failover|geçiş|otomatik/i },
  { id: 'al', t: 'Alarm ve kayıt (ticket)', kw: /alarm|bildir|uyar|ticket|kayıt|çağrı/i },
  { id: 'op', t: 'Operatöre arıza bildirimi', lane: 4 },
  { id: 'fix', t: 'Hattın onarılıp ana hatta dönülmesi', kw: /onar|düzel|geri dön|ana hat|tamir|çöz/i },
  { id: 'ver', t: 'Doğrulama ve kapanış', kw: /doğrula|kontrol|test|kapat|teyit/i }
];
const frs = [['FR-01', 'Depo ana hattı kesildiğinde 1 saniyenin altında yedek hatta geçiş'], ['FR-02', 'Failover sırasında WMS oturumları düşmez'], ['FR-03', 'Tüm cihazlar merkezden tek panelden izlenir'], ['FR-04', 'Gümrüklü depolarda ayrı ağ segmenti ve log saklama'], ['FR-05', 'Kurulum değişiklikleri yalnızca bakım penceresinde yapılır'], ['FR-06', 'WMS trafiği uygulama bazlı önceliklendirilir'], ['FR-07', 'Hat arızasında NOC’a otomatik alarm üretilir']];
const uatc = [['UAT-01', 'Ana hattı fiziksel olarak kopar, yedek hatta geçiş süresini ölç', ['FR-01']], ['UAT-02', 'Hat koparken el terminaliyle WMS’te sevkiyat işlemi yap', ['FR-01', 'FR-02']], ['UAT-03', 'Merkez panelinden 45 deponun durumunu görüntüle', ['FR-03']], ['UAT-04', 'Gümrüklü depoda segment ayrımını ve log kaydını doğrula', ['FR-04']], ['UAT-05', 'Hat yük altındayken WMS gecikmesini ölç', ['FR-06']], ['UAT-06', 'Hat arızasında NOC ekranında alarm oluştuğunu kontrol et', ['FR-07']], ['UAT-07', 'Değişiklik kayıtlarını bakım penceresi takvimiyle karşılaştır', ['FR-05']]];
const pers = {
  burak: 'Lider ruhlu; söz verdiği tarihe sadık ama işi devretmekte zorlanır.', emre: 'Sakin ve titiz; yoğunlukta sesini çıkarmaz, yorulduğunu geç fark ettirir.',
  zeynep: 'Hızlı ve yaratıcı; belirsizlikten sıkılır, net hedef ister.', can: 'Mükemmeliyetçi; kodu hakkında eleştiriye hassastır.',
  melis: 'Doğrudan konuşur; hata raporlarını sert bir dille yazabilir.', ozan: 'Müşteriyle arası iyi; teknik detayda dağılabilir.',
  ayse: 'Rekabetçi; hedef odaklı, iç toplantılardan sıkılır.', deren: 'Yaratıcı; geri bildirim ve takdir bekler.',
  ece: 'Hevesli ve öğrenmeye açık.', berk: 'Kendinden emin; bazen soru sormadan ilerler.', nil: 'Disiplinli ve düzenli.', tolga: 'Deneyimli ve rahat; rutinden sıkılır.', selim: 'İlişki odaklı; müşteriyle iyi anlaşır.'
};
const nacMissions = [
  { id: 'h1', ph: 0, kind: 'mail', at: '1. hafta · Pzt 09:05', title: 'Proje ataması', from: 'deniz', subj: 'Yeni görev: Şehir Hastanesi NAC POC’si', attach: ['nacbrief', 'pmo'],
    body: `Merhaba,

Şehir Hastanesi NAC POC’sinde proje yöneticisi ve iş analisti sensin. POC özetini ve PMO standardımızı ekte bulabilirsin.

Hastane ortamı farklıdır: her değişiklik hasta güvenliğine dokunur. Geçen yıl başka bir firmanın ürünü yoğun bakımda monitörleri ağdan düşürmüş, müşteri temkinli. Ekip ofisinde Anadolu Lojistik ve Belediye projeleri de sürüyor.

Bugün 14:00’te Dr. Leyla Şen ve biyomedikal şefi Hasan Öz ile POC açılışı var.

Deniz`, ack: 'Okudum, POC’yi üstleniyorum' },
  missions[1],
  { id: 'h3', ph: 0, kind: 'meet', meet: 'nacKick', at: '1. hafta · Pzt 14:00', title: 'POC açılış toplantısı' },
  { id: 'h4', ph: 0, kind: 'doc', doc: 'nacMin', at: '1. hafta · Pzt 16:00', title: 'Açılış tutanağını yaz ve dağıt' },
  { id: 'h5', ph: 1, kind: 'chat', from: 'ozan', at: '1. hafta · Sal 10:20', title: 'Tıbbi cihazlarda kimlik doğrulama',
    msgs: ['Selam, POC tasarımına başlıyorum.', 'Satış tarafı 802.1X’i “en güvenli” diye anlatmış. Tıbbi cihazlar için ne yapalım? Hepsine sertifika mı dağıtalım, yoksa farklı bir yol mu?'],
    dec: dec({ tip: 'Tıbbi cihazlara ajan veya sertifika kurmak üretici garantisini bozabilir. Cihaz sınıfına göre yöntem seç.', d: ['nacDesign', 'Kimlik doğrulama tasarım kararı'],
      o: [{ t: 'Hepsine 802.1X; en güvenlisi bu.', e: { k: -6, m: -4 }, f: 'Tıbbi cihazların çoğu 802.1X desteklemiyor; tasarım geri döndü.' },
          { t: 'Kullanıcı cihazlarına 802.1X, tıbbi cihaz ve IoT’ye profilleme ile MAC tabanlı doğrulama (MAB); envanterle eşleştir.', e: { k: 5, m: 3 }, f: 'Sınıf bazlı tasarım biyomedikal ekibin de içine sindi.', best: 1 },
          { t: 'Tıbbi cihazları NAC kapsamı dışında bırak.', e: { k: -4, m: 1 }, f: 'Risk azaldı ama hastanenin en büyük açığı kapsam dışında kaldı.' }] }) },
  { id: 'h6', ph: 1, kind: 'meet', meet: 'nacReq', at: '1. hafta · Çar 10:00', title: 'Biyomedikal ile gereksinim görüşmesi' },
  { id: 'h7', ph: 1, kind: 'doc', doc: 'nacReq', at: '1. hafta · Per 09:00', title: 'POC gereksinim dokümanını yaz' },
  { id: 'h8', ph: 2, kind: 'chat', from: 'leyla', at: '2. hafta · Pzt 11:00', title: 'Geçiş modu',
    msgs: ['Merhaba, gereksinimleri okudum, emeğinize sağlık.', 'Başhekim yardımcısı POC’nin hızlı sonuç vermesini istiyor; “ilk günden yetkisiz cihazları engelleyelim” diyor. Siz ne önerirsiniz?'],
    dec: dec({ tip: 'Kademeli yaklaşım: izleme → kısıtlı uygulama → tam uygulama. Her aşamaya ölçülebilir geçiş kriteri koy.', d: ['nacMode', 'Geçiş modu kararı'],
      o: [{ t: 'İlk günden engelleme moduna geçelim; hızlı sonuç görülür.', e: { m: 3, z: 2, k: -8 }, f: 'İkinci gece bir infüzyon pompası ağdan düştü; POC durduruldu ve güven zedelendi.' },
          { t: 'İki hafta izleme modunda envanteri doğrulayalım; yüzde 95 doğru sınıflandırmaya ulaşınca idari binada uygulamaya, klinik alana oda oda geçelim.', e: { k: 5, m: 4, z: -2 }, f: 'Başhekim yardımcısı ikna oldu; ölçülebilir geçiş kriteri POC raporunun omurgası oldu.', best: 1 },
          { t: 'Başhekim yardımcısıyla doğrudan görüşüp yöntemi siz anlatın deyin.', e: { m: -3 }, f: 'Sorumluluğu müşteriye ittin; Dr. Leyla seni ara buluculuk yapmamakla eleştirdi.' }] }) },
  { id: 'h9', ph: 2, kind: 'gate', gate: 1, at: '2. hafta · Cum 11:00', title: 'Kapı · POC planı incelemesi', from: 'deniz', req: ['nacMin', 'nacReq', 'nacDesign', 'nacMode'] }
];
const scenarios = {
  sdwan: { id: 'sdwan', title: 'SD-WAN dönüşümü', proj: 'Anadolu Lojistik · SD-WAN', len: '12 hafta · yaklaşık 3–4 saat', desc: '45 depoyu MPLS’ten SD-WAN’a taşı; ekip ofisinde iki proje daha yürüt. Tüm özellikler: canlı toplantılar, sprintler, EVM, faz kapıları.', missions, events },
  nac: { id: 'nac', title: 'Şehir Hastanesi · NAC POC', proj: 'Şehir Hastanesi · NAC POC', len: '2 hafta · yaklaşık 45–60 dakika', desc: 'Hastanede ağ erişim kontrolü POC’si: klinik riskler, biyomedikal paydaşlar, tıbbi cihaz kısıtları. Canlı açılış ve gereksinim görüşmeleri, iki karar, POC plan kapısı.', missions: nacMissions, events: [], limitId: 'h9', endT: 'POC planı tamamlandı', endM: 'Şehir Hastanesi POC planını kapıdan geçirdin. Gerçekte POC altı hafta sürer; bu senaryo planlama ve paydaş yönetimine odaklanıyor.' },
  sdwanShort: { id: 'sdwanShort', title: 'SD-WAN · Kickoff haftası', proj: 'Anadolu Lojistik · SD-WAN', len: '1 hafta · yaklaşık 20–30 dakika', desc: 'Projenin ilk haftası: atama, metodoloji, kickoff toplantısı, tutanak, başlatma belgesi, RACI ve Kapı 1. Kısa bir deneme için.', missions, events, limitId: 'm8', short: true }
};
return { chars, phases, refs, docs, meetings, raci, risks, missions, events, roles, team, projects, otasks, blockers, candidates, customers, scenarios, concepts, lanes, procRules, frs, uatc, pers };
})();
