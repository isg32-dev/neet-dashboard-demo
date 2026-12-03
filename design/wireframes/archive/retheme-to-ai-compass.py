import re, sys, pathlib
TOKENS = """:root{--bg:#f6f6fb;--surface:#ffffff;--surface-2:#f0f0f8;--border:#e6e6f1;--border-strong:#d3d3e4;--fg:#14142b;--muted:#6a6a86;--subtle:#9a9ab3;--brand:#4f46e5;--brand-fg:#ffffff;--brand-soft:#eceafe;--accent:#f59e0b;--accent-soft:#fff4dc;--accent-fg:#9a5b00;--success:#12a56b;--success-soft:#dff6ec;--danger:#dc3c4a;--danger-soft:#fde7e9;--info:#0b86d6;--info-soft:#dff1fc;--ring:rgba(79,70,229,.35);--shadow-sm:0 1px 2px rgba(20,20,43,.05);--shadow-md:0 6px 20px -8px rgba(20,20,43,.18);--shadow-lg:0 24px 48px -20px rgba(20,20,43,.28);color-scheme:light}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#0a0a17;--surface:#12122a;--surface-2:#1a1a38;--border:#25254a;--border-strong:#35356a;--fg:#f1f1fb;--muted:#a3a3c2;--subtle:#75759a;--brand:#8b83ff;--brand-fg:#0a0a17;--brand-soft:#23214f;--accent:#fbbf24;--accent-soft:#3a2f10;--accent-fg:#fbbf24;--success:#34d399;--success-soft:#0f3326;--danger:#fb7185;--danger-soft:#3d1620;--info:#38bdf8;--info-soft:#0f2f45;--ring:rgba(139,131,255,.45);--shadow-md:0 6px 20px -8px rgba(0,0,0,.6);--shadow-lg:0 24px 48px -20px rgba(0,0,0,.8);color-scheme:dark}}
:root[data-theme="dark"]{--bg:#0a0a17;--surface:#12122a;--surface-2:#1a1a38;--border:#25254a;--border-strong:#35356a;--fg:#f1f1fb;--muted:#a3a3c2;--subtle:#75759a;--brand:#8b83ff;--brand-fg:#0a0a17;--brand-soft:#23214f;--accent:#fbbf24;--accent-soft:#3a2f10;--accent-fg:#fbbf24;--success:#34d399;--success-soft:#0f3326;--danger:#fb7185;--danger-soft:#3d1620;--info:#38bdf8;--info-soft:#0f2f45;--ring:rgba(139,131,255,.45);--shadow-md:0 6px 20px -8px rgba(0,0,0,.6);--shadow-lg:0 24px 48px -20px rgba(0,0,0,.8);color-scheme:dark}
body{background:var(--bg)}
:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
"""
TEXT = {'#09090b':'fg','#18181b':'fg','#27272a':'fg','#3f3f46':'fg','#52525b':'muted','#71717a':'muted','#a1a1aa':'subtle',
        '#fafafa':'brand-fg','#fff':'brand-fg','#ffffff':'brand-fg','#166534':'success','#16a34a':'success',
        '#92400e':'accent-fg','#78350f':'accent-fg','#d97706':'accent','#991b1b':'danger','#b91c1c':'danger'}
BG = {'#18181b':'brand','#27272a':'brand','#09090b':'fg','#fafafa':'bg','#f4f4f5':'surface-2','#fff':'surface','#ffffff':'surface',
      '#e4e4e7':'border','#d4d4d8':'border-strong','#a1a1aa':'subtle','#71717a':'muted','#52525b':'muted','#3f3f46':'muted',
      '#dcfce7':'success-soft','#16a34a':'success','#166534':'success','#fef3c7':'accent-soft','#fffbeb':'accent-soft','#d97706':'accent','#92400e':'accent-fg',
      '#fee2e2':'danger-soft','#fef2f2':'danger-soft','#991b1b':'danger','#b91c1c':'danger','#bbf7d0':'success-soft','#fde68a':'accent-soft','#fecaca':'danger-soft'}
BORDER = dict(BG, **{'#f4f4f5':'border','#fafafa':'border','#bbf7d0':'success-soft','#fde68a':'accent-soft','#fecaca':'danger-soft','#fff':'surface','#ffffff':'surface'})
RAD = {'6':'12','7':'12','8':'14','10':'14','12':'16'}
HEX = re.compile(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b')
def sub_hex(val, table):
    return HEX.sub(lambda m: f"var(--{table[m.group(0).lower()]})" if m.group(0).lower() in table else m.group(0), val)
DECL = re.compile(r'(?<![\w-])([a-z-]+)(\s*:\s*)([^;"\'{}]*)')
def decl(m):
    p, sep, v = m.groups()
    if p in ('color',): v = sub_hex(v, TEXT)
    elif p in ('background','background-color'): v = sub_hex(v, BG)
    elif p.startswith('border') or p.startswith('outline') or p == 'accent-color': v = sub_hex(v, BORDER if p.startswith('border') or p.startswith('outline') else BG)
    elif p == 'box-shadow' and re.fullmatch(r'\s*0 1px 2px rgba\(0,0,0,\.0[45]\)\s*', v): v = ' var(--shadow-sm)' if sep.endswith(' ') else 'var(--shadow-sm)'
    elif p == 'box-shadow': v = re.sub(r'rgba\(0,0,0,', 'rgba(20,20,43,', v)
    if p.startswith('border') and 'radius' in p:
        v = re.sub(r'\b(\d+)px', lambda r: RAD.get(r.group(1), r.group(1)) + 'px', v)
    return p + sep + v
for f in sys.argv[1:]:
    s = pathlib.Path(f).read_text()
    # split off logic script so CSS-ish regex doesn't hit JS; handle JS colour strings separately
    head, sep, tail = s.partition('<script type="text/x-dc"')
    head = DECL.sub(decl, head)
    head = re.sub(r'(fill|stroke)="(#[0-9a-fA-F]{3,6})"', lambda m: f'{m.group(1)}="var(--{BG.get(m.group(2).lower(),"fg")})"' if m.group(1)=='fill' else f'{m.group(1)}="var(--{TEXT.get(m.group(2).lower(),"fg")})"', head)
    # button / input sizing like AI Compass
    head = head.replace('height:36px;padding:0 14px', 'height:40px;padding:0 16px').replace('.btn.sm{height:30px;padding:0 10px', '.btn.sm{height:32px;padding:0 12px')
    head = head.replace('.input{height:36px', '.input{height:40px')
    head = head.replace('<helmet>', '<helmet>\n<style>' + TOKENS + '</style>', 1) if '<helmet>' in head else head
    # JS colour strings (e.g. active nav)
    tail = tail.replace("id === active ? '#f4f4f5'", "id === active ? 'var(--brand-soft)'").replace("id === active ? '#09090b' : '#3f3f46'", "id === active ? 'var(--brand)' : 'var(--muted)'")
    tail = re.sub(r"'(#[0-9a-fA-F]{6})'", lambda m: f"'var(--{BG[m.group(1).lower()]})'" if m.group(1).lower() in BG else m.group(0), tail)
    pathlib.Path(f).write_text(head + sep + tail)
