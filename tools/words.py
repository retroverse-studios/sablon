"""Makes src/core/words.json from the cartridge's own words, in ../sablon-2600: python3 tools/words.py"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, "../sablon-2600/site/report/data.js")).read(); d = json.loads(s[s.index("{"):].rstrip().rstrip(";"))
out = {"figures": [{"name": n, "latin": l, "means": m, "good": g} for n, l, m, g in zip(d["names"], d["latin"], d["means"], d["good"], strict=True)], "says": d["says"], "answers": d["answers"]}
assert len(out["figures"]) == 16
json.dump(out, open(os.path.join(ROOT, "src/core/words.json"), "w"), ensure_ascii=False, indent=1); print("16 figures")
