(function () {
  function mountOrb(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    let tx = 0, ty = 0, cxOff = 0, cyOff = 0, t = 0, pulse = 0, mood = "violet";

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      const pt = e.touches ? e.touches[0] : e;
      if (!pt) return;
      tx = Math.max(-22, Math.min(22, (pt.clientX - (r.left + r.width / 2)) / 9));
      ty = Math.max(-16, Math.min(16, (pt.clientY - (r.top + r.height / 2)) / 9));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerdown", () => {
      pulse = 1;
      mood = mood === "violet" ? "emerald" : "violet";
      const lbl = document.getElementById("agentMoodLabel");
      if (lbl) lbl.textContent = mood === "emerald" ? "Active · Autonomous Mode" : "Calm · Tap Sky to Activate";
    });

    function frame() {
      t += 0.036;
      pulse *= 0.9;
      cxOff += (tx - cxOff) * 0.14;
      cyOff += (ty - cyOff) * 0.14;
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      if (w && h) {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2 + cxOff * 0.25;
        const cy = h / 2 + Math.sin(t) * 6 + cyOff * 0.2;
        const rad = Math.min(w, h) * 0.30 + pulse * 8;
        const pal = mood === "emerald"
          ? ["#10B981", "#34D399"]
          : ["#4C39E0", "#818CF8"];

        // Dual tilted 3D gyro rings + orbiting energy dot
        for (let i = 0; i < 2; i++) {
          const ang = (i === 0 ? 0.36 : -0.44) + Math.sin(t * 0.7 + i) * 0.25;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ang);
          ctx.strokeStyle = pal[1];
          ctx.lineWidth = 2.2;
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.ellipse(0, 0, rad * 1.42, rad * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Orbiting particle bead
          const pAng = t * (i === 0 ? 1.8 : -1.5);
          const px = Math.cos(pAng) * rad * 1.42;
          const py = Math.sin(pAng) * rad * 0.42;
          ctx.globalAlpha = 1;
          ctx.fillStyle = pal[0];
          ctx.beginPath();
          ctx.arc(px, py, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Crisp 3D ceramic sphere (no muddy background blur)
        const body = ctx.createRadialGradient(cx - rad * 0.35, cy - rad * 0.38, rad * 0.08, cx, cy, rad);
        body.addColorStop(0, "#FFFFFF");
        body.addColorStop(0.62, "#ECEFF9");
        body.addColorStop(1, "#B8C3EB");
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal[0];
        ctx.lineWidth = 3;
        ctx.stroke();

        // Gloss specular highlight
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath();
        ctx.ellipse(cx - rad * 0.3, cy - rad * 0.4, rad * 0.26, rad * 0.11, -0.5, 0, Math.PI * 2);
        ctx.fill();

        // Pointer-tracking glass visor
        const vx = cx + cxOff * 0.5;
        const vy = cy - 2 + cyOff * 0.4;
        ctx.fillStyle = "#050712";
        ctx.beginPath();
        ctx.roundRect(vx - rad * 0.54, vy - rad * 0.27, rad * 1.08, rad * 0.54, rad * 0.27);
        ctx.fill();

        // Blinking eyes
        const blink = Math.sin(t * 1.35) > 0.96 ? 0.16 : 1;
        const ew = rad * 0.16, eh = rad * 0.16 * blink;
        ctx.fillStyle = pal[1];
        ctx.beginPath();
        ctx.roundRect(vx - rad * 0.25 - ew / 2, vy - eh / 2, ew, eh, ew / 2);
        ctx.roundRect(vx + rad * 0.25 - ew / 2, vy - eh / 2, ew, eh, ew / 2);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);
    frame();
    return { setMood: (m) => { mood = m; pulse = 1; } };
  }

  window.skyIntroOrb = mountOrb("introCanvas");
  window.skyHeroOrb = mountOrb("agentCanvas");
  window.setAgentMood = (m) => {
    if (window.skyHeroOrb) window.skyHeroOrb.setMood(m);
    const lbl = document.getElementById("agentMoodLabel");
    if (lbl) lbl.textContent = m === "emerald" ? "Active · Autonomous Mode" : "Calm · Tap Sky to Activate";
  };
})();
