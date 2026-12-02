// Proje Masası · dokümanlar, RACI, risk kaydı, faz kapıları, rapor ve sonuç
"use strict";
/* ---------- docs ---------- */
function vDocs() {
  const tasks = []; for (let i = 0; i <= Math.min(S.mi, LAST() - 1); i++) { const x = mis(i); if (DOCK.includes(x.kind)) tasks.push(x); }
  const sel = S.selDoc || (tasks.length ? tasks[tasks.length - 1].id : 'ref:pmo');
  const st = x => { const k = docKeyOf(x); const f = S.files[k]; return isCur(x.id) ? '<span class="tag cur">Yapılacak</span>' : f ? `<span class="tag ${f.score >= 70 ? 'ok' : 'part'}">${f.score}</span>` : '<span class="tag ok">Tamam</span>'; };
  const list = `<div class="dlist"><h3>Görevlerim</h3>${tasks.map(x => `<button class="${sel === x.id ? 'sel' : ''}" data-act="doc" data-id="${x.id}"><span>${esc(x.title)}</span>${st(x)}</button>`).join('') || '<p class="note">Henüz doküman görevi yok.</p>'}
   <h3>Referanslar</h3>${Object.keys(G.refs).map(r => `<button class="${sel === 'ref:' + r ? 'sel' : ''}" data-act="ref" data-r="${r}"><span>${esc(G.refs[r].title)}</span></button>`).join('')}</div>`;
  let body = '';
  if (sel.startsWith('ref:')) { const r = G.refs[sel.slice(4)]; body = `<div class="card"><h2 style="font-size:24px;margin-bottom:14px">${esc(r.title)}</h2><pre class="pre">${esc(r.body)}</pre></div>`; }
  else { const i = idxOf(sel), m = i === S.mi ? cur() : mis(i); if (m) body = m.kind === 'agenda' ? agendaHTML(m) : m.kind === 'raci' ? raciHTML(m) : m.kind === 'risk' ? riskHTML(m) : m.kind === 'proc' ? procHTML(m) : m.kind === 'trace' ? traceHTML(m) : docHTML(m); }
  return `<div class="pane"><h2>Dokümanlar</h2><p class="sub">PMO standardına uygun dokümanlar. Her dokümanın kontrol başlığını doldurmayı unutma.</p><div class="docs">${list}<div>${body}</div></div></div>`;
}
const docKeyOf = x => x.kind === 'doc' ? x.doc : ['raci', 'risk', 'proc', 'trace'].includes(x.kind) ? x.kind : 'agenda';
function docHTML(m) {
  const d = G.docs[m.doc], live = isCur(m.id), r = S.docs[d.key];
  if (r) return `<div class="card"><p class="note">${esc(d.name)} · gönderildi</p><div class="big" style="margin:6px 0">${r.score}</div>${chips(r.fx)}
    <div class="grid2"><div><h3 style="font-size:16px;margin:8px 0 4px">Güçlü yanlar</h3><ul class="clean">${(r.good || []).map(s => `<li>${esc(s)}</li>`).join('') || '<li>—</li>'}</ul></div><div><h3 style="font-size:16px;margin:8px 0 4px">Eksikler</h3><ul class="clean">${(r.missing || []).map(s => `<li>${esc(s)}</li>`).join('') || '<li>—</li>'}</ul></div></div>
    ${r.self ? '<p class="note">Öz değerlendirme ile puanlandı.</p>' : ''}${r.reply ? `<p class="note">${esc(nm(d.reviewer))} e-postayla cevap verdi, Posta’ya bak.</p>` : ''}
    ${live ? `<div class="row"><button class="btn" data-act="next">Devam</button></div>` : ''}
    <details style="margin-top:16px"><summary>Gönderdiğin doküman</summary><pre class="pre" style="margin-top:10px">${esc(r.text)}</pre></details></div>`;
  if (!live) return '<div class="card"><p>Bu doküman henüz gönderilmedi.</p></div>';
  const meet = d.meet && S.meets[d.meet];
  const aid = `<div class="aid"><details open><summary>Değerlendirme ölçütleri</summary><ul class="clean">${d.criteria.map(c => `<li>${esc(c)}</li>`).join('')}</ul></details>
   ${meet && meet.notes ? `<details open><summary>Toplantı notların</summary><pre>${esc(meet.notes)}</pre></details>` : ''}
   ${meet && meet.tr ? `<details><summary>Toplantı kaydı dökümü</summary><pre>${esc(trText(d.meet))}</pre></details>` : ''}
   ${d.key === 'status' ? `<details open><summary>Burak’tan pilot bilgileri</summary><pre>${esc((S.chats.burak || []).filter(x => x.from === 'burak').slice(-3).map(x => x.t).join('\n'))}</pre></details>` : ''}
   ${!sample && capsReady ? `<details open><summary>Öz değerlendirme</summary><p class="note">Bu görünümde otomatik değerlendirme yok. Gönderirken dokümanında olanları işaretle.</p>${d.criteria.map((c, i) => `<label class="chk"><input type="checkbox" class="selfc" value="${i}"> ${esc(c)}</label>`).join('')}</details>` : ''}</div>`;
  return `<div class="ed"><div><textarea class="doc" id="draft" spellcheck="true" aria-label="${esc(d.name)}">${esc(S.drafts[d.key] ?? d.template)}</textarea>
   <div class="row"><button class="btn" data-act="submitdoc" data-id="${m.id}" ${busy ? 'disabled' : ''}>${busy ? 'Değerlendiriliyor…' : 'Gönder ve dağıt'}</button><span class="note">Dağıtım listesi: ${esc(nm(d.reviewer))}${d.reviewer !== 'deniz' ? ', Deniz Erol (PMO)' : ''}</span></div></div>${aid}</div>`;
}
function docContext(key) {
  const L = []; const add = (t, v) => v && L.push(`## ${t}\n${v}`);
  if (key === 'minutes' || key === 'charter') { add('Kickoff dökümü', trText('kickoff')); add('Kickoff gizli bilgileri', factsText('kickoff')); }
  if (key === 'charter') add('Teklif özeti', G.refs.teklif.body);
  if (key === 'reqs') { add('Gereksinim görüşmesi dökümü', trText('req')); add('Görüşmenin gizli bilgileri', factsText('req')); }
  if (key === 'status') { const j = S.dec.m17; add('Pilot bilgileri', 'İzmir ve Manisa pilotları tamamlandı. İzmir’de failover 3 saniye sürdü, WMS oturumları düştü, yaklaşık 20 dakika iş durdu. Kök neden BFD zamanlayıcı ayarları. Düzeltme ve test 1 hafta sürüyor.' + (j !== undefined ? ' Oyuncunun ekibe kararı: ' + mis(idxOf('m17')).dec.o[j].t : '')); }
  if (['nacMin', 'nacReq'].includes(key)) { const md = G.docs[key].meet; add('Toplantı dökümü', trText(md)); add('Toplantının gizli bilgileri', factsText(md)); if (key === 'nacMin') add('POC özeti', G.refs.nacbrief.body); }
  if (key === 'stories') { add('Gereksinim görüşmesi dökümü', trText('req')); add('Oyuncunun gereksinim dokümanı', (S.docs.reqs || {}).text || S.drafts.reqs || ''); }
  if (key === 'cr') { add('Acil görüşme dökümü', trText('cr')); add('Gizli bilgiler', factsText('cr')); }
  if (key === 'lessons') add('Proje olayları ve oyuncunun kararları', S.log.slice().reverse().map(l => `- ${l.at} ${l.t}: ${l.c}`).join('\n') + '\nToplantı puanları: ' + Object.entries(S.meets).map(([k, v]) => `${k} ${v.score}`).join(', '));
  return L.join('\n\n');
}
async function submitDoc(id) {
  const m = cur(); if (!m || m.id !== id || busy) return;
  const d = G.docs[m.doc], text = ($('#draft') || {}).value || S.drafts[d.key] || '';
  S.drafts[d.key] = text;
  if (text.replace(/\s/g, '').length < d.template.replace(/\s/g, '').length + 60) { toast('Doküman neredeyse boş, biraz daha doldurmalısın.'); return; }
  if (!sample) {
    const n = [...document.querySelectorAll('.selfc:checked')].length, score = 40 + Math.round(55 * n / d.criteria.length);
    const fx = apply({ k: score >= 75 ? 3 : -2, m: score >= 75 ? 3 : -2 });
    S.docs[d.key] = { score, fx, self: 1, text, good: d.criteria.filter((_, i) => document.querySelector(`.selfc[value="${i}"]`).checked), missing: d.criteria.filter((_, i) => !document.querySelector(`.selfc[value="${i}"]`).checked) };
    setFile(d.key, d.name, score); save(); render(); return;
  }
  busy = true; render();
  const p = `Bir proje yönetimi eğitim simülasyonunda oyuncunun yazdığı "${d.name}" dokümanını, PMO standardını iyi bilen deneyimli bir PMO uzmanı gibi değerlendir. Dürüst ol, puanı şişirme. Türkçe yaz, oyuncuya "sen" diye hitap et.

PMO standardı özeti:
${G.refs.pmo.body}

Bu doküman için ölçütler:
${d.criteria.map(c => '- ' + c).join('\n')}

Bağlam (doğruluk kontrolü için):
${docContext(d.key) || '-'}

Not: Oyuncu toplantıda ortaya çıkmayan bilgileri bilemez. Bunları eksik sayma, en fazla "toplantıda sorulabilirdi" diye not et. Toplantıda konuşulmamış kararları ya da uydurma bilgileri ciddi hata say.

Oyuncunun dokümanı:
"""
${text.slice(0, 9000)}
"""

Ayrıca ${nm(d.reviewer)} (${G.chars[d.reviewer].r}) olarak bu dokümana kısa, gerçekçi ve karakterine uygun bir e-posta cevabı yaz: teşekkür et, varsa yanlış ya da eksik bir noktayı düzelt ya da bir soru sor.
Yalnızca JSON döndür: {"score":0-100 tam sayı,"good":["en fazla 3 madde"],"missing":["en fazla 4 madde, somut"],"effects":{"k":0,"z":0,"b":0,"m":0,"t":0},"reply":{"subject":"...","body":"..."}}. effects -6 ile +6 arası tam sayılar.`;
  let r = null;
  try { r = await sample.json(p, { cache: false }); } catch (e) { if (e && e.code === 'not_granted') { sample = null; toast('Değerlendirme izni verilmedi; öz değerlendirmeyle devam edebilirsin.'); } }
  busy = false;
  if (!r || !Number.isFinite(+r.score)) { if (sample) toast('Değerlendirme alınamadı, tekrar dene.'); render(); return; }
  const score = clamp(Math.round(+r.score)), fx = apply(r.effects, 6);
  S.docs[d.key] = { score, fx, text, good: (r.good || []).slice(0, 3).map(String), missing: (r.missing || []).slice(0, 4).map(String), reply: !!(r.reply && r.reply.body) };
  setFile(d.key, d.name, score);
  if (r.reply && r.reply.body) { S.mails.unshift({ id: 'r-' + d.key, from: d.reviewer, subj: String(r.reply.subject || 'Re: ' + d.name).slice(0, 140), body: String(r.reply.body).slice(0, 2500), at: S.clock, read: false }); toast(nm(d.reviewer) + ' dokümanına cevap verdi'); }
  save(); render();
}

/* agenda */
function agendaHTML(m) {
  const live = isCur(m.id), r = S.agendaRes;
  return `<div class="card"><h2 style="font-size:24px">Kickoff gündemi</h2><p class="sub">Toplantının gündemine girecek maddeleri seç. Murat Bey’in 40 dakikası var.</p>
  ${m.items.map((it, i) => `<label class="chk"><input type="checkbox" class="agi" value="${i}" ${S.agendaSel && S.agendaSel.includes(i) ? 'checked' : ''} ${live && !r ? '' : 'disabled'}><span>${esc(it.t)}${r && !it.good && S.agendaSel.includes(i) ? `<br><small class="hi">${esc(it.why)}</small>` : ''}${r && it.good && !S.agendaSel.includes(i) ? '<br><small class="hi">Bu madde kickoff’ta olmalıydı.</small>' : ''}</span></label>`).join('')}
  ${r ? `<div class="fb"><h3>Gündem puanı: ${r.score}</h3>${chips(r.fx)}<p>${r.score >= 85 ? 'Odaklı bir gündem. Toplantıyı bu çerçevede yöneteceksin.' : 'Gündemde iyileştirilecek noktalar var. Kickoff tanışma, hedef, kapsam, kısıtlar, iletişim ve sonraki adımlar içindir.'}</p>${live ? '<div class="row"><button class="btn" data-act="next">Daveti gönder</button></div>' : ''}</div>`
  : live ? '<div class="row"><button class="btn" data-act="agenda">Gündemi kaydet</button></div>' : ''}</div>`;
}
function submitAgenda() {
  const m = cur(), sel = [...document.querySelectorAll('.agi:checked')].map(x => +x.value);
  if (!sel.length) { toast('En az bir madde seç.'); return; }
  let ok = 0; m.items.forEach((it, i) => { if (!!it.good === sel.includes(i)) ok++; });
  const score = Math.round(100 * ok / m.items.length);
  S.agendaSel = sel; S.agenda = sel.map(i => m.items[i].t);
  S.agendaRes = { score, fx: apply(score >= 85 ? { m: 3, z: 2 } : score >= 65 ? { m: 1 } : { m: -3, z: -3 }) };
  save(); render();
}

/* raci */
function raciHTML(m) {
  const live = isCur(m.id), r = S.raciRes, R = G.raci;
  return `<div class="card"><h2 style="font-size:24px">RACI matrisi</h2><p class="sub">Hücreye tıklayarak R → A → C → I arasında geçiş yap. R: yapan, A: hesap veren (satırda tek kişi), C: danışılan, I: bilgilendirilen.</p>
  <div class="scroll"><table><thead><tr><th>Faaliyet</th>${R.roles.map(([k, t]) => `<th>${esc(k === 'me' ? 'Sen' : nm(k).split(' ')[0])}<br><small style="font-weight:400">${esc(t)}</small></th>`).join('')}</tr></thead><tbody>
  ${R.rows.map(row => `<tr><td>${esc(row.t)}${r && r.rows[row.id] ? `<br><small class="hi">${esc(r.rows[row.id])}</small>` : ''}</td>${R.roles.map(([k]) => { const v = (S.raci[row.id] || {})[k] || ''; return `<td><button class="rc ${v}" data-act="raci" data-r="${row.id}" data-k="${k}" ${live && !r ? '' : 'disabled'} aria-label="${esc(row.t)} ${esc(nm(k))}">${v || '·'}</button></td>`; }).join('')}</tr>`).join('')}
  </tbody></table></div>
  ${r ? `<div class="fb"><h3>RACI puanı: ${r.score}</h3>${chips(r.fx)}<p>${r.score >= 80 ? 'Sorumluluklar net. Her satırda tek bir hesap veren var.' : 'Bazı satırlarda hesap verebilirlik belirsiz. Kuralı hatırla: her faaliyette tam olarak bir A, en az bir R olur.'}</p>${live ? '<div class="row"><button class="btn" data-act="next">Devam</button></div>' : ''}</div>`
  : live ? '<div class="row"><button class="btn" data-act="raciok">RACI’yi kaydet</button></div>' : ''}</div>`;
}
function cycleRaci(r, k) { const o = S.raci[r] = S.raci[r] || {}; const seq = ['', 'R', 'A', 'C', 'I']; o[k] = seq[(seq.indexOf(o[k] || '') + 1) % 5]; saveSoon(); render(); }
function submitRaci() {
  let pts = 0; const rows = {};
  G.raci.rows.forEach(row => { const o = S.raci[row.id] || {}; const A = Object.keys(o).filter(k => o[k] === 'A'), Rr = Object.keys(o).filter(k => o[k] === 'R'); let p = 0; const msg = [];
    if (A.length === 1) p++; else msg.push(A.length ? 'Birden fazla A var.' : 'A (hesap veren) yok.');
    if (A.length === 1 && row.A.includes(A[0])) p++; else if (A.length === 1) msg.push(`Hesap veren ${nm(row.A[0])} olmalıydı.`);
    if (Rr.length >= 1 || (A.length === 1 && row.A.includes(A[0]) && ['drp', 'kpi'].includes(row.id))) p++; else msg.push('İşi yapan (R) yok.');
    pts += p; if (msg.length) rows[row.id] = msg.join(' '); });
  const score = Math.round(100 * pts / (G.raci.rows.length * 3));
  S.raciRes = { score, rows, fx: apply(score >= 80 ? { t: 4, k: 2 } : { t: -3 }) }; setFile('raci', 'RACI matrisi', score); save(); render();
}

/* risk register */
function riskHTML(m) {
  const live = isCur(m.id), r = S.riskRes;
  if (!S.risk) S.risk = [{ d: '', o: 3, e: 3, s: 'Azaltma', a: '', w: 'me' }, { d: '', o: 3, e: 3, s: 'Azaltma', a: '', w: 'me' }, { d: '', o: 3, e: 3, s: 'Azaltma', a: '', w: 'me' }];
  const owners = ['me', 'burak', 'zeynep', 'ali', 'elif', 'murat'], dis = live && !r ? '' : 'disabled';
  const sel = (i, f, opts, v) => `<select data-rk="${i}" data-f="${f}" ${dis}>${opts.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(v) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
  const n5 = [1, 2, 3, 4, 5].map(x => [x, x]);
  return `<div class="card"><h2 style="font-size:24px">Risk kaydı · AL-SDWAN-RSK-001</h2><p class="sub">Projeyi tehdit eden riskleri yaz. Skor = Olasılık × Etki; 12 ve üzeri yüksek risktir, azaltma aksiyonu ve sahibi zorunludur.</p>
  <div class="scroll"><table class="rk"><thead><tr><th style="min-width:220px">Risk tanımı</th><th>Olas.</th><th>Etki</th><th>Skor</th><th style="min-width:110px">Strateji</th><th style="min-width:200px">Aksiyon</th><th style="min-width:110px">Sahibi</th></tr></thead><tbody>
  ${S.risk.map((x, i) => { const sc = x.o * x.e; return `<tr><td><input data-rk="${i}" data-f="d" value="${esc(x.d)}" placeholder="Ör. … nedeniyle … olabilir, bu da … sonucunu doğurur" ${dis}></td><td>${sel(i, 'o', n5, x.o)}</td><td>${sel(i, 'e', n5, x.e)}</td><td class="n ${sc >= 12 ? 'hi' : ''}" id="sc${i}">${sc}</td><td>${sel(i, 's', ['Kaçınma', 'Azaltma', 'Transfer', 'Kabul'].map(s => [s, s]), x.s)}</td><td><input data-rk="${i}" data-f="a" value="${esc(x.a)}" ${dis}></td><td>${sel(i, 'w', owners.map(k => [k, k === 'me' ? 'Sen' : nm(k)]), x.w)}</td></tr>`; }).join('')}
  </tbody></table></div>
  ${r ? `<div class="fb"><h3>Risk kaydı puanı: ${r.score}</h3>${chips(r.fx)}<p>Kapsanan risk alanları: ${r.found.length ? esc(r.found.map(id => G.risks.find(x => x.id === id).t).join(', ')) : 'yok'}.</p>${r.miss.length ? `<p>Gözden kaçmış olabilecek alanlar: ${esc(r.miss.join(', '))}.</p>` : ''}${r.notes.map(n => `<p>${esc(n)}</p>`).join('')}${live ? '<div class="row"><button class="btn" data-act="next">Devam</button></div>' : ''}</div>`
  : live ? '<div class="row"><button class="ghost" data-act="riskadd">Satır ekle</button><button class="btn" data-act="riskok">Risk kaydını yayınla</button></div>' : ''}</div>`;
}
function submitRisk() {
  const rows = S.risk.filter(x => x.d.trim().length > 8);
  if (rows.length < 2) { toast('En az iki risk yaz.'); return; }
  const found = G.risks.filter(k => rows.some(x => k.kw.test(x.d + ' ' + x.a))).map(k => k.id);
  const complete = rows.filter(x => x.a.trim().length > 5 && x.w).length / rows.length;
  const hi = rows.filter(x => x.o * x.e >= 12), hiOk = hi.length ? hi.filter(x => ['Azaltma', 'Kaçınma'].includes(x.s) && x.a.trim().length > 5).length / hi.length : 1;
  const cov = Math.min(1, found.length / 5);
  const score = Math.round(50 * cov + 30 * complete + 20 * hiOk);
  const notes = [];
  if (complete < 1) notes.push('Bazı risklerde aksiyon ya da sahip eksik. Sahipsiz risk yönetilmez.');
  if (hiOk < 1) notes.push('Yüksek skorlu bir riske kabul ya da transfer stratejisi verdin ama azaltma aksiyonu yok.');
  if (rows.every(x => x.w === 'me')) notes.push('Tüm risklerin sahibi sensin. Risk sahibi, riski en iyi yönetebilecek kişidir.');
  const miss = G.risks.filter(k => !found.includes(k.id)).slice(0, 3).map(k => k.t);
  S.riskFound = found; S.riskRes = { score, found, miss, notes, fx: apply(score >= 75 ? { z: 3, k: 2 } : { z: -2 }) };
  setFile('risk', 'Risk kaydı', score); save(); render();
}

/* süreç modeli (BPMN benzeri kulvar diyagramı) */
function procHTML(m) {
  const live = isCur(m.id), r = S.procRes, L = G.lanes, dis = live && !r ? '' : 'disabled';
  if (!S.proc) S.proc = [{ l: 2, ty: 't', t: 'Ana hattaki kopmayı algıla' }, { l: 2, ty: 't', t: '' }, { l: 3, ty: 't', t: '' }];
  const rows = S.proc.map((x, i) => `<tr><td class="n">${i + 1}</td><td><select data-pk="${i}" data-f="l" ${dis}>${L.map((n, j) => `<option value="${j}" ${x.l === j ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></td><td><select data-pk="${i}" data-f="ty" ${dis}><option value="t" ${x.ty === 't' ? 'selected' : ''}>Adım</option><option value="d" ${x.ty === 'd' ? 'selected' : ''}>Karar (?)</option><option value="e" ${x.ty === 'e' ? 'selected' : ''}>Bitiş</option></select></td><td><input data-pk="${i}" data-f="t" value="${esc(x.t)}" placeholder="Fiil ile başla: … yap / … kontrol et" ${dis}></td><td>${dis ? '' : `<button class="ib" data-act="procdel" data-i="${i}" aria-label="Satırı sil">${ico('x', 18)}</button>`}</td></tr>`).join('');
  return `<div class="card"><h2 style="font-size:24px">Süreç modeli · depo hat arızası (hedef süreç)</h2><p class="sub">SD-WAN sonrası bir depoda ana hat koptuğunda ne olacağını adım adım modelle. Her adımın kulvarını (kim yapıyor) seç, karar noktalarını “Karar” olarak işaretle. Diyagram sen yazdıkça çizilir.</p>
  <div class="scroll"><table class="rk"><thead><tr><th>#</th><th style="min-width:150px">Kulvar</th><th>Tür</th><th style="min-width:280px">Adım</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  ${live && !r ? '<div class="row"><button class="ghost" data-act="procadd">Adım ekle</button><button class="btn" data-act="procok">Süreç modelini yayınla</button></div>' : ''}
  <div class="pdiag" id="pdiag">${procSVG()}</div>
  ${r ? `<div class="fb"><h3>Süreç modeli puanı: ${r.score}</h3>${chips(r.fx)}<p>Kapsanan adımlar: ${esc(r.hit.join(', ') || 'yok')}.</p>${r.miss.length ? `<p>Eksik görünenler: ${esc(r.miss.join(', '))}.</p>` : ''}${r.notes.map(n => `<p>${esc(n)}</p>`).join('')}${live ? '<div class="row"><button class="btn" data-act="next">Devam</button></div>' : ''}</div>` : ''}</div>`;
}
function procSVG() {
  const P = (S.proc || []).filter(x => x.t.trim()), L = G.lanes, lh = 74, lw = 120, sw = 150, W = lw + Math.max(1, P.length) * sw + 30, H = L.length * lh;
  let g = L.map((n, j) => `<rect x="0" y="${j * lh}" width="${W}" height="${lh}" fill="${j % 2 ? 'var(--lane2)' : 'var(--lane1)'}" stroke="var(--line)"/><text x="10" y="${j * lh + lh / 2 + 4}" font-size="12" font-weight="600" fill="var(--ink)">${esc(n)}</text>`).join('');
  g += `<line x1="${lw}" y1="0" x2="${lw}" y2="${H}" stroke="var(--line)"/>`;
  const pos = P.map((x, i) => [lw + 20 + i * sw, x.l * lh + lh / 2]);
  P.forEach((x, i) => { if (i) { const [x0, y0] = pos[i - 1], [x1, y1] = pos[i]; g += `<path d="M${x0 + 110} ${y0} H${x0 + 125} V${y1} H${x1}" fill="none" stroke="var(--mut)" stroke-width="1.5" marker-end="url(#ar)"/>`; } });
  P.forEach((x, i) => { const [cx, cy] = pos[i], ws = x.t.split(/\s+/), ln = ['']; ws.forEach(w => { if ((ln[ln.length - 1] + ' ' + w).trim().length > 18 && ln[ln.length - 1]) ln.push(w); else ln[ln.length - 1] = (ln[ln.length - 1] + ' ' + w).trim(); }); const w1 = ln[0].slice(0, 20), w2 = ln.length > 2 ? (ln[1].slice(0, 17) + '…') : (ln[1] || '').slice(0, 20);
    const shape = x.ty === 'd' ? `<polygon points="${cx + 55},${cy - 28} ${cx + 110},${cy} ${cx + 55},${cy + 28} ${cx},${cy}" fill="var(--card)" stroke="var(--or)" stroke-width="1.5"/>` : x.ty === 'e' ? `<rect x="${cx}" y="${cy - 24}" width="110" height="48" rx="24" fill="var(--card)" stroke="var(--ink)" stroke-width="2.5"/>` : `<rect x="${cx}" y="${cy - 24}" width="110" height="48" rx="8" fill="var(--card)" stroke="#3a9fd6" stroke-width="1.5"/>`;
    g += shape + `<text x="${cx + 55}" y="${cy - (w2 ? 3 : -4)}" text-anchor="middle" font-size="10.5" fill="var(--ink)">${esc(w1)}</text>${w2 ? `<text x="${cx + 55}" y="${cy + 11}" text-anchor="middle" font-size="10.5" fill="var(--ink)">${esc(w2)}</text>` : ''}`; });
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Kulvar diyagramı, ${P.length} adım"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--mut)"/></marker></defs>${g}</svg>`;
}
function submitProc() {
  const P = (S.proc || []).filter(x => x.t.trim().length > 3);
  if (P.length < 4) { toast('En az dört adım yaz.'); return; }
  const txt = i => P[i].t, hit = [], miss = [];
  G.procRules.forEach(r => { const ok = r.lane !== undefined ? P.some(x => x.l === r.lane) : P.some(x => r.kw.test(x.t)); (ok ? hit : miss).push(r.t); });
  const lanesUsed = new Set(P.map(x => x.l)).size, hasDec = P.some(x => x.ty === 'd'), hasEnd = P.some(x => x.ty === 'e'), notes = [];
  if (!hasDec) notes.push('Karar noktası yok. Ör. “Yedek hat ayakta mı?” gibi bir karar, istisna akışını gösterir.');
  if (!hasEnd) notes.push('Bitiş olayı yok; sürecin nerede bittiği belli olmalı.');
  if (lanesUsed < 3) notes.push('Süreç çok az kulvarda; arıza sürecinde depo, sistem, NOC ve operatör birlikte rol alır.');
  if (P.some(x => x.t.split(' ').length < 2)) notes.push('Bazı adımlar tek kelime. Adımları fiille yaz: “Alarmı NOC ekranında doğrula”.');
  const score = Math.round(60 * hit.length / G.procRules.length + 15 * (hasDec ? 1 : 0) + 10 * (hasEnd ? 1 : 0) + 15 * Math.min(1, lanesUsed / 4));
  S.procRes = { score, hit, miss, notes, fx: apply(score >= 75 ? { k: 3, m: 2 } : score >= 55 ? { k: 1 } : { k: -2 }) };
  setFile('proc', 'Süreç modeli (hedef süreç)', score); save(); render();
}

/* izlenebilirlik matrisi */
function traceHTML(m) {
  const live = isCur(m.id), r = S.traceRes, T = S.trace = S.trace || {}, dis = live && !r ? '' : 'disabled';
  return `<div class="card"><h2 style="font-size:24px">İzlenebilirlik matrisi · gereksinim × UAT</h2><p class="sub">Kabul testinden önce her fonksiyonel gereksinimin en az bir testle doğrulandığını, her testin de bir gereksinime dayandığını göster. Testin doğruladığı gereksinim hücrelerini işaretle.</p>
  <div class="scroll"><table class="trace"><thead><tr><th style="min-width:260px">UAT senaryosu</th>${G.frs.map(f => `<th title="${esc(f[1])}">${esc(f[0])}</th>`).join('')}</tr></thead><tbody>
  ${G.uatc.map(u => `<tr><td><b>${esc(u[0])}</b> ${esc(u[1])}</td>${G.frs.map(f => { const on = (T[u[0]] || []).includes(f[0]), bad = r && on && !u[2].includes(f[0]), miss = r && !on && u[2].includes(f[0]); return `<td class="c ${bad ? 'bad' : miss ? 'miss' : ''}"><input type="checkbox" data-tu="${u[0]}" data-tf="${f[0]}" ${on ? 'checked' : ''} ${dis} aria-label="${esc(u[0])} ${esc(f[0])}"></td>`; }).join('')}</tr>`).join('')}
  </tbody></table></div>
  <details style="margin-top:10px"><summary>Gereksinimler</summary><ul class="clean">${G.frs.map(f => `<li><b>${esc(f[0])}</b> ${esc(f[1])}</li>`).join('')}</ul></details>
  ${r ? `<div class="fb"><h3>Matris puanı: ${r.score}</h3>${chips(r.fx)}${r.notes.map(n => `<p>${esc(n)}</p>`).join('')}<p class="note">Kırmızı: gereksiz bağlantı, turuncu çerçeve: kaçırılan bağlantı.</p>${live ? '<div class="row"><button class="btn" data-act="next">Devam</button></div>' : ''}</div>`
  : live ? '<div class="row"><button class="btn" data-act="traceok">Matrisi yayınla</button></div>' : ''}</div>`;
}
function submitTrace() {
  const T = S.trace || {}; let tp = 0, fp = 0, all = 0;
  G.uatc.forEach(u => { const on = T[u[0]] || []; all += u[2].length; on.forEach(f => u[2].includes(f) ? tp++ : fp++); });
  if (tp + fp === 0) { toast('Henüz hiçbir bağlantı işaretlemedin.'); return; }
  const rec = tp / all, prec = tp / (tp + fp);
  const unc = G.frs.filter(f => !G.uatc.some(u => (T[u[0]] || []).includes(f[0]))).map(f => f[0]);
  const orph = G.uatc.filter(u => !(T[u[0]] || []).length).map(u => u[0]);
  const notes = [];
  if (unc.length) notes.push(`Hiçbir testle doğrulanmayan gereksinimler: ${unc.join(', ')}. Bunlar kabul testinde açık kalır.`);
  if (orph.length) notes.push(`Gereksinime bağlanmamış testler: ${orph.join(', ')}. Dayanaksız test, kapsam dışı iş demektir.`);
  if (prec < 0.8) notes.push('Bazı testleri doğrulamadıkları gereksinimlere bağladın; bu, kapsamın test edildiği yanılgısı yaratır.');
  if (!notes.length) notes.push('Her gereksinim en az bir testle, her test bir gereksinimle eşleşiyor. UAT’ye hazırsın.');
  const score = Math.round(100 * (0.6 * rec + 0.4 * prec) - 4 * unc.length);
  S.traceRes = { score: Math.max(0, score), notes, fx: apply(score >= 80 ? { k: 3, m: 3 } : score >= 60 ? { k: 1 } : { k: -3, m: -2 }) };
  if (score >= 80) S.office.mods.trace = 1;
  setFile('trace', 'İzlenebilirlik matrisi', Math.max(0, score)); save(); render();
}

/* gates */
function gateHTML(m, live) {
  const g = S.gates[m.gate];
  const rows = gateReq(m).map(k => { const f = k === 'plan' && !g ? { score: planScore() } : S.files[k]; const s = f ? f.score : 0; return { k, s, f, st: !f ? 'Eksik' : s >= 70 ? 'Uygun' : s >= 50 ? 'Notlarla kabul' : 'Yetersiz' }; });
  const tbl = `<div class="scroll" style="margin-top:12px"><table><thead><tr><th>Zorunlu doküman</th><th>Puan</th><th>Durum</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(fileName(r.k))}</td><td>${r.f ? r.s : '—'}</td><td><span class="tag ${r.st === 'Uygun' ? 'ok' : r.st === 'Notlarla kabul' ? '' : 'part'}">${r.st}</span></td></tr>`).join('')}</tbody></table></div>`;
  if (g) return `<div class="dec"><h3>Kapı ${m.gate} sonucu: ${esc(g.res)}</h3>${tbl}${chips(g.fx)}<p>${esc(g.note)}</p>${live ? '<div class="row"><button class="btn" data-act="next">Sonraki faza geç</button></div>' : ''}</div>`;
  return live ? `<div class="dec"><h3>Kapı ${m.gate} kontrol listesi</h3>${tbl}<div class="row"><button class="btn" data-act="gate">İncelemeye gönder</button></div></div>` : '';
}
function planScore() { const open = G.otasks.filter(isOpen); if (!open.length) return 0; const cov = open.filter(x => S.office.tasks[x.id].done || items().some(it => it.d === x.id)).length / open.length; return Math.round(30 + 70 * cov); }
const gateReq = m => m.req.concat(m.gate === 2 ? ['plan'] : []);
function runGate() {
  const m = cur(); if (!m || m.kind !== 'gate') return;
  if (m.gate === 2) setFile('plan', 'Proje planı (iş kırılımı)', planScore());
  const sc = gateReq(m).map(k => S.files[k] ? S.files[k].score : 0);
  let res, fx, note; const hi = S.method === 'waterfall' ? 70 : S.method === 'hybrid' ? 65 : 60, lo = hi - 20;
  if (sc.every(s => s >= hi)) { res = 'Onaylandı'; fx = apply({ k: 4, m: 2, t: 2 }); note = 'Dokümanlar standarda uygun. Sponsor bilgilendirildi, sonraki faza geçebilirsin. Böyle devam.'; }
  else if (sc.some(s => s < lo)) { res = 'Koşullu geçiş'; fx = apply({ z: -4, k: -3 }); note = 'Eksik ya da yetersiz dokümanlar var. Sonraki fazda bunları tamamlaman için ek iş çıkacak; bu da takvimden yiyecek. PMO standardını tekrar gözden geçir.'; }
  else { res = 'Notlarla onaylandı'; fx = apply({ k: 1 }); note = 'Faz geçti ama bazı dokümanların kalitesi sınırda. Bir sonraki kapıda daha titiz olmanı bekliyorum.'; }
  if (agile() && S.method === 'scrum') note += ' (Scrum ile ilerlediğin için dokümanların hafif olmasını kabul ediyorum ama standart kapılar yine zorunlu.)';
  S.gates[m.gate] = { res, fx, note }; save(); render();
}

/* report & end */
function vReport() {
  const files = Object.entries(S.files);
  return `<div class="pane"><h2>Proje raporu</h2><p class="sub">Projenin sağlığı, dokümanların ve kararların.</p><div class="grid2">
  <div class="card"><h3 style="margin-bottom:8px">Proje sağlığı</h3>${Object.keys(MS).map(k => `<div class="meter"><span>${MS[k]}</span><div class="bar"><i class="${S.v[k] < 45 ? 'low' : ''}" style="width:${S.v[k]}%"></i></div><b>${S.v[k]}</b></div>`).join('')}
   <h3 style="margin:18px 0 8px">Toplantılar</h3><ul class="log">${Object.entries(S.meets).map(([k, v]) => `<li><b>${esc(G.meetings[k].title)}</b> · ${v.score}/100</li>`).join('') || '<li class="note">Henüz yok.</li>'}</ul>
   <h3 style="margin:18px 0 8px">Patron</h3><p style="margin:0">Kemal Bey’in memnuniyeti: <b>${S.boss}</b></p>
   <h3 style="margin:18px 0 8px">Portföy</h3><ul class="log">${(ensureOffice(), G.projects.map(p => { const e = evm(p.id); return `<li><b>${esc(p.n)}</b> · sağlık ${S.office.health[p.id]} · CPI ${e.cpi.toFixed(2)} · SPI ${e.spi.toFixed(2)} · harcanan ${kTL(e.ac)} / ${kTL(e.bac)}</li>`; }).join(''))}</ul>
   <h3 style="margin:18px 0 8px">Faz kapıları</h3><ul class="log">${Object.entries(S.gates).map(([k, v]) => `<li><b>Kapı ${k}</b> · ${esc(v.res)}</li>`).join('') || '<li class="note">Henüz yok.</li>'}</ul></div>
  <div class="card"><h3 style="margin-bottom:8px">Proje dosyası</h3><ul class="log">${files.map(([k, f]) => `<li style="display:flex;justify-content:space-between;gap:8px"><span>${esc(f.n)}</span><span class="tag ${f.score >= 70 ? 'ok' : 'part'}">${f.score}</span></li>`).join('') || '<li class="note">Henüz doküman yok.</li>'}</ul>
   <h3 style="margin:18px 0 8px">Karar günlüğü</h3><ul class="log">${S.log.map(l => `<li><small>${esc(l.at)}</small><br><b>${esc(l.t)}</b>${l.c ? ' — ' + esc(l.c) : ''}</li>`).join('') || '<li class="note">Henüz yok.</li>'}</ul></div></div>
  ${saveCard()}
  <div class="row"><button class="ghost" data-act="reset">${S.resetAsk ? 'Emin misin? Tüm ilerleme silinir — tekrar tıkla' : 'Oyunu baştan başlat'}</button></div></div>`;
}
const HKEY = 'proje-masasi-karne-v1';
function skills() {
  const O = S.office, avg = a => { a = a.filter(v => Number.isFinite(v)); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; }, f = k => S.files[k] ? S.files[k].score : null;
  const meets = Object.entries(S.meets), fr = Object.values(S.free || {}).map(x => x.q);
  const factR = avg(meets.filter(([k, v]) => !v.fallback).map(([k, v]) => 100 * (v.found || []).length / G.meetings[k].facts.length));
  const E = G.projects.map(p => evm(p.id)), lateN = G.otasks.filter(x => O.tasks[x.id].late).length, sp = O.sprints || [];
  const enAvg = avg(here().map(p => O.en[p.id])), quits = O.team.filter(p => p.gone).length, defects = Object.values(O.defects || {}).reduce((a, b) => a + b, 0);
  const cl = v => v === null ? null : Math.max(0, Math.min(100, Math.round(v)));
  return [
    ['Paydaş yönetimi', cl(avg([avg(meets.map(([, v]) => v.score)), S.v.m, S.boss]))],
    ['Gereksinim ve analiz', cl(avg([f('reqs'), f('stories'), f('proc'), f('trace'), f('nacReq'), factR]))],
    ['Planlama ve kontrol', cl(avg([avg(Object.values(S.gates).map(g => g.res === 'Onaylandı' ? 90 : g.res === 'Notlarla onaylandı' ? 70 : 40)), 100 * Math.min(1.1, avg(E.map(e => Math.min(e.cpi, e.spi || 1)))) - 10, 85 - 8 * lateN, sp.length ? 100 * avg(sp.map(s => Math.min(1, s.done / Math.max(1, s.committed)))) : null]))],
    ['Risk ve kalite', cl(avg([f('risk'), 90 - 6 * defects, S.riskBonus ? 60 + 10 * Object.keys(S.riskBonus).length : null]))],
    ['İletişim ve dokümantasyon', cl(avg([f('minutes'), f('charter'), f('status'), f('cr'), f('lessons'), f('nacMin'), avg(fr)]))],
    ['Ekip liderliği', cl(avg([S.v.t, enAvg, 90 - 15 * quits, f('raci')]))]
  ].map(([n, v]) => [n, v === null ? 50 : v]);
}
function radarSVG(sk, prev) {
  const n = sk.length, R = 110, cx = 170, cy = 140, pt = (i, v) => { const a = -Math.PI / 2 + 2 * Math.PI * i / n; return [cx + R * v / 100 * Math.cos(a), cy + R * v / 100 * Math.sin(a)]; };
  let g = [25, 50, 75, 100].map(l => `<polygon points="${sk.map((_, i) => pt(i, l).join(',')).join(' ')}" fill="none" stroke="currentColor" opacity=".12"/>`).join('');
  g += sk.map((_, i) => { const [x, y] = pt(i, 100); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="currentColor" opacity=".12"/>`; }).join('');
  if (prev) g += `<polygon points="${prev.map((v, i) => pt(i, v).join(',')).join(' ')}" fill="none" stroke="#9fb2c8" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  g += `<polygon points="${sk.map((s, i) => pt(i, s[1]).join(',')).join(' ')}" fill="rgba(255,122,26,.22)" stroke="#ff7a1a" stroke-width="2"/>`;
  g += sk.map((s, i) => { const [x, y] = pt(i, 122), a = x < cx - 10 ? 'end' : x > cx + 10 ? 'start' : 'middle'; return `<text x="${x}" y="${y - 2}" font-size="11.5" text-anchor="${a}" fill="currentColor">${esc(s[0])}<tspan x="${x}" dy="14" font-weight="700">${s[1]}</tspan></text>`; }).join('');
  return `<svg viewBox="-125 -14 590 314" width="100%" style="max-width:520px" role="img" aria-label="Beceri radarı: ${esc(sk.map(s => s[0] + ' ' + s[1]).join(', '))}">${g}</svg>`;
}
const hist = () => { try { return JSON.parse(localStorage.getItem(HKEY) || '[]'); } catch (e) { return []; } };
function recordKarne(total, sk) {
  if (S.karne) return; S.karne = 1;
  const sc = setScen(), h = hist(); h.push({ at: new Date().toISOString().slice(0, 10), scen: sc.title, diff: DF().n, method: S.method ? METH[S.method] : '—', total, failed: !!S.failed, sk: sk.map(s => s[1]) });
  const h2 = h.slice(-20); try { localStorage.setItem(HKEY, JSON.stringify(h2)); } catch (e) {}
  if (cdb && uid) cdb.doc('data/users/' + uid + '/karne').set({ games: h2 }).catch(() => {});
  save();
}
function karneHTML(total) {
  const sk = skills(); setTimeout(() => recordKarne(total, sk), 0);
  const all0 = hist(), pe = S.karne ? all0[all0.length - 2] : all0[all0.length - 1], prev = pe ? pe.sk : null;
  const low = sk.slice().sort((a, b) => a[1] - b[1]).slice(0, 2).map(s => s[0]);
  const all = hist();
  return `<h3 style="font-size:16px;margin:16px 0 4px">Öğrenme karnesi</h3><p class="note">Altı beceri alanında bu oyundaki performansın${prev ? '; kesikli çizgi bir önceki oyunun' : ''}. En çok gelişim alanı: ${esc(low.join(' ve '))}.</p>
  <div class="grid2" style="align-items:center"><div>${radarSVG(sk, prev)}</div><div>${all.length > 1 ? `<div class="scroll"><table><thead><tr><th>Tarih</th><th>Senaryo</th><th>Zorluk</th><th>Puan</th></tr></thead><tbody>${all.slice(-6).reverse().map(x => `<tr><td>${esc(x.at)}</td><td>${esc(x.scen)}</td><td>${esc(x.diff)}</td><td>${x.total}${x.failed ? ' ✕' : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="note">Bir sonraki oyununda gelişimini burada karşılaştırabileceksin.</p>'}</div></div>`;
}
function vEnd() {
  ensureOffice(); const O = S.office;
  const avgV = Object.values(S.v).reduce((a, b) => a + b, 0) / 5;
  const ms = Object.values(S.meets).map(x => x.score), ds = Object.values(S.files).map(x => x.score);
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 50;
  const pf = Object.values(O.health).reduce((a, b) => a + b, 0) / 3;
  const total = Math.round(0.2 * avgV + 0.2 * avg(ms) + 0.2 * avg(ds) + 0.2 * pf + 0.2 * S.boss);
  const undone = G.otasks.filter(x => isOpen(x) && !O.tasks[x.id].done), lateDone = G.otasks.filter(x => O.tasks[x.id].done && O.tasks[x.id].doneAt > x.d);
  const failed = !!S.failed || total < 50 || Math.min(...Object.values(S.v)) < 20 || O.health.sdwan < 40;
  const R = [];
  if (S.failed) R.push(S.failed);
  Object.keys(MS).forEach(k => { if (S.v[k] < 40) R.push(`${MS[k]} göstergesi ${S.v[k]} seviyesinde kaldı.`); });
  G.projects.forEach(p => { if (O.health[p.id] < 50) R.push(`${p.n} projesinin sağlığı ${O.health[p.id]}’e düştü.`); });
  if (undone.length && !S.limit) R.push(`${undone.length} iş teslim edilmedi: ${undone.slice(0, 3).map(x => x.t).join(', ')}${undone.length > 3 ? '…' : ''}.`);
  if (lateDone.length && !S.limit) R.push(`${lateDone.length} iş gecikmeli teslim edildi.`);
  Object.entries(S.gates).forEach(([k, g]) => { if (g.res === 'Koşullu geçiş') R.push(`Kapı ${k} koşullu geçti; dokümantasyon eksikti.`); });
  Object.entries(S.meets).forEach(([k, v]) => { if (v.score < 55) R.push(`${G.meetings[k].title} zayıf geçti (${v.score}).`); });
  if (S.boss < 40) R.push(`Kemal Bey’in memnuniyeti ${S.boss}’e düştü.`);
  G.projects.forEach(p => { const e = evm(p.id); if (e.cpi < 0.9) R.push(`${p.n} bütçeyi aştı: CPI ${e.cpi.toFixed(2)}, tahmini toplam maliyet ${kTL(e.eac)} (bütçe ${kTL(e.bac)}).`); });
  if (O.bench > 1200000) R.push(`Ekip boşta beklerken ${kTL(O.bench)} maliyet oluştu.`);
  const fired = O.team.filter(p => p.gone).map(p => nm(p.id));
  if (fired.length) R.push(`Ekipten ayrılanlar: ${fired.join(', ')}.`);
  const sc0 = setScen(); const [h, msg] = S.limit && !S.failed ? (sc0.endT ? [total >= 60 ? sc0.endT : sc0.endT + ' (zorlu geçti)', sc0.endM] : [total >= 60 ? 'Kickoff haftası tamamlandı' : 'Kickoff haftası zorlu geçti', 'Projenin ilk haftasını bitirdin. Tam senaryoda bu proje 12 hafta sürer; aynı kararlarla devam etmek istersen yeni oyunda “SD-WAN dönüşümü”nü seç.']) : failed ? ['Proje başarısız', 'Proje hedeflerine ulaşamadı. Aşağıdaki post-mortem, nerede kırıldığını gösteriyor.'] : total >= 78 ? ['Beklentilerin üzerinde', 'Üç projeyi de ayakta tuttun. Müşteri referans olmayı kabul etti, Kemal Bey seni bir sonraki büyük projeye önermeyi düşünüyor.'] : ['Beklentileri karşılıyor', 'Projeler teslim edildi. Bazı kararlar zaman ve güven kaybettirdi ama toparladın.'];
  const tips = [...Object.values(S.meets).flatMap(x => x.improve || []), ...Object.values(S.docs).flatMap(x => (x.missing || []).slice(0, 1))].slice(0, 6);
  const decs = G.missions.map((_, i) => mis(i)).filter(x => x && x.dec && S.dec[x.id] !== undefined && !x.dec.method && !x.dec.o[S.dec[x.id]].best);
  return `<div class="pane"><div class="card res" style="max-width:920px"><p class="note">${failed ? 'Proje post-mortem raporu' : S.limit ? 'Senaryo değerlendirmesi' : 'Yıl sonu performans değerlendirmesi'} · Deniz Erol, PMO Müdürü</p><div class="big" style="${failed ? 'color:var(--down)' : ''}">${total}</div><h2 style="margin:8px 0">${h}</h2><p>${msg}</p>
  ${R.length ? `<h3 style="font-size:16px;margin:12px 0 4px">${failed ? 'Neden başarısız oldu?' : 'Dikkat çeken noktalar'}</h3><ul class="clean">${R.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
  ${karneHTML(total)}
  <div class="grid2"><div><h3 style="font-size:16px;margin:12px 0 4px">Puan dağılımı</h3><ul class="clean"><li>Metodoloji: ${S.method ? METH[S.method] : '—'}</li><li>Proje sağlığı: ${Math.round(avgV)}</li><li>Toplantılar: ${Math.round(avg(ms))}</li><li>Dokümantasyon: ${Math.round(avg(ds))}</li><li>Portföy: ${Math.round(pf)} (${G.projects.map(p => `${esc(p.s)} ${O.health[p.id]}`).join(', ')})</li><li>Patron memnuniyeti: ${S.boss}</li><li>Maliyet ve takvim: ${G.projects.map(p => { const e = evm(p.id); return `${esc(p.s)} CPI ${e.cpi.toFixed(2)} / SPI ${e.spi.toFixed(2)}`; }).join(' · ')}</li>${O.sprints.length ? `<li>Sprintler: ${O.sprints.map(s2 => `${s2.done}/${s2.committed}`).join(', ')} SP</li>` : ''}<li>Faz kapıları: ${Object.values(S.gates).map(g => g.res).join(', ') || '—'}</li>${agile() ? `<li>Yapılan daily: ${O.dailies}</li>` : ''}</ul></div>
  <div><h3 style="font-size:16px;margin:12px 0 4px">Gelişim önerileri</h3><ul class="clean">${tips.map(t => `<li>${esc(t)}</li>`).join('') || '<li>—</li>'}</ul></div></div>
  ${decs.length ? `<h3 style="font-size:16px;margin:12px 0 4px">Geriye dönüp bakınca</h3><p class="note">Bu kararlarda başka bir yol, sonucu farklılaştırabilirdi.</p><ul class="clean">${decs.map(x => { const c = conceptOf(x.id); return `<li><b>${esc(x.title)}:</b> ${esc(x.dec.tip)}${c ? ` <span class="note">(${esc(c[0])}: ${esc(c[1])})</span>` : ''}</li>`; }).join('')}</ul>` : ''}
  <div class="row"><button class="btn" data-act="restart">Yeniden oyna</button><button class="ghost" data-act="app" data-k="report">Proje raporu</button><button class="ghost" data-act="export">Bu oyunu dosyaya kaydet</button></div></div></div>`;
}


