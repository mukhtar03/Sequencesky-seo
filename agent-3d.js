(function () {
  const expressions = {
    calm:   { ring: "#4C39E0", eye: "#818CF8", label: "Calm · Ready to Execute", eyeH: 1.0, tilt: 0 },
    active: { ring: "#10B981", eye: "#34D399", label: "Active · Scanning & Fixing", eyeH: 0.85, tilt: 0.08 },
    happy:  { ring: "#6B7CEA", eye: "#67E8F9", label: "Happy · Savings Locked In", eyeH: 0.55, tilt: -0.06 },
    alert:  { ring: "#E11D48", eye: "#FB7185", label: "Alert · PBN Risk Detected", eyeH: 0.45, tilt: 0.14 }
  };

  let currentMood = "calm";

  function mountOrb(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    let tx = 0, ty = 0, lx = 0, ly = 0, t = 0, pulse = 0;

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
      tx = Math.max(-18, Math.min(18, (pt.clientX - (r.left + r.width / 2)) / 12));
      ty = Math.max(-14, Math.min(14, (pt.clientY - (r.top + r.height / 2)) / 12));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerdown", () => {
      const order = ["calm", "active", "happy", "alert"];
      const next = order[(order.indexOf(currentMood) + 1) % order.length];
      window.setAgentMood(next);
      pulse = 1;
    });

    function draw() {
      t += 0.032;
      pulse *= 0.9;
      lx += (tx - lx) * 0.14;
      ly += (ty - ly) * 0.14;

      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      if (w && h) {
        ctx.clearRect(0, 0, w, h);
        const ex = expressions[currentMood] || expressions.calm;
        const cx = w / 2 + lx * 0.25;
        const cy = h / 2 + Math.sin(t) * 5 + ly * 0.2;
        const rad = Math.min(w, h) * 0.30 + pulse * 6;

        // Clean single tilted orbital ring (lightweight, crisp 60fps)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(0.32 + Math.sin(t * 0.5) * 0.18 + ex.tilt);
        ctx.strokeStyle = ex.ring;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rad * 1.38, rad * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        const bx = Math.cos(t * 1.5) * rad * 1.38;
        const by = Math.sin(t * 1.5) * rad * 0.38;
        ctx.fillStyle = ex.ring;
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Ceramic 3D sphere
        const body = ctx.createRadialGradient(cx - rad * 0.35, cy - rad * 0.38, rad * 0.08, cx, cy, rad);
        body.addColorStop(0, "#FFFFFF");
        body.addColorStop(0.62, "#ECEFF9");
        body.addColorStop(1, "#BAC5EC");
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ex.ring;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Gloss highlight
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath();
        ctx.ellipse(cx - rad * 0.3, cy - rad * 0.4, rad * 0.24, rad * 0.1, -0.5, 0, Math.PI * 2);
        ctx.fill();

        // Visor
        const vx = cx + lx * 0.48;
        const vy = cy - 2 + ly * 0.38;
        ctx.fillStyle = "#060913";
        ctx.beginPath();
        ctx.roundRect(vx - rad * 0.54, vy - rad * 0.27, rad * 1.08, rad * 0.54, rad * 0.27);
        ctx.fill();

        // Expressive blinking eyes
        const blink = Math.sin(t * 1.25) > 0.96 ? 0.16 : 1;
        const ew = rad * 0.16;
        const eh = rad * 0.16 * ex.eyeH * blink;
        ctx.fillStyle = ex.eye;
        ctx.beginPath();
        ctx.roundRect(vx - rad * 0.25 - ew / 2, vy - eh / 2, ew, eh, ew / 2);
        ctx.roundRect(vx + rad * 0.25 - ew / 2, vy - eh / 2, ew, eh, ew / 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  window.setAgentMood = function (mood) {
    if (!expressions[mood]) return;
    currentMood = mood;
    const lbl = document.getElementById("agentMoodLabel");
    if (lbl) lbl.textContent = expressions[mood].label;
    document.querySelectorAll(".expr-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mood === mood);
    });
  };

  mountOrb("introCanvas");
  mountOrb("agentCanvas");
})();
