// Proje Masası · zaman, ekip ofisi, patron, sprintler, EVM, planlama
"use strict";
/* ---------- time, office, boss & portfolio ---------- */
const WD = { 'Pzt': 0, 'Sal': 1, 'Çar': 2, 'Per': 3, 'Cum': 4 };
const WDN = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
const mday = m => { const r = /(\d+)\. hafta · (\S+)/.exec((m && m.at) || ''); return r ? (+r[1] - 1) * 5 + (WD[r[2]] || 0) : 0; };
const atMin = m => { const r = /(\d{1,2}):(\d{2})/.exec((m && m.at) || ''); return r ? +r[1] * 60 + +r[2] : 540; };
const dayLabel = d => `${Math.floor(d / 5) + 1}. hafta · ${WDN[d % 5]}`;
const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
const due = m => mday(m) + (m.kind === 'meet' ? 0 : 1);
const OT = id => G.otasks.find(x => x.id === id);
const projName = id => (G.projects.find(p => p.id === id) || {}).s || id;
const isOpen = x => x.u <= S.day;
const mem = id => S.office.team.find(p => p.id === id);
const here = () => S.office.team.filter(p => !p.gone && p.from <= S.day);
const RATE = { net: 9000, dev: 9500, qa: 8000, sales: 8500, mkt: 7000, pre: 10000 };
const rateOf = p => RATE[p.role] * (p.lvl === 'Junior' ? 0.6 : p.lvl === 'Kıdemli' ? 1.3 : 1);
const FIXED = { sdwan: { amt: 3100000, day: 20, t: 'SD-WAN cihazları ve lisans alımı' }, nac: { amt: 350000, day: 12, t: 'POC lisansları' }, izl: { amt: 150000, day: 6, t: 'Sunucu ve lisanslar' } };
const dBud = x => x.e * 9000 * 1.2;
const BAC = p => G.otasks.filter(x => x.p === p).reduce((a, x) => a + dBud(x), 0) + FIXED[p].amt + ((S.office.reserve || {})[p] || 0);
if (!G._scaled) { G._scaled = 1; G.otasks.forEach(x => { x.e = Math.round(x.e * 1.3 * 2) / 2; }); }
const effE = x => (S.office && S.office.tasks[x.id].cutTo) || x.e;
const SP_DAY = 0.8, FIB = [1, 2, 3, 5, 8, 13];
const estDays = it => it.unit === 'SP' ? it.est * SP_DAY : it.est;
const agileRole = r => S.method === 'scrum' || (S.method === 'hybrid' && (r === 'dev' || r === 'qa'));
const TL = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
const kTL = n => Math.abs(n) >= 1e6 ? (n / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' M TL' : Math.round(n / 1000).toLocaleString('tr-TR') + ' bin TL';
function ensureOffice() {
  if (S.day === undefined) S.day = 0;
  if (S.boss === undefined) S.boss = 70;
  if (S.min === undefined) S.min = 540;
  S.dyn = S.dyn || {}; S.order = S.order || {};
  if (!S.office || !S.office.team) {
    const tasks = {}; G.otasks.forEach(x => { tasks[x.id] = { prog: 0, done: false, blocked: '', doneAt: null, late: false }; });
    const team = G.team.map(p => ({ id: p.id, role: p.role, h: p.h, lvl: 'Orta', skill: 1, mentor: null, idle: 0, from: 0, gone: false }));
    const en = {}; team.forEach(p => { en[p.id] = 100; });
    S.office = { tasks, team, en, health: { sdwan: 75, nac: 75, izl: 75 }, feed: [], sel: null, ub: 0, dailies: 0, lastDaily: -1, dailyLog: null, mods: {}, retro: null, menu: null, hire: false };
    feed('Ekip ofisine hoş geldin. Teslimatların iş kalemleri ekip tahminleriyle backlog’a düşer; önceliklendirme ve atama senin.');
  }
  const O = S.office;
  if (!O.items) {
    O.items = []; O.seq = 0;
    G.otasks.forEach(x => { const s = O.tasks[x.id]; if (s.who && s.who.length && !s.done) O.items.push({ id: 'w' + (++O.seq), d: x.id, t: x.t, r: x.r, est: x.e, unit: 'gün', who: s.who.slice(), w: s.prog, state: 'doing', ac: '', created: S.day, sprint: null }); delete s.who; });
  }
  O.ac = O.ac || { sdwan: 0, nac: 0, izl: 0 }; O.bench = O.bench || 0; O.hist = O.hist || []; O.sprints = O.sprints || []; O.fixedPaid = O.fixedPaid || {}; O.busy = O.busy || {};
  G.otasks.filter(x => isOpen(x) && !O.tasks[x.id].done).forEach(spawnItems);
  O.team.forEach(p => { if (!p.lvl) p.lvl = p.junior ? 'Junior' : (G.candidates.find(c => c.id === p.id) || {}).lvl || 'Orta'; });
}
function feed(t) { S.office.feed.unshift({ at: `${dayLabel(S.day)} ${hhmm(S.min)}`, t }); S.office.feed = S.office.feed.slice(0, 60); }
const items = () => S.office.items;
const myItems = id => items().filter(it => it.state !== 'done' && it.who.includes(id));
const curSprint = () => S.office.sprint && !S.office.sprint.closed ? S.office.sprint : null;
const depsOk = id => (OT(id).dep || []).every(d => { const x = OT(d), st = S.office.tasks[d]; return isOpen(x) && (st.done || st.prog >= 0.7 * effE(x)); });
const depWait = id => (OT(id).dep || []).filter(d => { const x = OT(d), st = S.office.tasks[d]; return !(isOpen(x) && (st.done || st.prog >= 0.7 * effE(x))); }).map(d => OT(d).t);
const workable = it => it.state !== 'done' && depsOk(it.d) && (!agileRole(it.r) || (curSprint() && curSprint().items.includes(it.id)));
function critical() {
  const O = S.office, memo = {}, succ = {}; G.otasks.forEach(x => (x.dep || []).forEach(d => { (succ[d] = succ[d] || []).push(x.id); }));
  const rem = x => O.tasks[x.id].done ? 0 : Math.max(0, effE(x) - O.tasks[x.id].prog);
  const L = id => memo[id] !== undefined ? memo[id] : (memo[id] = rem(OT(id)) + Math.max(0, ...(succ[id] || []).map(L)));
  const crit = new Set();
  G.projects.forEach(p => { const starts = G.otasks.filter(x => x.p === p.id && !O.tasks[x.id].done && !(x.dep || []).some(d => !O.tasks[d].done)); if (!starts.length) return;
    let cur0 = starts.sort((a, b) => L(b.id) - L(a.id))[0].id; while (cur0) { crit.add(cur0); const nx = (succ[cur0] || []).filter(s => !O.tasks[s].done).sort((a, b) => L(b) - L(a))[0]; cur0 = nx; } });
  return crit;
}
const wip = () => S.method === 'kanban' ? 1 : 2;
const atDesk = p => S.min < 1080 || (p.ot === S.day && S.min < 1200);
function spend(mins) { if (!S || !S.office) return; const from = S.min; S.min = Math.min(S.min + mins, 23 * 60 + 59); work(from, S.min); }
function speed(p, it, n) {
  const O = S.office;
  let sp = DF().sp * p.skill * (1 / n) * (p.role === it.r ? 1 : (O.mods.pair ? 0.7 : 0.5)) * (O.en[p.id] < 30 ? 0.5 : 1) * (O.mods.extraEng > S.day && it.r === 'net' ? 1.3 : 1);
  if (here().some(q => q.mentor === p.id)) sp *= 0.7;
  return sp;
}
function work(from, to) {
  const O = S.office; if (!O || to <= from) return;
  here().forEach(p => {
    if (p.off > S.day) return;
    const end = p.ot === S.day ? 1200 : 1080;
    const s = Math.max(from, 540), e = Math.min(to, end); let hrs = Math.max(0, (e - s) / 60); if (!hrs) return;
    const tot = hrs; const busy = Math.min(hrs, O.busy[p.id] || 0); hrs -= busy; O.busy[p.id] = (O.busy[p.id] || 0) - busy;
    const otH = Math.max(0, Math.min(to, end) - Math.max(from, 1080)) / 60;
    const cost = rateOf(p) * (tot / 8) + rateOf(p) * 0.5 * (otH / 8);
    const mine = myItems(p.id).filter(it => !it.blocked && workable(it)), n = mine.length;
    if (!n) { O.bench += cost * 0.3; p.idleH = (p.idleH || 0) + hrs; }
    mine.forEach(it => {
      const x = OT(it.d), st = O.tasks[it.d], sp = speed(p, it, n) * hrs / 8;
      it.w += sp; if (!st.done) st.prog = Math.min(x.e, st.prog + sp);
      if (it.start === undefined) it.start = S.day;
      O.ac[x.p] += cost / n;
      const pb = DF().bl * ((O.mods.testenv && (it.r === 'qa' || it.r === 'dev')) ? 0.003 : 0.006) * hrs;
      if (Math.random() < pb) { const l = G.blockers[it.r]; it.blocked = l[Math.floor(Math.random() * l.length)]; it.seen = !agileRole(it.r) ? false : false; it.bday = S.day; st.bday = S.day; feed(`${nm(p.id)}: “${it.t}” işinde bir sorun çıktı.`); }
    });
    O.en[p.id] = clamp(O.en[p.id] + (n === 0 ? 1 : n === 1 ? (S.method === 'kanban' ? -0.25 : -0.4) : (O.mods.wip ? -0.6 : -1)) * hrs - (otH ? 2.5 * otH : 0));
    if (n === 0) p.idle = (p.idle || 0) + hrs / 8;
  });
  resolve();
}
function resolve() {
  const O = S.office;
  G.otasks.forEach(x => {
    const st = O.tasks[x.id]; if (st.done || !isOpen(x)) return;
    if (st.prog >= effE(x) - 1e-6) {
      st.done = true; st.doneAt = S.day; const ok = S.day <= x.d;
      O.health[x.p] = clamp(O.health[x.p] + (ok ? 4 : 1)); if (x.p === 'sdwan') apply({ m: ok ? 2 : 0 });
      if (S.method === 'kanban') apply({ m: 1 });
      feed(`Teslimat tamamlandı: ${x.t}${ok ? '' : ' (gecikmeli)'}.`); toast(`Teslimat tamamlandı: ${x.t}`);
      items().filter(it => it.d === x.id && it.state !== 'done').forEach(it => { it.state = 'done'; it.doneAt = S.day; it.who = []; });
    }
  });
  items().forEach(it => {
    if (it.state === 'done') return;
    if (it.who.length && it.state === 'todo') it.state = 'doing';
    if (it.w >= estDays(it) - 1e-6) {
      it.state = 'done'; it.doneAt = S.day; const who = it.who.slice(); it.who = [];
      const st = O.tasks[it.d];
      defectCheck(it, who, st);
      if (!st.done && !items().some(o => o.d === it.d && o.state !== 'done')) { const x = OT(it.d), rem = Math.max(0.5, Math.round((x.e - st.prog) * (0.8 + Math.random() * 0.3) * 2) / 2); const nx = mkItem(x, `Ek iş: kalan kapsam · ${x.t}`, rem, 'Teslimatın kalan kısmı tamamlanır ve müşteri onaylar.'); feed(`${nm(who[0] || 'burak')}: “${it.t}” bitti ama “${x.t}” tahminden uzun sürüyor. Ekip ek iş açtı (${nx.est} ${nx.unit}).`); toast(`“${x.t}” tahminden uzun sürüyor, ek iş açıldı`); }
      else feed(`${who.map(w => nm(w).split(' ')[0]).join(', ')}: “${it.t}” tamamlandı.`);
    }
  });
}
function defectCheck(it, who, st) {
  const O = S.office; if (it.rw || !['net', 'dev'].includes(it.r) || st.done) return;
  let p = 0.1 + (who.some(w => O.en[w] < 40) ? 0.12 : 0) + (who.some(w => (mem(w) || {}).ot === S.day || ((mem(w) || {}).otCount || 0) >= 2) ? 0.08 : 0) - (O.mods.testenv ? 0.05 : 0) - (O.mods.trace ? 0.03 : 0) - (O.mods.triage ? 0.04 : 0);
  p = Math.max(0.02, p * DF().bl); if (Math.random() >= p) return;
  const x = OT(it.d), days = Math.max(0.5, Math.round(estDays(it) * (0.25 + Math.random() * 0.2) * 2) / 2);
  const nx = mkItem(x, `Hata düzeltme · ${it.t.split(' · ')[0]}`, days, 'Hata giderilir, tekrar test edilir ve kök neden kayda geçer.'); nx.rw = 1;
  st.prog = Math.max(0, st.prog - days);
  O.defects = O.defects || {}; O.defects[x.p] = (O.defects[x.p] || 0) + 1; O.health[x.p] = clamp(O.health[x.p] - 1);
  feed(`Kalite: “${it.t}” işinde hata bulundu, yeniden işleme (rework) kalemi açıldı (${days} gün).${who.some(w => O.en[w] < 40) ? ' Yorgun çalışmak hatayı artırıyor.' : ''}`);
  if (x.p === 'sdwan' && O.defects.sdwan >= 3 && !S.dyn['dy:bug']) addDyn('dy:bug', 'elif', 'Kurulumlarda tekrar eden hatalar', `Merhaba,

Son kurulumlarda üst üste konfigürasyon hataları çıktı ve depolarımız ikinci kez bakım penceresi beklemek zorunda kaldı. Kalite konusunda nasıl bir önlem alacaksınız?

Elif`, [
    { t: 'Kök neden analizi yap; konfigürasyon şablonuna otomatik doğrulama ve kurulum sonrası kontrol listesi ekle.', e: { z: -2, m: 3 }, h: 3, act: 'quality', f: 'Kök neden şablondaki eksik bir parametre çıktı. Doğrulama eklendi, hata oranı düştü ama bir hafta yavaşladınız.' },
    { t: 'Hataları hızlıca yamala, müşteriye özür dile.', e: { m: 1 }, h: 1, f: 'Bu seferlik kapandı ama kök neden çözülmediği için hatalar sürebilir.' },
    { t: 'Kurulumdan önce Melis’in her depoyu ayrıca test etmesini iste.', e: { z: -3, t: -2 }, h: 2, act: 'testgate', f: 'Hatalar sahaya inmeden yakalanıyor ama test darboğaz oldu.' }],
    'Kalitesizliğin maliyeti (rework, ikinci bakım penceresi, güven kaybı) önlemenin maliyetinden genelde yüksektir.', { p: 'sdwan' });
}
function addItem(d, t, r, est, ac) {
  const O = S.office, x = OT(d); if (!x || !t.trim() || !(est > 0)) return null;
  const unit = agileRole(r) ? 'SP' : 'gün';
  const it = { id: 'w' + (++O.seq), d, t: t.trim().slice(0, 90), r, est: +est, unit, who: [], w: 0, state: 'todo', ac: (ac || '').trim().slice(0, 300), created: S.day, sprint: null };
  O.items.push(it); spend(5);
  if (curSprint() && unit === 'SP' && S.method === 'scrum') feed('Not: sprint içinde açılan yeni iş, bir sonraki sprint planlamasına kadar backlog’da bekler.');
  return it;
}
const TPL = { net: [['Keşif ve tasarım', 0.25], ['Kurulum ve konfigürasyon', 0.55], ['Doğrulama ve dokümantasyon', 0.2]], dev: [['Tasarım ve analiz', 0.2], ['Geliştirme', 0.6], ['Birim test ve kod inceleme', 0.2]], qa: [['Test planı ve senaryolar', 0.35], ['Test koşumu', 0.45], ['Hata raporu ve tekrar test', 0.2]], sales: [['Müşteri görüşmesi', 0.3], ['Teklif / sözleşme hazırlığı', 0.5], ['Onay süreci takibi', 0.2]], mkt: [['İçerik planı', 0.3], ['Tasarım ve üretim', 0.5], ['Yayın ve takip', 0.2]], pre: [['Mevcut durum analizi', 0.4], ['Çözüm dokümanı', 0.6]] };
const ACT = { net: 'Kurulum sonrası bağlantı ve yedeğe geçiş testleri başarılı olur.', dev: 'Geliştirilen özellik test ortamında kabul senaryolarını geçer.', qa: 'Test raporu müşteriyle paylaşılır, kritik hata kalmaz.', sales: 'Müşteri dokümanı inceler ve onaylar.', mkt: 'İçerik müşteri onayından geçer ve yayına hazır olur.', pre: 'Çözüm dokümanı teknik ekip ve müşteri tarafından onaylanır.' };
const toFib = days => FIB.reduce((a, b) => Math.abs(b - days / SP_DAY) < Math.abs(a - days / SP_DAY) ? b : a, 1);
function mkItem(x, t, days, ac) {
  const O = S.office, ag = agileRole(x.r);
  const it = { id: 'w' + (++O.seq), d: x.id, t, r: x.r, est: ag ? toFib(days) : days, unit: ag ? 'SP' : 'gün', who: [], w: 0, state: 'todo', ac: ag ? (ac || ACT[x.r]) : '', created: S.day, sprint: null };
  O.items.push(it); return it;
}
function spawnItems(x) {
  if (items().some(it => it.d === x.id)) return;
  const bias = 0.75 + Math.random() * 0.2;
  TPL[x.r].forEach(([n, f]) => mkItem(x, `${n} · ${x.t}`, Math.max(0.5, Math.round(x.e * f * bias * 2) / 2)));
}
function convertItems() { items().forEach(it => { if (it.state === 'done') return; const ag = agileRole(it.r); if (ag && it.unit !== 'SP') { it.est = toFib(Math.max(0.5, it.est - it.w)); it.w = 0; it.unit = 'SP'; it.ac = it.ac || ACT[it.r]; } if (!ag && it.unit === 'SP') { it.est = Math.max(0.5, Math.round(it.est * SP_DAY * 2) / 2); it.w = 0; it.unit = 'gün'; } }); }
function assign(iid, pid) {
  const O = S.office, it = items().find(i => i.id === iid), p = mem(pid);
  if (!it || it.state === 'done' || !p) return;
  if (p.gone || p.from > S.day) { toast(nm(pid) + ' şu an ofiste değil.'); return; }
  if (!depsOk(it.d)) { toast(`Bu iş öncül teslimatı bekliyor: ${depWait(it.d).join(', ')}. Öncül yüzde 70’e gelince başlayabilir.`); return; }
  if (!workable(it)) { toast(S.method === 'hybrid' || S.method === 'scrum' ? 'Bu iş henüz bir sprintte değil. Önce sprint planlamasına al.' : 'Bu iş şu an atanamaz.'); return; }
  if (it.who.includes(pid)) return;
  if (myItems(pid).length >= wip()) { toast(S.method === 'kanban' ? `Kanban WIP limiti: ${nm(pid)} aynı anda tek iş alabilir.` : `${nm(pid)} zaten iki işte. Önce birini al.`); return; }
  if (it.who.length >= 2) { toast('Bir işe en fazla iki kişi atanabilir.'); return; }
  it.who.push(pid); if (it.state === 'todo') it.state = 'doing';
  if (p.role !== it.r) toast(`${nm(pid)} bu işin uzmanı değil, yarı hızda çalışır.`);
  O.sel = null; save(); render();
}
function unblock(iid) {
  const O = S.office, cap = O.lastDaily === S.day ? 3 : 2, it = items().find(i => i.id === iid);
  if (O.ub >= cap) { toast('Bugün engel çözmeye ayırabileceğin zaman doldu. Önceliklendir.'); return; }
  O.ub++; it.blocked = ''; spend(30); feed(`“${it.t}”: engeli çözdün.`); save(); render();
}
function lowest() { const c = here(); c.sort((a, b) => (b.idle || 0) - (a.idle || 0) || (a.skill - b.skill)); return c[0]; }
function fire(pid, byBoss) {
  const O = S.office, p = mem(pid); if (!p || p.gone) return;
  p.gone = true; O.menu = null;
  items().forEach(it => { it.who = it.who.filter(w => w !== pid); });
  O.team.forEach(q => { if (q.mentor === pid) q.mentor = null; });
  here().forEach(q => { O.en[q.id] = clamp(O.en[q.id] - 6); });
  apply({ t: byBoss ? -10 : -6, b: 2 });
  feed(`${nm(pid)} işten çıkarıldı${byBoss ? ' (Kemal Bey’in kararı)' : ''}. Ekipte tedirginlik var.`);
}
function hire(cid, free) {
  const O = S.office, c = G.candidates.find(x => x.id === cid);
  if (!c || O.team.some(p => p.id === cid)) return;
  if (S.boss < 50 && !free) { toast('Kemal Bey işe alımı onaylamadı: “Önce mevcut ekibi verimli kullan.”'); S.boss = clamp(S.boss - 1); O.hire = false; save(); render(); return; }
  O.team.push({ id: cid, role: c.role, h: c.h, lvl: c.lvl, skill: c.skill, mentor: null, idle: 0, from: S.day + 3, gone: false, junior: c.lvl === 'Junior' });
  O.en[cid] = 100; if (!free) apply({ b: -c.cost }); O.bench += 25000; S.boss = clamp(S.boss - (free ? 0 : 2)); O.hire = false;
  feed(`${nm(cid)} (${c.lvl} ${G.roles[c.role]}) işe alındı, ${dayLabel(S.day + 3)} başlıyor.`);
  spend(30); save(); render();
}
function addDyn(id, from, subj, body, o, tip, extra) {
  if (S.dyn[id]) return;
  S.dyn[id] = Object.assign({ o, tip: tip || '', day: S.day }, extra || {});
  S.mails.unshift({ id, from, subj, body, at: `${dayLabel(S.day)} · ${hhmm(S.min)}`, read: false, dy: id });
  toast(`${nm(from)}: ${subj}`);
}
function doAct(act, ctx) {
  const O = S.office;
  if (act === 'fire_low') { const p = lowest(); if (p) fire(p.id, false); }
  if (act === 'rush' && ctx.t) { const x = OT(ctx.t), st = O.tasks[ctx.t]; st.prog = Math.min(x.e, st.prog + x.e * 0.25); O.ac[x.p] += x.e * 0.25 * 9000 * 1.5; here().filter(p => p.role === x.r).forEach(p => { O.en[p.id] = clamp(O.en[p.id] - 20); }); resolve(); }
  if (act === 'cut' && ctx.t) { const x = OT(ctx.t), st = O.tasks[ctx.t]; st.cutTo = Math.max(st.prog, x.e * 0.85); resolve(); }
  if (act === 'comp' && ctx.p) O.ac[ctx.p] += 40000;
  if (act === 'quality') { O.mods.testenv = 1; O.mods.triage = 1; here().filter(p => p.role === 'net').forEach(p => { O.busy[p.id] = (O.busy[p.id] || 0) + 4; }); }
  if (act === 'testgate') { O.mods.trace = 1; }
  if (act === 'mediate' && ctx.a) { [ctx.a, ctx.b].forEach(id => { if (mem(id) && !mem(id).gone) { O.en[id] = clamp(O.en[id] + 10); O.busy[id] = (O.busy[id] || 0) + 1; } }); O.conflict = 0; spend(45); }
  if (act === 'triage') { O.mods.triage = 1; O.conflict = 0; spend(20); }
  if (act === 'ignore') { O.conflict = (O.conflict || 0) + 1; [ctx.a, ctx.b].forEach(id => { if (mem(id) && !mem(id).gone) O.en[id] = clamp(O.en[id] - 8); }); }
  if (act === 'rest' && ctx.who) { const p = mem(ctx.who); if (p && !p.gone) { p.off = S.day + 3; O.en[p.id] = clamp(O.en[p.id] + 30); p.low = 0; p.quitAt = 0; items().forEach(it => { it.who = it.who.filter(w => w !== p.id); }); spend(30); } }
  if (act === 'raise' && ctx.who) { const p = mem(ctx.who); if (p && !p.gone) { O.en[p.id] = clamp(O.en[p.id] + 25); p.low = 0; p.quitAt = 0; O.ac[G.projects[0].id] += 75000; p.raise = 1; } }
  if (act === 'noact' && ctx.who) { const p = mem(ctx.who); if (p) p.quitAt = S.day + 3; }
  if (act === 'recover') S.recovery = S.day + 5;
  if (act === 'defend') { const avgH = Object.values(O.health).reduce((a, b) => a + b, 0) / 3; S.boss = clamp(S.boss + (avgH >= 55 ? 4 : -6)); if (avgH >= 55) { O.freeHire = 1; feed('Kemal Bey ek kaynak için onay verdi: bir işe alım bütçesiz.'); } }
}
function evm(p) {
  const O = S.office, t = S.day;
  let pv = 0, ev = 0;
  G.otasks.filter(x => x.p === p).forEach(x => { pv += dBud(x) * clamp((t - x.u) / Math.max(1, x.d - x.u), 0, 1); ev += dBud(x) * Math.min(1, O.tasks[x.id].prog / x.e); });
  if (t >= FIXED[p].day) pv += FIXED[p].amt;
  if (O.fixedPaid[p]) ev += FIXED[p].amt;
  const ac = O.ac[p], bac = BAC(p), cpi = ac > 0 ? ev / ac : 1, spi = pv > 0 ? ev / pv : 1;
  return { pv, ev, ac, bac, cpi, spi, eac: cpi > 0 ? bac / cpi : bac };
}
function bossCheck() {
  const O = S.office, avgH = Object.values(O.health).reduce((a, b) => a + b, 0) / 3, avgV = Object.values(S.v).reduce((a, b) => a + b, 0) / 5;
  const late = G.otasks.filter(x => isOpen(x) && !O.tasks[x.id].done && S.day > x.d).length;
  const E = G.projects.map(p => ({ p, e: evm(p.id) })), wc = E.slice().sort((a, b) => a.e.cpi - b.e.cpi)[0], ws = E.slice().sort((a, b) => a.e.spi - b.e.spi)[0];
  const benchW = O.bench - (O.benchSeen || 0); O.benchSeen = O.bench;
  let delta = (avgH - 66) / 5 + (avgV - 66) / 6 - late * 2;
  if (wc.e.cpi < 0.9) delta -= 3; if (ws.e.spi < 0.85) delta -= 3; if (benchW > 100000) delta -= 2;
  S.boss = clamp(S.boss + Math.min(DF().cap, Math.round(delta < 0 ? delta * DF().neg : delta)));
  const sd = evm('sdwan'); apply({ b: sd.cpi < 0.9 ? -4 : sd.cpi < 1 ? -1 : 1 });
  const wk = Math.floor(S.day / 5);
  const notes = [];
  if (late) notes.push(`${late} teslimat son tarihini geçmiş durumda.`);
  if (wc.e.cpi < 0.95) notes.push(`${wc.p.n} maliyette sapıyor (CPI ${wc.e.cpi.toFixed(2)}).`);
  if (ws.e.spi < 0.9) notes.push(`${ws.p.n} takvimin gerisinde (SPI ${ws.e.spi.toFixed(2)}).`);
  if (benchW > 100000) notes.push(`Bu hafta ekip boşta beklerken ${kTL(benchW)} maliyet oluştu. İş planlamasına dikkat et.`);
  const body = S.boss >= 70 ? `Merhaba,\n\nBu haftaki tabloyu gördüm, iyi gidiyor. ${notes.join(' ')} Böyle devam.\n\nKemal`
    : S.boss >= 45 ? `Merhaba,\n\nHaftalık tabloya baktım. ${notes.join(' ') || 'Bazı noktalar beni düşündürüyor.'} Gelecek hafta daha iyi bir tablo görmek istiyorum.\n\nKemal`
    : `Merhaba,\n\nAçık konuşacağım: memnun değilim. ${notes.join(' ')} Müşteriler beni doğrudan arıyor. Bu böyle devam edemez.\n\nKemal`;
  S.mails.unshift({ id: 'boss-w' + wk, from: 'kemal', subj: `Haftalık değerlendirme · ${wk}. hafta`, body, at: `${dayLabel(S.day)} · 09:00`, read: false });
  toast('Kemal Bey haftalık değerlendirmesini gönderdi');
  if (S.boss < 32 && !S.dyn['dy:angry' + wk]) addDyn('dy:angry' + wk, 'kemal', 'Acil: Bu gidişat kabul edilemez', 'Odama gel. Ya ekibinde bir değişiklik yaparsın ya da ben yaparım. 3 gün içinde bir karar bekliyorum.\n\nKemal', [
    { t: 'En az verimli çalışan kişiyi işten çıkar.', e: { t: -6 }, boss: 8, act: 'fire_low', f: 'Kemal Bey rahatladı ama ekipte güven sarsıldı. İş yükü kalanlara bindi.' },
    { t: 'Sorumluluğu üstlen ve bir haftalık kurtarma planı sun.', e: { t: 2 }, boss: 5, act: 'recover', f: 'Kemal Bey sana bir hafta süre verdi. Hafta sonunda tablo düzelmezse kendisi karar verecek.' },
    { t: 'Ekibini savun, gecikmelerin nedenlerini veriyle anlat ve ek kaynak iste.', e: { t: 4 }, boss: 0, act: 'defend', f: 'Sonuç, verilerinin ne kadar ikna edici olduğuna bağlı.' }],
    'Patron yönetimi de proje yönetiminin parçası. Kararın hem ekip moraline hem güvene etkisi var; tek doğru yok.', { deadline: S.day + 3, kind: 'angry' });
}
function lateComplaint(x) {
  const cust = G.customers[x.p], hadBlock = items().some(it => it.d === x.id && it.bday !== undefined);
  addDyn('dy:late-' + x.id, cust, `Gecikme: ${x.t}`, `Merhaba,\n\n“${x.t}” için konuştuğumuz tarih geçti ve henüz teslim almadık. Bu bizim tarafta ciddi sorun yaratıyor. Durum nedir?\n\n${nm(cust)}`, [
    { t: 'Özür dile, gerçekçi yeni bir tarih ver ve telafi olarak ücretsiz ek eğitim öner (yaklaşık 40 bin TL).', e: { b: -2 }, h: 6, boss: -1, act: 'comp', f: 'Müşteri açık iletişimi takdir etti; telafi projenin maliyetine eklendi.' },
    { t: 'Ekibe fazla mesai yaptırıp işi hızlandır.', e: { t: -4 }, h: 3, act: 'rush', f: 'İş hızlandı ama ekibin enerjisi ciddi düştü ve fazla mesai maliyeti bindi.' },
    { t: 'Kısmi teslim öner: hazır olan kısmı şimdi devret, kalan kapsamdan vazgeç.', e: { k: -3 }, h: 4, act: 'cut', f: 'Müşteri en kritik kısmı aldı; kapsamdan taviz verdin.' },
    { t: 'Gecikmenin müşteri kaynaklı engellerden olduğunu söyle.', e: {}, h: hadBlock ? 2 : -6, boss: hadBlock ? 0 : -2, f: hadBlock ? 'Gerçekten engeller vardı; müşteri kabul etti ama ilişki biraz gerildi.' : 'Müşteri bunun doğru olmadığını biliyordu. Güven zedelendi.' }],
    'Gecikme olduğunda müşteri memnuniyeti iletişimin dürüstlüğüne ve telafinin somutluğuna bağlıdır.', { p: x.p, t: x.id });
}
function endDay() {
  if (!S || S.failed || S.mi >= LAST()) return;
  const O = S.office, m = cur();
  work(S.min, 1200);
  const dayN = S.day;
  G.projects.forEach(p => { if (dayN >= FIXED[p.id].day && !O.fixedPaid[p.id]) { O.fixedPaid[p.id] = 1; const fa = Math.round(FIXED[p.id].amt * (p.id === 'sdwan' && O.mods.disc ? 1 - O.mods.disc : 1)); O.ac[p.id] += fa; feed(`${FIXED[p.id].t} yapıldı (${kTL(fa)}).`); } });
  O.hist.push({ d: dayN, v: Object.fromEntries(G.projects.map(p => { const e = evm(p.id); return [p.id, { pv: e.pv, ev: e.ev, ac: e.ac }]; })) });
  if (O.hist.length > 80) O.hist = O.hist.slice(-80);
  const sp = curSprint(); if (sp) { sp.burn.push({ d: dayN + 1, rem: sprintRem(sp) }); }
  here().forEach(p => { if (p.junior && p.skill < 1) { p.skill = Math.min(1, p.skill + (p.mentor && !mem(p.mentor).gone ? 0.06 : 0.015)); if (p.skill >= 1) { p.junior = false; p.lvl = 'Orta'; feed(`${nm(p.id)} artık tam verimle çalışıyor.`); } } if (p.ot === dayN) { p.otCount = (p.otCount || 0) + 1; } });
  S.day++; S.min = 540; O.ub = 0; O.dailyLog = null; O.busy = {};
  if (S.dec.m21 !== undefined && S.dec.m21 !== 1 && !mem('zeynep').gone) { fire('zeynep', false); S.v.t = clamp(S.v.t + 6); feed('Zeynep başka projeye kaydırıldı, masası boş.'); }
  if (S.day % 5 === 0) { const ots = here().filter(p => (p.otCount || 0) >= 3); if (ots.length) { apply({ t: -2 * ots.length }); feed(`${ots.map(p => nm(p.id).split(' ')[0]).join(', ')} bu hafta çok fazla mesai yaptı, motivasyon düşüyor.`); } here().forEach(p => { p.otCount = 0; }); }
  G.otasks.forEach(x => {
    const st = O.tasks[x.id]; if (st.done || !isOpen(x)) return;
    if (S.day > x.d) { O.health[x.p] = clamp(O.health[x.p] - 2); if (x.p === 'sdwan') apply({ z: -1 }); if (!st.late) { st.late = true; lateComplaint(x); } }
    const its = items().filter(it => it.d === x.id && it.state !== 'done');
    if (!its.length && x.d - S.day <= 5 && x.d - S.day >= 0 && !st.warned) { st.warned = 1; feed(`Uyarı: “${x.t}” teslimatı için açık iş kalemi yok ve son tarihe ${x.d - S.day} gün kaldı.`); }
  });
  items().forEach(it => { if (it.blocked && !it.seen && (!agileRole(it.r) ? S.day - it.bday >= 1 : S.day - it.bday >= 2)) it.seen = true; });
  G.otasks.filter(x => x.u === S.day).forEach(x => { spawnItems(x); feed(`Yeni teslimat: ${x.t} (${projName(x.p)}). İş kalemleri backlog’a düştü.`); });
  here().filter(p => p.from === S.day && p.from > 0).forEach(p => feed(`${nm(p.id)} bugün ekibe katıldı. ${p.junior ? 'Bir mentor atamayı unutma.' : ''}`));
  if (agileRole('dev') && S.day - O.lastDaily > 2 && S.day > 2) { apply({ t: -1 }); if (!O.dailyWarn || S.day - O.dailyWarn > 4) { O.dailyWarn = S.day; feed('Ekip, daily’lerin aksadığından şikâyet ediyor.'); } }
  if (sp && S.day >= sp.end) closeSprint();
  if (m && S.day > due(m)) { S.boss = clamp(S.boss - 2); if (['meet', 'doc'].includes(m.kind)) apply({ m: -2 }); toast(`“${m.title}” gecikiyor.`); }
  if (S.day % 5 === 0) bossCheck();
  Object.entries(S.dyn).forEach(([id, d]) => { if (d.kind === 'angry' && S.dec[id] === undefined && S.day >= d.deadline && !d.forced) { d.forced = 1; const p = lowest(); if (p) { fire(p.id, true); S.boss = clamp(S.boss + 4); S.mails.unshift({ id: id + '-f', from: 'kemal', subj: 'Kararı ben verdim', body: `Senden cevap gelmedi. ${nm(p.id)} ile yollarımızı ayırdım. Bir dahakine beklemeyeceğim.\n\nKemal`, at: dayLabel(S.day), read: false }); } } });
  if (S.recovery && S.day >= S.recovery) { const r = S.recovery; S.recovery = 0; if (S.boss < 40) { const p = lowest(); if (p) { fire(p.id, true); S.mails.unshift({ id: 'rec-' + r, from: 'kemal', subj: 'Kurtarma planı', body: `Bir hafta verdim ama tablo düzelmedi. ${nm(p.id)} ile yollarımızı ayırdım.\n\nKemal`, at: dayLabel(S.day), read: false }); } } else S.mails.unshift({ id: 'rec-' + r, from: 'kemal', subj: 'Kurtarma planı', body: 'Tablo toparlandı, teşekkürler. Böyle devam.\n\nKemal', at: dayLabel(S.day), read: false }); }
  teamDyn();
  here().forEach(p => { p.ot = null; });
  const f = failCheck(); if (f) { S.failed = f; S.app = 'end'; }
  else if (!cur() && S.mi < LAST() && mday(mis(S.mi)) <= S.day) deliver();
  toast(`${dayLabel(S.day)} başladı · 09:00`);
  save(); render();
}
function teamDyn() {
  const O = S.office;
  here().forEach(p => { if (p.off > S.day) O.en[p.id] = clamp(O.en[p.id] + 12); else if (p.off && p.off === S.day) feed(`${nm(p.id)} izinden döndü.`);
    if (O.en[p.id] < 20 && !(p.off > S.day)) p.low = (p.low || 0) + 1; else p.low = 0;
    if (p.low >= 3 && !p.quitAsk) { p.quitAsk = S.day; feed(`${nm(p.id)} son günlerde çok sessiz. LinkedIn profilinde “yeni fırsatlara açık” yazıyor.`);
      addDyn('dy:quit-' + p.id, 'deniz', `${nm(p.id)} hakkında`, `Merhaba,

${nm(p.id)} bugün bana işten ayrılmayı düşündüğünü söyledi. Uzun süredir çok yorgun ve iş yükünden şikâyetçi. Ne yapmayı düşünüyorsun?

Deniz`, [
        { t: 'Birebir görüş, iş yükünü azalt ve 3 gün izin ver.', e: { t: 3, z: -2 }, act: 'rest', f: `${nm(p.id)} dinlendiği için minnettar; dönünce enerjisi yerinde olacak, ama üç gün işleri boşta kaldı.` },
        { t: 'Maaş artışı öner (projeye yaklaşık 75 bin TL ek maliyet).', e: { b: -3, t: 1 }, act: 'raise', f: 'Artış onu bir süre tuttu ama iş yükü aynı kaldıkça sorun geri gelebilir.' },
        { t: 'Şu an zaman yok, proje bitince konuşuruz.', e: {}, act: 'noact', f: 'Bu cevap onu ikna etmedi.' }],
        'Tükenmişlik sinyali erken yakalanırsa ucuz, geç yakalanırsa pahalıdır. Kişinin ihtiyacını dinlemeden çözüm seçme.', { who: p.id }); }
    if (p.quitAt && S.day >= p.quitAt && O.en[p.id] < 50 && !p.gone) { p.gone = true; items().forEach(it => { it.who = it.who.filter(w => w !== p.id); }); apply({ t: -8 }); S.boss = clamp(S.boss - 3); feed(`${nm(p.id)} istifa etti. Ekip moralini ve işleri etkileyecek.`); toast(`${nm(p.id)} istifa etti`); }
  });
  const a = mem('can'), b = mem('melis');
  if (a && b && !a.gone && !b.gone && S.day >= 8 && O.en.can < 65 && O.en.melis < 65 && S.day - (O.lastConf || -99) >= 15 && items().some(it => it.rw && it.r === 'dev')) {
    O.lastConf = S.day; const id = 'dy:conf-' + S.day;
    addDyn(id, 'zeynep', 'Can ve Melis arasında gerginlik', `Merhaba,

Can ile Melis bugün hata raporları yüzünden ofiste tartıştı. Melis raporlarının ciddiye alınmadığını, Can ise raporların suçlayıcı yazıldığını söylüyor. Ekip de etkilendi.

Zeynep`, [
      { t: 'İkisiyle ayrı ayrı, sonra birlikte görüş; ortak bir çalışma anlaşması çıkarın.', e: { t: 4 }, act: 'mediate', f: 'Görüşme zaman aldı ama ikisi de dinlendiğini hissetti, ilişki toparlandı.' },
      { t: 'Kural koy: standart hata raporu şablonu ve her sabah 10 dakikalık hata triage’ı.', e: { t: 2, k: 1 }, act: 'triage', f: 'Süreç netleşti, tartışmalar azaldı; hata düzeltme de hızlandı.' },
      { t: 'Yetişkinler, kendi aralarında çözsünler.', e: { t: -4 }, act: 'ignore', f: 'Gerginlik sürdü; ikisinin de enerjisi düştü.' }],
      'Çatışma çözümünde iş birliği ve problem çözme genelde kalıcıdır; görmezden gelmek ise geri döner.', { a: 'can', b: 'melis' }); }
}
function oneOnOne(id) {
  const O = S.office, p = mem(id), wk = Math.floor(S.day / 5); if (!p || p.gone) return;
  if (p.oo === wk) { toast(`${nm(id)} ile bu hafta zaten birebir yaptın.`); return; }
  p.oo = wk; O.en[id] = clamp(O.en[id] + 12); if (p.low) p.low = Math.max(0, p.low - 1); O.menu = null; spend(30); apply({ t: 1 });
  const en = O.en[id], mine = myItems(id), tr = (G.pers || {})[id] || '';
  const say = en < 35 ? 'Açıkçası çok yoruldum. Biraz nefes almam lazım.' : !mine.length ? 'Son günlerde boşta kalıyorum, daha fazla sorumluluk almak isterim.' : mine.some(x => x.blocked) ? 'Engellerim çözülmeden ilerleyemiyorum, bu beni geriyor.' : p.junior ? 'Öğreniyorum ama mentorumla daha sık konuşabilsem iyi olur.' : 'İyiyim, işler yolunda. Takdir edilmek iyi hissettiriyor.';
  O.oneLog = { p: id, t: say, tr }; feed(`${nm(id)} ile birebir: “${say}”`); save(); render();
}
function askReserve(pid) {
  const O = S.office, e = evm(pid); O.reserve = O.reserve || {};
  if (O.reserve[pid]) { toast('Bu proje için yönetim rezervi zaten kullanıldı.'); return; }
  spend(30);
  if (e.cpi < 0.97 && S.boss >= 45) { const amt = Math.round(BAC(pid) * 0.08 / 10000) * 10000; O.reserve[pid] = amt; S.boss = clamp(S.boss - 3); feed(`Kemal Bey yönetim rezervinden ${kTL(amt)} onayladı. Bütçe (BAC) güncellendi; bu bir baseline değişikliği, CR ile kayda geçmeli.`); toast('Ek bütçe onaylandı'); }
  else if (e.cpi >= 0.97) { O.reserve[pid] = 0; S.boss = clamp(S.boss - 1); toast('Kemal Bey: “CPI zaten iyi, neden ek bütçe istiyorsun?”'); }
  else { O.reserve[pid] = 0; S.boss = clamp(S.boss - 2); toast('Kemal Bey ek bütçeyi reddetti: “Önce tabloyu düzelt.”'); }
  save(); render();
}
function holdDaily() {
  const O = S.office; if (O.lastDaily === S.day) return;
  O.lastDaily = S.day; O.dailies++;
  O.dailyLog = here().filter(p => atDesk(p)).map(p => { const mine = myItems(p.id);
    if (!mine.length) return { p: p.id, t: 'Şu an üzerimde iş yok. Sprintten ne alabilirim?' };
    mine.forEach(y => { if (y.blocked) y.seen = true; });
    const x = mine[0];
    return { p: p.id, t: `Dün ve bugün: “${x.t}”, tahminin yüzde ${Math.min(100, Math.round(100 * x.w / estDays(x)))}’i harcandı. ${x.blocked ? 'Engelim var: ' + x.blocked + '.' : 'Engelim yok.'}` }; });
  here().forEach(p => { O.en[p.id] = clamp(O.en[p.id] + 1); O.busy[p.id] = (O.busy[p.id] || 0) + 0.25; });
  spend(15); save(); render();
}
const RETRO = { wip: ['Kişi başı aynı anda en fazla bir iş odağı', 'İki işte çalışanların enerjisi daha yavaş düşer.'], testenv: ['Test ortamını otomatikleştirelim', 'Yazılım ve test işlerinde engel çıkma olasılığı yarıya iner.'], demo: ['Müşteriyle her sprint canlı demo', 'Sprint review’larda müşteri memnuniyeti daha çok artar.'], pair: ['Eşli çalışma ve bilgi paylaşımı', 'Uzmanlık dışı işlerde hız %50 yerine %70 olur.'] };
const spOf = it => it.unit === 'SP' ? it.est : Math.round(it.est / SP_DAY);
const sprintRem = sp => sp.items.map(id => items().find(i => i.id === id)).filter(it => it && it.state !== 'done').reduce((a, it) => a + spOf(it), 0);
function velocity() { const v = S.office.sprints.slice(-3).map(s => s.done); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; }
function capacitySP() { const team = here().filter(p => agileRole(p.role)); return Math.round(team.reduce((a, p) => a + p.skill, 0) * 10 * 0.7 / SP_DAY); }
function startSprint(ids, goal) {
  const O = S.office, n = O.sprints.length + 1;
  ids.forEach(id => { const it = items().find(i => i.id === id); if (it) it.sprint = n; });
  O.sprint = { n, start: S.day, end: S.day + 10, goal: (goal || '').trim().slice(0, 160), items: ids, committed: ids.map(id => items().find(i => i.id === id)).reduce((a, it) => a + spOf(it), 0), burn: [] };
  O.sprint.burn.push({ d: S.day, rem: O.sprint.committed });
  here().filter(p => agileRole(p.role)).forEach(p => { O.busy[p.id] = (O.busy[p.id] || 0) + 1; });
  spend(60); O.plan = false;
  feed(`Sprint ${n} başladı: ${O.sprint.committed} SP. Hedef: ${O.sprint.goal || '—'}`);
  if (!O.sprint.goal) apply({ t: -1 });
  save(); render();
}
function closeSprint() {
  const O = S.office, sp = O.sprint; if (!sp) return;
  const done = sp.items.map(id => items().find(i => i.id === id)).filter(it => it && it.state === 'done').reduce((a, it) => a + spOf(it), 0);
  const ratio = sp.committed ? done / sp.committed : 0;
  const e = ratio >= 0.85 ? { m: 3 + (O.mods.demo ? 2 : 0), t: 2 } : ratio >= 0.6 ? { m: O.mods.demo ? 1 : 0 } : { m: -4, t: -2 };
  const fx = apply(e); S.boss = clamp(S.boss + (ratio >= 0.85 ? 2 : ratio < 0.6 ? -3 : 0));
  sp.items.forEach(id => { const it = items().find(i => i.id === id); if (it && it.state !== 'done') { it.sprint = null; it.who = []; it.state = it.w > 0 ? 'todo' : 'todo'; } });
  O.sprints.push({ n: sp.n, committed: sp.committed, done, goal: sp.goal, burn: sp.burn, start: sp.start, end: sp.end });
  O.sprint = null; O.retro = { n: sp.n, done, committed: sp.committed, fx, k: null };
  const cust = ratio >= 0.85 ? `Sprint ${sp.n} demosunu izledik, beklediğimiz gibi. Hedef (${sp.goal || 'belirtilmemiş'}) tuttu, teşekkürler.` : ratio >= 0.6 ? `Sprint ${sp.n} demosunda ilerleme var ama taahhüdün bir kısmı yetişmedi (${done}/${sp.committed} SP). Bir sonrakinde daha gerçekçi planlayalım.` : `Sprint ${sp.n} demosundan memnun kalmadık: ${sp.committed} SP sözü verilmişti, ${done} SP geldi. Planlamanızı sorgulamaya başladık.`;
  S.mails.unshift({ id: 'rev-' + sp.n, from: 'elif', subj: `Sprint ${sp.n} review`, body: `Merhaba,\n\n${cust}\n\nElif`, at: `${dayLabel(S.day)} · 09:00`, read: false });
  feed(`Sprint ${sp.n} kapandı: ${done}/${sp.committed} SP. Retrospektif ve yeni sprint planlaması bekliyor.`);
}
function holdRetro(k) { const O = S.office; O.mods[k] = 1; O.retro.k = k; apply({ t: 2 }); here().forEach(p => { O.busy[p.id] = (O.busy[p.id] || 0) + 0.75; }); spend(45); feed('Retrospektif kararı: ' + RETRO[k][0]); save(); render(); }

function sprite(p, st) {
  const c = (G.chars[p.id] || {}).c || '#888', h = p.h || '#2b1d16';
  const person = st === 'gone' ? '' : `<g class="body"><rect x="18" y="5" width="11" height="4" fill="${h}"/><rect x="18" y="9" width="11" height="8" fill="#f0c7a2"/><rect x="18" y="9" width="2" height="5" fill="${h}"/><rect x="21" y="12" width="2" height="2" fill="#2b1d16"/><rect x="25" y="12" width="2" height="2" fill="#2b1d16"/><rect x="15" y="17" width="17" height="13" fill="${c}"/><rect x="22" y="17" width="3" height="3" fill="#fff" opacity=".5"/></g>
   <g class="arms"><rect x="11" y="21" width="4" height="9" fill="${c}"/><rect x="32" y="21" width="4" height="9" fill="${c}"/><rect x="11" y="28" width="4" height="2" fill="#f0c7a2"/><rect x="32" y="28" width="4" height="2" fill="#f0c7a2"/></g>`;
  const scr = st === 'work' ? '#7fd3ff' : st === 'block' ? '#ff6b5a' : st === 'tired' ? '#5b6b7f' : '#2d3d50';
  return `<svg class="spr ${st}" viewBox="0 0 48 46" shape-rendering="crispEdges" aria-hidden="true">
   <rect x="14" y="14" width="19" height="18" rx="0" fill="#3a4a5c"/>${person}
   <rect x="2" y="30" width="44" height="4" fill="#a8744c"/><rect x="2" y="34" width="44" height="1" fill="#7d5233"/><rect x="5" y="35" width="3" height="11" fill="#7d5233"/><rect x="40" y="35" width="3" height="11" fill="#7d5233"/>
   <rect x="33" y="17" width="12" height="10" fill="#1d2733"/><rect class="scr" x="34" y="18" width="10" height="8" fill="${scr}"/><rect x="38" y="27" width="2" height="3" fill="#1d2733"/>
   ${st === 'idle' ? '<rect x="5" y="25" width="5" height="5" fill="#fff"/><rect x="10" y="26" width="2" height="3" fill="#fff"/><rect x="6" y="26" width="3" height="2" fill="#7a4a2a"/>' : ''}
   <rect x="4" y="27" width="8" height="3" fill="#e8e1d0" opacity="${st === 'idle' ? 0 : 1}"/></svg>`;
}
function vOffice() {
  ensureOffice(); S.office.seenOffice = 1; const O = S.office, sp = curSprint(), ag = S.method === 'scrum' || S.method === 'hybrid';
  const night = S.min >= 1080;
  const port = G.projects.map(pr => {
    const ts = G.otasks.filter(x => x.p === pr.id && isOpen(x)), h = O.health[pr.id], e = evm(pr.id);
    const rag = h >= 70 ? ['Yeşil', 'ok'] : h >= 50 ? ['Sarı', 'cur'] : ['Kırmızı', 'part'];
    return `<div class="pc" style="border-top:4px solid ${pr.c}"><div class="pch"><b>${esc(pr.n)}</b><span class="tag ${rag[1]}">${rag[0]}</span></div>
     <div class="meter"><span>Sağlık</span><div class="bar"><i class="${h < 45 ? 'low' : ''}" style="width:${h}%"></i></div><b>${h}</b></div>
     <div class="kpis"><span>CPI <b class="${e.cpi < 0.9 ? 'hi' : ''}">${e.cpi.toFixed(2)}</b></span><span>SPI <b class="${e.spi < 0.9 ? 'hi' : ''}">${e.spi.toFixed(2)}</b></span><span>Harcanan <b>${kTL(e.ac)}</b></span></div>
     <ul class="pt">${ts.map(x => { const s = O.tasks[x.id], pct = Math.round(100 * s.prog / x.e), late = !s.done && S.day > x.d;
       return `<li><span>${esc(x.t)}<small class="dd">Son: ${esc(dayLabel(x.d))}</small></span><span class="pb"><i style="width:${s.done ? 100 : pct}%;background:${pr.c}"></i></span><small class="${late ? 'hi' : ''}">${s.done ? 'Bitti' : late ? 'Gecikmede' : '%' + pct}</small></li>`; }).join('') || '<li class="note">Henüz teslimat açılmadı.</li>'}</ul></div>`;
  }).join('');
  const pf = O.pf || 'all';
  const epics = G.otasks.filter(x => isOpen(x) && !O.tasks[x.id].done && (pf === 'all' || x.p === pf));
  const card = it => { const pr = G.projects.find(p => p.id === OT(it.d).p), wk = workable(it);
    return `<button class="tcard ${O.sel === it.id ? 'sel' : ''} ${wk ? '' : 'dim'}" draggable="${wk}" data-act="isel" data-i="${it.id}" style="border-left:5px solid ${pr.c}"><b>${esc(it.t)}</b><small>${esc(G.roles[it.r])} · ${it.est} ${it.unit}${!depsOk(it.d) ? ' · öncül bekleniyor' : ''}${it.rw ? ' · rework' : ''}${it.sprint && sp && it.sprint === sp.n ? ` · Sprint ${sp.n}` : agileRole(it.r) ? ' · backlog' : ''}${it.who.length ? ' · ' + esc(it.who.map(w => nm(w).split(' ')[0]).join(', ')) : ''}</small>${it.blocked && it.seen ? `<small class="hi">Engel: ${esc(it.blocked)}</small>` : ''}</button>${sp && agileRole(it.r) && !sp.items.includes(it.id) && it.ac ? `<button class="ghost sm addsp" data-act="tosprint" data-i="${it.id}">Bu sprinte al</button>` : ''}`; };
  const form = x => { const ag2 = agileRole(x.r);
    return `<form class="iform" data-d="${x.id}"><input name="t" value="${esc(x.t)}" aria-label="İş kalemi adı" required><div class="irow"><select name="r" aria-label="Rol">${Object.entries(G.roles).map(([k, v]) => `<option value="${k}" ${k === x.r ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>
     ${ag2 ? `<select name="est" aria-label="Story point">${FIB.map(f => `<option value="${f}">${f} SP</option>`).join('')}</select>` : `<input name="est" type="number" min="0.5" step="0.5" value="2" aria-label="Tahmin (gün)"><span class="note">gün</span>`}</div>
     ${ag2 ? '<textarea name="ac" rows="2" placeholder="Kabul kriteri (zorunlu): … olduğunda … görülür" aria-label="Kabul kriteri" required></textarea>' : ''}
     <div class="irow"><button class="btn sm">Ekle</button><button type="button" class="ghost sm" data-act="iform" data-d="">Vazgeç</button></div></form>`; };
  const backlog = epics.map(x => { const st = O.tasks[x.id], its = items().filter(it => it.d === x.id && it.state !== 'done'), dn = items().filter(it => it.d === x.id && it.state === 'done').length;
    return `<div class="epic"><div class="eh"><b>${esc(x.t)}</b><small>${esc(projName(x.p))} · ${esc(G.roles[x.r])} · son ${esc(dayLabel(x.d))} · %${Math.round(100 * st.prog / x.e)}${dn ? ` · ${dn} iş bitti` : ''}</small></div>
     ${its.map(card).join('') || '<p class="note" style="margin:4px 0">Henüz iş kalemi yok.</p>'}
     ${O.form === x.id ? form(x) : `<div class="irow"><button class="ghost sm" data-act="iform" data-d="${x.id}">+ Ek iş ekle</button></div>`}</div>`; }).join('') || '<p class="note">Açık teslimat yok.</p>';
  const desks = O.team.map(p => {
    const gone = p.gone, notYet = !gone && p.from > S.day, home = !gone && !notYet && (!atDesk(p) || p.off > S.day);
    const mine = gone || notYet ? [] : myItems(p.id), en = O.en[p.id];
    const blocked = mine.some(x => x.blocked && x.seen);
    const st = gone || notYet || home ? 'gone' : blocked ? 'block' : !mine.filter(workable).length ? 'idle' : en < 30 ? 'tired' : 'work';
    const lbl = gone ? 'Ayrıldı' : notYet ? `${dayLabel(p.from)} başlıyor` : home ? (p.off > S.day ? 'İzinde' : 'Mesai bitti') : { block: 'Engel var', idle: 'Boşta', tired: 'Yorgun', work: mine.length > 1 ? 'İki işte' : 'Çalışıyor' }[st] + (p.ot === S.day ? ' · fazla mesai' : '');
    const bub = { block: '!', tired: 'z z', idle: '…' }[st] || '';
    const mentees = here().filter(q => q.mentor === p.id);
    const chips = mine.map(x => { const pr = G.projects.find(q => q.id === OT(x.d).p);
      return `<div class="chipt" style="border-left:4px solid ${pr.c}"><div class="ct"><span>${esc(x.t)}</span><button class="x" data-act="unas" data-i="${x.id}" data-p="${p.id}" aria-label="${esc(x.t)} işini ${esc(nm(p.id))} üzerinden al">×</button></div><span class="pb"><i style="width:${Math.min(100, Math.round(100 * x.w / estDays(x)))}%;background:${pr.c}"></i></span>${x.blocked && x.seen ? `<small class="hi">${esc(x.blocked)}</small><button class="ghost sm" data-act="unblock" data-i="${x.id}">Engeli çöz (30 dk)</button>` : ''}${p.role !== x.r ? '<small class="hi">Uzmanlık dışı, yarı hız</small>' : ''}${!depsOk(x.d) ? `<small class="hi">Öncül bekleniyor: ${esc(depWait(x.d).join(', '))}</small>` : !workable(x) ? '<small class="hi">Sprintte değil, beklemede</small>' : ''}${x.rw ? '<small class="hi">Yeniden işleme</small>' : ''}</div>`; }).join('');
    const menu = O.menu === p.id && !gone && !notYet ? `<div class="dmenu">${p.junior ? `<label class="note">Mentor<select data-mentor="${p.id}"><option value="">Mentor yok</option>${here().filter(q => q.id !== p.id && q.role === p.role && !q.junior).map(q => `<option value="${q.id}" ${p.mentor === q.id ? 'selected' : ''}>${esc(nm(q.id))}</option>`).join('')}</select></label>` : ''}<p class="note" style="margin:0 0 6px">${esc((G.pers || {})[p.id] || '')}</p><button class="ghost sm" data-act="oneone" data-p="${p.id}">${p.oo === Math.floor(S.day / 5) ? 'Bu hafta birebir yapıldı' : 'Birebir görüşme (30 dk)'}</button>${S.min < 1080 && p.ot !== S.day ? `<button class="ghost sm" data-act="ot" data-p="${p.id}">Fazla mesai iste (20:00’ye kadar)</button>` : ''}<button class="ghost sm" data-act="fire" data-p="${p.id}">${O.fireAsk === p.id ? 'Emin misin? Tekrar tıkla' : 'İşten çıkar'}</button></div>` : '';
    return `<div class="desk ${st} ${O.sel && st !== 'gone' ? 'target' : ''}" data-drop="${p.id}" data-act="desk" data-p="${p.id}"><div class="spw">${sprite(p, st)}${bub ? `<span class="bb ${st}">${bub}</span>` : ''}</div>
     <div class="dn"><b>${esc(nm(p.id))}</b>${gone ? '' : `<button class="x" data-act="dmenu" data-p="${p.id}" aria-label="${esc(nm(p.id))} seçenekleri">⋯</button>`}</div>
     <div class="dn"><span class="tag">${esc(G.roles[p.role])} · ${esc(p.lvl)}</span>${p.junior ? `<span class="tag cur">Eğitimde %${Math.round(p.skill * 100)}</span>` : ''}${mentees.length ? `<span class="tag">Mentor</span>` : ''}</div>
     <div class="en"><span>${esc(lbl)}</span><s title="Enerji ${Math.round(en)}"><i class="${en < 30 ? 'low' : ''}" style="width:${gone || notYet ? 0 : en}%"></i></s></div>${menu}<div class="dt">${chips}</div></div>`;
  }).join('');
  const hirePanel = O.hire ? `<div class="card" style="margin-bottom:14px"><h3 style="font-size:17px;margin-bottom:6px">İşe alım</h3><p class="note">Yeni kişi 3 iş günü sonra başlar. Junior’lar bir mentorla daha hızlı öğrenir. Kemal Bey’in memnuniyeti 50’nin altındaysa onay vermez.</p><div class="cands">${G.candidates.filter(c => !O.team.some(p => p.id === c.id)).map(c => `<div class="cand">${av(c.id, 36)}<div><b>${esc(nm(c.id))}</b><small>${esc(c.lvl)} · ${esc(G.roles[c.role])} · verim %${Math.round(c.skill * 100)} · günlük ${kTL(RATE[c.role] * (c.lvl === 'Junior' ? 0.6 : 1.3))}</small></div><button class="btn sm" data-act="hire" data-c="${c.id}">Teklif ver</button></div>`).join('') || '<p class="note">Aday kalmadı.</p>'}</div></div>` : '';
  const retro = O.retro && !O.retro.k ? `<div class="card retro"><h3 style="font-size:17px">Sprint ${O.retro.n} review ve retrospektif</h3><p>Müşteri demosu: ${O.retro.done}/${O.retro.committed} SP tamamlandı. ${chips(O.retro.fx)}</p><p class="note">Retrospektif: ekip bir iyileştirme önerdi. Hangisini uygulayacaksın? (45 dk)</p><div class="opts">${Object.entries(RETRO).filter(([k]) => !O.mods[k]).map(([k, v]) => `<button class="opt" data-act="retro" data-k="${k}"><span><b>${esc(v[0])}</b><br><small>${esc(v[1])}</small></span></button>`).join('') || '<p class="note">Tüm iyileştirmeler uygulandı.</p>'}</div></div>` : '';
  const daily = ag && O.lastDaily === S.day && O.dailyLog ? `<div class="card daily"><h3 style="font-size:17px;margin-bottom:8px">Daily standup · ${esc(dayLabel(S.day))}</h3>${O.dailyLog.map(l => `<div class="bub">${av(l.p, 30)}<p><b>${esc(nm(l.p).split(' ')[0])}:</b> ${esc(l.t)}</p></div>`).join('')}<p class="note">Daily sayesinde gizli engeller göründü; bugün 3 engel çözebilirsin.</p></div>` : '';
  const planNeeded = ag && !sp && S.method;
  const cands = items().filter(it => agileRole(it.r) && it.state !== 'done' && !(sp && sp.items.includes(it.id)));
  const planPanel = planNeeded && (O.plan || (!O.sprints.length && cands.length)) ? `<div class="card plan"><h3 style="font-size:18px">Sprint ${O.sprints.length + 1} planlaması</h3><p class="note">Sprint 10 iş günü (2 hafta) sürer. Takımın kapasitesi yaklaşık <b>${capacitySP()} SP</b>${velocity() !== null ? `, son sprintlerdeki velocity <b>${velocity()} SP</b>` : ''}. Yalnızca sprintteki işler çalışılabilir; kabul kriteri olmayan iş sprinte alınamaz.</p>
    ${cands.length ? `<div class="plist">${cands.map(it => `<label class="chk"><input type="checkbox" class="spi" value="${it.id}" ${it.ac ? '' : 'disabled'}><span><b>${esc(it.t)}</b> · ${it.est} SP · ${esc(projName(OT(it.d).p))}<br><small>${it.ac ? 'Kabul: ' + esc(it.ac) : '<span class="hi">Kabul kriteri yok</span>'}</small></span></label>`).join('')}</div>` : '<p>Backlog’da sprinte alınacak iş yok. Yeni teslimatlar açıldıkça backlog dolacak.</p>'}
    <input id="sgoal" placeholder="Sprint hedefi: Bu sprintin sonunda müşteri … görebilecek" aria-label="Sprint hedefi"><p class="note" id="spsum">Seçilen: 0 SP</p>
    <div class="row" style="margin-top:8px"><button class="btn" data-act="sprint">Sprinti başlat (60 dk)</button>${O.sprints.length ? '<button class="ghost" data-act="plan">Kapat</button>' : ''}</div></div>` : '';
  const agBack = items().some(it => agileRole(it.r) && it.state !== 'done');
  const sprintBar = sp ? `<div class="sbar"><b>Sprint ${sp.n}</b><span>Gün ${Math.min(10, S.day - sp.start + 1)}/10</span><span>Kalan ${sprintRem(sp)}/${sp.committed} SP</span><span class="note">${esc(sp.goal || 'Hedef belirlenmedi')}</span></div>` : planNeeded && agBack ? `<div class="sbar warn2"><b>Aktif sprint yok.</b><span>Agile işler sprint planlaması yapılana kadar çalışılamaz.</span><button class="btn sm" data-act="plan">Sprint planla</button></div>` : '';
  return `<div class="pane"><div class="ohead"><div><h2>Ekip ofisi</h2><p class="sub" style="margin:4px 0 0">${esc(dayLabel(S.day))} · ${hhmm(S.min)} · ${S.method ? METH[S.method] : 'Metodoloji seçilmedi'}${night ? ' · Mesai bitti, ekip evde' : ''}</p></div>
   <div class="row" style="margin:0">${ag ? `<button class="ghost" data-act="daily" ${O.lastDaily === S.day || night ? 'disabled' : ''}>${O.lastDaily === S.day ? 'Daily yapıldı' : 'Daily standup (15 dk)'}</button>` : ''}<button class="ghost" data-act="hour" ${S.min >= 1200 ? 'disabled' : ''}>1 saat ilerle</button><button class="ghost" data-act="hirep">${O.hire ? 'İşe alımı kapat' : 'İşe alım'}</button><button class="btn" data-act="endday">Günü bitir</button></div></div>
  ${sprintBar}${retro}${planPanel}${daily}${hirePanel}
  <div class="port">${port}</div>
  <div class="ofc"><div class="floor">${desks}</div><aside class="obk"><div class="dn"><h3>Backlog</h3><select data-pf aria-label="Proje filtresi"><option value="all">Tüm projeler</option>${G.projects.map(p => `<option value="${p.id}" ${pf === p.id ? 'selected' : ''}>${esc(p.s)}</option>`).join('')}</select></div><p class="note" style="margin:0">İş kalemleri ve tahminler ekipten gelir. Önceliklendir, işi bir masaya sürükle ya da işe tıklayıp masaya tıkla.</p>${backlog}<h3>Ofis akışı</h3><ul class="log">${O.feed.slice(0, 14).map(f => `<li><small>${esc(f.at)}</small><br>${esc(f.t)}</li>`).join('')}</ul></aside></div>
  <details class="card" style="margin-top:16px"><summary><b>Ofis kuralları</b></summary><ul class="clean"><li>Mesai 09:00–18:00. Yaptığın her iş zaman alır (toplantı, doküman, karar); ekip bu sürede çalışır. “1 saat ilerle” ve “Günü bitir” ile zamanı ilerletirsin.</li><li>Teslimatların gerçek eforu gizlidir. İş kalemleri ekibin tahminleriyle gelir ve ekip genelde iyimserdir; tahmin bitip teslimat bitmediyse ekip ek iş açar.</li><li>Bir kişiye en fazla iki iş (Kanban’da bir). İki işte hız bölünür, enerji hızlı düşer; enerjisi 30’un altındaki kişi yarı hızdadır.</li><li>Fazla mesai 20:00’ye kadar sürer, 1,5 kat maliyetlidir; haftada 3’ten fazlası motivasyonu düşürür.</li><li>Agile’da yazılım ve test işleri yalnızca aktif sprintteyse çalışılır. Engeller daily’de ya da iki gün sonra görünür.</li><li>Her kişinin günlük maliyeti vardır; boşta bekleyen ekip de maliyettir. Kemal Bey her hafta CPI, SPI ve gecikmelere bakar.</li></ul></details></div>`;
}
const PTABS = [['gantt', 'Gantt'], ['evm', 'Bütçe (EVM)'], ['sprint', 'Sprint'], ['kaynak', 'Kaynak yükü']];
function vPlan() {
  ensureOffice(); const O = S.office, tab = O.ptab || 'gantt', ag = S.method === 'scrum' || S.method === 'hybrid';
  const tabs = `<div class="tabs">${PTABS.map(([k, v]) => `<button class="${tab === k ? 'on' : ''}" data-act="ptab" data-k="${k}">${k === 'sprint' && S.method === 'kanban' ? 'Akış' : v}</button>`).join('')}</div>`;
  let body = '';
  if (tab === 'gantt') body = `<p class="sub">Açılmış teslimatların planlanan aralığı ve gerçekleşen ilerlemesi. Turuncu çizgi bugün; oklar bağımlılıkları (öncül yüzde 70’e gelince ardıl başlar), kırmızı kesik çerçeve kritik yolu gösterir. Kritik yoldaki bir gecikme proje bitişini doğrudan kaydırır.</p><div class="fig gfig"><svg id="gsv" aria-label="Gantt şeması"></svg></div>`;
  if (tab === 'evm') { const p = O.evp || 'sdwan', e = evm(p);
    body = `<p class="sub">Kazanılmış değer analizi: planlanan değer (PV), kazanılan değer (EV) ve gerçekleşen maliyet (AC). CPI = EV/AC, SPI = EV/PV; 1’in altı sapma demektir.</p>
    <div class="tabs sm">${G.projects.map(q => `<button class="${p === q.id ? 'on' : ''}" data-act="evp" data-k="${q.id}">${esc(q.s)}</button>`).join('')}</div>
    <div class="tiles">${[['BAC (bütçe)', kTL(e.bac)], ['PV', kTL(e.pv)], ['EV', kTL(e.ev)], ['AC', kTL(e.ac)], ['CPI', e.cpi.toFixed(2), e.cpi < 0.9], ['SPI', e.spi.toFixed(2), e.spi < 0.9], ['EAC (tahmini toplam)', kTL(e.eac), e.eac > e.bac * 1.05]].map(([a, b, bad]) => `<div class="tile2"><small>${a}</small><b class="${bad ? 'hi' : ''}">${b}</b></div>`).join('')}</div>
    <div class="lg"><span><i style="background:#9fb2c8"></i>PV</span><span><i style="background:#4fb3e8"></i>EV</span><span><i style="background:#ff7a1a"></i>AC</span></div><div class="fig"><svg id="esv" aria-label="S eğrisi"></svg></div>
    <p class="note">Boşta bekleyen ekip maliyeti (genel gider): ${kTL(O.bench)}${(O.reserve || {})[p] ? ` · Yönetim rezervinden eklenen: ${kTL(O.reserve[p])}` : ''}</p>${(O.reserve || {})[p] === undefined ? `<div class="row"><button class="ghost" data-act="reserve" data-k="${p}">Yönetim rezervinden ek bütçe iste (Kemal Bey)</button></div><p class="note">Yönetim rezervi bilinmeyen riskler içindir; kullanmak baseline’ı değiştirir ve gerekçe ister. Proje başına bir kez.</p>` : ''}`; }
  if (tab === 'sprint') {
    if (S.method === 'kanban') { const dn = items().filter(it => it.state === 'done' && it.start !== undefined), ct = dn.length ? dn.reduce((a, it) => a + (it.doneAt - it.start + 1), 0) / dn.length : 0;
      body = `<p class="sub">Kanban akış metrikleri.</p><div class="tiles"><div class="tile2"><small>Devam eden iş (WIP)</small><b>${items().filter(it => it.state === 'doing').length}</b></div><div class="tile2"><small>Biten iş</small><b>${dn.length}</b></div><div class="tile2"><small>Ortalama çevrim süresi</small><b>${ct.toFixed(1)} gün</b></div><div class="tile2"><small>Haftalık çıktı</small><b>${(dn.length / Math.max(1, S.day / 5)).toFixed(1)} iş</b></div></div>`; }
    else if (!ag) body = '<p class="sub">Sprintler yalnızca Scrum ve Hibrit yöntemde kullanılır. Şelale’de ilerlemeyi Gantt ve EVM ile izlersin.</p>';
    else { const sp = curSprint();
      body = `<p class="sub">${sp ? `Sprint ${sp.n}: ${esc(sp.goal || 'hedef yok')} · ${sp.committed} SP taahhüt` : 'Aktif sprint yok. Ofis ekranından sprint planlaması yap.'}</p>
      <div class="grid2"><div><h3 style="font-size:16px;margin-bottom:6px">Burndown</h3><div class="lg"><span><i style="background:#9fb2c8"></i>İdeal</span><span><i style="background:#ff7a1a"></i>Kalan</span></div><div class="fig"><svg id="bsv" aria-label="Burndown grafiği"></svg></div></div>
      <div><h3 style="font-size:16px;margin-bottom:6px">Velocity</h3>${O.sprints.length ? O.sprints.map(s => `<div class="meter"><span>Sprint ${s.n}</span><div class="bar"><i style="width:${Math.min(100, 100 * s.done / Math.max(1, s.committed))}%"></i></div><b>${s.done}/${s.committed}</b></div>`).join('') : '<p class="note">Henüz tamamlanan sprint yok.</p>'}</div></div>
      ${sp ? `<h3 style="font-size:16px;margin:16px 0 6px">Sprint board</h3><div class="cols">${[['todo', 'Yapılacak'], ['doing', 'Devam ediyor'], ['done', 'Bitti']].map(([k, v]) => `<div class="col"><h3>${v}</h3>${sp.items.map(id => items().find(i => i.id === id)).filter(it => it && (it.state === k || (k === 'doing' && it.state === 'todo' && it.who.length))).filter(it => !(k === 'todo' && it.who.length)).map(it => `<div class="tk"><b>${esc(it.t)}</b><small>${it.est} SP${it.who.length ? ' · ' + esc(it.who.map(w => nm(w).split(' ')[0]).join(', ')) : ''}</small></div>`).join('')}</div>`).join('')}</div>` : ''}`; }
  }
  if (tab === 'kaynak') body = `<p class="sub">Kişi bazlı yük: atanmış işlerin kalan tahmini ve önümüzdeki 10 iş günlük kapasite.</p><div class="scroll"><table class="stack"><thead><tr><th>Kişi</th><th>Rol</th><th>Atanmış iş</th><th>Kalan tahmin</th><th>Yük (10 gün)</th><th>Enerji</th><th>Günlük maliyet</th></tr></thead><tbody>${here().map(p => { const mine = myItems(p.id), rem = mine.reduce((a, it) => a + Math.max(0, estDays(it) - it.w), 0), load = Math.round(100 * rem / (10 * p.skill));
    return `<tr><td>${esc(nm(p.id))}</td><td>${esc(G.roles[p.role])} · ${esc(p.lvl)}</td><td>${mine.length}</td><td style="text-align:right">${rem.toFixed(1)} gün</td><td><span class="tag ${load > 100 ? 'part' : load < 30 ? 'cur' : 'ok'}">%${load}</span></td><td style="text-align:right">${Math.round(O.en[p.id])}</td><td style="text-align:right">${kTL(rateOf(p))}</td></tr>`; }).join('')}</tbody></table></div><p class="note">Yük %30’un altındaysa kişi büyük ölçüde boşta, %100’ün üstündeyse aşırı yüklü.</p>`;
  return `<div class="pane"><h2>Planlama</h2>${tabs}${body}</div>`;
}
function drawPlan() {
  const O = S.office, tab = O.ptab || 'gantt';
  const svg = document.querySelector('#gsv,#esv,#bsv'); if (!svg) return;
  const draw = () => { const W = svg.clientWidth, H = svg.clientHeight; if (!W) return; let g = '';
    if (svg.id === 'gsv') {
      const rows = G.otasks.filter(isOpen).sort((a, b) => G.projects.findIndex(p => p.id === a.p) - G.projects.findIndex(p => p.id === b.p) || a.u - b.u);
      const L = W < 560 ? 120 : 230, T = 26, rh = 26, x = d => L + (W - L - 10) * d / 60;
      for (let w = 0; w <= 12; w++) g += `<line x1="${x(w * 5)}" y1="${T - 6}" x2="${x(w * 5)}" y2="${T + rows.length * rh}" stroke="currentColor" opacity=".12"/>${w < 12 && (W > 560 || w % 2 === 0) ? `<text x="${x(w * 5) + 3}" y="14" font-size="11" fill="currentColor" opacity=".7">H${w + 1}</text>` : ''}`;
      const crit = critical(), ri = {}; rows.forEach((r, i) => { ri[r.id] = i; });
      rows.forEach((r, i) => (r.dep || []).forEach(d => { if (ri[d] === undefined) return; const a = OT(d), y0 = T + ri[d] * rh + 13, y1 = T + i * rh + 13, x0 = x(a.d + 1), x1 = x(r.u); g += `<path d="M${x0} ${y0} H${Math.max(x0 + 6, x1 - 6)} V${y1} H${x1}" fill="none" stroke="currentColor" opacity=".45" stroke-width="1.2" marker-end="url(#ga)"/>`; }));
      g = '<defs><marker id="ga" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" opacity=".6"/></marker></defs>' + g;
      rows.forEach((r, i) => { const y = T + i * rh, pr = G.projects.find(p => p.id === r.p), st = O.tasks[r.id], late = !st.done && S.day > r.d, w = x(r.d + 1) - x(r.u), cr = crit.has(r.id);
        const lab = r.t.length > (W < 560 ? 14 : 30) ? r.t.slice(0, W < 560 ? 13 : 29) + '…' : r.t;
        g += `<text x="4" y="${y + 17}" font-size="12" fill="currentColor">${esc(lab)}</text><rect x="${x(r.u)}" y="${y + 5}" width="${w}" height="16" rx="4" fill="${pr.c}" opacity=".22" ${late ? 'stroke="#e5484d" stroke-width="2"' : ''}/>${cr ? `<rect x="${x(r.u) - 2}" y="${y + 3}" width="${w + 4}" height="20" rx="5" fill="none" stroke="#e5484d" stroke-width="1.5" stroke-dasharray="4 3"/>` : ''}<rect x="${x(r.u)}" y="${y + 5}" width="${w * Math.min(1, st.prog / r.e)}" height="16" rx="4" fill="${pr.c}"/>`; });
      const tx = x(S.day + (S.min - 540) / 540); g += `<line x1="${tx}" y1="${T - 8}" x2="${tx}" y2="${T + rows.length * rh}" stroke="#ff7a1a" stroke-width="2"/>`;
      svg.parentElement.style.height = (T + rows.length * rh + 10) + 'px';
    } else if (svg.id === 'esv') {
      const p = O.evp || 'sdwan', hs = O.hist.map(h => ({ d: h.d, ...h.v[p] })), bac = BAC(p), ymax = Math.max(bac, ...hs.map(h => h.ac)) * 1.05, L = 54, B = 24;
      const x = d => L + (W - L - 10) * d / 60, y = v => (H - B) - (H - B - 10) * v / ymax;
      [0, 0.25, 0.5, 0.75, 1].forEach(f => { g += `<line x1="${L}" x2="${W - 10}" y1="${y(ymax * f)}" y2="${y(ymax * f)}" stroke="currentColor" opacity=".1"/><text x="${L - 6}" y="${y(ymax * f) + 4}" font-size="10" text-anchor="end" fill="currentColor" opacity=".7">${(ymax * f / 1e6).toFixed(1)}M</text>`; });
      g += `<line x1="${L}" x2="${W - 10}" y1="${y(bac)}" y2="${y(bac)}" stroke="currentColor" stroke-dasharray="4 4" opacity=".5"/><text x="${W - 12}" y="${y(bac) - 4}" font-size="10" text-anchor="end" fill="currentColor">BAC</text>`;
      [['pv', '#9fb2c8'], ['ev', '#4fb3e8'], ['ac', '#ff7a1a']].forEach(([k, c]) => { if (hs.length) g += `<polyline fill="none" stroke="${c}" stroke-width="2.5" points="${hs.map(h => `${x(h.d + 1)},${y(h[k])}`).join(' ')}"/>`; });
      if (!hs.length) g += `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="13" fill="currentColor" opacity=".7">Veri ilk gün sonunda oluşur.</text>`;
      for (let w = 0; w <= 12; w += (W < 560 ? 3 : 1)) g += `<text x="${x(w * 5)}" y="${H - 6}" font-size="10" fill="currentColor" opacity=".7">H${w + 1}</text>`;
    } else if (svg.id === 'bsv') {
      const sp = curSprint() || O.sprints[O.sprints.length - 1]; if (!sp) { g = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="13" fill="currentColor" opacity=".7">Sprint başlayınca oluşur.</text>`; }
      else { const L = 34, B = 22, mx = Math.max(1, sp.committed), x = d => L + (W - L - 10) * (d - sp.start) / 10, y = v => (H - B) - (H - B - 10) * v / mx;
        g += `<line x1="${x(sp.start)}" y1="${y(mx)}" x2="${x(sp.end)}" y2="${y(0)}" stroke="#9fb2c8" stroke-width="2" stroke-dasharray="5 4"/>`;
        g += `<polyline fill="none" stroke="#ff7a1a" stroke-width="2.5" points="${sp.burn.map(b => `${x(b.d)},${y(b.rem)}`).join(' ')}"/>${sp.burn.map(b => `<circle cx="${x(b.d)}" cy="${y(b.rem)}" r="3" fill="#ff7a1a"/>`).join('')}`;
        [0, 0.5, 1].forEach(f => { g += `<text x="${L - 6}" y="${y(mx * f) + 4}" font-size="10" text-anchor="end" fill="currentColor" opacity=".7">${Math.round(mx * f)}</text>`; });
        for (let d = 0; d <= 10; d += 2) g += `<text x="${x(sp.start + d)}" y="${H - 6}" font-size="10" fill="currentColor" opacity=".7">G${d}</text>`; }
    }
    svg.innerHTML = g; };
  if (window._pro) window._pro.disconnect(); window._pro = new ResizeObserver(draw); window._pro.observe(svg); requestAnimationFrame(draw); setTimeout(draw, 250);
}
function guideSteps() {
  const O = S.office, ag = S.method === 'scrum' || S.method === 'hybrid';
  const st = [['Deniz’in e-postasını oku ve projeyi üstlen', S.mi > 0], ['Sohbet’te metodolojini seç', !!S.method], ['Ofis’e git ve backlog’daki işleri incele', !!S.office.seenOffice]];
  if (ag) st.push(['İlk sprintini planla ve başlat', O.sprints.length > 0 || !!curSprint()]);
  st.push(['İşi Ayşe’ye ata: kartı masasına sürükle', items().some(it => it.who.length || it.state === 'done')], ['Kickoff gündemini hazırla ve toplantıya katıl', S.mi > 4], ['Günün sonunda “Günü bitir”e bas', S.day > 0]);
  return st;
}
function guideHTML() {
  if (S.guideOff) return ''; const st = guideSteps(), i = st.findIndex(s => !s[1]); if (i < 0) return '';
  return `<div class="card guide"><div class="dn"><h3 style="font-size:17px">İlk gün rehberi · Deniz</h3><button class="x" data-act="guideoff" aria-label="Rehberi kapat">×</button></div><ol>${st.map((s, j) => `<li class="${s[1] ? 'gd' : j === i ? 'gn' : ''}">${esc(s[0])}</li>`).join('')}</ol><p class="note" style="margin:0">Her yaptığın iş zaman alır; saat sağ üstte. Ekip sen çalışırken de işine devam eder.</p></div>`;
}

