// Ses hattı: mikrofon → metin (tarayıcı) → Supabase Edge Function (AI) → sesli cevap (tarayıcı).
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config.js';

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const voiceSupported = !!SR;

export function listen(lang = 'tr-TR') {
  return new Promise((resolve, reject) => {
    const r = new SR();
    r.lang = lang; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = e => resolve(e.results[0][0].transcript);
    r.onerror = e => reject(new Error(e.error));
    r.start();
  });
}

export function speak(text, lang = 'tr-TR') {
  if (!('speechSynthesis' in window)) return Promise.resolve();
  speechSynthesis.cancel();
  return new Promise(resolve => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.voice = speechSynthesis.getVoices().find(v => v.lang === lang) || null;
    u.onend = u.onerror = resolve;
    speechSynthesis.speak(u);
  });
}

export async function ask(text, history, topics, npc = 'Aria', persona = '') {
  if (SUPABASE_URL.includes('PROJE_KODU')) throw new Error('config');
  const res = await fetch(`${SUPABASE_URL}/functions/v1/npc-chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    body: JSON.stringify({ text, history, topics, npc, persona }),
  });
  if (!res.ok) throw new Error('http ' + res.status);
  return (await res.json()).reply;
}
