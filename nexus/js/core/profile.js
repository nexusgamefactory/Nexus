// Ortak profil: tüm modüller bu kayıt üzerinden çalışır. Şimdilik localStorage; ileride Supabase/Firebase.
const KEY = 'nexus.profile.v1';
export const ACH = [
  ['ilk', 'İlk adım', 'İlk Academy konusunu tamamladın.', s => s.topics.length >= 1],
  ['kapi', 'Kapı aralandı', 'Infinite için gereken ilerlemeye ulaştın.', s => s.topics.length >= 3],
  ['dort', 'Dört alan', 'Dört alandan birer konu öğrendin.', s => s.topics.length >= 4],
];
const fresh = () => ({ name: '', avatar: 0, xp: 0, topics: [], ach: [], notes: [] });
const load = () => { try { const r = localStorage.getItem(KEY); return r ? { ...fresh(), ...JSON.parse(r) } : fresh(); } catch { return fresh(); } };
let state = load();
const subs = [];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
const emit = () => { save(); subs.forEach(f => f()); };
const note = t => { state.notes.unshift({ text: t, read: false }); state.notes.length = Math.min(state.notes.length, 30); profile.toast?.(t); };

export const profile = {
  toast: null,
  get: () => state,
  exists: () => !!state.name,
  has: id => state.topics.includes(id),
  level: () => Math.floor(state.xp / 100) + 1,
  on: f => subs.push(f),
  create(name, avatar) { state = { ...fresh(), name, avatar }; note(`NEXUS'a hoş geldin, ${name}.`); emit(); },
  learn(id, xp, name) {
    if (state.topics.includes(id)) return;
    state.topics.push(id); state.xp += xp; note(`+${xp} XP · ${name} öğrenildi.`);
    for (const [k, n, , ok] of ACH) if (!state.ach.includes(k) && ok(state)) { state.ach.push(k); note(`Başarım: ${n}`); }
    emit();
  },
  addXp(n, t) { state.xp += n; note(t); emit(); },
  readAll() { state.notes.forEach(n => (n.read = true)); save(); },
  reset() { state = fresh(); emit(); },
};
