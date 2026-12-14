#!/usr/bin/env python3
"""Lagar ein PDF-backup av varetellinga frå data/telling-<år>/ (køyrt dagleg av GitHub Actions)."""
import glob, json, os, sys
from datetime import datetime, timezone, timedelta
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

AAR = os.environ.get('TELLING', '2026')
DIR = f'data/telling-{AAR}'
OSLO = timezone(timedelta(hours=1))  # vintertid; berre for visning

def ts(s): return s or ''
def nok(v): return f'{v:,.2f}'.replace(',', ' ').replace('.', ',')
def tal(v): return (f'{v:,.3f}'.rstrip('0').rstrip('.')).replace(',', ' ').replace('.', ',') if v is not None else ''

NAMN = {"J01": "Maling", "J02": "Maling", "J03": "Båtutstyr", "J04": "Maleverktøy", "J05": "Verktøy", "J06": "Verktøy", "J07": "Bilprodukt · sprayar", "J08": "Båt · fiske", "J09": "Båt- og fiskeutstyr", "J10": "Skruar, muttrar, hengsler osv.", "J11": "Redningsvest · hageutstyr", "J12": "Tau · oljer", "J13": "Redskap, klemmer", "B01": "Snacks · chips", "B02": "Sjokolade · godteri", "B03": "Småis", "B04": "Vinterprodukt", "B05": "Daglegvarer", "B06": "El-ting", "B07": "Diverse", "B08": "Batteri", "B09": "Lyspærer, sikringar", "B10": "Brus/drikke", "B11": "Kassa (bak disken)", "L01": "Lager", "L02": "Lager (ute)", "K01": "Kjøkken"}
linjer, meta, status, seksjonar = {}, {}, {}, {}
for f in sorted(glob.glob(f'{DIR}/*.json')):
    d = json.load(open(f, encoding='utf-8'))
    if os.path.basename(f).startswith('_meta'):
        m = d.get('meta') or {}
        if ts(m.get('updatedAt')) >= ts(meta.get('updatedAt')): meta = m
        for k, v in (d.get('status') or {}).items():
            if ts(v.get('updatedAt')) >= ts((status.get(k) or {}).get('updatedAt')): status[k] = v
        for s in d.get('seksjonar') or []:
            if isinstance(s, dict) and s.get('id'): seksjonar[s['id']] = s
        continue
    for l in (d.get('linjer') or {}).values():
        o = linjer.get(l['id'])
        if not o or ts(l.get('updatedAt')) >= ts(o.get('updatedAt')): linjer[l['id']] = l

aktive = [l for l in linjer.values() if not l.get('deleted')]
def inkl(l):
    p = l.get('pris'); a = l.get('antal') or 0
    return None if p is None else round(p * a, 2)
per = {}
for l in aktive: per.setdefault(l['sek'], []).append(l)

no = datetime.now(OSLO)
os.makedirs('backup/pdf', exist_ok=True)
ut = f'backup/pdf/varetelling-{AAR}-{no:%Y-%m-%d}.pdf'
c = canvas.Canvas(ut, pagesize=A4); W, H = A4
c.setTitle(f'Varetelling {AAR} – backup {no:%d.%m.%Y}')
y = H - 18*mm
def ny_side():
    global y
    c.showPage(); y = H - 18*mm
def linje(tekst, size=9, bold=False, x=15*mm, dy=5*mm):
    global y
    if y < 18*mm: ny_side()
    c.setFont('Helvetica-Bold' if bold else 'Helvetica', size); c.drawString(x, y, tekst); y -= dy

firma = meta.get('firma') or 'Krambua Bensin & Storkiosk AS'
linje(f'{firma} – varetelling {AAR}', 15, True, dy=7*mm)
per_dato = meta.get('perDato') or ''
linje(f'Backup laga {no:%d.%m.%Y kl. %H.%M}. Varebeholdning per {per_dato[8:10]}.{per_dato[5:7]}.{per_dato[:4]}.' if per_dato else f'Backup laga {no:%d.%m.%Y kl. %H.%M}.', 9)
tot = sum(v for v in (inkl(l) for l in aktive) if v is not None)
utan = sum(1 for l in aktive if l.get('pris') is None)
linje(f'{len(aktive)} talde linjer i {len(per)} seksjonar. Sum utsalsverdi inkl. mva: {nok(tot)} kr.' + (f' {utan} linjer utan pris.' if utan else ''), 9, dy=8*mm)

linje('Oversikt per seksjon', 11, True, dy=6*mm)
c.setFont('Helvetica-Bold', 8.5)
for x, t in [(15, 'Seksjon'), (95, 'Linjer'), (115, 'Status'), (150, 'Sum inkl. mva')]: c.drawString(x*mm, y, t)
y -= 5*mm
for sid in sorted(set(per) | set(status)):
    ls = per.get(sid, []); st = status.get(sid) or {}
    namn = ((seksjonar.get(sid) or {}).get('namn') or NAMN.get(sid, ''))
    s = sum(v for v in (inkl(l) for l in ls) if v is not None)
    if y < 18*mm: ny_side()
    c.setFont('Helvetica', 8.5)
    c.drawString(15*mm, y, f'{sid} {namn}'[:45]); c.drawRightString(108*mm, y, str(len(ls)))
    c.drawString(115*mm, y, 'Ferdig' if st.get('ferdig') else ('Påbyrja' if ls else '–'))
    c.drawRightString(190*mm, y, nok(s)); y -= 4.6*mm
y -= 4*mm

for sid in sorted(per):
    ls = sorted(per[sid], key=lambda l: ts(l.get('tid')))
    if y < 40*mm: ny_side()
    namn = ((seksjonar.get(sid) or {}).get('namn') or NAMN.get(sid, ''))
    linje(f'{sid} {namn}', 11, True, dy=6*mm)
    c.setFont('Helvetica-Bold', 8)
    for x, t in [(15, 'Vare'), (100, 'Antal'), (122, 'Pris'), (142, 'Mva'), (152, 'Sum inkl.'), (172, 'Tellar')]: c.drawString(x*mm, y, t)
    y -= 4.6*mm
    for l in ls:
        if y < 18*mm: ny_side()
        c.setFont('Helvetica', 8)
        c.drawString(15*mm, y, (l.get('namn') or '')[:52])
        c.drawRightString(118*mm, y, f"{tal(l.get('antal'))} {l.get('eining') or ''}")
        c.drawRightString(138*mm, y, nok(l['pris']) if l.get('pris') is not None else 'utan pris')
        c.drawString(142*mm, y, f"{l.get('mva', '')} %")
        v = inkl(l); c.drawRightString(168*mm, y, nok(v) if v is not None else '')
        c.drawString(172*mm, y, (l.get('tellar') or '').split(' ')[0][:14])
        y -= 4.2*mm
    y -= 4*mm
c.save()
# Same data som JSON, så tala kan lesast inn att om noko skulle gå tapt
json.dump({'laga': no.isoformat(), 'meta': meta, 'status': status, 'linjer': aktive},
          open(ut.replace('.pdf', '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(ut, len(aktive), 'linjer')
