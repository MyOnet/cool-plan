const assert = require("node:assert"), fs = require("fs"), P = require("./plan.js");
const TEXT = require("./text.js");
const CELLS = new Function(fs.readFileSync("data/index.js", "utf8") + fs.readdirSync("data").filter(f => f !== "index.js").map(f => fs.readFileSync("data/" + f, "utf8")).join("") + ";return CELLS")();
const around = h => P.cellKeys(h).flatMap(k => CELLS[k] || []);
const home = { a: 47.3895, o: 8.4862 };
assert(Math.abs(P.metres({ a: 47, o: 8 }, { a: 47.01, o: 8 }) - 1112) < 2);          // 0.01 degrees north is about 1112 m
assert.equal(P.minutes(0), 1); assert.equal(P.minutes(500), 13);                     // 500 m * 1.3 / 50
assert(!P.usable({ k: "park", n: "Blatterwiese" }) && P.usable({ k: "church", n: "Liebfrauenkirche" }));
const n = P.nearby(around(home), home, 10);
assert(n.cool.every(p => p.min <= 10 && p.k !== "water") && n.water.every(p => p.k === "water"));
assert(P.suggest(n).length <= 5);
const v = P.fit([home, ...P.suggest(n)], 346, 356);
for (const p of P.suggest(n)) { const q = P.project(p.a, p.o, v.z); assert(q.x - v.x >= 0 && q.x - v.x <= 346 && q.y - v.y >= 0 && q.y - v.y <= 356); }
const sp = P.spread([{ x: 9, y: 9 }, { x: 50, y: 50 }, { x: 50, y: 50 }, { x: 52, y: 50 }]);
for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert(Math.hypot(sp[i].x - sp[j].x, sp[i].y - sp[j].y) > 34);
assert.equal(P.hours("Mo-Fr 12:00-19:00; Sa 10:00-14:00; Su,PH off", "de"), "Mo–Fr 12–19, Sa 10–14");
assert.equal(P.hours("Jan-Mar: Mo 10:00-12:00", "de"), "");
assert.equal(P.hours("Tu-Su 10:00-17:00", "fr"), "ma–di 10–17");
assert.equal(P.openSunday("Mo-Fr 12:00-19:00; Su,PH off"), false); assert.equal(P.openSunday("Tu-Su 10:00-17:00"), true);
assert.equal(P.openSunday("08:00-18:00"), true); assert.equal(P.openSunday("Jan-Mar: Mo 10:00-12:00"), null); assert.equal(P.openSunday(""), null);
// every language has the same structure
const shape = o => typeof o === "object" ? JSON.stringify(Object.keys(o).sort().map(k => [k, shape(o[k])])) : typeof o;
for (const l of ["fr", "it", "en"]) assert.equal(shape(TEXT[l]), shape(TEXT.de));
const f = Object.values(CELLS).flat().filter(p => p.k === "water").filter((_, i) => i % 15 === 0);
const inside = f.filter(x => P.nearby(around(x), x, 15).cool.some(p => p.k !== "park")).length;
console.log(`all tests passed; ${Math.round(100 * inside / f.length)}% of ${f.length} sampled fountains in Switzerland have an indoor place within 15 min`);
