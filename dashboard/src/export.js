/* ------------------------------ eksport: Excel, CSV og PDF ------------------------------ */
const LIBS = {
  xlsx:['https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'],
  jspdf:['https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'],
  autotable:['https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js']
};
const _lib = {};
function loadLib(name){
  if (_lib[name]) return _lib[name];
  _lib[name] = (async () => {
    for (const u of LIBS[name]){
      try{ await new Promise((res, rej) => { const s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); return; }catch(e){}
    }
    _lib[name] = null; throw new Error('Klarte ikkje laste eksportverktøyet (sjekk nettet)');
  })();
  return _lib[name];
}
function lastNed(blob, namn){ const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = namn; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
const fNamn = t => `${slug(t)}-${TID()}-${new Date().toISOString().slice(0, 10)}`;

const EXP = {
  /* ein «rapport» = tittel + liste av tabellar {namn, kol:[[label, type]], rader:[[]], sum:[]} */
  lineTab(ls, namn = 'Varelinjer'){
    const c = CALC.get();
    const sorted = sortRows(ls.filter(l => !l.deleted), 'sek', 'asc', LGET);
    const rader = sorted.map(l => { const x = c.C.get(l.id) || lineCalc(l); return [l.sek, sekNamn(l.sek), l.namn, l.varenr || '', l.ean || '', grpOf(l), x.antal, l.eining || 'stk', harPris(l) ? parseNum(l.pris) : null, parseNum(l.mva), x.inkl, x.eks, x.kost, x.metode === 'I' ? 'Innkjøpspris' : 'Avanse ' + x.avanse + ' %', l.tellar || '', fmtDT(l.tid), l.merknad || '', harPris(l) ? '' : 'Manglar pris']; });
    const s = i => round2(rader.reduce((a, r) => a + (r[i] || 0), 0));
    return {namn, kol:[['Seksjon'],['Seksjonsnamn'],['Vare'],['Varenr.'],['Strekkode'],['Varegruppe'],['Mengd','n3'],['Eining'],['Pris inkl. mva','kr'],['Mva %','n'],['Utsal inkl. mva','kr'],['Utsal eks. mva','kr'],['Kostverdi','kr'],['Kostgrunnlag'],['Talt av'],['Tidspunkt'],['Merknad'],['Merknad pris']],
      ls:sorted, rader, sum:['Sum', rader.length + ' linjer', '', '', '', '', s(6), '', '', '', s(10), s(11), s(12), '', '', '', '', ''], pdfKol:[0,2,6,8,9,10,12,14]};
  },
  filtLinjer(f = {}){
    const st = UI.st('rapportar');
    let ls = CALC.get().aktive;
    const sek = f.sek || st.sek, tel = f.tel || st.tellar, grp = st.grp;
    if (sek) ls = ls.filter(l => l.sek === sek);
    if (tel) ls = ls.filter(l => (l.tellar || '(ukjend)') === tel);
    if (grp) ls = ls.filter(l => (grpOf(l) || 'Utan varegruppe') === grp);
    return {ls, filt:[sek && 'Seksjon ' + sek + ' ' + sekNamn(sek), tel && 'Teljar ' + tel, grp && 'Varegruppe ' + grp].filter(Boolean)};
  },
  aggTab(namn, ls, keyFn, label){
    const c = CALC.get(), m = new Map();
    ls.forEach(l => { const k = keyFn(l); const x = c.C.get(l.id) || lineCalc(l); const o = m.get(k) || {k, n:0, u:0, inkl:0, eks:0, kost:0, utan:0}; o.n++; o.u += x.antal; o.inkl += x.inkl; o.eks += x.eks; o.kost += x.kost; if (x.manglar) o.utan++; m.set(k, o); });
    const rader = [...m.values()].sort((a, b) => b.kost - a.kost).map(o => [o.k, o.n, round2(o.u), round2(o.inkl), round2(o.eks), round2(o.kost), o.utan]);
    const s = i => round2(rader.reduce((a, r) => a + r[i], 0));
    return {namn, kol:[[label],['Linjer','n'],['Einingar','n3'],['Utsal inkl. mva','kr'],['Utsal eks. mva','kr'],['Kostverdi','kr'],['Utan pris','n']], rader, sum:['Sum', s(1), s(2), s(3), s(4), s(5), s(6)]};
  },
  bygg(r, f){
    const c = CALC.get(), T = D.T;
    const {ls, filt} = this.filtLinjer(f);
    const sekL = l => l.sek + ' ' + sekNamn(l.sek);
    const R = {tittel:'', filt, tab:[], r, ls};
    if (r === 'full'){ R.tittel = 'Fullstendig varetellingsrapport'; R.tab.push(this.aggTab('Per seksjon', ls, sekL, 'Seksjon'), this.lineTab(ls)); }
    else if (r === 'okonomi'){ R.tittel = 'Økonomisk samandrag'; R.tab.push(this.aggTab('Per seksjon', ls, sekL, 'Seksjon'), this.aggTab('Per område', ls, l => omrNamn((sekById(l.sek) || {omr:'X'}).omr), 'Område'), this.aggTab('Per varegruppe', ls, l => grpOf(l) || 'Utan varegruppe', 'Varegruppe'), this.aggTab('Per mva-sats', ls, l => l.mva + ' %', 'Mva'), this.aggTab('Per teljar', ls, l => l.tellar || '(ukjend)', 'Teljar'));
      const top = [...c.varer.values()].filter(v => !f.sek || v.sek.has(f.sek)).sort((a, b) => b.kost - a.kost).slice(0, 30);
      R.tab.push({namn:'Høgast lagerverdi', kol:[['Vare'],['Varenr.'],['Mengd','n3'],['Kostverdi','kr']], rader:top.map(v => [v.namn, v.varenr, round2(v.units), round2(v.kost)])}); }
    else if (r === 'seksjon'){ R.tittel = f.sek ? `Seksjon ${f.sek} ${sekNamn(f.sek)}` : 'Rapport per seksjon'; R.tab.push(this.aggTab('Per seksjon', ls, sekL, 'Seksjon'));
      const sek = [...new Set(ls.map(l => l.sek))].sort(); sek.forEach(s => { const t = this.lineTab(ls.filter(l => l.sek === s), s + ' ' + sekNamn(s)); const st = T.status[s]; t.under = `Status: ${st && st.ferdig ? (st.godkjent ? 'Godkjend' : 'Ferdig') + ' ' + fmtDT(st.tid) + ' (' + (st.av || '') + ')' : 'Ikkje ferdig'} · Teljarar: ${[...new Set(ls.filter(l => l.sek === s).map(l => l.tellar))].join(', ')}`; R.tab.push(t); }); }
    else if (r === 'tellar'){ R.tittel = f.tel ? `Teljar: ${f.tel}` : 'Rapport per teljar'; R.tab.push(this.aggTab('Per teljar', ls, l => l.tellar || '(ukjend)', 'Teljar')); [...new Set(ls.map(l => l.tellar || '(ukjend)'))].sort().forEach(n => R.tab.push(this.lineTab(ls.filter(l => (l.tellar || '(ukjend)') === n), n))); }
    else if (r === 'grp'){ R.tittel = 'Rapport per varegruppe'; R.tab.push(this.aggTab('Per varegruppe', ls, l => grpOf(l) || 'Utan varegruppe', 'Varegruppe')); }
    else if (r === 'utanpris'){ R.tittel = 'Varer utan pris'; const vs = [...c.varer.values()].filter(v => v.linjer.some(l => !harPris(l) && ls.includes(l))); R.tab.push({namn:'Varer utan pris', kol:[['Vare'],['Varenr.'],['Strekkode'],['Mengd','n3'],['Eining'],['Seksjonar'],['Talt av'],['Pris i varelista','kr']], rader:vs.map(v => { const it = v.key && D.catAll[v.key]; const L = v.linjer.filter(l => !harPris(l)); return [v.namn, v.varenr, v.ean, round2(L.reduce((a, l) => a + (parseNum(l.antal) || 0), 0)), v.eining, [...new Set(L.map(l => l.sek))].join(', '), [...new Set(L.map(l => l.tellar))].join(', '), it && harPris(it) ? parseNum(it.pris) : null]; })}); }
    else if (r === 'avvik'){ R.tittel = 'Avviksrapport'; R.tab.push({namn:'Avvik og kontrollpunkt', kol:[['Type'],['Nivå'],['Vare / seksjon'],['Detaljar'],['Status'],['Kontrollert av'],['Tidspunkt'],['Notat']], rader:c.avvik.filter(a => a.niva !== 'i' && (!f.sek || a.sekar.includes(f.sek))).map(a => [AVVIK.KAT[a.kat].namn, a.niva === 'r' ? 'Feil' : 'Kontroll', a.tittel, a.detalj, a.ok ? 'Kontrollert' : 'Open', a.kont && a.ok ? a.kont.av || '' : '', a.kont && a.ok ? fmtDT(a.kont.tid) : '', a.kont && a.ok ? a.kont.notat || '' : ''])}); }
    else if (r === 'logg'){ R.tittel = 'Endringshistorikk'; const ev = feedEvents(c, true).filter(e => (!f.sek || e.sek === f.sek)); R.tab.push({namn:'Hendingar', kol:[['Tidspunkt'],['Type'],['Person'],['Seksjon'],['Hending'],['Detaljar']], rader:ev.map(e => [fmtDT(e.tid), {ny:'Ny registrering', endra:'Endring', sletta:'Sletting', ferdig:'Status', admin:'Admin'}[e.kind] || e.kind, e.av || '', e.sek || '', e.tekst, e.sub || ''])}); }
    return R;
  },
  async rapport(r, fmt, f = {}){
    try{
      const R = this.bygg(r, f);
      if (!R.tab.length || !R.tab.some(t => t.rader.length)) return UI.toast('Rapporten har ingen rader med dette filteret', 'err');
      await this.ut(R, fmt);
    }catch(e){ UI.toast(e.message, 'err'); }
  },
  async lines(ls, fmt, t){ const R = {tittel:t, filt:[], tab:[this.lineTab(ls)]}; try{ await this.ut(R, fmt); }catch(e){ UI.toast(e.message, 'err'); } },
  head(){ const T = D.T, c = CALC.get(); return [[T.meta.firma || 'Krambua'], [`${T.meta.namn || 'Varetelling'} · verdsett per ${fmtD(T.meta.perDato)}`], [`Laga ${fmtDT(nowISO())} av ${adminNamn()} · lagerverdi ${kr(c.tot.kost)} kr`], [verdiGrunn()]]; },
  async ut(R, fmt){
    const fn = fNamn(R.tittel);
    if (fmt === 'csv'){
      const out = [];
      this.head().forEach(h => out.push(h[0])); out.push(R.tittel + (R.filt.length ? ' – ' + R.filt.join(', ') : '')); out.push('');
      const cell = (v, t) => { if (v == null) return ''; if (typeof v === 'number') return (t === 'kr' ? v.toFixed(2) : String(v)).replace('.', ','); const s = String(v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
      R.tab.forEach(t => { out.push(t.namn); if (t.under) out.push(t.under); out.push(t.kol.map(k => k[0]).join(';')); t.rader.forEach(r => out.push(r.map((v, i) => cell(v, t.kol[i][1])).join(';'))); if (t.sum) out.push(t.sum.map((v, i) => cell(v, t.kol[i][1])).join(';')); out.push(''); });
      lastNed(new Blob(['﻿' + out.join('\r\n')], {type:'text/csv;charset=utf-8'}), fn + '.csv'); UI.toast('CSV lasta ned', 'ok'); return;
    }
    if (fmt === 'xlsx'){
      await loadLib('xlsx');
      const wb = XLSX.utils.book_new(); const used = new Set();
      R.tab.forEach((t, ti) => {
        const aoa = [...this.head(), [R.tittel + (R.filt.length ? ' – ' + R.filt.join(', ') : '')], t.under ? [t.under] : [], [], t.kol.map(k => k[0]), ...t.rader, ...(t.sum ? [t.sum] : [])];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        const h0 = aoa.length - t.rader.length - (t.sum ? 1 : 0);
        for (let r = h0; r < aoa.length; r++) t.kol.forEach((k, ci) => { const ref = XLSX.utils.encode_cell({r, c:ci}); const cel = ws[ref]; if (cel && cel.t === 'n') cel.z = k[1] === 'kr' ? '#,##0.00' : k[1] === 'n3' ? '#,##0.###' : '0'; });
        ws['!cols'] = t.kol.map((k, i) => ({wch:Math.min(48, Math.max(k[0].length + 2, ...t.rader.slice(0, 300).map(r => String(r[i] ?? '').length + 1)))}));
        let nm = (t.namn || 'Ark').replace(/[\\/?*[\]:]/g, ' ').slice(0, 28) || 'Ark'; while (used.has(nm)) nm = nm.slice(0, 25) + ' ' + ti; used.add(nm);
        XLSX.utils.book_append_sheet(wb, ws, nm);
      });
      XLSX.writeFile(wb, fn + '.xlsx'); UI.toast('Excel-fil lasta ned', 'ok'); return;
    }
    if (fmt === 'pdf' || fmt === 'print') return PRINT.vis(R);
  }
};
