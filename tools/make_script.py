#!/usr/bin/env python3
"""Builds apps-script/Code.gs from items.js (the starting catalogue and the stage list).
After the first deploy the live catalogue is edited inside the app, so items.js only matters for
the very first load. Run this again after editing items.js, then paste the new Code.gs into Apps Script."""
import json, re, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "items.js").read_text(encoding="utf-8")

def block(name):
    m = re.search(r"const\s+%s\s*=\s*\[(.*?)\n\];" % name, src, re.S)
    if not m:
        raise SystemExit("Could not find %s in items.js" % name)
    return m.group(1)

pair = re.compile(r'(\w+):\s*("(?:[^"\\]|\\.)*"|-?\d+)')

def objects(text):
    out = []
    for obj in re.findall(r"\{[^{}]*\}", text):
        d = {}
        for k, v in pair.findall(obj):
            d[k] = json.loads(v)
        out.append(d)
    return out

phases = [{"id": p["id"], "label": p["label"], "blurb": p.get("blurb", "")} for p in objects(block("PHASES"))]
catalog = []
for it in objects(block("ITEMS")):
    catalog.append({k: it.get(k, "") for k in ("id", "name", "phase", "qty", "price", "need", "note", "q")})
ids = [c["id"] for c in catalog]
if not catalog or len(ids) != len(set(ids)):
    raise SystemExit("items.js has no items or has duplicate ids")
known = {p["id"] for p in phases}
bad = [c["id"] for c in catalog if c["phase"] not in known]
if bad:
    raise SystemExit("Unknown stage for: %s" % ", ".join(bad))

tpl = (root / "tools" / "Code.template.gs").read_text(encoding="utf-8")
out = tpl.replace("/*CATALOG*/[]", json.dumps(catalog, indent=1, ensure_ascii=False))
out = out.replace("/*PHASES*/[]", json.dumps(phases, indent=1, ensure_ascii=False))
(root / "apps-script" / "Code.gs").write_text(out, encoding="utf-8")
print("Wrote apps-script/Code.gs with %d items and %d stages, %d gifts in total"
      % (len(catalog), len(phases), sum(c["qty"] for c in catalog)))
