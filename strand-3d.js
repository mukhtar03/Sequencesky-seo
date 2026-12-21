(function () {
  const c = document.getElementById("strandCanvas");
  if (!c) return;
  const ctx = c.getContext("2d");
  let w = window.innerWidth, h = window.innerHeight;
  let t = 0, mx = 0.5, my = 0.5, scrollP = 0, waitingMode = true;
  let rotX = 0, rotY = 0;

  // Build luminous particle ribbon (inspired by Strand 3D hero)
  const COUNT = 520;
  const pts = Array.from({ length: COUNT }, (_, i) => ({
    u: (i / COUNT) * Math.PI * 2,
    strand: i % 3,
    jitter: (Math.random() - 0.5) * 26,
    speed: 0.002 + Math.random() * 0.0025,
    size: 1.1 + Math.random() * 2.1,
    isAlert: i > COUNT * 0.72 && i < COUNT * 0.86
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("pointermove", (e) => {
    mx = e.clientX / (w || 1);
    my = e.clientY / (h || 1);
  }, { passive: true });

  window.addEventListener("scroll", () => {
    const max = Math.max(1, Math.min(window.innerHeight * 0.9, document.body.scrollHeight - window.innerHeight));
    scrollP = Math.max(0, Math.min(1, window.scrollY / max));
  }, { passive: true });

  window.setStrandWaiting = (flag) => { waitingMode = flag; };

  function draw() {
    t += 0.012;
    const targetRotY = (mx - 0.5) * 0.65;
    const targetRotX = (my - 0.5) * 0.45;
    rotY += (targetRotY - rotY) * 0.08;
    rotX += (targetRotX - rotX) * 0.08;

    ctx.clearRect(0, 0, w, h);

    // Subtle deep cyan bottom glow
    const bgGlow = ctx.createRadialGradient(w * 0.5, h * 0.85, 20, w * 0.5, h * 0.65, Math.max(w, h) * 0.7);
    bgGlow.addColorStop(0, "rgba(13, 148, 136, 0.24)");
    bgGlow.addColorStop(1, "rgba(2, 7, 9, 0)");
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5, cy = h * 0.46;
    const baseR = Math.min(w, h) * (0.24 + scrollP * 0.14);

    for (let i = 0; i < COUNT; i++) {
      const p = pts[i];
      p.u += p.speed;
      const u = p.u;
      const phase = p.strand * 2.09 + t * 0.8;

      // Morph smoothly between 3D tangled ring (scrollP = 0) and flowing horizontal wave (scrollP = 1)
      const ringX = Math.cos(u) * (baseR + Math.sin(u * 3 + phase) * 34);
      const ringY = Math.sin(u) * (baseR * 0.86 + Math.cos(u * 2 + phase) * 28);
      const ringZ = Math.sin(u * 3 + phase) * 90;

      const waveX = ((i / COUNT) - 0.5) * w * 1.15;
      const waveY = Math.sin(u * 2.5 + t * 1.1 + p.strand) * (60 + Math.abs(Math.sin(t)) * 30) + p.jitter;
      const waveZ = Math.cos(u * 2 + phase) * 60;

      let x = ringX * (1 - scrollP) + waveX * scrollP;
      let y = ringY * (1 - scrollP) + waveY * scrollP;
      let z = ringZ * (1 - scrollP) + waveZ * scrollP;

      // 3D rotation from pointer (left/right/up/down looking)
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const y1 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const scale = 600 / (600 + z2);
      const sx = cx + x1 * scale;
      const sy = cy + y1 * scale;

      const alpha = Math.max(0.18, Math.min(0.95, scale * 0.72));
      if (p.isAlert && waitingMode) {
        ctx.fillStyle = `rgba(251, 113, 133, ${alpha})`;
      } else {
        ctx.fillStyle = i % 2 === 0
          ? `rgba(103, 232, 249, ${alpha})`
          : `rgba(45, 212, 191, ${alpha})`;
      }
      ctx.beginPath();
      ctx.arc(sx, sy, p.size * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  draw();
})();
