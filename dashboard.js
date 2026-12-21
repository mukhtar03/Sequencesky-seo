(function () {
  const rows = [
    { id: "#GP-19254", domain: "real-saas-journal.io", dr: 62, ask: 150, final: 90, status: "Approved", email: "editor@real-saas-journal.io", date: "Dec 19" },
    { id: "#GP-19253", domain: "techfounder.co", dr: 54, ask: 180, final: 75, status: "Negotiating", email: "partners@techfounder.co", date: "Dec 18" },
    { id: "#GP-19252", domain: "aiworkflows.dev", dr: 48, ask: 110, final: 55, status: "Live", email: "hello@aiworkflows.dev", date: "Dec 16" },
    { id: "#GP-19251", domain: "random-coupon-pbn.net", dr: 51, ask: 190, final: 0, status: "Blocked PBN", email: "reseller@mail.net", date: "Dec 15" },
    { id: "#GP-19250", domain: "growthmetrics.io", dr: 67, ask: 240, final: 120, status: "Approved", email: "editorial@growthmetrics.io", date: "Dec 14" }
  ];
  const tbody = document.getElementById("dashTableBody");
  const modal = document.getElementById("detailModal");
  if (!tbody) return;
  function render(filter = "All") {
    const list = filter === "All" ? rows : rows.filter(r => r.status === filter);
    tbody.innerHTML = list.map((r) => `
      <tr data-id="${r.id}">
        <td><strong>${r.id}</strong></td><td>${r.domain}</td><td>DR ${r.dr}</td>
        <td><span class="tag ${r.status === "Blocked PBN" ? "tag-risk" : "tag-safe"}">${r.status}</span></td>
        <td>$${r.ask} &rarr; <strong>$${r.final}</strong></td><td>${r.date}</td>
      </tr>`).join("");
    tbody.querySelectorAll("tr").forEach((tr) => tr.addEventListener("click", () => {
      const r = rows.find(x => x.id === tr.dataset.id);
      if (!r || !modal) return;
      document.getElementById("dmTitle").textContent = `${r.id} · ${r.domain}`;
      document.getElementById("dmEmail").textContent = r.email;
      document.getElementById("dmPrice").textContent = `$${r.ask} ask -> $${r.final} negotiated`;
      document.getElementById("dmStatus").textContent = r.status;
      modal.classList.add("open");
    }));
  }
  document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => render(b.dataset.filter)));
  const dmClose = document.getElementById("dmClose");
  if (dmClose && modal) dmClose.addEventListener("click", () => modal.classList.remove("open"));
  render();
})();
