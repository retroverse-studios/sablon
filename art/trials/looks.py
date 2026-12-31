"""Three looks for one reading, one above another: python3 art/trials/looks.py. Needs Chrome, Pillow, and ../sablon-2600 for the words.
The backgrounds were painted. The marks, the figures and the words are put on here."""
import json, os, random, subprocess, tempfile
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); CART = os.path.join(ROOT, "..", "sablon-2600")
s = open(os.path.join(CART, "site/report/data.js")).read(); D = json.loads(s[s.index("{"):].rstrip().rstrip(";")); W, H = 1344, 896
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
MARKS = [[7, 10, 9, 12], [8, 11, 6, 9], [10, 7, 7, 8], [9, 6, 11, 8]]           # what somebody poked: four rows for each of the first four figures


def chart():
    """All fifteen figures, as numbers with a bit for each row, the top one the highest, and 1 for one dot"""
    f = [sum((n & 1) << (3 - r) for r, n in enumerate(m)) for m in MARKS]
    f += [sum(((m >> (3 - r)) & 1) << (3 - k) for k, m in enumerate(f[:4])) for r in range(4)]
    for i in range(0, 14, 2): f.append(f[i] ^ f[i + 1])
    return f


F = chart(); RIGHT, LEFT, JUDGE = F[12:]; YOU = JUDGE ^ F[0]


def dots(n, x, y, gap, dot):
    """A figure, with its middle at x and its top row at y"""
    return "".join(dot(x + dx, y + r * gap) for r in range(4) for dx in ((0,) if (n >> (3 - r)) & 1 else (-gap * .62, gap * .62)))


def shield(x, y, wide, step, gap, dot, line):
    """The eight along the top from right to left, then four, two and one"""
    out, at = "", {}
    for level, first, count in ((0, 0, 8), (1, 8, 4), (2, 12, 2), (3, 14, 1)):
        for k in range(count): at[first + k] = (x + wide / 2 - (k + .5) * wide / count, y + level * step)
    for i in range(0, 14, 2):
        c = at[8 + i // 2]
        for j in (i, i + 1): out += line(at[j][0], at[j][1] + 3 * gap + 13, c[0], c[1] - 15)
    return out + "".join(dots(F[i], *at[i], gap, dot) for i in at)


def marks(x, y, wide, step, lean, hole, sum_, end):
    """The rows of the fourth figure, as somebody pokes them, from right to left, with the odd or even beside them"""
    rnd = random.Random(3); out = ""
    for r, n in enumerate(MARKS[3]):
        for k in range(n): out += hole(x + wide / 2 - k * wide / 11.5 + rnd.uniform(-9, 9) - lean * r, y + r * step + rnd.uniform(-7, 7), rnd)
        for dx in ((0,) if n & 1 else (-14, 14)): out += sum_(end - lean * r + dx, y + r * step)
    return out


glow = lambda x, y: f'<circle cx="{x:.0f}" cy="{y:.0f}" r="15" fill="url(#star)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="4.6" fill="#fffbe0"/>'
thread = lambda a, b, c, d: f'<path d="M{a:.0f} {b:.0f}L{c:.0f} {d:.0f}" stroke="#e8d8ff" stroke-width="2" stroke-opacity=".75" stroke-dasharray="2 6"/>'
ink = lambda x, y: f'<circle cx="{x:.0f}" cy="{y:.0f}" r="6.2" fill="#8d1f1a" stroke="#2a0d08" stroke-width="1.4"/>'
rule = lambda a, b, c, d: f'<path d="M{a:.0f} {b:.0f}V{(b + d) / 2:.0f}H{c:.0f}V{d:.0f}" stroke="#1f3f8f" stroke-width="2" fill="none"/>'
brass = lambda x, y: f'<circle cx="{x:.0f}" cy="{y:.0f}" r="6" fill="#ffd873" stroke="#3a2006" stroke-width="1.5"/>'
seam = lambda a, b, c, d: f'<path d="M{a:.0f} {b:.0f}L{c:.0f} {d:.0f}" stroke="#c89a52" stroke-width="1.5" stroke-opacity=".7"/>'
gold = lambda x, y: f'<circle cx="{x:.0f}" cy="{y:.0f}" r="8.5" fill="#fff0ae" stroke="#4a2708" stroke-width="2.4"/>'


def hole(x, y, rnd, flat=.62):
    r = rnd.uniform(12.5, 15); return f'<g transform="translate({x:.0f} {y:.0f}) scale(1 {flat})"><circle r="{r + 5:.1f}" cy="3" fill="#ffe6a0" opacity=".85"/><circle r="{r:.1f}" fill="#5b3310"/><circle r="{r * .74:.1f}" cy="{r * .22:.1f}" fill="#2c1605"/></g>'


def prick(x, y, rnd):
    r = rnd.uniform(8, 11); return f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{r:.1f}" ry="{r * rnd.uniform(.85, 1.1):.1f}" fill="#2b1c14"/>'


LOOKS = [
    ("night-2.png", ("#170d2b", "#f6ecd6", "#ffd873"), shield(672, 34, 1180, 124, 15, glow, thread) + marks(735, 668, 760, 56, 14, hole, gold, 1232)),
    ("tent-2.png", ("#1d0f10", "#f7ead2", "#ffc65a"), marks(745, 322, 440, 84, 0, lambda x, y, r: hole(x, y, r, .85), gold, 440)),
    ("page-2.png", ("#f6ead0", "#2b1c14", "#8d1f1a"), marks(440, 262, 330, 84, 0, prick, ink, 226) + shield(935, 215, 480, 122, 15, ink, rule)),
]


def page(k):
    bg, (paper, words, hot), drawn = LOOKS[k]; both = D["good"][RIGHT] + D["good"][LEFT]; w = 0 if both < 2 else 2 if both > 2 else 1
    inset = f'<svg class="in" viewBox="0 0 470 330">{shield(235, 14, 460, 84, 11, brass, seam)}</svg>' if k == 1 else ""
    parts = "".join(f'<h2>{place}: {D["names"][n]} <small>{D["latin"][n]}</small></h2><p>{D["says"][i][n]}</p>' for i, (place, n) in enumerate((("Past", RIGHT), ("Next", LEFT), ("The Judge", JUDGE), ("You", YOU))))
    return f'''<!doctype html><meta charset="utf-8"><style>@font-face{{font-family:L;src:url("file://{CART}/site/fonts/limelight-latin-400-normal.woff2")}}@font-face{{font-family:A;src:url("file://{CART}/site/fonts/alegreya-sans-latin-400-normal.woff2")}}
body{{margin:0;width:1840px;height:{H}px;display:flex;background:{paper};color:{words};font:25px/32px A,sans-serif;overflow:hidden}}
.side{{width:420px;padding:36px 38px}}h1{{font:400 42px/46px L;color:{hot};margin:0 0 {14 if inset else 30}px}}h2{{font:400 26px/30px L;margin:0 0 4px;color:{hot}}}small{{display:block;font:italic 19px/24px A;opacity:.85;color:{words}}}p{{margin:0 0 {14 if inset else 26}px}}.in{{width:420px;display:block;margin-bottom:14px}}</style>
<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs><radialGradient id="star"><stop stop-color="#ffe98a" stop-opacity=".95"/><stop offset="1" stop-color="#ffd45a" stop-opacity="0"/></radialGradient></defs><image href="file://{ROOT}/art/raw/{bg}" width="{W}" height="{H}"/>{drawn}</svg><div class="side"><h1>{D["answers"][D["good"][JUDGE]][w]}</h1>{inset}{parts}</div>'''


if __name__ == "__main__":
    tmp = tempfile.mkdtemp(); jobs = []
    for k in range(3):
        f = f"{tmp}/{k}.html"; open(f, "w").write(page(k))
        jobs.append(subprocess.Popen([CHROME, "--headless=new", f"--user-data-dir={tmp}/c{k}", "--allow-file-access-from-files", "--hide-scrollbars", f"--window-size=1840,{H}", f"--screenshot={tmp}/{k}.png", "file://" + f], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
    for j in jobs: j.wait(60)
    out = Image.new("RGB", (1840, 3 * H + 40), "#111")
    for k in range(3): out.paste(Image.open(f"{tmp}/{k}.png").convert("RGB"), (0, k * (H + 20)))
    out.save(os.path.join(HERE, "looks.jpg"), quality=88); print([D["names"][n] for n in F], out.size)
