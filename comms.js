// Proje Masası · posta, sohbet, takvim
"use strict";
/* ---------- mail ---------- */
function vMail() {
  const sel = S.mails.find(x => x.id === S.selMail);
  const list = S.mails.map(x => `<button class="li ${x.read ? '' : 'unread'} ${sel && sel.id === x.id ? 'sel' : ''}" data-act="mail" data-id="${x.id}">${av(x.from, 40)}<span><span class="t1"><b><span class="dot"></span>${esc(nm(x.from))}</b><small>${esc(x.at.split('·')[1] || x.at)}</small></span><span class="t2">${esc(x.subj)}</span><span class="t3">${esc(x.body.replace(/\s+/g, ' ').slice(0, 80))}</span></span></button>`).join('') || '<p class="sub" style="padding:16px">Gelen kutun boş.</p>';
  let read = '<p class="sub">Okumak için bir e-posta seç.</p>';
  if (sel) {
    const i = sel.mid ? idxOf(sel.mid) : -1, m = i >= 0 ? (i === S.mi ? cur() : mis(i)) : null, live = m && isCur(m.id);
    let act = '';
    if (sel.attach && sel.attach.length) act += `<div class="att">${sel.attach.map(r => `<button data-act="ref" data-r="${r}">${ico('clip', 18)} ${esc(G.refs[r].title)}</button>`).join('')}</div>`;
    if (sel.invite) act += `<div class="row"><button class="btn" data-act="app" data-k="meet">Toplantı odasına git</button></div>`;
    if (m && m.ack) act += live ? `<div class="row"><button class="btn" data-act="ack">${esc(m.ack)}</button></div>` : `<p class="note">Onaylandı.</p>`;
    if (m && m.dec) act += decHTML(m.id, live);
    if (m && m.kind === 'gate') act += gateHTML(m, live);
    if (sel.dy) act += decHTML(sel.dy, S.dec[sel.dy] === undefined);
    read = `<button class="ghost back" data-act="mailback">← Gelen kutusu</button><h2>${esc(sel.subj)}</h2><div class="from">${av(sel.from, 44)}<div><b>${esc(nm(sel.from))}</b><span>${esc((G.chars[sel.from] || {}).r || '')} · ${esc(sel.at)}</span></div></div><div class="body">${paras(sel.body)}</div>${act}`;
  }
  return `<div class="split ${sel ? 'open' : ''}"><div class="list"><h3>Gelen kutusu</h3>${list}</div><div class="read">${read}</div></div>`;
}

/* ---------- chat ---------- */
function vChat() {
  const people = Object.keys(S.chats);
  const sel = S.selChat && S.chats[S.selChat] ? S.selChat : null;
  const list = people.map(p => { const last = S.chats[p][S.chats[p].length - 1]; return `<button class="li ${S.unread[p] ? 'unread' : ''} ${sel === p ? 'sel' : ''}" data-act="chat" data-p="${p}">${av(p, 40)}<span><span class="t1"><b><span class="dot"></span>${esc(nm(p))}</b></span><span class="t3">${esc(last ? last.t : '')}</span></span></button>`; }).join('') || '<p class="sub" style="padding:16px">Henüz mesaj yok.</p>';
  let read = '<p class="sub" style="padding:24px">Bir konuşma seç.</p>';
  if (sel) {
    const msgs = S.chats[sel].map(x => `<div class="bub ${x.from === 'me' ? 'me' : ''}">${av(x.from === 'me' ? 'me' : x.from, 32)}<p>${esc(x.t)}</p></div>`).join('');
    const m = cur(), live = m && m.kind === 'chat' && m.from === sel;
    const decs = G.missions.map((_, i) => i <= S.mi ? mis(i) : null).filter(x => x && x.kind === 'chat' && x.from === sel && x.dec && (isCur(x.id)));
    read = `<div style="padding:16px 24px 0"><button class="ghost back" data-act="chatback">← Sohbetler</button><div class="from" style="margin:8px 0 0">${av(sel, 44)}<div><b>${esc(nm(sel))}</b><span>${esc(G.chars[sel].r)}</span></div></div></div><div class="msgs">${msgs}${live ? decs.map(x => decHTML(x.id, true)).join('') : ''}</div>`;
  }
  return `<div class="split ${sel ? 'open' : ''}"><div class="list"><h3>Sohbetler</h3>${list}</div><div class="read" style="padding:0">${read}</div></div>`;
}

/* ---------- calendar ---------- */
function vCal() {
  const evs = G.missions.map((x, i) => ({ x: x.kind === 'event' ? null : x, i })).filter(o => o.i < LAST() && o.x && (o.x.kind === 'meet' || o.x.kind === 'gate'));
  return `<div class="pane"><h2>Takvim</h2><p class="sub">Müşteri toplantıları ve PMO faz kapısı incelemeleri.</p><div class="cal">${evs.map(({ x, i }) => {
    const st = i < S.mi ? '<span class="tag ok">Tamamlandı</span>' : i === S.mi ? `<button class="btn" data-act="open" data-i="${i}">${x.kind === 'meet' ? 'Katıl' : 'Aç'}</button>` : '<span class="tag">Planlandı</span>';
    const t = x.kind === 'meet' ? G.meetings[x.meet].title : x.title, who = x.kind === 'meet' ? G.meetings[x.meet].who.map(nm).join(', ') : 'Deniz Erol (PMO)';
    return `<div class="card ev"><time>${esc(x.at)}</time><div><b>${esc(t)}</b><div class="note">${esc(who)}</div></div>${st}</div>`; }).join('')}</div></div>`;
}

