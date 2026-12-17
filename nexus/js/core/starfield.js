export function startSky(c) {
  const x = c.getContext('2d'), rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let w, h, s = [], px = 0, py = 0;
  const size = () => {
    w = c.width = innerWidth; h = c.height = innerHeight;
    s = Array.from({ length: Math.round(w * h / 6000) }, () => ({ x: Math.random() * w, y: Math.random() * h, z: .2 + Math.random() * .8, p: Math.random() * 6 }));
  };
  const draw = t => {
    if (document.getElementById('game')?.hidden === false) { requestAnimationFrame(draw); return; }
    x.clearRect(0, 0, w, h);
    for (const a of s) {
      x.globalAlpha = (rm ? 1 : .6 + .4 * Math.sin(t / 900 + a.p)) * a.z;
      x.fillStyle = a.z > .85 ? '#9fe8ff' : '#fff';
      x.fillRect(((a.x - px * a.z * 30) % w + w) % w, ((a.y - py * a.z * 30) % h + h) % h, a.z * 2.2, a.z * 2.2);
    }
    if (!rm) requestAnimationFrame(draw);
  };
  addEventListener('resize', () => { size(); if (rm) draw(0); });
  addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; });
  size(); requestAnimationFrame(draw);
}
