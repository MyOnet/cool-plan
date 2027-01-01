const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const state = { home: null, near: null, picked: [] };
let hits = [], active = -1, timer, request = 0;

/* Address search (swisstopo) */
async function search(text) {
  const id = ++request;
  try {
    const r = await fetch("https://api3.geo.admin.ch/rest/services/api/SearchServer?type=locations&origins=address&sr=4326&limit=30&searchText=" + encodeURIComponent(text));
    if (!r.ok) throw 0;
    const d = await r.json();
    if (id !== request) return null;
    return d.results.map(x => x.attrs)
      .map(a => ({ a: a.lat, o: a.lon, canton: a.detail.trim().slice(-2), label: a.label.replace(/<[^>]+>/g, "").replace(" #", "").trim() }))
      .filter((h, i, all) => all.findIndex(x => x.label === h.label) === i).slice(0, 6);
  } catch { if (id === request) $("status").textContent = "Address search is not reachable. Check your internet connection and type again."; return null; }
}
function showHits() {
  $("hits").innerHTML = hits.map((h, i) => `<li role="option" id="hit${i}" aria-selected="${i === active}">${esc(h.label)}</li>`).join("");
  $("hits").hidden = !hits.length; $("address").setAttribute("aria-expanded", !!hits.length);
  active >= 0 ? $("address").setAttribute("aria-activedescendant", "hit" + active) : $("address").removeAttribute("aria-activedescendant");
}
// Load only the data files around the address. Script tags also work when the page is opened from disk.
const loadCell = key => CELLS[key] || !CELL_KEYS.has(key) ? Promise.resolve() : new Promise((ok, no) => {
  const s = document.createElement("script"); s.src = `data/${key}.js`; s.onload = ok; s.onerror = no; document.head.append(s);
});
async function choose(h) {
  const id = ++request; clearTimeout(timer); $("address").value = h.label; hits = []; active = -1; showHits(); $("status").textContent = "";
  const keys = cellKeys(h);
  try { await Promise.all(keys.map(loadCell)); } catch { $("status").textContent = "The places could not be loaded. Choose the address again."; return; }
  if (id !== request) return;
  state.home = h; state.places = keys.flatMap(k => CELLS[k] || []); refresh(); forecast(h, id);
}
async function forecast(h, id) {
  const box = $("forecast"); box.hidden = true;
  try {
    const d = (await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${h.a.toFixed(2)}&longitude=${h.o.toFixed(2)}&daily=temperature_2m_max&timezone=Europe%2FZurich&forecast_days=7`)).json()).daily;
    if (id !== request) return;
    const hot = d.time.filter((_, i) => d.temperature_2m_max[i] >= 30), max = Math.round(Math.max(...d.temperature_2m_max));
    const day = t => new Date(t + "T12:00").toLocaleDateString("en-GB", { weekday: "long" });
    box.className = "forecast" + (hot.length ? " hot" : "");
    box.textContent = hot.length ? `Hot days ahead: ${hot.map(day).join(", ")}, up to ${max} degrees. Plan your calls now.` : `No day over 30 degrees in the next week (highest: ${max}). A good time to prepare.`;
    box.hidden = false;
  } catch { /* the plan works without a forecast */ }
}
$("address").addEventListener("input", e => {
  clearTimeout(timer); request++; const v = e.target.value.trim(); state.home = null; $("forecast").hidden = true; refresh(); hits = []; active = -1; showHits(); $("status").textContent = "";
  if (v.length < 4) return;
  timer = setTimeout(async () => { const r = await search(v); if (!r) return; hits = r; active = -1; showHits(); $("status").textContent = r.length ? "" : "No address found. Add the town, for example “Bahnhofstrasse 1 Chur”."; }, 250);
});
$("address").addEventListener("keydown", e => {
  if (!hits.length) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); active = (active + (e.key === "ArrowDown" ? 1 : hits.length)) % hits.length; if (active < 0) active = 0; showHits(); }
  if (e.key === "Enter") { e.preventDefault(); choose(hits[Math.max(0, active)]); }
  if (e.key === "Escape") { hits = []; active = -1; showHits(); }
});
$("hits").addEventListener("mousedown", e => { const li = e.target.closest("li"); if (li) { e.preventDefault(); choose(hits[+li.id.slice(3)]); } });

/* Places */
const key = p => p.k + p.a + p.o;
function refresh() {
  const t = TEXT.en;
  if (!state.home) { state.near = null; state.picked = []; $("places").innerHTML = '<p class="empty">Enter the address first.</p>'; return draw(); }
  state.near = nearby(state.places, state.home, +$("walk").value);
  state.picked = suggest(state.near).map(key);
  const row = p => `<label class="place"><input type="checkbox" value="${esc(key(p))}" ${state.picked.includes(key(p)) ? "checked" : ""}><i class="mag" aria-hidden="true"></i><span><b>${esc(p.n || t.water)}</b><small>${p.k === "water" ? "" : t.kinds[p.k] + ", "}${t.walk(p.min)}${p.w === "yes" ? ", wheelchair access" : p.w === "no" ? ", no wheelchair access" : ""}</small>${p.h ? `<small>Hours listed: ${esc(p.h)}</small>` : ""}</span></label>`;
  const block = (title, list, none) => `<h3>${title}</h3>` + (list.length ? list.map(row).join("") : `<p class="hint">${none}</p>`);
  $("places").innerHTML = block("Cool places", state.near.cool, "Nothing found within this walk. Try a longer one, or agree on a neighbour’s cool room.") + block("Drinking fountains", state.near.water, "No fountain found within this walk.");
  draw();
}
$("places").addEventListener("change", e => {
  const all = [...state.near.cool, ...state.near.water], find = k => all.find(p => key(p) === k), v = e.target.value;
  if (!e.target.checked) state.picked = state.picked.filter(k => k !== v);
  else {
    const water = find(v).k === "water", same = state.picked.filter(k => (find(k).k === "water") === water);
    if (same.length >= (water ? 2 : 3)) { const drop = same[same.length - 1]; state.picked = state.picked.filter(k => k !== drop); document.querySelector(`#places input[value="${CSS.escape(drop)}"]`).checked = false; }
    state.picked.push(v);
  }
  draw();
});

/* The sheet */
// Only the cool places get a number. Fountains show a drop, so there is less to read on the map.
const DROP = '<svg viewBox="0 0 20 24" width="15" height="18" aria-hidden="true"><path d="M10 1C10 1 2 11 2 16a8 7 0 0 0 16 0C18 11 10 1 10 1Z" fill="#fff"/></svg>';
function mapHtml(list, t) {
  const W = 346, H = 356, v = fit([state.home, ...list], W, H); let s = "";
  for (let x = Math.floor(v.x / 256); x * 256 < v.x + W; x++) for (let y = Math.floor(v.y / 256); y * 256 < v.y + H; y++)
    s += `<img alt="" src="https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/${v.z}/${x}/${y}.jpeg" style="left:${x * 256 - v.x}px;top:${y * 256 - v.y}px">`;
  const at = spread([state.home, ...list].map(p => { const q = project(p.a, p.o, v.z); return { x: q.x - v.x, y: q.y - v.y }; }));
  const pin = (q, cls, txt) => `<i class="pin ${cls}" style="left:${q.x}px;top:${q.y}px">${txt}</i>`;
  return `<div class="map">${s}${list.map((p, i) => pin(at[i + 1], p.k === "water" ? "water" : "", p.k === "water" ? DROP : i + 1)).join("")}${pin(at[0], "home", t.home)}</div>`;
}
function draw() {
  const lang = document.querySelector("[name=lang]:checked").value, t = TEXT[lang], sheet = $("sheet"), caller = $("caller");
  $("sunday").hidden = true; caller.hidden = !state.home || !$("two").checked; progress(); resize();
  sheet.lang = lang; $("print").disabled = !state.home;
  if (!state.home) { sheet.innerHTML = '<div class="blank" lang="en">The sheet appears here as soon as you enter an address.</div>'; return; }
  const list = [...state.near.cool, ...state.near.water].filter(p => state.picked.includes(key(p)));
  const cool = list.filter(p => p.k !== "water" && p.k !== "park");
  if (!cool.some(p => openSunday(p.h))) {
    $("sunday").textContent = cool.length ? "None of the chosen indoor places is listed as open on Sunday. Check the church times, or agree on a cool room at a neighbour’s or with you." : "No indoor place is chosen. Shade alone may not be enough on very hot days: agree on a cool room at a neighbour’s or with you.";
    $("sunday").hidden = false;
  }
  // Numbers of the indoor places that are listed as open on Sunday, as printed on the sheet.
  const openNo = list.filter(p => p.k !== "water").flatMap((p, i) => p.k !== "park" && openSunday(p.h) ? [i + 1] : []);
  const staffed = $("staffed").checked; $("staffBox").hidden = !staffed;
  const val = i => $(i).value.trim(), zh = state.home.canton === "zh" && !val("doc");
  const help = staffed ? `<div><span>${t.staff}</span><strong>${esc(val("staff")) || "&nbsp;"}</strong></div>` : `<div><span>${zh ? t.zh : t.doctor}</span><strong>${zh ? "0800 33 66 55" : esc(val("doc")) || "&nbsp;"}</strong></div>`;
  const contact = (n, p, extra) => n || p ? `<div><span>${esc(n || t.fam)}${extra ? " " + extra : ""}</span><strong>${esc(p) || "&nbsp;"}</strong></div>` : "";
  sheet.innerHTML = `<header><h2>${esc(t.title($("name").value.trim()))}</h2><p>${t.when}</p></header>
  <div class="rules">${t.rules.map(([h, l], i) => [h, i === 1 && $("aircon").checked ? [t.ac, ...l] : l]).map(([h, l]) => `<div><h3>${h}</h3><ul>${l.map(x => `<li>${x === "@drink" ? ($("heart").checked ? t.drinkDoc : t.drink) : x}</li>`).join("")}</ul></div>`).join("")}</div>
  <div class="where"><div class="goto"><h3>${t.where}</h3>${list.some(p => p.k !== "water") ? "" : `<p style="margin:0">${t.none}</p><div class="lines" style="margin-bottom:16px"></div>`}<ol>${list.filter(p => p.k !== "water").map((p, i) => `<li><i class="pin">${i + 1}</i><div><b>${esc(p.n)}</b><span>${[t.kinds[p.k], t.walk(p.min)].join(", ")}</span><span class="todo">${t.todo[p.k]}</span>${p.s ? `<span>${esc(p.s)}</span>` : ""}${hours(p.h, lang) ? `<span>${t.open}: ${esc(hours(p.h, lang))}</span>` : ""}</div></li>`).join("")}${list.some(p => p.k === "water") ? `<li><i class="pin water">${DROP}</i><div><b>${t.water}</b><span>${list.filter(p => p.k === "water").map(p => t.walk(p.min)).join(", ")}</span></div></li>` : ""}</ol></div>${mapHtml(list, t)}</div>
  <p class="sunplan"><b>${t.sunday}:</b> ${esc(val("sundayPlan")) || (openNo.length ? t.sundayGo(openNo) : '<i class="fill"></i>')}</p>
  <div class="alarm"><h3>${t.alarm}</h3><p>${staffed ? t.actStaff : t.act}</p><p><b>${t.worse}</b></p></div>
  <div class="phones"><div><span>${t.emergency}</span><strong class="big">144</strong></div>${help}${contact($("c1").value.trim(), $("p1").value.trim(), $("time").value ? t.daily($("time").value) : "")}${contact($("c2").value.trim(), $("p2").value.trim(), "")}</div>
  <p class="src">${t.src}</p>`;
  // Number the magnets in the form exactly like the pins on the map.
  document.querySelectorAll("#places input").forEach(i => { const n = list.filter(p => p.k !== "water").findIndex(p => key(p) === i.value) + 1; i.nextElementSibling.innerHTML = !i.checked ? "" : n || DROP; });
  shrink(sheet);
  if (caller.hidden) return;
  const c = t.call, heart = $("heart").checked;
  // With a heart or kidney condition the page must not push extra water or salty broth.
  const advice = c.q.map(([, x], i) => heart && i === 0 ? t.drinkDoc : heart && i === 3 ? x.replace(/,[^,]*$/, ".") : x);
  const boxes = '<i class="box"></i>'.repeat(7); caller.lang = lang;
  caller.innerHTML = `<header><h2>${esc(c.title(val("name")))}</h2><p>${esc(c.when(val("time")))}</p></header>
  <div class="cq"><b class="num" style="text-align:left">${c.ask}</b>${[1, 2, 3, 4, 5, 6, 7].map(i => `<i class="box num" style="font-style:normal">${i}</i>`).join("")}${c.q.map(([q], i) => `<div><b>${q}</b><span>${advice[i]}</span></div>${boxes}`).join("")}</div>
  <div class="alarm"><h3>${c.listen}</h3><p><b>${c.red}</b></p></div>
  <p class="nobody">${staffed ? t.noStaff : esc(c.no(val("c2")))}</p>
  <div class="phones"><div><span>${t.emergency}</span><strong class="big">144</strong></div>${help}${contact(val("c2"), val("p2"), "")}</div>
  <p class="src">${c.src}</p>`;
  shrink(caller);
}
// Make the text slightly smaller until the page fits on A4.
function shrink(page) { for (let f = 1; f >= 0.78; f -= 0.02) { page.style.setProperty("--f", f); if (page.scrollHeight <= page.clientHeight) break; } }
// Four things make a plan: a name, an address, a cool place, a phone number. The page cools down with each one.
function progress() {
  const done = [$("name").value.trim(), state.home, state.picked.some(k => !k.startsWith("water")), $("p1").value.trim()].filter(Boolean).length;
  document.documentElement.style.setProperty("--cool", done / 4);
  document.querySelectorAll(".gauge i").forEach((d, i) => d.classList.toggle("on", i < done));
  $("temp").textContent = ["34° and no plan", "A start", "Getting cooler", "Almost there", "Ready for 34°"][done];
}
function show(page) {
  for (const id of ["sheet", "caller"]) $(id).classList.toggle("front", id === page);
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.page === page));
}
$("tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(b.dataset.page); });
function resize() {
  if ($("caller").hidden) show("sheet");
  $("tabs").hidden = $("caller").hidden; $("tabs").style.display = $("caller").hidden ? "none" : "";
  const box = $("scale"), k = Math.min(box.parentElement.clientWidth - parseFloat(getComputedStyle(box.parentElement).paddingLeft) - parseFloat(getComputedStyle(box.parentElement).paddingRight), 794) / 794;
  const fit = matchMedia("(min-width:1021px)").matches ? Math.min(k, Math.max(0.5, (innerHeight - 325) / 1122)) : k;
  box.style.width = "794px"; box.style.transform = `scale(${fit})`; box.style.height = 1122 * fit + "px"; box.style.marginLeft = (k - fit) * 794 / 2 + "px"; box.style.marginRight = "-794px";
}
addEventListener("resize", resize);
$("walk").addEventListener("input", e => { $("walkOut").textContent = e.target.value + " minutes"; refresh(); });
["name", "c1", "p1", "c2", "p2", "time", "heart", "doc", "two", "staffed", "staff", "aircon", "sundayPlan"].forEach(i => $(i).addEventListener("input", draw));
document.querySelectorAll("[name=lang]").forEach(r => r.addEventListener("change", draw));
$("form").addEventListener("submit", e => e.preventDefault());
$("print").addEventListener("click", async () => { await Promise.allSettled([...document.querySelectorAll(".map img")].map(i => i.decode())); print(); });
function example() {
  // Made-up person and phone numbers; the address is near a public library.
  $("name").value = "Grandma Rosa"; $("c1").value = "Lena"; $("p1").value = "079 000 00 00"; $("c2").value = "Mr Keller, 2nd floor"; $("p2").value = "044 000 00 00"; $("sundayPlan").value = "Lunch at Lena’s, she picks you up";
  choose({ a: 47.3895, o: 8.4862, canton: "zh", label: "Altstetten, Zurich, example location" });
}
$("example").addEventListener("click", () => { clear(); example(); });
function clear() {
  request++; clearTimeout(timer); $("form").reset(); $("walkOut").textContent = "10 minutes"; $("status").textContent = ""; $("forecast").hidden = true;
  hits = []; active = -1; showHits(); state.home = null; show("sheet"); refresh();
}
$("own").addEventListener("click", () => { clear(); $("name").focus({ preventScroll: true }); document.querySelector(".step").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); });
draw();
// Visitors first see the heat, then a finished example.
setTimeout(() => { if (!state.home && !$("name").value && !$("address").value) example(); }, 700);
