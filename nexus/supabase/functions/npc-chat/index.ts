// AI anahtarı yalnızca burada (Supabase secrets) bulunur; tarayıcıya hiç gitmez.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'content-type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const { text, history = [], topics = [], npc = 'Aria', persona = '' } = await req.json();
    if (typeof text !== 'string' || !text.trim()) return json({ error: 'bos' }, 400);
    const hist = (Array.isArray(history) ? history : []).slice(-8)
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));
    const known = (Array.isArray(topics) ? topics : []).slice(0, 20).map((t) => String(t).slice(0, 60)).join(', ') || 'henüz yok';
    const who = String(persona).slice(0, 900) || 'Geminin yapay zekâ subayısın.';
    const system = `Sen NEXUS: INFINITE bilimkurgu evreninde ${String(npc).slice(0, 30)} adlı bir karaktersin. ${who} ` +
      `Oyuncuyla sesli konuşuyorsun: Türkçe, doğal ve kısa (en fazla 2-3 cümle) cevap ver; madde işareti veya emoji kullanma. ` +
      `Oyuncunun Academy'de öğrendiği bilgiler: ${known}. Karakterden çıkma; oyun dışı konularda nazikçe hikâyeye dön. Bilmediğin hikâye ayrıntılarını uydurma, "bilmiyorum" de.`;
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: Deno.env.get('MODEL') ?? 'claude-sonnet-5-5', max_tokens: 300, system, messages: [...hist, { role: 'user', content: text.slice(0, 500) }] }),
    });
    const d = await r.json();
    return json({ reply: d.content?.[0]?.text ?? 'Sinyal kesildi, tekrar eder misin?' });
  } catch {
    return json({ error: 'sunucu' }, 500);
  }
});
