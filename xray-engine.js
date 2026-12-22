// SequenceSky SEO — Single-File CSV X-Ray Engine (Replaces xray-engine.js)
// Cleans domains, removes duplicates, handles quoted CSVs safely, and explains every risk score.

(function () {
  function splitCsvLine(line) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
        else { inQuotes = !inQuotes; }
      } else if (ch === "," && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function cleanDomain(raw) {
    if (!raw) return "";
    return String(raw)
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split(/[/?#]/)[0];
  }

  window.parseSellerCSV = function (csvText) {
    const lines = String(csvText || "")
      .trim()
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 2) return [];

    const seen = new Set();
    const results = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = splitCsvLine(lines[i]);
      const domain = cleanDomain(cols[0]);
      if (!domain || seen.has(domain)) continue;
      seen.add(domain);

      const dr = Math.min(100, Math.max(0, parseInt(cols[1], 10) || 0));
      const traffic = Math.max(0, parseInt((cols[2] || "0").replace(/[^0-9]/g, ""), 10) || 0);
      const ask = Math.max(0, parseInt((cols[3] || "0").replace(/[^0-9]/g, ""), 10) || 0);

      let risk = 10;
      const reasons = [];

      if (dr >= 50 && traffic < 500) {
        risk += 55;
        reasons.push("High DR with very low traffic");
      } else if (dr >= 35 && traffic < 150) {
        risk += 30;
        reasons.push("Moderate DR with minimal traffic");
      }

      if (traffic === 0) {
        risk += 15;
        reasons.push("No traffic reported");
      }

      const finalRisk = Math.min(98, risk);
      const flagged = finalRisk >= 50;
      const fair = ask > 0 ? Math.max(35, Math.round(ask * (flagged ? 0.35 : 0.6))) : 0;

      results.push({
        domain,
        dr,
        traffic,
        ask,
        fair,
        risk: finalRisk,
        flagged,
        reason: reasons.length ? reasons.join(" · ") : "Looks reasonable on supplied metrics"
      });
    }

    return results;
  };
})();
