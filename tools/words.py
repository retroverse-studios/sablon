"""Makes src/core/words.json from the cartridge's words and its book's, in ../sablon-2600, and words/houses.txt here: python3 tools/words.py"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, "../sablon-2600/site/report/data.js")).read(); d = json.loads(s[s.index("{"):].rstrip().rstrip(";"))
out = {"figures": [{"name": n, "latin": l, "means": m, "good": g} for n, l, m, g in zip(d["names"], d["latin"], d["means"], d["good"], strict=True)], "says": d["says"], "answers": d["answers"]}
assert len(out["figures"]) == 16
number = lambda t: sum((c == "1") << (3 - i) for i, c in enumerate(t))    # 1121 is the rows of a figure, from the top
parts = lambda path: [p.strip().split("\n") for p in re.split(r"^# (?=\d)", open(os.path.join(ROOT, path)).read(), flags=re.M)[1:]]
for head, *lines in parts("../sablon-2600/book/figures.txt"):
    say = dict(l.split(": ", 1) for l in lines if l.strip()); q, a = say["asked"].split(" | ")
    out["figures"][number(head)] |= {"is": say["is"], "for": say["good"], "not": say["bad"], "asked": q, "told": a}
assert all("told" in f for f in out["figures"])
out["houses"] = []
for i, (head, *lines) in enumerate(parts("words/houses.txt")):
    n, name, about, *note = head.split(" | "); say = {number(l[:4]): l[6:] for l in lines if l.strip()}
    assert int(n) == i + 1 and sorted(say) == list(range(16)), head
    out["houses"].append({"name": name, "about": about, "note": note[0] if note else "", "says": [say[k] for k in range(16)]})
assert len(out["houses"]) == 12
json.dump(out, open(os.path.join(ROOT, "src/core/words.json"), "w"), ensure_ascii=False, indent=1); print("16 figures and 12 houses")
