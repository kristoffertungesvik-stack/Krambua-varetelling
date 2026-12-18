#!/usr/bin/env python3
"""Byggjer dashboard/index.html frå src/. Seksjonar og område blir henta frå teljeappen, så dei alltid er like."""
import re, os
H = os.path.dirname(os.path.abspath(__file__))
app = open(os.path.join(H, '..', 'telling', 'index.html'), encoding='utf-8').read()
def blokk(namn):
    m = re.search(r'^const ' + namn + r' = .*?;\n(?=const |/\*|function |let )', app, re.S | re.M)
    assert m, namn
    return m.group(0)
konst = '/* Henta frå telling/index.html ved bygging */\n' + blokk('OMRADE') + blokk('SEKSJONAR') + re.search(r'^const EININGAR = .*?;\n', app, re.M).group(0)
js = ''.join(open(os.path.join(H, 'src', f), encoding='utf-8').read() + '\n' for f in ['core.js', 'calc.js', 'ui.js', 'views.js', 'export.js', 'print.js', 'app.js'])
js = js.replace('/*@@APPKONST@@*/', konst)
css = open(os.path.join(H, 'src', 'style.css'), encoding='utf-8').read()
# Utskriftsstilen (.doc) blir henta frå teljeappen, så utskriftene ser like ut
doccss = '\n'.join(l for l in app.split('\n') if re.match(r'^(\.doc[ {.:]|@media print\{\.doc)', l))
assert doccss.count('.doc') > 50
css = css.replace('/*@@DOCCSS@@*/', '/* Henta frå telling/index.html ved bygging */\n' + doccss)
html = f'''<!DOCTYPE html>
<html lang="nn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#1C1C1E">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Kontrollsenter">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<title>Krambua Kontrollsenter</title>
<link rel="manifest" href="manifest.json">
<link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<style>
{css}
</style>
</head>
<body>
<noscript>Dashboardet krev JavaScript.</noscript>
<script>
{js}
</script>
</body>
</html>
'''
open(os.path.join(H, 'index.html'), 'w', encoding='utf-8').write(html)
print('ok', len(html))
