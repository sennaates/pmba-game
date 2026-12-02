// Proje Masası · olay dinleyicileri ve Claude yetenekleri
"use strict";
function wipe() { try { localStorage.removeItem(KEY); } catch (x) {} if (cdb && uid) cdb.doc('data/users/' + uid + '/save').delete().catch(() => {}); S = null; render(); }
/* ---------- events ---------- */
let micOn = false;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'start') { const n = ($('#nm') || {}).value, sc = (document.querySelector('input[name=scen]:checked') || {}).value, df = (document.querySelector('input[name=diff]:checked') || {}).value; newGame((n || '').trim().slice(0, 40), sc, df); return; }
  if (a === 'install' && !S) { try { desk.install.request(); } catch (x) {} return; }
  if (!S) return;
  if (a !== 'reset') S.resetAsk = false;
  if (a === 'app') { S.app = b.dataset.k; if (S.app === 'mail' && S.selMail) markRead(S.selMail); save(); render(); }
  else if (a === 'open') openMission(+b.dataset.i);
  else if (a === 'mail') { S.selMail = b.dataset.id; markRead(b.dataset.id); save(); render(); }
  else if (a === 'mailback') { S.selMail = null; render(); }
  else if (a === 'chat') { S.selChat = b.dataset.p; S.unread[b.dataset.p] = 0; save(); render(); }
  else if (a === 'chatback') { S.selChat = null; render(); }
  else if (a === 'ref') { S.app = 'docs'; S.selDoc = 'ref:' + b.dataset.r; render(); }
  else if (a === 'doc') { S.selDoc = b.dataset.id; render(); }
  else if (a === 'dec') choose(b.dataset.id, +b.dataset.j);
  else if (a === 'free') freeAnswer(b.dataset.id);
  else if (a === 'hint') { S.hint = S.hint === b.dataset.id ? null : b.dataset.id; render(); }
  else if (a === 'next') { S.hint = null; complete(); }
  else if (a === 'ack') complete('Onaylandı');
  else if (a === 'agenda') submitAgenda();
  else if (a === 'raci') cycleRaci(b.dataset.r, b.dataset.k);
  else if (a === 'raciok') submitRaci();
  else if (a === 'riskadd') { S.risk.push({ d: '', o: 3, e: 3, s: 'Azaltma', a: '', w: 'me' }); save(); render(); }
  else if (a === 'riskok') submitRisk();
  else if (a === 'procadd') { S.proc.push({ l: 2, ty: 't', t: '' }); save(); render(); }
  else if (a === 'procdel') { S.proc.splice(+b.dataset.i, 1); save(); render(); }
  else if (a === 'procok') submitProc();
  else if (a === 'traceok') submitTrace();
  else if (a === 'gate') runGate();
  else if (a === 'tosprint') { const sp = curSprint(), it = items().find(i => i.id === b.dataset.i); if (sp && it && !sp.items.includes(it.id)) { sp.items.push(it.id); it.sprint = sp.n; sp.committed += spOf(it); sp.changes = (sp.changes || 0) + 1; apply({ t: sp.changes > 2 ? -2 : -1 }); spend(10); feed(`Sprint ${sp.n} kapsamı değişti: “${it.t}” sprinte alındı. Ekip sprint ortasındaki değişikliklerden pek hoşlanmaz.`); save(); render(); } }
  else if (a === 'isel') { S.office.sel = S.office.sel === b.dataset.i ? null : b.dataset.i; render(); }
  else if (a === 'iform') { S.office.form = b.dataset.d || null; render(); }

  else if (a === 'plan') { S.office.plan = !S.office.plan; render(); }
  else if (a === 'sprint') { const ids = [...document.querySelectorAll('.spi:checked')].map(c => c.value); if (!ids.length) { toast('Sprinte en az bir iş al.'); return; } startSprint(ids, ($('#sgoal') || {}).value); }
  else if (a === 'hour') { spend(60); save(); render(); }
  else if (a === 'oneone') oneOnOne(b.dataset.p);
  else if (a === 'reserve') askReserve(b.dataset.k);
  else if (a === 'ot') { const p = mem(b.dataset.p); p.ot = S.day; S.office.menu = null; feed(`${nm(p.id)} bugün 20:00’ye kadar kalacak.`); spend(5); save(); render(); }
  else if (a === 'ptab') { S.office.ptab = b.dataset.k; render(); }
  else if (a === 'evp') { S.office.evp = b.dataset.k; render(); }
  else if (a === 'guideoff') { S.guideOff = 1; save(); render(); }
  else if (a === 'desk') { if (S.office.sel) assign(S.office.sel, b.dataset.p); }
  else if (a === 'unas') { const it = items().find(i => i.id === b.dataset.i); it.who = it.who.filter(w => w !== b.dataset.p); if (!it.who.length && it.state === 'doing') it.state = 'todo'; save(); render(); }
  else if (a === 'unblock') unblock(b.dataset.i);
  else if (a === 'endday') endDay();
  else if (a === 'daily') holdDaily();
  else if (a === 'hirep') { S.office.hire = !S.office.hire; render(); }
  else if (a === 'hire') { const fr = !!S.office.freeHire; S.office.freeHire = 0; hire(b.dataset.c, fr); }
  else if (a === 'dmenu') { S.office.menu = S.office.menu === b.dataset.p ? null : b.dataset.p; S.office.fireAsk = null; render(); }
  else if (a === 'fire') { if (S.office.fireAsk === b.dataset.p) { S.office.fireAsk = null; fire(b.dataset.p, false); S.boss = clamp(S.boss + (mem(b.dataset.p).idle > 3 ? 3 : -3)); save(); render(); } else { S.office.fireAsk = b.dataset.p; render(); } }
  else if (a === 'retro') holdRetro(b.dataset.k);
  else if (a === 'submitdoc') submitDoc(b.dataset.id);
  else if (a === 'join') joinMeeting();
  else if (a === 'endcall') { if (busy) return; S.meet.ending = true; save(); try { tts && tts.stop(); } catch (x) {} const f = $('#sayf'); if (f) f.style.display = 'none'; b.disabled = true; evalMeeting(); }
  else if (a === 'tts') { S.tts = !S.tts; if (!S.tts) try { tts.stop(); } catch (x) {} b.textContent = S.tts ? 'Ses açık' : 'Ses kapalı'; save(); }
  else if (a === 'mic') { if (micOn) { dict.stop().catch(() => {}); } else { dict.start().catch(err => { if (err && err.code === 'not_granted') { dict = null; b.remove(); } }); } }
  else if (a === 'export') exportSave();
  else if (a === 'install') { try { desk.install.request(); } catch (x) {} }
  else if (a === 'openapp') { try { desk.install.open && desk.install.open(); } catch (x) {} }
  else if (a === 'reset') { if (S.resetAsk) { wipe(); } else { S.resetAsk = true; render(); } }
  else if (a === 'restart') wipe();
});
document.addEventListener('submit', e => {
  const f = e.target; if (!f.matches || !f.matches('.iform') || !S) return; e.preventDefault();
  const fd = new FormData(f), d = f.dataset.d, r = fd.get('r');
  if (agileRole(r) && !String(fd.get('ac') || '').trim()) { toast('Agile işlerde kabul kriteri zorunlu.'); return; }
  if (addItem(d, String(fd.get('t') || ''), r, +fd.get('est'), String(fd.get('ac') || ''))) { S.office.form = null; save(); render(); }
});
document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('.tcard'); if (c) { e.dataTransfer.setData('text/plain', c.dataset.i); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const d = e.target.closest && e.target.closest('.desk'); if (d) { e.preventDefault(); d.classList.add('hov'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('.desk'); if (d) d.classList.remove('hov'); });
document.addEventListener('drop', e => { const d = e.target.closest && e.target.closest('.desk'); if (!d || !S) return; e.preventDefault(); const t = e.dataTransfer.getData('text/plain'); if (t) assign(t, d.dataset.p); });
document.addEventListener('input', e => {
  if (!S) return;
  const t = e.target;
  if (t.id === 'draft') { const m = cur(); if (m && m.kind === 'doc') { S.drafts[m.doc] = t.value; saveSoon(); } }
  if (t.dataset.pk !== undefined) { const r = S.proc[+t.dataset.pk], f = t.dataset.f; r[f] = f === 'l' ? +t.value : t.value; const pd = document.getElementById('pdiag'); if (pd) pd.innerHTML = procSVG(); saveSoon(); }
  if (t.dataset.tu !== undefined) { const T = S.trace = S.trace || {}, a = T[t.dataset.tu] = T[t.dataset.tu] || []; const f = t.dataset.tf; if (t.checked && !a.includes(f)) a.push(f); if (!t.checked) a.splice(a.indexOf(f), 1); saveSoon(); }
  if (t.dataset.rk !== undefined) { const r = S.risk[+t.dataset.rk], f = t.dataset.f; r[f] = (f === 'o' || f === 'e') ? +t.value : t.value; const c = document.getElementById('sc' + t.dataset.rk); if (c) { const s = r.o * r.e; c.textContent = s; c.classList.toggle('hi', s >= 12); } saveSoon(); }
});
document.addEventListener('change', e => { if (S && e.target.matches && e.target.matches('[data-pf]')) { S.office.pf = e.target.value; render(); return; } if (e.target.id === 'impf' && e.target.files && e.target.files[0]) { e.target.files[0].text().then(importSave); e.target.value = ''; return; } if (S && (e.target.dataset.pk !== undefined || e.target.dataset.tu !== undefined)) { e.target.dispatchEvent(new Event('input', { bubbles: true })); return; } if (S && e.target.dataset.rk !== undefined) e.target.dispatchEvent(new Event('input', { bubbles: true })); if (S && e.target.id === 'ttsOn') { S.tts = e.target.checked; saveSoon(); } if (S && e.target.dataset.mentor) { const p = mem(e.target.dataset.mentor); p.mentor = e.target.value || null; if (p.mentor) feed(`${nm(p.mentor)}, ${nm(p.id)}’e mentorluk yapıyor.`); save(); render(); } });

/* ---------- capabilities ---------- */
(async () => {
  const CL = window.claude;
  const use = async n => { try { return CL && CL.use ? await CL.use(n) : null; } catch (e) { return null; } };
  let usr;
  [sample, tts, dict, cdb, usr, desk, dl] = await Promise.all([use('sample'), use('tts'), use('dictation'), use('db'), use('user'), use('desktop'), use('downloads')]);
  try { uid = usr ? await usr.id() : null; } catch (e) { uid = null; }
  if (!uid) cdb = null;
  try { if (desk && desk.install) deskState = await desk.install.state(); } catch (e) { deskState = ''; }
  capsReady = true;
  if (cdb) await cloudLoad();
  if (tts) { try { tts.onLine(({ id }) => { document.querySelectorAll('.tile.talk').forEach(x => x.classList.remove('talk')); if (id) talk(id, true); }); tts.onState(({ state }) => { if (state === 'idle') document.querySelectorAll('.tile.talk').forEach(x => x.classList.remove('talk')); }); } catch (e) {} }
  if (dict) { try {
    dict.onFinal(({ text }) => { const m = $('#msg'); if (m && text) { m.value = (m.value ? m.value.trimEnd() + ' ' : '') + text; m.placeholder = 'Mesajını yaz… (Enter gönderir)'; } });
    dict.onPartial(({ text }) => { const m = $('#msg'); if (m) m.placeholder = text || 'Dinliyorum…'; });
    dict.onState(({ state }) => { micOn = state === 'listening'; const b = $('#mic'); if (b) b.classList.toggle('live', micOn); });
  } catch (e) {} }
  if (!S || !(S.app === 'meet' && S.meet)) render();
})();
if (S) setScen();
render();
