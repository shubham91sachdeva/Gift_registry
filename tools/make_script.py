#!/usr/bin/env python3
"""Builds apps-script/Code.gs from items.js so the server knows each item's quantity.
Run this again after editing items.js, then paste the new Code.gs into Apps Script."""
import json, re, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "items.js").read_text(encoding="utf-8")
pat = re.compile(r'\{\s*id:\s*"([^"]+)",\s*name:\s*"((?:[^"\\]|\\.)*)".*?\bqty:\s*(\d+)', re.S)
catalog = {}
for m in pat.finditer(src):
    catalog[m.group(1)] = {"name": json.loads('"%s"' % m.group(2)), "qty": int(m.group(3))}
if not catalog:
    raise SystemExit("No items found in items.js")

template = (root / "tools" / "Code.template.gs").read_text(encoding="utf-8")
out = template.replace("/*CATALOG*/{}", json.dumps(catalog, indent=1, ensure_ascii=False))
(root / "apps-script" / "Code.gs").write_text(out, encoding="utf-8")
print("Wrote apps-script/Code.gs with %d items, %d gifts in total" % (len(catalog), sum(v["qty"] for v in catalog.values())))
