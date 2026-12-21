(function () {
  const titleEl = document.getElementById("telemetryTitle");
  const valEl = document.getElementById("telemetryValue");
  const subEl = document.getElementById("telemetrySub");
  if (!titleEl || !valEl) return;

  const slides = [
    { t: "SEO Focus Score", v: "94 / 100", s: "Schema & llms.txt synced" },
    { t: "PBN Risk Shield", v: "18 Blocked", s: "Zero fake-DR spend" },
    { t: "Price-Memory Saved", v: "$1,420", s: "Counter-offers won this mo" }
  ];

  let idx = 0;
  setInterval(() => {
    idx = (idx + 1) % slides.length;
    titleEl.textContent = slides[idx].t;
    valEl.textContent = slides[idx].v;
    if (subEl) subEl.textContent = slides[idx].s;
  }, 3600);
})();
