"""Download cool places and drinking fountains in Switzerland from OpenStreetMap.
Run: python3 scripts/fetch_places.py [saved.json]   -> writes data/*.js, one small file per 0.1 degree square"""
import collections, datetime, json, math, os, shutil, sys, urllib.parse, urllib.request

API = "https://overpass.osm.ch/api/interpreter"
QUERY = """[out:json][timeout:170];
area["ISO3166-1"="CH"]["admin_level"="2"]->.z;
(
  node["amenity"="drinking_water"](area.z);
  node["amenity"="fountain"]["drinking_water"="yes"](area.z);
  nwr["amenity"="library"]["name"](area.z);
  nwr["amenity"="place_of_worship"]["religion"="christian"]["name"](area.z);
  nwr["tourism"="museum"]["name"](area.z);
  nwr["leisure"="park"]["name"](area.z);
);
out center tags;"""

def kind(t):
    if t.get("amenity") == "drinking_water" or t.get("amenity") == "fountain": return "water"
    if t.get("amenity") == "library": return "library"
    if t.get("tourism") == "museum": return "museum"
    if t.get("amenity") == "place_of_worship": return "church"
    return "park"

if len(sys.argv) > 1:
    elements = json.load(open(sys.argv[1]))["elements"]
else:
    req = urllib.request.Request(API, data=urllib.parse.urlencode({"data": QUERY}).encode(), headers={"User-Agent": "cool-plan-hackathon/1.0"})
    elements = json.load(urllib.request.urlopen(req, timeout=200))["elements"]

cells, count = collections.defaultdict(list), collections.Counter()
for e in elements:
    t = e["tags"]; k = kind(t)
    if t.get("access") in ("private", "no", "customers") or (k == "water" and t.get("drinking_water") == "no"): continue
    c = e.get("center", e)
    p = {"k": k, "a": round(c["lat"], 5), "o": round(c["lon"], 5)}
    if t.get("name"): p["n"] = t["name"]
    if k != "water":
        if t.get("addr:street"): p["s"] = (t["addr:street"] + " " + t.get("addr:housenumber", "")).strip()
        if t.get("opening_hours"): p["h"] = t["opening_hours"]
    if t.get("wheelchair"): p["w"] = t["wheelchair"]
    cells[f"{math.floor(p['a'] * 10)}_{math.floor(p['o'] * 10)}"].append(p); count[k] += 1
shutil.rmtree("data", ignore_errors=True); os.makedirs("data")
for key, places in cells.items():
    with open(f"data/{key}.js", "w", encoding="utf-8") as f:
        f.write(f'CELLS["{key}"]=' + json.dumps(places, ensure_ascii=False, separators=(",", ":")) + ";\n")
with open("data/index.js", "w") as f:
    f.write("// Data: (c) OpenStreetMap contributors, ODbL\nconst CELLS={},DATA_DATE=" + json.dumps(datetime.date.today().isoformat()) + ",CELL_KEYS=new Set(" + json.dumps(sorted(cells)) + ");\n")
print(sum(count.values()), dict(count), len(cells), "files")
