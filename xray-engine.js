window.parseSellerCSV = function (csvText) {
  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  return lines.slice(1).map((line) => {
    const cols = line.split(",").map((c) => c.trim());
    const domain = (cols[0] || "unknown.com").replace(/^https?:\/\//, "");
    const dr = parseInt(cols[1], 10) || 25;
    const traffic = parseInt((cols[2] || "0").replace(/[^0-9]/g, ""), 10) || 0;
    const ask = parseInt((cols[3] || "0").replace(/[^0-9]/g, ""), 10) || 120;
    let risk = 14;
    if (dr >= 50 && traffic < 500) risk += 56;
    if (dr >= 35 && traffic < 150) risk += 22;
    const fair = Math.max(35, Math.round(ask * (risk >= 50 ? 0.35 : 0.6)));
    return { domain, dr, traffic, ask, fair, risk: Math.min(risk, 98), flagged: risk >= 50 };
  });
};
