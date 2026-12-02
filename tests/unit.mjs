// Veri bütünlüğü testleri: node tests/unit.mjs
import { readFileSync } from 'node:fs';
const window = {};
new Function('window', readFileSync(new URL('../data.js', import.meta.url), 'utf8'))(window);
const G = window.GAME;
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error('HATA:', m); } };

for (const [k, sc] of Object.entries(G.scenarios)) {
  const ids = sc.missions.map(m => m.id);
  ok(new Set(ids).size === ids.length, `${k}: görev id'leri tekil değil`);
  if (sc.limitId) ok(ids.includes(sc.limitId), `${k}: limitId ${sc.limitId} yok`);
  sc.missions.forEach(m => {
    ok(/^\d+\. hafta · (Pzt|Sal|Çar|Per|Cum) \d\d:\d\d$/.test(m.at), `${k}/${m.id}: zaman biçimi "${m.at}"`);
    if (m.kind === 'meet') ok(G.meetings[m.meet], `${k}/${m.id}: toplantı ${m.meet} yok`);
    if (m.kind === 'doc') ok(G.docs[m.doc], `${k}/${m.id}: doküman ${m.doc} yok`);
    if (m.from) ok(G.chars[m.from], `${k}/${m.id}: karakter ${m.from} yok`);
    if (m.dec) { ok(m.dec.o.length >= 2, `${k}/${m.id}: en az iki seçenek`); ok(m.dec.method || m.dec.o.some(o => o.best), `${k}/${m.id}: önerilen yaklaşım işaretli değil`); }
  });
  const day = at => { const [w, d] = at.split(' · '); return (parseInt(w) - 1) * 5 + ['Pzt', 'Sal', 'Çar', 'Per', 'Cum'].indexOf(d.split(' ')[0]); };
  const ts = sc.missions.map(m => day(m.at) * 1440 + +m.at.slice(-5, -3) * 60 + +m.at.slice(-2));
  ts.forEach((t, i) => ok(i === 0 || t >= ts[i - 1], `${k}: ${sc.missions[i].id} bir öncekinden önce`));
}
for (const [k, d] of Object.entries(G.meetings)) {
  const f = d.facts.map(x => x.id);
  ok(new Set(f).size === f.length, `${k}: bilgi id'leri tekil değil`);
  d.who.forEach(w => { ok(G.chars[w], `${k}: karakter ${w} yok`); ok(d.persona[w], `${k}: ${w} için persona yok`); });
  ok(d.fallback && d.fallback.o.some(o => o.best), `${k}: senaryo modu yedeği eksik`);
}
const all = Object.values(G.meetings).flatMap(d => d.facts.map(x => x.id));
ok(new Set(all).size === all.length, 'toplantılar arasında çakışan bilgi id’si var');
const ot = G.otasks.map(x => x.id);
G.otasks.forEach(x => (x.dep || []).forEach(d => { ok(ot.includes(d), `${x.id}: bağımlılık ${d} yok`); const y = G.otasks.find(z => z.id === d); ok(y.p === x.p, `${x.id}: başka projeye bağımlı`); ok(y.u <= x.u, `${x.id}: öncül ${d} daha geç açılıyor`); }));
G.uatc.forEach(u => u[2].forEach(f => ok(G.frs.some(x => x[0] === f), `${u[0]}: ${f} yok`)));
G.frs.forEach(f => ok(G.uatc.some(u => u[2].includes(f[0])), `${f[0]} hiçbir testle eşleşmiyor`));
G.team.forEach(p => ok(G.pers[p.id], `${p.id}: kişilik tanımı yok`));
console.log(fails ? `${fails} hata` : 'Tüm veri testleri geçti');
process.exit(fails ? 1 : 0);
