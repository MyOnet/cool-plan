// Pure functions: distances, choosing places, text. Tested in test.js.
const WALK_M_PER_MIN = 50;   // about 3 km/h, a slow walking pace
const DETOUR = 1.3;          // streets are longer than a straight line

function metres(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const x = (b.o - a.o) * r * Math.cos((a.a + b.a) / 2 * r), y = (b.a - a.a) * r;
  return Math.hypot(x, y) * R;
}
const minutes = m => Math.max(1, Math.ceil(m * DETOUR / WALK_M_PER_MIN));

// Leave out open lawns, playgrounds and rooms that are not clearly a church building.
const CHURCH = /kirche|münster|dom\b|kathedrale|[ée]glise|cath[ée]drale|temple|basili|chiesa|cattedrale|^st\.? |^sankt|^saint|^san |^santa |^notre/i;
function usable(p) {
  if (p.k === "park") return !/wiese|platz|promenade|hunde|skate|giochi|^place |plaine/i.test(p.n);
  if (p.k === "church") return CHURCH.test(p.n) && !/gemeindehaus|freikirche|bahnhof|zentrum|centre|centro|salle|pfarrei/i.test(p.n);
  return true;
}
function nearby(places, home, maxMin) {
  const all = places.filter(usable).map(p => ({ ...p, min: minutes(metres(home, p)) }))
    .filter(p => p.min <= maxMin).sort((x, y) => x.min - y.min);
  return { cool: all.filter(p => p.k !== "water").slice(0, 8), water: all.filter(p => p.k === "water").slice(0, 4) };
}
// Suggest indoor places first: shade alone may not be enough on very hot days.
function suggest(near) {
  const inside = near.cool.filter(p => p.k !== "park"), park = near.cool.filter(p => p.k === "park");
  // Skip a place right next to one of the same kind, so the plan offers real alternatives.
  const pick = (list, n) => list.reduce((got, p) => got.length < n && got.every(g => g.k !== p.k || metres(g, p) > 150) ? [...got, p] : got, []);
  return [...pick([...inside.slice(0, 2), ...park, ...inside.slice(2)], 3), ...pick(near.water, 2)];
}
// Push map pins apart so that no number hides another. The first point (home) stays put.
function spread(pts, gap = 35) {
  const q = pts.map(p => ({ ...p }));
  for (let r = 0; r < 200; r++) for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) {
    let dx = q[j].x - q[i].x, dy = q[j].y - q[i].y, d = Math.hypot(dx, dy), need = i === 0 ? gap + 13 : gap;
    if (d >= need) continue;
    if (d < 0.01) { dx = 0; dy = 1; d = 1; }
    const s = (need - d) / (i === 0 ? 1 : 2);
    q[j].x += dx / d * s; q[j].y += dy / d * s;
    if (i) { q[i].x -= dx / d * s; q[i].y -= dy / d * s; }
  }
  return q;
}
// OpenStreetMap opening hours -> short text. Returns "" when the rule is too complicated to print safely.
const DAYS = { de: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"], fr: ["lu", "ma", "me", "je", "ve", "sa", "di"], it: ["lu", "ma", "me", "gio", "ve", "sa", "do"] };
function hours(h, lang) {
  if (h === "24/7") return "24/7";
  if (!h || h.length > 70 || /[\[\]"]|week|sunrise|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/.test(h)) return "";
  const en = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const text = h.split(";").map(s => s.trim()).filter(s => s && !/off|closed|PH/.test(s)).join(", ")
    .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, d => (DAYS[lang] || en)[en.indexOf(d)]).replace(/,(?=\S)/g, ", ").replace(/:00/g, "").replace(/-/g, "–");
  return text.length > 48 ? "" : text;
}
function project(lat, lon, z) {
  const n = 256 * 2 ** z, s = Math.sin(lat * Math.PI / 180);
  return { x: (lon + 180) / 360 * n, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n };
}
// Largest zoom at which every point fits, plus the map centre.
function fit(points, w, h, pad = 28) {
  for (let z = 17; z >= 12; z--) {
    const q = points.map(p => project(p.a, p.o, z)), xs = q.map(p => p.x), ys = q.map(p => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    if ((x1 - x0 <= w - 2 * pad && y1 - y0 <= h - 2 * pad) || z === 12) return { z, x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2 };
  }
}
// Is a place open on Sunday? true, false, or null when we cannot tell.
function openSunday(h) {
  if (!h) return null;
  if (h === "24/7") return true;
  const D = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]; let open = false;
  for (const s of h.split(";").map(x => x.trim()).filter(Boolean)) {
    const head = s.split(/\s+(?=\d|off|closed)/)[0];
    if (/[\["]|week|[A-Z][a-z]{2}\b/.test(s)) return null;
    const days = /^\d/.test(s) ? D : head.split(",").flatMap(r => { const [a, b] = r.trim().split("-").map(x => D.indexOf(x)); return a < 0 ? [] : b === undefined ? [D[a]] : b >= a ? D.slice(a, b + 1) : [...D.slice(a), ...D.slice(0, b + 1)]; });
    if (days.includes("Su")) open = !/off|closed/.test(s);
  }
  return open;
}
// Which 0.1 degree data files are needed around a point (25 minutes on foot is about 1 km).
function cellKeys(home, pad = 0.02) {
  const keys = new Set();
  for (const a of [home.a - pad, home.a + pad]) for (const o of [home.o - pad, home.o + pad]) keys.add(Math.floor(a * 10) + "_" + Math.floor(o * 10));
  return [...keys];
}
if (typeof module !== "undefined") module.exports = { metres, minutes, usable, nearby, suggest, spread, hours, openSunday, cellKeys, project, fit };
