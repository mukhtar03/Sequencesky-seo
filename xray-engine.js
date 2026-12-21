window.parseSellerCSV = function (csvText) {
  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].toLowerCase().split(",").map((h) => h.trim());
  const idx = (keys) => headers.findIndex((h) => keys.some((k) => h.includes(k)));
  const dIdx = idx(["domain", "site", "url"]);
  const drIdx = idx(["dr", "da", "authority"]);
  const trIdx = idx(["traffic", "visits"]);
  const prIdx = idx(["price", "rate", "cost"]);

  return lines.slice(1).map((line) => {
    const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    const domain = (cols[dIdx >= 0 ? dIdx : 0] || "unknown.com").replace(/^https?:\/\//, "");
    const dr = parseInt(cols[drIdx >= 0 ? drIdx : 1], 10) || 25;
    const traffic = parseInt((cols[trIdx >= 0 ? trIdx : 2] || "0").replace(/[^0-9]/g, ""), 10) || 0;
    const ask = parseInt((cols[prIdx >= 0 ? prIdx : 3] || "0").replace(/[^0-9]/g, ""), 10) || 120;

    let risk = 15;
    if (dr >= 50 && traffic < 500) risk += 55;
    if (dr >= 35 && traffic < 150) risk += 25;
    if (ask > 180 && traffic < 1000) risk += 15;

    const estFair = Math.max(35, Math.round(ask * (risk >= 50 ? 0.35 : 0.6)));
    return { domain, dr, traffic, ask, estFair, risk: Math.min(risk, 98), flagged: risk >= 50 };
  });
};
