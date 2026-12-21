(function () {
  const c = document.getElementById("bgCanvas");
  if (!c) return;
  const ctx = c.getContext("2d");
  let w, h, mx = 0, my = 0, t = 0;
  const nodes = Array.from({ length: 34 }, () => ({
    x: Math.random(), y: Math.random(),
    r: 1.2 + Math.random() * 2.2,
    s: 0.0004 + Math.random() * 0.0008
  }));
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("pointermove", (e) => { mx = e.clientX / (w || 1) - 0.5; my = e.clientY / (h || 1) - 0.5; });
  function loop() {
    t += 0.008;
    ctx.clearRect(0, 0, w, h);
    const gx = w * (0.5 + mx * 0.14), gy = h * (0.35 + my * 0.12);
    const g1 = ctx.createRadialGradient(gx, gy, 20, gx, gy, Math.max(w, h) * 0.65);
    g1.addColorStop(0, "rgba(107,124,234,0.16)");
    g1.addColorStop(0.5, "rgba(76,57,224,0.06)");
    g1.addColorStop(1, "rgba(244,245,248,0)");
    ctx.fillStyle = g1; ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(107,124,234,0.10)";
    ctx.lineWidth = 1;
    const step = 76;
    const ox = mx * -24, oy = my * -24;
    for (let x = -step; x < w + step; x += step) {
      ctx.beginPath(); ctx.moveTo(x + ox, 0); ctx.lineTo(x + ox, h); ctx.stroke();
    }
    for (let y = -step; y < h + step; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y + oy); ctx.lineTo(w, y + oy); ctx.stroke();
    }

    nodes.forEach((n) => {
      n.y -= n.s; if (n.y < -0.05) n.y = 1.05;
      const px = n.x * w + Math.sin(t + n.y * 6) * 18 + mx * -18;
      const py = n.y * h + my * -18;
      ctx.fillStyle = "rgba(76,57,224,0.28)";
      ctx.beginPath(); ctx.arc(px, py, n.r, 0, Math.PI * 2); ctx.fill();
    });
    requestAnimationFrame(loop);
  }
  resize(); window.addEventListener("resize", resize); loop();
})();
