// SequenceSky SEO — Live Dashboard Table & Filters (Replaces dashboard.js)
// Loads real saved publishers from Supabase when signed in, or shows local preview rows.

(function () {
  const sampleRows = [
    { id: "#GP-19254", domain: "real-saas-journal.io", dr: 62, ask: 150, final: 90, status: "Approved", email: "editor@real-saas-journal.io", date: "Dec 19", source: "Sample" },
    { id: "#GP-19253", domain: "techfounder.co", dr: 54, ask: 180, final: 75, status: "Negotiating", email: "partners@techfounder.co", date: "Dec 18", source: "Sample" },
    { id: "#GP-19252", domain: "aiworkflows.dev", dr: 48, ask: 110, final: 55, status: "Live", email: "hello@aiworkflows.dev", date: "Dec 16", source: "Sample" },
    { id: "#GP-19251", domain: "random-coupon-pbn.net", dr: 51, ask: 190, final: 0, status: "Blocked PBN", email: "reseller@mail.net", date: "Dec 15", source: "Sample" },
    { id: "#GP-19250", domain: "growthmetrics.io", dr: 67, ask: 240, final: 120, status: "Approved", email: "editorial@growthmetrics.io", date: "Dec 14", source: "Sample" }
  ];

  let rows = sampleRows.slice();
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

    if (!list.length) {
      const emptyTr = document.createElement("tr");
      const emptyTd = document.createElement("td");
      emptyTd.colSpan = 6;
      emptyTd.textContent = `No records found for "${filter}".`;
      emptyTd.style.color = "var(--muted)";
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
      return;
    }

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
        if (dmPrice) dmPrice.textContent = `$${r.ask} ask → $${r.final} fair/final`;
        if (dmStatus) {
          dmStatus.textContent = r.status;
          dmStatus.className = "tag " + (r.status === "Blocked PBN" ? "tag-risk" : "tag-safe");
        }
        modal.classList.add("open");
      });

      tbody.appendChild(tr);
    });
  }

  async function loadFromSupabase() {
    const auth = window.SequenceSkyAuth;
    if (!auth || !auth.isConfigured() || !auth.isSignedIn()) return;
    try {
      const res = await fetch(
        `${auth.getBase()}/rest/v1/publishers?select=id,domain,dr,ask_price,fair_price,status,risk_reason,created_at&order=created_at.desc&limit=50`,
        { method: "GET", headers: auth.getHeaders(true) }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data) || !data.length) return;

      rows = data.map((p, idx) => ({
        id: `#DB-${String(data.length - idx).padStart(3, "0")}`,
        domain: p.domain,
        dr: p.dr ?? 0,
        ask: p.ask_price ?? 0,
        final: p.fair_price ?? 0,
        status: p.status || "Shortlisted",
        email: p.risk_reason || "Saved from CSV X-Ray",
        date: p.created_at ? new Date(p.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Today",
        source: "Supabase"
      }));
      render("All");
    } catch {
      // Keep local preview rows if offline
    }
  }

  document.querySelectorAll("[data-filter]").forEach((b) => {
    b.addEventListener("click", () => render(b.dataset.filter));
  });

  const dmClose = document.getElementById("dmClose");
  if (dmClose && modal) {
    dmClose.addEventListener("click", () => modal.classList.remove("open"));
  }

  render("All");
  loadFromSupabase();
})();
