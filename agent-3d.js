(function () {
  function mountOrb(canvasId, isIntro) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    let tx = 0, ty = 0, cxOff = 0, cyOff = 0, t = 0, pulse = 0, mood = "violet";
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      canvas.width = r.width * dpr; canvas.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      const px = (e.touches ? e.touches[0].clientX : e.clientX) - (r.left + r.width / 2);
      const py = (e.touches ? e.touches[0].clientY : e.clientY) - (r.top + r.height / 2);
      tx = Math.max(-24, Math.min(24, px / 8));
      ty = Math.max(-18, Math.min(18, py / 8));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerdown", () => {
      pulse = 1;
      mood = mood === "violet" ? "emerald" : "violet";
      const lbl = document.getElementById("agentMoodLabel");
      if (lbl) lbl.textContent = mood === "emerald" ? "Active · Autonomous Mode" : "Calm · Ready to Execute";
    });
    function frame() {
      t += 0.032; pulse *= 0.92;
      cxOff += (tx - cxOff) * 0.12; cyOff += (ty - cyOff) * 0.12;
      const w = canvas.getBoundingClientRect().width, h = canvas.getBoundingClientRect().height;
      if (w && h) {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2 + cxOff * 0.3, cy = h / 2 + Math.sin(t) * 8 + cyOff * 0.25;
        const rad = Math.min(w, h) * 0.29 + pulse * 10;
        const pal = mood === "emerald"
          ? ["#10B981", "#34D399", "rgba(16,185,129,0.34)"]
          : ["#4C39E0", "#818CF8", "rgba(76,57,224,0.34)"];
        const halo = ctx.createRadialGradient(cx, cy, rad * 0.2, cx, cy, rad * 1.9);
        halo.addColorStop(0, pal[2]); halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, rad * 1.9, 0, Math.PI * 2); ctx.fill();

        // Dual 3D orbital gyro rings
        for (let i = 0; i < 2; i++) {
          ctx.save(); ctx.translate(cx, cy);
          ctx.rotate((i === 0 ? 0.38 : -0.45) + Math.sin(t * 0.6 + i) * 0.22);
          ctx.strokeStyle = pal[1]; ctx.lineWidth = 2.4; ctx.globalAlpha = 0.65;
          ctx.beginPath(); ctx.ellipse(0, 0, rad * 1.38, rad * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        // Glossy ceramic sphere
        const body = ctx.createRadialGradient(cx - rad * 0.35, cy - rad * 0.38, rad * 0.1, cx, cy, rad * 1.05);
        body.addColorStop(0, "#FFFFFF"); body.addColorStop(0.58, "#ECEFF9"); body.addColorStop(1, "#BAC4EA");
        ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = pal[0]; ctx.lineWidth = 3.5; ctx.stroke();

        // Specular highlight
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.beginPath(); ctx.ellipse(cx - rad * 0.32, cy - rad * 0.42, rad * 0.28, rad * 0.12, -0.5, 0, Math.PI * 2); ctx.fill();

        // Glass visor tracking pointer
        const vx = cx + cxOff * 0.55, vy = cy - 2 + cyOff * 0.45;
        ctx.fillStyle = "#050712";
        ctx.beginPath(); ctx.roundRect(vx - rad * 0.56, vy - rad * 0.28, rad * 1.12, rad * 0.56, rad * 0.28); ctx.fill();

        // Expressive eyes
        const blink = Math.sin(t * 1.3) > 0.96 ? 0.15 : 1;
        const ew = rad * 0.16, eh = rad * 0.16 * blink;
        ctx.fillStyle = pal[1];
        ctx.shadowColor = pal[0]; ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.roundRect(vx - rad * 0.26 - ew / 2, vy - eh / 2, ew, eh, ew / 2);
        ctx.roundRect(vx + rad * 0.26 - ew / 2, vy - eh / 2, ew, eh, ew / 2);
        ctx.fill(); ctx.shadowBlur = 0;
      }
      requestAnimationFrame(frame);
    }
    resize(); window.addEventListener("resize", resize); frame();
    return { setMood: (m) => { mood = m; pulse = 1; } };
  }
  window.skyIntroOrb = mountOrb("introCanvas", true);
  window.skyHeroOrb = mountOrb("agentCanvas", false);
  window.setAgentMood = (m) => {
    if (window.skyHeroOrb) window.skyHeroOrb.setMood(m);
    const lbl = document.getElementById("agentMoodLabel");
    if (lbl) lbl.textContent = m === "emerald" ? "Active · Autonomous Mode" : "Calm · Ready to Execute";
  };
})();
