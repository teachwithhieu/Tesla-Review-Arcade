"""Rebuild the review games from the question files.

Usage (from the repository root):   python3 _source/build.py

Edit _source/questions/g6.json ... g10.json (questions, options, answers, explanations)
or the files in _source/src/ (engine + themes), then run this script.
It rewrites index.html and g6/ ... g10/index.html. Needs Python 3 only.
"""
import json, re, html
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SRC = HERE / 'src'

FONTS = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family={}&display=swap'

THEMES = {
    6: dict(font='Lilita+One', display="'Lilita One','Nunito',sans-serif", vars="""
      --bg:#0f5a7a;--page-ink:#fff;--panel:#fff8e7;--panel-ink:#3b2410;--panel-muted:#7a5a3a;
      --accent:#e0900b;--accent-dark:#975c00;--accent-ink:#fff;--title-ink:#b34700;
      --card:#fffdf6;--card-ink:#2b2118;--card-muted:#7a6a55;--good:#1e9e57;--bad:#d63b3b;
      --head-bg:rgba(8,52,72,.88);--head-ink:#fff;--btn2:#fff3d6;--btn2-ink:#5a3a14;--btn2-dark:#d9b97a;""",
        extra="""body{background:radial-gradient(circle at 20% 10%,#1c86b0 0,transparent 40%),radial-gradient(circle at 80% 70%,#0d4d6b 0,transparent 45%),#0f5a7a}
      #map{background:#1a86b4 repeating-radial-gradient(circle at 50% 0,rgba(255,255,255,.07) 0 2px,transparent 2px 34px)}"""),
    7: dict(font='Orbitron:wght@700;900', display="'Orbitron','Nunito',sans-serif", vars="""
      --bg:#0a0f2c;--page-ink:#e8ecff;--panel:#f4f6ff;--panel-ink:#1b1f3b;--panel-muted:#5a6185;
      --accent:#7c4dff;--accent-dark:#4b2bb3;--accent-ink:#fff;--title-ink:#5b2bff;
      --card:#f7f8ff;--card-ink:#1b1f3b;--card-muted:#6b7099;--good:#12a86b;--bad:#e5384f;
      --head-bg:rgba(10,15,44,.88);--head-ink:#fff;--btn2:#e7e9ff;--btn2-ink:#2b2f63;--btn2-dark:#a9aee0;""",
        extra="""body{background:#0a0f2c radial-gradient(circle at 80% 0,#3c096c 0,transparent 45%)}
      #map{background-color:#0a0f2c;background-image:radial-gradient(#fff 1px,transparent 1.5px),radial-gradient(#9ad1ff 1px,transparent 1.5px),radial-gradient(circle at 70% 20%,rgba(114,9,183,.5),transparent 50%);background-size:90px 90px,140px 140px,100% 100%;background-position:0 0,40px 60px,0 0}
      .title-card h1{font-size:clamp(28px,6vw,48px)}"""),
    8: dict(font='MedievalSharp', display="'MedievalSharp','Nunito',serif", vars="""
      --bg:#1b1424;--page-ink:#f3e9d2;--panel:#f7f0e1;--panel-ink:#2b1d12;--panel-muted:#7a6248;
      --accent:#c0392b;--accent-dark:#7b1e1e;--accent-ink:#fff;--title-ink:#8b1e1e;
      --card:#fbf6ea;--card-ink:#2b1d12;--card-muted:#7a6248;--good:#2e8b57;--bad:#c0392b;
      --head-bg:rgba(20,14,28,.9);--head-ink:#f3e9d2;--btn2:#efe2c4;--btn2-ink:#4a2c10;--btn2-dark:#b99c63;""",
        extra="""body{background:#1b1424}
      #map{background-color:#2a2433;background-image:linear-gradient(#1f1a26 3px,transparent 3px),linear-gradient(90deg,#1f1a26 3px,transparent 3px),linear-gradient(90deg,#1f1a26 3px,transparent 3px);background-size:60px 30px,60px 60px,60px 60px;background-position:0 0,0 0,30px 30px}"""),
    9: dict(font='Share+Tech+Mono', display="'Share Tech Mono',monospace", vars="""
      --bg:#05080f;--page-ink:#cfe3ff;--panel:#0d1526;--panel-ink:#e6f1ff;--panel-muted:#8aa4c8;
      --accent:#19d27a;--accent-dark:#0b7a45;--accent-ink:#04120a;--title-ink:#19ff8c;
      --card:#0f1a2e;--card-ink:#e6f1ff;--card-muted:#8aa4c8;--good:#19d27a;--bad:#ff4d6d;
      --good-bg:rgba(25,210,122,.13);--bad-bg:rgba(255,77,109,.13);--opt-bg:#13223b;--opt-line:rgba(0,229,255,.25);
      --key-bg:rgba(0,229,255,.15);--prompt-bg:rgba(0,229,255,.08);--tbl-line:rgba(255,255,255,.22);--tbl-head:rgba(255,255,255,.07);
      --code-bg:#050a14;--chip:rgba(0,229,255,.14);--head-bg:rgba(5,8,15,.9);--head-ink:#cfe3ff;
      --btn2:#1d2a44;--btn2-ink:#e6f1ff;--btn2-dark:#0a1222;""",
        extra="""body{background:#05080f}
      #map{background-color:#060b16;background-image:linear-gradient(rgba(0,229,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(0,229,255,.08) 1px,transparent 1px);background-size:40px 40px}
      .title-card{border:1px solid rgba(0,229,255,.35)}.qcard{border:1px solid rgba(0,229,255,.25)}.book input{background:#0f1a2e;color:#e6f1ff;border-color:#2a4a6e}"""),
    10: dict(font='Sora:wght@600;800', display="'Sora','Nunito',sans-serif", vars="""
      --bg:#eef3ff;--page-ink:#1d2b64;--panel:#ffffff;--panel-ink:#1d2b64;--panel-muted:#636e72;
      --accent:#ff5a5f;--accent-dark:#c0392b;--accent-ink:#fff;--title-ink:#1d2b64;
      --card:#ffffff;--card-ink:#1d2b64;--card-muted:#636e72;--good:#00a383;--bad:#e84343;
      --head-bg:rgba(29,43,100,.94);--head-ink:#fff;--btn2:#eef3ff;--btn2-ink:#1d2b64;--btn2-dark:#b8c6ea;
      --node-lbl-bg:rgba(29,43,100,.85);""",
        extra="""body{background:#eef3ff}
      #map{background-color:#f6f9ff;background-image:linear-gradient(#dfe7fb 1px,transparent 1px),linear-gradient(90deg,#dfe7fb 1px,transparent 1px);background-size:32px 32px}
      .qcard,.bitem{border:1px solid #dfe7fb}"""),
}

GRADE_INFO = {
    6: ('Treasure Island Quest', 'Online safety · Networks · Binary & data · Spreadsheets · Design process & systems', '#1a86b4', '#ffc61a'),
    7: ('Galaxy Mission', 'Hardware · Binary, ASCII & logic · HTML & CSS · Search engines · Vector vs bitmap · Infographics', '#3c096c', '#4cc9f0'),
    8: ('Dungeon Quest', 'PPDAC & data · Python basics · Flowcharts & logic gates · Testing · Dashboards · Planning', '#3b3346', '#e63946'),
    9: ('Cyber Defender', 'CPU & LMC · Loops & validation · Trace tables · Computer specs · Team roles · Quiz design', '#0b1a33', '#19ff8c'),
    10: ('Startup Tycoon', 'Sorting, lists & OOP · Images & video · Web & Figma · UX design · App evaluation', '#6a89cc', '#ff5a5f'),
}

def script_safe(s):
    return s.replace('</', '<\\/')

def build_grade(g):
    data = json.loads((HERE / 'questions' / f'g{g}.json').read_text(encoding='utf-8'))
    th = THEMES[g]
    css = (SRC / 'engine.css').read_text(encoding='utf-8')
    theme_js = (SRC / f'theme-g{g}.js').read_text(encoding='utf-8')
    engine_js = (SRC / 'engine.js').read_text(encoding='utf-8')
    title = GRADE_INFO[g][0]
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · Grade {g} ICT + Technology Review</title>
<meta name="description" content="Grade {g} Semester 1 review game for ICT and Technology (Tesla Education).">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTS.format(th['font'])}">
<style>
:root{{--font-display:{th['display']};{th['vars']}}}
{css}
{th['extra']}
</style>
</head>
<body>
<section class="screen" id="title"></section>
<section class="screen" id="map"></section>
<section class="screen" id="play"></section>
<section class="screen" id="result"></section>
<section class="screen" id="book"></section>
<noscript><p style="padding:20px;color:#fff">Please turn on JavaScript to play.</p></noscript>
<script>window.GAME={script_safe(json.dumps(data, ensure_ascii=False, separators=(',', ':')))};</script>
<script>{script_safe(theme_js)}</script>
<script>{script_safe(engine_js)}</script>
</body>
</html>
"""
    out = ROOT / f'g{g}' / 'index.html'
    out.parent.mkdir(exist_ok=True)
    out.write_text(page, encoding='utf-8')
    return out, len(data['items'])

def build_index(counts):
    heroes = json.loads((HERE / 'src' / 'heroes.json').read_text(encoding='utf-8')) if (HERE / 'src' / 'heroes.json').exists() else {}
    cards = []
    for g in range(6, 11):
        name, topics, c1, c2 = GRADE_INFO[g]
        art = heroes.get(str(g), '')
        cards.append(f"""<a class="card" href="g{g}/index.html" style="--c1:{c1};--c2:{c2}">
  <div class="art">{art}</div>
  <div class="txt"><span class="gr">Grade {g}</span><h2>{html.escape(name)}</h2>
  <p>{html.escape(topics)}</p><span class="go">{counts[g]} questions · Play ▶</span></div></a>""")
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tesla Review Arcade · ICT + Technology · Semester 1</title>
<meta name="description" content="Review games for Grades 6-10, ICT and Technology, Semester 1 - Tesla Education.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;800;900&family=Lilita+One&display=swap">
<style>
*{{box-sizing:border-box}}body{{margin:0;font-family:'Nunito',system-ui,sans-serif;background:radial-gradient(circle at 15% 0,#2b3a8a 0,transparent 45%),radial-gradient(circle at 90% 100%,#5a189a 0,transparent 45%),#10142b;color:#fff;min-height:100vh}}
header{{text-align:center;padding:42px 16px 10px}}
header h1{{font-family:'Lilita One',sans-serif;font-size:clamp(38px,8vw,72px);margin:0;letter-spacing:1px;background:linear-gradient(90deg,#ffd34d,#ff5a5f,#4cc9f0,#19ff8c);-webkit-background-clip:text;background-clip:text;color:transparent}}
header p{{font-size:18px;opacity:.85;margin:10px auto 0;max-width:640px}}
.grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:20px;max-width:1180px;margin:26px auto;padding:0 16px 40px}}
.card{{display:flex;flex-direction:column;background:#fff;color:#1d1f33;border-radius:24px;overflow:hidden;text-decoration:none;box-shadow:0 14px 34px rgba(0,0,0,.4);transition:transform .2s,box-shadow .2s}}
.card:hover,.card:focus-visible{{transform:translateY(-6px) rotate(-.6deg);box-shadow:0 22px 44px rgba(0,0,0,.5)}}
.art{{height:190px;background:var(--c1);overflow:hidden}}.art svg{{width:100%;height:100%;display:block}}
.txt{{padding:16px 18px 20px;display:flex;flex-direction:column;gap:6px;flex:1;border-top:6px solid var(--c2)}}
.gr{{align-self:flex-start;background:var(--c1);color:#fff;font-weight:900;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;padding:4px 12px;border-radius:999px}}
.txt h2{{margin:4px 0 0;font-family:'Lilita One',sans-serif;font-size:28px;font-weight:400}}
.txt p{{margin:0;color:#585d7a;line-height:1.45;flex:1}}
.go{{margin-top:8px;font-weight:900;color:var(--c1)}}
footer{{text-align:center;opacity:.7;font-size:13px;padding:0 16px 30px}}
</style>
</head>
<body>
<header><h1>Tesla Review Arcade</h1><p>Semester 1 · ICT + Technology. Choose your grade, play, and learn every answer before the exam!</p></header>
<main class="grid">
{''.join(cards)}
</main>
<footer>Tesla Primary, Middle and High School · Progress is saved in your browser on this device.</footer>
</body>
</html>
"""
    (ROOT / 'index.html').write_text(page, encoding='utf-8')

if __name__ == '__main__':
    counts = {}
    for g in range(6, 11):
        out, n = build_grade(g)
        counts[g] = n
        print('built', out.relative_to(ROOT), n, 'questions', round(out.stat().st_size / 1024), 'KB')
    build_index(counts)
    print('built index.html')
