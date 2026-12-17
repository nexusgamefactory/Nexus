// INFINITE · 1. Gün: Uyanış. Üçüncü şahıs keşif + hayatta kalma + NPC diyalogları (Three.js).
import { profile } from '../core/profile.js';
import { TOPICS } from '../data/topics.js';
import { CHARS, DAYS } from '../data/story.js';
import { ask, listen, speak, voiceSupported } from '../voice/voice.js';

const DMG = { yumruk: 5, silah: 30, dusme: m => Math.min(25, 3 * (m - 3)) }; // silah: sonraki aşama
const FOODS = { meyve: { ad: 'Mavi meyve', ac: 15, su: 8 }, paket: { ad: 'Gıda paketi', ac: 40, su: -5 }, bar: { ad: 'Enerji barı', ac: 25, su: 0 } };
const FK = Object.keys(FOODS), CITY = [-50, -55], LAKE = [45, 30];
const PUZ = [
  { id: 'matematik.oran-oranti', name: 'Yakıt hücresi', pos: [9, -10], q: 'Hücre 2 birim enerjiyle 30 km yol sağlıyor. 90 km için kaç birim enerji gerekir?', a: 6, hint: '2/30 = x/90' },
  { id: 'fizik.hareket', name: 'Gezgin sondası', pos: [-12, -6], q: 'Sonda 15 m/s hızla 12 saniye ilerledi. Kaç metre yol aldı?', a: 180, hint: 'Yol = hız × zaman' },
  { id: 'astronomi.yorunge', name: 'Yörünge istasyonu', pos: [-7, -18], q: 'Bir uydunun yörünge turu 4 saat sürüyor. 20 saatte kaç tur atar?', a: 5, hint: 'Tur sayısı = toplam süre / bir tur süresi' },
  { id: 'mantik.cikarim', name: 'Kadim arşiv kilidi', pos: [14, -20], q: '“Şifre doğruysa kapı açılır.” Kapı açılmadı. Şifre doğru mu? (evet = 1, hayır = 0)', a: 0, hint: 'Sonuç yanlışsa sebep de yanlıştır.' },
];
const solved = new Set(), cache = {};
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hy = (x, z) => {
  const d = Math.hypot(x, z);
  let h = 2.2 * Math.sin(x * .05) * Math.cos(z * .06) + 3 * Math.sin(x * .013 + 1) * Math.cos(z * .017) + sm(95, 99, d) * 12 + sm(99, 170, d) * 70 * (.6 + .4 * Math.sin(Math.atan2(z, x) * 5 + d * .03));
  h -= 8 * sm(34, 0, Math.hypot(x - LAKE[0], z - LAKE[1]));
  const fc = sm(0, 24, Math.hypot(x - CITY[0], z - CITY[1])), fs = sm(0, 12, d);
  h = h * fc + 1 * (1 - fc); return h * fs + .5 * (1 - fs);
};
const getModel = file => cache[file] = cache[file] || new Promise((res, rej) => new window.THREE.GLTFLoader().load(typeof GLB_DATA !== 'undefined' ? GLB_DATA[file] : 'assets/models/' + file, g => res(g.scene), undefined, rej));
const turn = (r, t, k) => r + (((t - r + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * k;

export function startInfinite(root, onExit) {
  const T = window.THREE, W = () => root.clientWidth, H = () => root.clientHeight;
  root.innerHTML = `<canvas></canvas><div class="hud"><b>1. Gün · ${DAYS[0]}</b><span>WASD yürü · Shift koş · Boşluk zıpla · Sol tık: vur / ağaç kır · E: etkileş · 1-3: ye · Sağ tık sürükle: kamera</span><button class="btn sm" data-g="exit">Çık</button></div><div class="obj"></div><div class="stats"></div><div class="prompt" hidden></div><div class="gpanel" hidden></div><div class="gmsg" hidden></div>`;
  const $ = s => root.querySelector(s), cv = $('canvas'), prompt = $('.prompt'), panel = $('.gpanel'), gmsg = $('.gmsg'), stats = $('.stats'), obj = $('.obj');
  const r = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); let pr = Math.min(devicePixelRatio, 1.25); r.setPixelRatio(pr); r.setSize(W(), H());
  const scene = new T.Scene(); scene.background = new T.Color(0x3b66b0); scene.fog = new T.Fog(0x7fa8e0, 90, 340);
  const cam = new T.PerspectiveCamera(60, W() / H(), .1, 1500);
  scene.add(new T.HemisphereLight(0xcfe4ff, 0x3a3a50, 1));
  const sun = new T.DirectionalLight(0xfff0d0, 1.1); sun.position.set(120, 90, -80); scene.add(sun);
  const mesh = (g, c, o = {}) => new T.Mesh(g, new T.MeshLambertMaterial({ color: c, ...o }));
  const sky = (rad, c, x, y, z) => { const m = new T.Mesh(new T.SphereGeometry(rad, 32, 24), new T.MeshBasicMaterial({ color: c, fog: false })); m.position.set(x, y, z); scene.add(m); return m; };
  sky(130, 0x3f78d0, -170, 190, -480); sky(15, 0xb9bcc8, 130, 170, -380); sky(18, 0xfff4c8, 300, 190, -260);

  // arazi
  const tg = new T.PlaneGeometry(420, 420, 100, 100); tg.rotateX(-Math.PI / 2);
  const p = tg.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const y = hy(p.getX(i), p.getZ(i)); p.setY(i, y);
    c.set(y < -1.2 ? 0xc9b98a : y < 14 ? 0x3f7a3a : y < 34 ? 0x7a7a88 : 0xeef3ff).offsetHSL(0, 0, (Math.random() - .5) * .04); col.set([c.r, c.g, c.b], i * 3);
  }
  tg.setAttribute('color', new T.BufferAttribute(col, 3)); const tf = tg.toNonIndexed(); tf.computeVertexNormals();
  scene.add(new T.Mesh(tf, new T.MeshLambertMaterial({ vertexColors: true })));
  const water = new T.Mesh(new T.CircleGeometry(36, 40), new T.MeshLambertMaterial({ color: 0x3c8de0, transparent: true, opacity: .75 }));
  water.rotation.x = -Math.PI / 2; water.position.set(LAKE[0], -1.6, LAKE[1]); scene.add(water);

  // şehir, gemi, ağaçlar, yiyecekler
  const spire = (x, z, h) => { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(1.1, 2.2, h, 6), 0xc9d3e6)); const l = mesh(new T.BoxGeometry(.5, h * .8, 2.3), 0x59dcff, { emissive: 0x59dcff }); l.position.y = 0; g.add(l); g.position.set(x, hy(x, z) + h / 2, z); scene.add(g); };
  for (let i = 0; i < 12; i++) { const a = i * 2.4, d = 17 + (i % 4) * 7; spire(CITY[0] + Math.cos(a) * d, CITY[1] + Math.sin(a) * d, 12 + (i * 7) % 24); }
  [[-95, -100, 80], [-108, -92, 55], [-88, -112, 45]].forEach(s => spire(...s));
  const dome = mesh(new T.SphereGeometry(8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0x9fc8ff, { transparent: true, opacity: .55 }); dome.position.set(CITY[0], hy(...CITY), CITY[1]); scene.add(dome);
  const wreck = new T.Group(); wreck.add(mesh(new T.BoxGeometry(5, 2, 2.4), 0x55607a), Object.assign(mesh(new T.ConeGeometry(1.2, 3, 8), 0x6b7592), { position: new T.Vector3(3.6, 0, 0), rotation: new T.Euler(0, 0, -Math.PI / 2) }), mesh(new T.SphereGeometry(.3), 0xff7a90, { emissive: 0xff3050 })); wreck.position.set(5, hy(5, -4) + 1, -4); wreck.rotation.set(.1, .5, .18); scene.add(wreck);
  const trees = [], items = [];
  for (let i = 0; trees.length < 90 && i < 600; i++) {
    const a = Math.random() * 6.28, d = 14 + Math.random() * 78, x = Math.cos(a) * d, z = Math.sin(a) * d, y = hy(x, z);
    if (y < 0 || y > 14 || Math.hypot(x - LAKE[0], z - LAKE[1]) < 38 || Math.hypot(x - CITY[0], z - CITY[1]) < 26) continue;
    trees.push({ x, y, z, hp: 3, i: trees.length });
    if (items.length < 16 && Math.random() < .25) { const ty = FK[items.length % 3], m = mesh(new T.IcosahedronGeometry(.35), [0x59dcff, 0xffb547, 0x7af0b2][items.length % 3], { emissive: 0x222222 }); m.position.set(x + 1.6, y + .5, z + 1.2); scene.add(m); items.push({ m, t: ty }); }
  }
  const dm = new T.Object3D();
  const forest = [[new T.CylinderGeometry(.3, .4, 3, 6), 0x6b4a2f, 1.5], [new T.ConeGeometry(1.7, 3.4, 7), 0x2f6b3a, 4], [new T.ConeGeometry(1.2, 2.8, 7), 0x3b8247, 5.8]].map(([g, c, oy]) => {
    const im = new T.InstancedMesh(g, new T.MeshLambertMaterial({ color: c }), trees.length); im.frustumCulled = false;
    trees.forEach(t => { dm.position.set(t.x, t.y + oy, t.z); dm.scale.setScalar(1); dm.updateMatrix(); im.setMatrixAt(t.i, dm.matrix); }); scene.add(im); return [im, oy];
  });
  const cut = t => { dm.scale.setScalar(0); forest.forEach(([im, oy]) => { dm.position.set(t.x, t.y + oy, t.z); dm.updateMatrix(); im.setMatrixAt(t.i, dm.matrix); im.instanceMatrix.needsUpdate = true; }); };
  const objs = PUZ.map(q => { const g = new T.Group(), core = mesh(new T.OctahedronGeometry(.8), 0x222244, { emissive: 0xff7a90 }); core.position.y = 1.6; const b = mesh(new T.CylinderGeometry(.9, 1.2, .5, 12), 0x2a3475); b.position.y = .25; g.add(core, b); g.position.set(q.pos[0], hy(q.pos[0], q.pos[1]), q.pos[1]); scene.add(g); return { p: q, core }; });

  // karakterler (GLB; yüklenemezse basit şekil)
  const fit = (o, h) => { const g = new T.Group(); g.add(o); let b = new T.Box3().setFromObject(o); o.scale.setScalar(h / ((b.max.y - b.min.y) || 1)); b.setFromObject(o); o.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); return g; };
  const fallback = ch => { const g = new T.Group(), m = mesh(new T.CylinderGeometry(.5, .5, ch.h * .7, 10), 0x8b6cff); m.position.y = ch.h * .35; const hd = mesh(new T.SphereGeometry(.4), 0xe8ebff); hd.position.y = ch.h * .85; g.add(m, hd); return g; };
  const build = async ch => {
    try { const o = (await getModel(ch.file)).clone(true); if (ch.tint !== undefined) o.traverse(n => { if (n.material) { n.material = n.material.clone(); n.material.color && n.material.color.offsetHSL(ch.tint, 0, 0); } }); return fit(o, ch.h); } catch { return fallback(ch); }
  };
  const pl = new T.Group(); pl.add(fallback(CHARS[0])); pl.position.set(0, hy(0, 6), 6); scene.add(pl);
  build(CHARS[0]).then(g => { pl.remove(...pl.children); pl.add(g); });
  const npcs = [];
  gmsg.hidden = false; gmsg.textContent = 'Karakterler yükleniyor…';
  Promise.all(CHARS.slice(1).map(async (ch, i) => { const g = await build(ch); g.position.set(ch.pos[0], hy(...ch.pos) , ch.pos[1]); scene.add(g); npcs.push({ c: ch, g, i, hist: [], anger: 0 }); })).then(() => { gmsg.hidden = true; });

  // durum
  const st = { can: 100, ac: 10, sus: 10, sat: 100, darbe: 0 }, inv = { meyve: 0, paket: 0, bar: 0, odun: 0 };
  const keys = {}; let yaw = 0, pitch = .35, open = null, drag = false, raf = 0, nn = null, np = null, ni = null, nt = null, vy = 0, onG = true, peak = 0, cool = 0, msgT = 0;
  const toast = t => { gmsg.hidden = false; gmsg.textContent = t; clearTimeout(msgT); msgT = setTimeout(() => { gmsg.hidden = true; }, 2600); };
  const hurt = (n, why) => { st.darbe = Math.min(100, st.darbe + n); toast(`${why} (+${Math.round(n)} darbe)`); };
  const close = () => { panel.hidden = true; open = null; };
  const eat = k => { const f = FOODS[k]; if (!inv[k]) return; inv[k]--; st.ac = Math.max(0, st.ac - f.ac); st.sus = Math.max(0, Math.min(100, st.sus - f.su)); toast(`${f.ad} yedin`); };

  function puzzle(q) {
    open = q; panel.hidden = false;
    panel.innerHTML = `<h3>${q.name}</h3>` + (solved.has(q.id) ? '<p>Bu sistem çözüldü.</p>' : profile.has(q.id) ? `<p>${q.q}</p><p class="mute">İpucu: ${q.hint}</p><form><input type="number" step="any" aria-label="Cevap" autocomplete="off"> <button class="btn sm">Gönder</button></form><p class="bad fb"></p>` : `<p>Bu sistemi anlamak için Academy'de <b>${TOPICS.find(x => x.id === q.id).name}</b> dersini tamamlaman gerekiyor.</p>`) + '<button class="btn ghost" data-g="close">Kapat</button>';
    const f = panel.querySelector('form'); if (!f) return; const inp = f.querySelector('input'); inp.focus();
    f.onsubmit = e => { e.preventDefault(); if (Number(inp.value) === q.a) { solved.add(q.id); close(); profile.addXp(30, `Sistem çözüldü: ${q.name} (+30 XP)`); } else panel.querySelector('.fb').textContent = 'Olmadı, tekrar dene.'; };
  }
  function talk(n) {
    open = n; panel.hidden = false;
    panel.innerHTML = `<h3>${n.c.name}</h3><small>${n.c.role}</small><div class="log"></div><form class="vrow"><input aria-label="Mesaj" placeholder="Yaz veya mikrofona bas" autocomplete="off"><button class="btn sm" type="button" data-g="mic" ${voiceSupported ? '' : 'disabled'}>🎙</button><button class="btn sm">Gönder</button></form><button class="btn ghost" data-g="close">Kapat</button>`;
    const log = panel.querySelector('.log'), f = panel.querySelector('form'), inp = f.querySelector('input');
    const add = (w, t) => { const e = document.createElement('p'); e.className = w; e.textContent = (w === 'me' ? 'Sen: ' : n.c.name + ': ') + t; log.append(e); log.scrollTop = 9e9; };
    n.hist.length ? n.hist.forEach(m => add(m.role === 'user' ? 'me' : 'npc', m.content)) : add('npc', n.c.greet);
    const say = async t => { add('me', t); try { const a = await ask(t, n.hist, profile.get().topics, n.c.name, n.c.persona); n.hist.push({ role: 'user', content: t }, { role: 'assistant', content: a }); add('npc', a); speak(a); } catch (e) { add('npc', e.message === 'config' ? '(Yapay zekâ cevabı için js/config.js içindeki Supabase bilgilerini doldur.)' : '(Bağlantı kurulamadı.)'); } };
    f.onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); inp.value = ''; if (v) say(v); };
    panel.mic = async () => { try { toast('Dinliyorum…'); say(await listen()); } catch { toast('Sesini duyamadım.'); } };
    inp.focus();
  }
  function act() {
    if (nn) return talk(nn); if (np) return puzzle(np.p);
    if (ni) { inv[ni.t]++; scene.remove(ni.m); items.splice(items.indexOf(ni), 1); return toast(`${FOODS[ni.t].ad} toplandı (${FK.indexOf(ni.t) + 1} tuşu ile ye)`); }
    if (hy(pl.position.x, pl.position.z) < -1.2) { st.sus = Math.max(0, st.sus - 30); toast('Su içtin'); }
  }
  function strike() {
    if (cool > 0 || open) return; cool = .5;
    if (nt) { if (--nt.hp <= 0) { cut(nt); trees.splice(trees.indexOf(nt), 1); inv.odun++; if (Math.random() < .5) inv.meyve++; toast('Ağaç kırıldı: +1 odun'); } else toast('Ağaç sarsıldı'); return; }
    const n = npcs.find(q => Math.hypot(q.g.position.x - pl.position.x, q.g.position.z - pl.position.z) < 2.3);
    if (n) { n.anger++; toast(`${n.c.name}: “Bana vurma!”`); if (Math.random() < .4) hurt(DMG.yumruk, 'Yumruk yedin'); }
  }

  const kd = e => { if (e.code === 'Escape' && open) return close(); if (open) return; keys[e.code] = true; if (e.code === 'KeyE') act(); if (e.code.startsWith('Digit')) { const k = FK[+e.code.slice(5) - 1]; if (k) eat(k); } if (e.code === 'Space') e.preventDefault(); };
  const ku = e => { delete keys[e.code]; };
  const rs = () => { r.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); };
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('resize', rs);
  cv.oncontextmenu = e => e.preventDefault();
  cv.onpointerdown = e => { if (e.button === 2) { drag = true; cv.setPointerCapture(e.pointerId); } else if (e.button === 0) strike(); };
  cv.onpointerup = () => { drag = false; };
  cv.onpointermove = e => { if (!drag) return; yaw -= e.movementX * .005; pitch = Math.max(.1, Math.min(1.2, pitch + e.movementY * .005)); };
  function stop() { cancelAnimationFrame(raf); clearTimeout(msgT); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', rs); r.dispose(); root.innerHTML = ''; onExit(); }
  root.onclick = e => { const g = e.target.closest('[data-g]'); if (!g) return; ({ exit: stop, close, mic: () => panel.mic?.() })[g.dataset.g]?.(); };

  const bar = (l, v, k) => `<div class="sb"><span>${l}</span><em><i class="${k}" style="width:${Math.max(0, Math.min(100, v))}%"></i></em><b>${Math.round(v)}</b></div>`;
  const clock = new T.Clock(); let t = 0, hud = 0, warm = 4, fpsT = 0, fpsN = 0;
  (function loop() {
    raf = requestAnimationFrame(loop);
    const raw = clock.getDelta(), dt = Math.min(raw, .05); t += dt; cool -= dt;
    if ((warm -= raw) < 0) { fpsT += raw; fpsN++; if (fpsT > 2) { if (fpsN / fpsT < 35 && pr > .5) { pr = Math.max(.5, pr * .8); r.setPixelRatio(pr); r.setSize(W(), H()); } fpsT = 0; fpsN = 0; } }
    const P = pl.position;
    if (!open) {
      const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
      if (f || s) {
        const dx = -Math.sin(yaw) * f + Math.cos(yaw) * s, dz = -Math.cos(yaw) * f - Math.sin(yaw) * s, l = Math.hypot(dx, dz), v = (keys.ShiftLeft ? 11 : 6.5) * dt;
        P.x += dx / l * v; P.z += dz / l * v; pl.rotation.y = Math.atan2(dx, dz);
        const d = Math.hypot(P.x, P.z); if (d > 195) { P.x *= 195 / d; P.z *= 195 / d; }
      }
      if (keys.Space && onG) vy = 7.5;
    }
    const gy = hy(P.x, P.z); vy -= 22 * dt; P.y += vy * dt;
    if (P.y <= gy) { const drop = peak - gy; if (drop > 3) hurt(DMG.dusme(drop), `Düştün (${drop.toFixed(1)} m)`); P.y = gy; vy = 0; peak = gy; onG = true; } else { onG = false; peak = Math.max(peak, P.y); }
    // hayatta kalma
    st.ac = Math.min(100, st.ac + .1 * dt); st.sus = Math.min(100, st.sus + .15 * dt); st.darbe = Math.max(0, st.darbe - .6 * dt);
    const target = 100 - Math.max(0, P.y - 22) * 1.3; st.sat = target < st.sat ? Math.max(target, st.sat - 6 * dt) : Math.min(target, st.sat + 10 * dt);
    const bad = (st.ac > 80) + (st.sus > 80) + (st.sat < 70) + (st.darbe > 40);
    st.can = Math.max(0, Math.min(100, st.can + (bad ? -.9 * bad : .4) * dt));
    if (st.can <= 0) { Object.assign(st, { can: 60, ac: Math.min(st.ac, 50), sus: Math.min(st.sus, 50), sat: 100, darbe: 0 }); P.set(0, hy(0, 6), 6); vy = 0; peak = P.y; toast('Bayıldın… geminin yanında uyandın.'); }
    // yakınlık
    const D = (x, z) => Math.hypot(x - P.x, z - P.z);
    nn = npcs.find(n => D(n.g.position.x, n.g.position.z) < 3.4); np = objs.find(o => D(o.p.pos[0], o.p.pos[1]) < 3.2);
    ni = items.find(o => D(o.m.position.x, o.m.position.z) < 2.5); nt = trees.find(o => D(o.x, o.z) < 3);
    const wat = P.y < -1.1 || hy(P.x, P.z) < -1.2;
    prompt.hidden = !!open || !(nn || np || ni || nt || wat);
    prompt.textContent = nn ? `E: ${nn.c.name} ile konuş` : np ? `E: ${np.p.name}` : ni ? `E: ${FOODS[ni.t].ad} topla` : wat ? 'E: su iç' : nt ? 'Sol tık: ağacı kır' : '';
    npcs.forEach(n => {
      const g = n.g, c = n.c; let fy = null;
      if (c.wander) { const a = t * .2 + n.i, x = c.pos[0] + Math.cos(a) * 5, z = c.pos[1] + Math.sin(a) * 5; fy = Math.atan2(-Math.sin(a), Math.cos(a)); g.position.set(x, hy(x, z), z); }
      else g.position.y = hy(g.position.x, g.position.z) + Math.sin(t * 2 + n.i) * .03;
      const near = D(g.position.x, g.position.z) < 10; g.rotation.y = turn(g.rotation.y, near ? Math.atan2(P.x - g.position.x, P.z - g.position.z) : fy ?? g.rotation.y, .08);
    });
    objs.forEach(o => { o.core.rotation.y += dt; o.core.material.emissive.setHex(solved.has(o.p.id) ? 0x7af0b2 : profile.has(o.p.id) ? 0x59dcff : 0xff7a90); });
    cam.position.set(P.x + Math.sin(yaw) * Math.cos(pitch) * 8, P.y + 1.6 + Math.sin(pitch) * 8, P.z + Math.cos(yaw) * Math.cos(pitch) * 8);
    cam.lookAt(P.x, P.y + 1.5, P.z);
    if ((hud -= dt) < 0) {
      hud = .25;
      stats.innerHTML = bar('Can', st.can, 'c') + bar('Açlık', st.ac, 'a') + bar('Susuzluk', st.sus, 's') + bar('Satürasyon', st.sat, 'o') + bar('Darbe', st.darbe, 'd') + `<div class="inv">${FK.map((k, i) => `${i + 1}·${FOODS[k].ad} ×${inv[k]}`).join('  ')}  Odun ×${inv.odun}</div>`;
      obj.textContent = `Hedef: kaza yerini incele, sonra Sessiz Şehir'e git (${Math.round(D(CITY[0], CITY[1]))} m) ve yerel halkla konuş.`;
    }
    r.render(scene, cam);
  })();
}
