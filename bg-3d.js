(function () {
  const c = document.getElementById("bgCanvas");
  if (!c) return;
  const ctx = c.getContext("2d");
  let w, h, mx = 0, my = 0, t = 0;
  const pts = Array.from({ length: 30 }, () => ({ x: Math.random(), y: Math.random(), r: 1.2 + Math.random() * 2.4, s: 0.0005 + Math.random() * 0.001 }));
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("pointermove", (e) => { mx = e.clientX / (w || 1) - 0.5; my = e.clientY / (h || 1) - 0.5; }, { passive: true });
  function loop() {
    t += 0.01;
    ctx.clearRect(0, 0, w, h);
    const gx = w * (0.5 + mx * 0.16), gy = h * (0.35 + my * 0.14);
    const g = ctx.createRadialGradient(gx, gy, 20, gx, gy, Math.max(w, h) * 0.65);
    g.addColorStop(0, "rgba(107,124,234,0.16)"); g.addColorStop(0.5, "rgba(76,57,224,0.06)"); g.addColorStop(1, "rgba(244,245,248,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    pts.forEach((p) => {
      p.y -= p.s; if (p.y < -0.05) p.y = 1.05;
      ctx.fillStyle = "rgba(76,57,224,0.28)";
      ctx.beginPath(); ctx.arc(p.x * w + Math.sin(t + p.y * 5) * 16 + mx * -20, p.y * h + my * -20, p.r, 0, Math.PI * 2); ctx.fill();
    });
    requestAnimationFrame(loop);
  }
  resize(); window.addEventListener("resize", resize); loop();
})();
