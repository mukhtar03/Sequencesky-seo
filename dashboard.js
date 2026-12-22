// SequenceSky SEO — Safe Dashboard Table & Filters (Replaces dashboard.js)
// Preserves your exact design while fixing unsafe HTML injection.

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

  function makeCell(text, bold = false) {
    const td = document.createElement("td");
    if (bold) {
      const strong = document.createElement("strong");
      strong.textContent = text;
      td.appendChild(strong);
    } else {
      td.textContent = text;
    }
    return td;
  }

  function render(filter = "All") {
    const list = filter === "All" ? rows : rows.filter((r) => r.status === filter);
    tbody.innerHTML = "";

    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === filter);
    });

    list.forEach((r) => {
      const tr = document.createElement("tr");
      tr.dataset.id = r.id;

      tr.appendChild(makeCell(r.id, true));
      tr.appendChild(makeCell(r.domain));
      tr.appendChild(makeCell("DR " + r.dr));

      const statusTd = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "tag " + (r.status === "Blocked PBN" ? "tag-risk" : "tag-safe");
      badge.textContent = r.status;
      statusTd.appendChild(badge);
      tr.appendChild(statusTd);

      const priceTd = document.createElement("td");
      priceTd.appendChild(document.createTextNode(`$${r.ask} → `));
      const finalStrong = document.createElement("strong");
      finalStrong.textContent = `$${r.final}`;
      priceTd.appendChild(finalStrong);
      tr.appendChild(priceTd);

      tr.appendChild(makeCell(r.date));

      tr.addEventListener("click", () => {
        if (!modal) return;
        const dmTitle = document.getElementById("dmTitle");
        const dmEmail = document.getElementById("dmEmail");
        const dmPrice = document.getElementById("dmPrice");
        const dmStatus = document.getElementById("dmStatus");
        if (dmTitle) dmTitle.textContent = `${r.id} · ${r.domain}`;
        if (dmEmail) dmEmail.textContent = r.email;
        if (dmPrice) dmPrice.textContent = `$${r.ask} ask → $${r.final} negotiated`;
        if (dmStatus) {
          dmStatus.textContent = r.status;
          dmStatus.className = "tag " + (r.status === "Blocked PBN" ? "tag-risk" : "tag-safe");
        }
        modal.classList.add("open");
      });

      tbody.appendChild(tr);
    });
  }

  document.querySelectorAll("[data-filter]").forEach((b) => {
    b.addEventListener("click", () => render(b.dataset.filter));
  });

  const dmClose = document.getElementById("dmClose");
  if (dmClose && modal) {
    dmClose.addEventListener("click", () => modal.classList.remove("open"));
  }

  render("All");
})();
