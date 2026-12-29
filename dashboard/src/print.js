/* ------------------------------ utskrift: same utsjånad som teljeappen ------------------------------
   Byggjer A4-sider med logo, firmablokk, raud reolkode og tabellar i same stil som
   rapportane og tellelistene i teljeappen. «Skriv ut / PDF» brukar utskrifta i nettlesaren. */
const PRINT = {
  logo(){ const M = (D.T && D.T.meta) || {}; return M.logo || '../logo.png'; },
  firma(){ const M = D.T.meta || {}; return [M.firma || 'Krambua Bensin & Storkiosk AS', M.orgnr ? 'Org.nr. ' + M.orgnr : '', M.stad || ''].filter(Boolean); },
  pengar(r){ return ['full', 'okonomi', 'seksjon', 'tellar', 'grp', undefined].includes(r); },
  vekt(l){
    const v = l.vekt; if (!v) return '';
    const u = v.unit || 'g', pa = parseNum(v.proveAntal), pv = parseNum(v.proveVekt), per = pa > 0 ? pv / pa : 0;
    return `Vege: ${qty(parseNum(v.total))} ${u}${parseNum(v.tara) ? ' − tara ' + qty(parseNum(v.tara)) + ' ' + u : ''}; prøve ${qty(pa)} ${l.eining} = ${qty(pv)} ${u} (${qty(Math.round(per * 1000) / 1000)} ${u}/${l.eining}) → ${qty(parseNum(l.antal))} ${l.eining}`;
  },
  pakke(l){ const p = l.pakke; if (!p) return ''; const t = parseNum(p.tal) || 0, r = parseNum(p.rest) || 0; return `${qty(t)} pk à ${qty(parseNum(p.per) || 0)}${r ? ' + ' + qty(r) + ' laus' : ''} = ${qty(parseNum(l.antal))} ${l.eining || 'stk'}`; },
  celle(v, t){ if (v == null || v === '') return ''; if (typeof v === 'number') return t === 'kr' ? kr(v) : t === 'n3' ? qty(v) : nf0.format(v); return esc(String(v)); },
  kode(v){ const s = String(v ?? ''); return /^[A-Z]\d{2}$/.test(s) ? `<b class="kbadge sm">${s}</b>` : esc(s); },

  /* ein vanleg tabell (samandrag, avvik, logg …) */
  tabell(t){
    const num = k => ['kr', 'n', 'n3'].includes(k[1]);
    const idx = t.kol.map((_, i) => i).filter(i => !(t.ls && !(t.pdfKol || []).includes(i)));
    const td = (v, i, first) => { const k = t.kol[i]; if (first && typeof v === 'string') { const m = v.match(/^([A-Z]\d{2}) (.*)$/); if (m) return `<td><b class="kbadge sm">${m[1]}</b> ${esc(m[2])}</td>`; } return `<td class="${num(k) ? 'n' : ''}">${first ? this.kode(v) : this.celle(v, k[1])}</td>`; };
    return `<h2>${esc(t.namn)}</h2>${t.under ? `<div class="sub">${esc(t.under)}</div>` : ''}
      <table><thead><tr>${idx.map(i => `<th class="${num(t.kol[i]) ? 'n' : ''}">${esc(t.kol[i][0])}</th>`).join('')}</tr></thead><tbody>
      ${t.rader.map(r => `<tr>${idx.map((i, j) => td(r[i], i, j === 0)).join('')}</tr>`).join('')}
      ${t.sum ? `<tr class="sum">${idx.map(i => `<td class="${num(t.kol[i]) ? 'n' : ''}">${this.celle(t.sum[i], t.kol[i][1])}</td>`).join('')}</tr>` : ''}
      </tbody></table>`;
  },

  /* éi side per seksjon, som tellelistene i appen */
  seksjonSide(sid, ls, utval, wm){
    const c = CALC.get(), T = D.T, s = sekById(sid) || {id:sid, namn:sekNamn(sid)}, st = T.status[sid];
    const rows = ls.map(l => ({l, x:c.C.get(l.id) || lineCalc(l)}));
    const tel = {}; ls.forEach(l => { const n = l.tellar || '(ukjend)'; tel[n] = (tel[n] || 0) + 1; });
    const per = {}; let inkl = 0, eks = 0, kost = 0;
    rows.forEach(({l, x}) => { const k = parseNum(l.mva) || 0; per[k] = per[k] || {inkl:0, eks:0, kost:0}; per[k].inkl += x.inkl; per[k].eks += x.eks; per[k].kost += x.kost; inkl += x.inkl; eks += x.eks; kost += x.kost; });
    const status = st && st.ferdig ? `${st.godkjent ? 'Godkjend' : 'Ferdig'} ${fmtDT(st.tid)}${st.av ? ' (' + st.av + ')' : ''}` : 'Ikkje merka ferdig';
    return `<section class="page" data-kode="${esc(s.id)}" data-tit="${esc(s.namn || '')}">${wm}
      <div class="lh"><div class="khead"><div class="kbadge">${esc(s.id)}</div><div class="ktxt"><div class="ktit">${esc(s.namn || '')}</div>
        <div class="sub">${esc([omrNamn(s.omr) || '', s.stad || ''].filter(Boolean).join(' · '))}</div>
        <div class="sub">Talt av: ${Object.keys(tel).sort().map(n => esc(n) + ' (' + tel[n] + ')').join(', ') || '–'} · ${esc(status)}${utval ? ' · ' + esc(utval) : ''}</div></div></div>
        <div class="kright"><img class="klogo r" src="${esc(this.logo())}" alt="" onerror="this.remove()"></div></div>
      <table><thead><tr><th class="c">Nr</th><th>Varenr. / EAN</th><th>Varetekst</th><th class="n">Mengd</th><th>Eining</th><th class="n">Pris inkl. mva</th><th class="c">Mva</th><th class="n">Sum inkl. mva</th><th class="n">Kostverdi</th><th>Talt av / tid</th></tr></thead><tbody>
      ${rows.map(({l, x}, i) => `<tr><td class="c">${i + 1}</td><td>${esc(l.varenr || '')}${l.varenr && l.ean ? '<br>' : ''}<span class="meth">${esc(l.ean || '')}</span></td>
        <td>${esc(l.namn || '')}${l.vekt ? `<div class="vekt">${esc(this.vekt(l))}</div>` : ''}${l.pakke ? `<div class="vekt">${esc(this.pakke(l))}</div>` : ''}${l.merknad ? `<div class="vekt">${esc(l.merknad)}</div>` : ''}${prisOk(l) ? '' : '<div class="vekt" style="color:#B3261E;font-weight:700">Manglar pris</div>'}${kostvare(l) ? `<div class="vekt">Råvare / emballasje · innkjøpspris ${kr(parseNum(l.innpris))} eks. mva</div>` : ''}${l.endraAv ? `<div class="meth">${l.flyttaFra ? 'Flytta frå ' + esc(l.flyttaFra) + ' – e' : 'E'}ndra av ${esc(l.endraAv)} ${esc(fmtDT(l.updatedAt))}</div>` : ''}</td>
        <td class="n">${qty(x.antal)}</td><td>${esc(l.eining || 'stk')}</td><td class="n">${harPris(l) ? kr(parseNum(l.pris)) : kostvare(l) ? 'innkj. ' + kr(parseNum(l.innpris)) : '–'}</td><td class="c">${esc(l.mva)} %</td><td class="n">${kr(x.inkl)}</td><td class="n">${kr(x.kost)}</td>
        <td class="meth" style="white-space:nowrap">${esc((l.tellar || '').split(' ')[0])}<br>${esc(fmtDT(l.tid))}</td></tr>`).join('')}
      ${Object.keys(per).sort((a, b) => b - a).map(k => `<tr class="sub"><td></td><td colspan="6">Sum ${k} % mva (eks. mva ${kr(per[k].eks)})</td><td class="n">${kr(per[k].inkl)}</td><td class="n">${kr(per[k].kost)}</td><td></td></tr>`).join('')}
      <tr class="sum"><td></td><td colspan="6">Sum ${esc(s.id)} – ${rows.length} linjer (eks. mva ${kr(eks)})</td><td class="n">${kr(inkl)}</td><td class="n">${kr(kost)}</td><td></td></tr>
      </tbody></table>
      <div class="sig" style="grid-template-columns:1fr 1fr 1fr"><div>Signatur teljar</div><div>Kontrollert av</div><div>Dato</div></div>
    </section>`;
  },

  bygg(R){
    const T = D.T, M = T.meta || {}, c = CALC.get();
    const ls = (R.ls || R.tab.flatMap(t => t.ls || [])).filter(l => !l.deleted);
    const sumK = ls.reduce((a, l) => { const x = c.C.get(l.id) || lineCalc(l); a.inkl += x.inkl; a.eks += x.eks; a.kost += x.kost; return a; }, {inkl:0, eks:0, kost:0});
    const wm = (R.r === 'full' || R.r === 'okonomi') && !locked() ? '<div class="wm">UTKAST – VARETELLINGA ER IKKJE GODKJEND OG LÅST</div>' : '';
    const lsInfo = this.pengar(R.r) ? ls : [];
    const tel = [...new Set(lsInfo.map(l => l.tellar).filter(Boolean))].sort();
    const fl = this.firma();
    const samTab = R.tab.filter(t => !t.ls), linTab = R.tab.filter(t => t.ls && t.ls.length);
    let h = `<section class="page">${wm}
      <div class="ktop"><img class="klogo" src="${esc(this.logo())}" alt="" onerror="this.remove()"><div class="kfirm"><b>${esc(fl[0])}</b>${fl.slice(1).map(x => `<div>${esc(x)}</div>`).join('')}</div></div>
      <h1>${esc(R.tittel)}</h1>
      <div class="sub">${esc(M.namn || 'Varetelling')}${M.perDato ? ' · varebeholdning per ' + esc(fmtD(M.perDato)) : ''}</div>
      <table class="info"><tbody>
        <tr><td>Varetelling</td><td><b>${esc(M.namn || '')}</b></td></tr>
        ${M.perDato ? `<tr><td>Varebeholdning per</td><td><b>${esc(fmtD(M.perDato))}</b></td></tr>` : ''}
        ${R.filt && R.filt.length ? `<tr><td>Utval</td><td>${esc(R.filt.join(', '))}</td></tr>` : ''}
        ${lsInfo.length ? `<tr><td>Varelinjer</td><td>${nf0.format(lsInfo.length)} linjer i ${new Set(lsInfo.map(l => l.sek)).size} seksjonar</td></tr>` : ''}
        ${tel.length ? `<tr><td>Talt av</td><td>${tel.map(esc).join(', ')}</td></tr>` : ''}
        <tr><td>Status</td><td>${locked() ? 'Godkjend og låst' + (T.avslutta && T.avslutta.tid ? ' ' + esc(fmtDT(T.avslutta.tid)) + (T.avslutta.av ? ' av ' + esc(T.avslutta.av) : '') : '') : '<b style="color:#B3261E">Ikkje låst – tala kan endre seg</b>'}</td></tr>
        <tr><td>Laga</td><td>${esc(fmtDT(nowISO()))} av ${esc(adminNamn())}</td></tr>
      </tbody></table>
      ${this.pengar(R.r) && ls.length ? `<div class="kbal"><div class="l">Lagerverdi (kostverdi eks. mva)${R.filt && R.filt.length ? ' – utvalet' : ''}</div><div class="v">${kr(sumK.kost)}<span>kr</span></div></div>
        <table class="info"><tbody><tr><td>Utsalsverdi inkl. mva</td><td>${kr(sumK.inkl)} kr</td></tr><tr><td>Utsalsverdi eks. mva</td><td>${kr(sumK.eks)} kr</td></tr><tr><td>Mva</td><td>${kr(sumK.inkl - sumK.eks)} kr</td></tr></tbody></table>` : ''}
      ${samTab.map(t => this.tabell(t)).join('')}
      ${this.pengar(R.r) ? `<p class="note">${esc(verdiGrunn())}</p>` : ''}
      ${R.r === 'full' ? `<div class="sigblock"><h2>Signaturar</h2><div class="sig"><div>Kontrollert av (namn og signatur)</div><div>Dagleg leiar / styreleiar (namn og signatur)</div><div>Stad og dato</div></div></div>` : ''}
      <div class="foot">Laga i Krambua Kontrollsenter ${esc(fmtDT(nowISO()))}.${linTab.length ? ' Vedlegg: varelinjer per seksjon.' : ''}</div>
    </section>`;
    linTab.forEach(t => {
      const utval = R.r === 'tellar' ? t.namn : '';
      const per = new Map(); t.ls.forEach(l => { if (!per.has(l.sek)) per.set(l.sek, []); per.get(l.sek).push(l); });
      [...per.keys()].sort().forEach(sid => { h += this.seksjonSide(sid, per.get(sid), utval, wm); });
    });
    return h;
  },

  vis(R){
    const T = D.T, M = T.meta || {};
    let root = document.getElementById('print-root');
    if (!root){ root = document.createElement('div'); root.id = 'print-root'; document.body.appendChild(root); }
    const tittel = `${R.tittel} – ${M.firma || 'Krambua'}`;
    root.innerHTML = `<div class="pv-bar"><b>${esc(R.tittel)}</b><button class="btn" id="pv-lukk">Lukk</button><button class="btn pri" id="pv-skriv">🖨 Skriv ut / PDF</button></div><div class="doc">${this.bygg(R)}</div>`;
    // botnlinje og raud reolkode øvst til høgre på kvar utskrivne side
    const venstre = `${M.firma || 'Krambua'} · ${M.namn || 'Varetelling'}${M.perDato ? ' · per ' + fmtD(M.perDato) : ''}`.replace(/["\\<>]/g, '');
    const reglar = [`@page{@bottom-left{content:"${venstre}";font-size:7.5pt;color:#666;font-family:Arial,sans-serif}@bottom-right{content:"Side " counter(page) " av " counter(pages);font-size:7.5pt;color:#666;font-family:Arial,sans-serif}}`];
    root.querySelectorAll('.page[data-kode]').forEach(pg => {
      const kode = pg.dataset.kode; if (!/^[A-Z0-9]{2,6}$/.test(kode)) return;
      const nm = 'kb' + kode; pg.style.page = nm;
      reglar.push(`@page ${nm}{@top-right{content:"${(kode + (pg.dataset.tit ? ' · ' + pg.dataset.tit : '')).replace(/["\\]/g, '')}";font:800 10pt Inter,Arial,sans-serif;color:#DE1E2A;vertical-align:bottom;padding-bottom:2mm}}`);
    });
    let st = document.getElementById('kb-pgnames'); if (!st){ st = document.createElement('style'); st.id = 'kb-pgnames'; document.head.appendChild(st); }
    st.textContent = [...new Set(reglar)].join('\n');
    this.prevTitle = this.prevTitle || document.title; document.title = tittel;
    document.body.classList.add('preview'); root.scrollTop = 0;
    root.querySelector('#pv-lukk').onclick = () => this.lukk();
    root.querySelector('#pv-skriv').onclick = () => { try{ window.print(); }catch(e){ UI.toast('Utskrift er ikkje tilgjengeleg her', 'err'); } };
    if (!this.esc){ this.esc = e => { if (e.key === 'Escape' && document.body.classList.contains('preview')) this.lukk(); }; document.addEventListener('keydown', this.esc); }
  },
  lukk(){
    document.body.classList.remove('preview');
    const root = document.getElementById('print-root'); if (root) root.innerHTML = '';
    if (this.prevTitle){ document.title = this.prevTitle; this.prevTitle = null; }
  }
};
