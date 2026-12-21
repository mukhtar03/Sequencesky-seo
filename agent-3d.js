(function () {
  const canvas = document.getElementById("agentCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let mx = 0, my = 0, t = 0;
  let mood = "violet";

  window.setAgentMood = function (nextMood) {
    mood = nextMood;
    const statusEl = document.getElementById("agentMoodLabel");
    if (!statusEl) return;
    const map = {
      violet: "Calm · Ready to Execute",
      emerald: "Active · Running Live Task",
      crimson: "Alert · PBN Risk Flagged"
    };
    statusEl.textContent = map[nextMood] || map.violet;
  };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mx = ((e.clientX - (r.left + r.width / 2)) / (r.width || 1)) * 18;
    my = ((e.clientY - (r.top + r.height / 2)) / (r.height || 1)) * 14;
  });

  function draw() {
    t += 0.025;
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2 + mx * 0.35;
    const cy = h / 2 + Math.sin(t) * 6 + my * 0.25;
    const colors = {
      violet: ["#4C39E0", "#6B7CEA", "rgba(76,57,224,0.22)"],
      emerald: ["#10B981", "#34D399", "rgba(16,185,129,0.24)"],
      crimson: ["#E11D48", "#FB7185", "rgba(225,29,72,0.24)"]
    }[mood];

    // Outer ambient glow
    const glow = ctx.createRadialGradient(cx, cy, 24, cx, cy, 128);
    glow.addColorStop(0, colors[2]);
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 128, 0, Math.PI * 2);
    ctx.fill();

    // Orbit ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.25);
    ctx.strokeStyle = colors[1];
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 108, 34, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Ceramic sphere body
    const body = ctx.createRadialGradient(cx - 28, cy - 32, 12, cx, cy, 86);
    body.addColorStop(0, "#FFFFFF");
    body.addColorStop(0.65, "#EEF0F8");
    body.addColorStop(1, "#D8DDF2");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx, cy, 82, 0, Math.PI * 2);
    ctx.fill();

    // Rim ring
    ctx.strokeStyle = colors[0];
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 82, 0, Math.PI * 2);
    ctx.stroke();

    // Glass visor
    const vx = cx + mx * 0.4;
    const vy = cy - 4 + my * 0.3;
    ctx.fillStyle = "#060812";
    ctx.beginPath();
    ctx.roundRect(vx - 44, vy - 22, 88, 44, 22);
    ctx.fill();

    // Eyes
    const blink = Math.sin(t * 1.4) > 0.96 ? 2 : 9;
    ctx.fillStyle = colors[1];
    ctx.beginPath();
    ctx.roundRect(vx - 22, vy - blink / 2, 12, blink, 5);
    ctx.roundRect(vx + 10, vy - blink / 2, 12, blink, 5);
    ctx.fill();

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  draw();
})();
