# Kontrollsenter for varetellinga

Adresse: https://kristoffertungesvik-stack.github.io/Krambua-varetelling/dashboard/

- Brukar same GitHub-nøkkel som teljeappen (lagra i nettlesaren).
- Les alle filer i `data/telling-<år>/` og `data/vareliste.json`, slår dei saman etter same reglar som appen.
- Skriv berre eigne filer: `<SEKSJON>__d<id>.json` (endra linjer) og `_meta__d<id>.json` (status, prisar i varelista, kontroll, logg). Teljeappen les dei som frå ei vanleg eining, så ingen overskriv kvarandre.
- Kjeldekoden ligg i `src/`. Bygg `index.html` med `python3 dashboard/bygg.py` (hentar seksjonslista frå `telling/index.html`).
