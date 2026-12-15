import { profile, ACH } from './core/profile.js';
import { startSky } from './core/starfield.js';
import { TOPICS, REQUIRED, AVATARS, NEWS } from './data/topics.js';
import { voiceSupported, listen, speak, ask } from './voice/voice.js';

const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const grad = i => `linear-gradient(135deg,${AVATARS[i][0]},${AVATARS[i][1]})`;
const av = (i, n, cls = '') => `<span class="av ${cls}" style="background:${grad(i)}">${esc([...n][0]?.toLocaleUpperCase('tr') || '?')}</span>`;
const unlocked = () => profile.get().topics.length >= REQUIRED;
const logo = `<svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="5" fill="#59dcff"/><ellipse cx="20" cy="20" rx="18" ry="7" fill="none" stroke="#ffb547" stroke-width="2"/><ellipse cx="20" cy="20" rx="18" ry="7" fill="none" stroke="#8b6cff" stroke-width="2" transform="rotate(60 20 20)"/></svg>`;
const brand = `<div class="brand">${logo}<div>NEXUS<small>Öğren. Keşfet. Geliş.</small></div></div>`;

function onboard() {
  app.innerHTML = `<section class="intro">${brand}<h1>Kimliğini oluştur</h1><p class="lead">Tek profil, hem Academy'de hem Infinite'ta seninle ilerler.</p>
  <form id="f"><label>Kullanıcı adı<input name="n" maxlength="16" required autocomplete="off" placeholder="örn. Kaşif"></label>
  <fieldset><legend>Avatar rengi</legend><div class="avs">${AVATARS.map((a, i) => `<label><input type="radio" name="a" value="${i}" ${i ? '' : 'checked'} aria-label="Renk ${i + 1}"><span class="av" style="background:${grad(i)}"></span></label>`).join('')}</div></fieldset>
  <button class="btn" type="submit">NEXUS'a gir</button></form></section>`;
  $('#f').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), n = f.get('n').trim(); if (n) profile.create(n, +f.get('a')); };
}

function hub() {
  const p = profile.get(), un = unlocked(), unread = p.notes.filter(n => !n.read).length, pct = p.xp % 100;
  app.innerHTML = `<header class="top">${brand}<div class="tools">
    <button class="ic" data-act="voice" aria-label="Ses demosu">🎙</button>
    <button class="ic" data-act="notes" aria-label="Bildirimler${unread ? `, ${unread} yeni` : ''}">🔔${unread ? `<b>${unread}</b>` : ''}</button>
    <button class="chip" data-act="me">${av(p.avatar, p.name)}<span>${esc(p.name)}<small>Seviye ${profile.level()}</small></span></button></div></header>
  <h1>Merhaba, ${esc(p.name)}.</h1><p class="lead">Bugün nereden başlıyorsun?</p>
  <div class="hub">
    <button class="mod academy" data-act="academy"><span class="tag">${p.topics.length}/${TOPICS.length} konu</span><h2>NEXUS: ACADEMY</h2><p>Matematik, fizik, astronomi ve mantık. Öğren, uygula, ilerle.</p></button>
    <button class="mod infinite ${un ? '' : 'locked'}" data-act="infinite"><span class="tag">${un ? 'Giriş açık' : `Kilitli · ${p.topics.length}/${REQUIRED}`}</span><h2>NEXUS: INFINITE</h2><p>Gezegenleri keşfet, Sessizlik'in izini sür. Bilgin burada yeteneğe dönüşür.</p></button>
  </div>
  <div class="info"><section class="panel"><h3>İlerleme</h3><small>Seviye ${profile.level()} · ${p.xp} XP</small><div class="bar"><i style="width:${pct}%"></i></div>
    <small>${p.ach.length}/${ACH.length} başarım açıldı</small></section>
  <section class="panel"><h3>Haberler</h3><ul class="news">${NEWS.map(n => `<li>${esc(n)}</li>`).join('')}</ul></section></div>`;
}

function show(v, html) { dlg.dataset.v = v; dlg.innerHTML = html + '<button class="btn ghost" data-act="close">Kapat</button>'; if (!dlg.open) dlg.showModal(); }

const chat = [];
const addLine = (who, t) => { const l = $('#log'); if (!l) return; const d = document.createElement('p'); d.className = who; d.textContent = (who === 'me' ? 'Sen: ' : 'Aria: ') + t; l.append(d); l.scrollTop = l.scrollHeight; };
async function talk(t) {
  addLine('me', t);
  try { const r = await ask(t, chat, profile.get().topics); chat.push({ role: 'user', content: t }, { role: 'assistant', content: r }); addLine('npc', r); speak(r); }
  catch (e) { addLine('npc', e.message === 'config' ? 'Supabase henüz bağlı değil (js/config.js).' : 'Bağlantı kurulamadı, tekrar dene.'); }
}

const acts = {
  academy() {
    show('academy', `<h2>Academy</h2><p class="mute">Ortaokul · demo içerik. Konuyu tamamlayınca bilgi kimliği profiline yazılır.</p>
    <ul class="list">${TOPICS.map(t => `<li class="row"><div><b>${t.name}</b><small>${t.field} · <code>${t.id}</code></small><small>Infinite'ta: ${t.use}</small></div>${profile.has(t.id) ? '<span class="ok">Öğrenildi</span>' : `<button class="btn sm" data-learn="${t.id}">Tamamla (demo)</button>`}</li>`).join('')}</ul>
    <p class="mute">Infinite için en az ${REQUIRED} konu gerekir.</p>`);
  },
  infinite() {
    const n = profile.get().topics.length, need = Math.max(0, REQUIRED - n);
    show('infinite', `<h2>Infinite</h2>` + (need ? `<p>Ana hikâyeye girmek için Academy'den ${need} konu daha tamamla.</p><div class="bar"><i style="width:${n / REQUIRED * 100}%"></i></div>` : `<p>Giriş açıldı. Oynanabilir prototip bir sonraki sürümde.</p>`) +
      `<h3>Bilgiyle açılan yetenekler</h3><ul class="list">${TOPICS.map(t => { const k = profile.has(t.id); return `<li class="row ${k ? '' : 'off'}"><div><b>${t.use}</b><small>Gerekli bilgi: ${t.name}</small></div><span class="${k ? 'ok' : 'mute'}">${k ? 'Aktif' : 'Kilitli'}</span></li>`; }).join('')}</ul>`);
  },
  notes() {
    const p = profile.get();
    show('notes', '<h2>Bildirimler</h2>' + (p.notes.length ? `<ul class="list">${p.notes.slice(0, 12).map(n => `<li class="row ${n.read ? 'off' : ''}"><div>${esc(n.text)}</div></li>`).join('')}</ul>` : '<p class="mute">Henüz bildirim yok. Academy\'de bir konu tamamla.</p>'));
    profile.readAll();
  },
  me() {
    const p = profile.get();
    show('me', `<div class="who">${av(p.avatar, p.name, 'big')}<div><h2>${esc(p.name)}</h2><p class="mute">Seviye ${profile.level()} · ${p.xp} XP</p></div></div><h3>Başarımlar</h3>
    <ul class="list">${ACH.map(([k, n, d]) => `<li class="row ${p.ach.includes(k) ? '' : 'off'}"><div><b>${n}</b><small>${d}</small></div></li>`).join('')}</ul><button class="btn ghost" data-act="reset">Profili sıfırla</button>`);
  },
  voice() {
    show('voice', `<h2>Ses demosu</h2><p class="mute">Aria ile konuş. Academy'de öğrendiğin konulara göre cevap verir.${voiceSupported ? '' : ' Bu tarayıcı mikrofonu desteklemiyor; yazarak dene (Chrome veya Edge önerilir).'}</p>
    <div id="log" class="log" aria-live="polite"></div>
    <form id="vf" class="vrow"><input name="t" placeholder="Yaz veya mikrofona bas" autocomplete="off" aria-label="Mesaj"><button class="btn sm" type="button" data-act="mic" ${voiceSupported ? '' : 'disabled'}>🎙 Konuş</button><button class="btn sm" type="submit">Gönder</button></form>`);
    chat.length ? chat.forEach(m => addLine(m.role === 'user' ? 'me' : 'npc', m.content)) : addLine('npc', 'Merhaba, ben Aria. Gemiye hoş geldin. Ne öğrenmek istersin?');
    $('#vf').onsubmit = e => { e.preventDefault(); const i = e.target.t, v = i.value.trim(); i.value = ''; if (v) talk(v); };
  },
  async mic() { try { addLine('npc', 'Dinliyorum…'); talk(await listen()); } catch { addLine('npc', 'Sesini duyamadım, tekrar dene.'); } },
  close: () => dlg.close(),
  reset(b) { if (b.dataset.sure) { dlg.close(); profile.reset(); } else { b.dataset.sure = 1; b.textContent = 'Emin misin? Tekrar tıkla'; } },
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-learn]');
  if (!b) return;
  if (b.dataset.learn) { const t = TOPICS.find(x => x.id === b.dataset.learn); profile.learn(t.id, 50, t.name); return; }
  acts[b.dataset.act]?.(b);
});
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => profile.exists() && hub());

const render = () => (profile.exists() ? hub() : onboard());
profile.on(() => { render(); if (dlg.open) acts[dlg.dataset.v]?.(); });
profile.toast = m => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; $('#toasts').append(t); setTimeout(() => t.remove(), 3600); };
startSky($('#sky'));
render();
