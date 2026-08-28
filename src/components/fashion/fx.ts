// @ts-nocheck
// Ported from the standalone fashion-game vanilla JS build (already tested via
// jsdom smoke tests). Kept close to the original to avoid behavior drift.
// ── Lightweight canvas particle systems: confetti rain + petals, fireworks ─

function startConfetti(canvas) {
  const ctx = canvas.getContext("2d");
  let w, h;
  function resize() {
    w = canvas.width = canvas.clientWidth * devicePixelRatio;
    h = canvas.height = canvas.clientHeight * devicePixelRatio;
  }
  resize();
  window.addEventListener("resize", resize);

  const colors = ["#f2d778", "#e8879a", "#c98adf", "#8fd6c9", "#fff"];
  const petals = ["#e8879a", "#f0c3cf"];
  const pieces = Array.from({ length: 60 }).map((_, i) => ({
    x: Math.random() * w,
    y: Math.random() * -h,
    size: (4 + Math.random() * 5) * devicePixelRatio,
    speed: (0.6 + Math.random() * 1.2) * devicePixelRatio,
    drift: (Math.random() - 0.5) * 0.6,
    rot: Math.random() * Math.PI,
    rotSpeed: (Math.random() - 0.5) * 0.08,
    color: i % 4 === 0 ? petals[i % 2] : colors[i % colors.length],
    petal: i % 4 === 0,
  }));

  let raf;
  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (const p of pieces) {
      p.y += p.speed;
      p.x += p.drift;
      p.rot += p.rotSpeed;
      if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
      if (p.x > w + 20) p.x = -20;
      if (p.x < -20) p.x = w + 20;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.petal) {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      }
      ctx.restore();
    }
    raf = requestAnimationFrame(tick);
  }
  tick();
  return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
}

function startFireworks(canvas) {
  const ctx = canvas.getContext("2d");
  let w, h;
  function resize() {
    w = canvas.width = canvas.clientWidth * devicePixelRatio;
    h = canvas.height = canvas.clientHeight * devicePixelRatio;
  }
  resize();
  window.addEventListener("resize", resize);

  const colors = ["#f2d778", "#e8879a", "#8fd6c9", "#c98adf", "#ff9a6b", "#fff"];
  let bursts = [];

  function spawnBurst() {
    const cx = w * (0.2 + Math.random() * 0.6);
    const cy = h * (0.15 + Math.random() * 0.4);
    const color = colors[Math.floor(Math.random() * colors.length)];
    const n = 26;
    const particles = Array.from({ length: n }).map((_, i) => {
      const ang = (i / n) * Math.PI * 2;
      const spd = (1.4 + Math.random() * 1.6) * devicePixelRatio;
      return { x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1 };
    });
    bursts.push({ particles, color });
  }

  let sinceLast = 999;
  let raf, last = performance.now();
  function tick(t) {
    const dt = Math.min(t - last, 50); last = t;
    sinceLast += dt;
    if (sinceLast > 1400) { spawnBurst(); sinceLast = 0; }

    ctx.fillStyle = "rgba(20,10,25,0.18)";
    ctx.fillRect(0, 0, w, h);

    bursts.forEach(b => {
      b.particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.012 * devicePixelRatio; p.life -= 0.012;
        if (p.life > 0) {
          ctx.globalAlpha = Math.max(p.life, 0);
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.8 * devicePixelRatio, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      b.particles = b.particles.filter(p => p.life > 0);
    });
    ctx.globalAlpha = 1;
    bursts = bursts.filter(b => b.particles.length > 0);

    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
}

export { startConfetti, startFireworks };
