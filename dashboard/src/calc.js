/* ------------------------------ samandrag og kontroll (rekna ut frå reelle data) ------------------------------ */
const CALC = {
  _c:null,
  invalidate(){ this._c = null; },
  get(){ if (!this._c) this._c = this.build(); return this._c; },
  build(){
    const T = D.T, now = Date.now();
    const linjer = Object.values(T.linjer);
    const aktive = linjer.filter(l => !l.deleted).sort((a, b) => (a.tid || '').localeCompare(b.tid || '') || a.id.localeCompare(b.id));
    const sek = {}; allSek().forEach(s => sek[s.id] = {s, n:0, units:0, kost:0, inkl:0, eks:0, utan:0, keys:new Set(), tellarar:{}, sist:'', forst:'', avvik:{o:0, r:0}});
    const tel = {}; const varer = new Map(); const grp = {}; const omr = {}; const mvaS = {};
    let tot = {n:0, units:0, kost:0, inkl:0, eks:0, mva:0, utanLinjer:0, utanUnits:0, metodeI:0, metodeA:0};
    const C = new Map();
    for (const l of aktive){
      const c = lineCalc(l); C.set(l.id, c);
      tot.n++; tot.units += c.antal; tot.kost += c.kost; tot.inkl += c.inkl; tot.eks += c.eks; tot.mva += c.mva;
      if (c.manglar){ tot.utanLinjer++; tot.utanUnits += c.antal; }
      if (c.metode === 'I') tot.metodeI++; else tot.metodeA++;
      const S = sek[l.sek] || (sek[l.sek] = {s:{id:l.sek, namn:l.sek + ' (ukjend seksjon)', stad:'', omr:'X', ukjend:true}, n:0, units:0, kost:0, inkl:0, eks:0, utan:0, keys:new Set(), tellarar:{}, sist:'', forst:'', avvik:{o:0, r:0}});
      S.n++; S.units += c.antal; S.kost += c.kost; S.inkl += c.inkl; S.eks += c.eks; if (c.manglar) S.utan++; S.keys.add(grpKey(l));
      const tn = l.tellar || '(ukjend)';
      S.tellarar[tn] = (S.tellarar[tn] || 0) + 1;
      const ua = l.updatedAt || l.tid || ''; if (ua > S.sist) S.sist = ua; if (!S.forst || (l.tid || ua) < S.forst) S.forst = l.tid || ua;
      const t = tel[tn] || (tel[tn] = {namn:tn, n:0, units:0, kost:0, inkl:0, sek:{}, forst:'', sist:'', sistSek:'', sistVare:'', keys:new Set()});
      t.n++; t.units += c.antal; t.kost += c.kost; t.inkl += c.inkl; t.sek[l.sek] = (t.sek[l.sek] || 0) + 1; t.keys.add(grpKey(l));
      if (!t.forst || (l.tid || '') < t.forst) t.forst = l.tid || '';
      if ((l.tid || '') > t.sist){ t.sist = l.tid || ''; t.sistSek = l.sek; t.sistVare = l.namn; }
      const k = grpKey(l);
      const v = varer.get(k) || {k, key:l.key || null, namn:l.namn, varenr:l.varenr || '', ean:l.ean || '', eining:l.eining || 'stk', grp:grpOf(l), linjer:[], units:0, kost:0, inkl:0, eks:0, utan:0, sek:new Set(), tellarar:new Set(), prisar:new Set(), mva:new Set()};
      v.linjer.push(l); v.units += c.antal; v.kost += c.kost; v.inkl += c.inkl; v.eks += c.eks; if (c.manglar) v.utan++;
      v.sek.add(l.sek); v.tellarar.add(tn); if (harPris(l)) v.prisar.add(parseNum(l.pris)); v.mva.add(l.mva);
      varer.set(k, v);
      const g = grpOf(l) || 'Utan varegruppe'; const G = grp[g] || (grp[g] = {namn:g, n:0, units:0, kost:0, inkl:0}); G.n++; G.units += c.antal; G.kost += c.kost; G.inkl += c.inkl;
      const o = (sekById(l.sek) || {omr:'X'}).omr; const O = omr[o] || (omr[o] = {omr:o, namn:omrNamn(o), n:0, kost:0, inkl:0}); O.n++; O.kost += c.kost; O.inkl += c.inkl;
      const M = mvaS[l.mva] || (mvaS[l.mva] = {sats:l.mva, n:0, inkl:0, eks:0, mva:0, kost:0}); M.n++; M.inkl += c.inkl; M.eks += c.eks; M.mva += c.mva; M.kost += c.kost;
    }
    /* teljarar som berre står i lista, men ikkje har talt */
    Object.values(T.tellarar).filter(t => t && !t.deleted).forEach(t => { if (!tel[t.namn]) tel[t.namn] = {namn:t.namn, n:0, units:0, kost:0, inkl:0, sek:{}, forst:'', sist:'', sistSek:'', sistVare:'', keys:new Set(), berreListe:true}; });
    /* aktiv status frå reell aktivitet: siste registrering, endring eller ferdigmelding */
    const sistAkt = {};
    linjer.forEach(l => { const n = l.deleted || l.endraAv ? (l.endraAv || l.tellar) : l.tellar; const u = l.updatedAt || l.tid || ''; if (n && u > (sistAkt[n] || '')) sistAkt[n] = u; });
    Object.values(T.status).forEach(s => { if (s && s.av && (s.tid || '') > (sistAkt[s.av] || '')) sistAkt[s.av] = s.tid; });
    Object.values(tel).forEach(t => {
      t.akt = sistAkt[t.namn] || t.sist || '';
      const m = t.akt ? (now - new Date(t.akt).getTime()) / 60000 : 1e9;
      t.aktiv = m <= 15 ? 'a' : m <= 60 ? 'n' : '';
      t.ferdigSek = Object.keys(t.sek).filter(s => T.status[s] && T.status[s].ferdig);
      t.pagaarSek = Object.keys(t.sek).filter(s => !(T.status[s] && T.status[s].ferdig));
    });
    /* seksjonsstatus */
    const sekList = allSek().map(s => sek[s.id]).concat(Object.values(sek).filter(x => x.s.ukjend));
    const avvik = AVVIK.finn(aktive, C, varer, sek);
    avvik.forEach(a => { if (a.ok) return; (a.sekar || []).forEach(sid => { const S = sek[sid]; if (!S) return; if (a.niva === 'r') S.avvik.r++; else if (a.niva === 'o') S.avvik.o++; }); });
    sekList.forEach(S => {
      const st = T.status[S.s.id];
      S.ferdig = !!(st && st.ferdig); S.godkjent = !!(st && st.ferdig && st.godkjent); S.st = st || null;
      S.state = S.avvik.r ? 4 : (S.ferdig && (S.utan || S.avvik.o)) ? 3 : S.ferdig ? 2 : S.n ? 1 : 0;
      S.fase = S.ferdig ? 2 : S.n ? 1 : 0;
    });
    const sekAktive = sekList.filter(S => !S.s.ukjend);
    const ferdig = sekAktive.filter(S => S.ferdig).length, pagaar = sekAktive.filter(S => !S.ferdig && S.n).length, ikkje = sekAktive.filter(S => !S.ferdig && !S.n).length;
    let sist = ''; linjer.forEach(l => { const u = l.updatedAt || ''; if (u > sist) sist = u; });
    Object.values(T.status).forEach(s => { if (s && (s.updatedAt || '') > sist) sist = s.updatedAt; });
    const utanVarer = [...varer.values()].filter(v => v.utan > 0);
    return {aktive, C, sek, sekList, tel, varer, grp, omr, mvaS, tot, avvik, ferdig, pagaar, ikkje, totalSek:sekAktive.length,
      framdrift:sekAktive.length ? Math.round(ferdig / sekAktive.length * 100) : 0, sist, utanVarer,
      avvikOpne:avvik.filter(a => !a.ok && a.niva !== 'i'), aktiveTellarar:Object.values(tel).filter(t => t.aktiv === 'a')};
  }
};

/* ------------------------------ kontrollreglar ------------------------------ */
const AVVIK = {
  KAT:{
    pris:{namn:'Manglar pris', niva:'o', ikon:'tag', tekst:'Varer utan pris tel 0 kr i lagerverdien til pris er sett.'},
    dobbel:{namn:'Same vare registrert fleire gonger', niva:'o', ikon:'copy', tekst:'Kan vere rett (vara står fleire stader). Kontroller og godkjenn – same godkjenning som i teljeappen.'},
    mengd:{namn:'Unormalt høg mengd eller verdi', niva:'o', ikon:'trend', tekst:'Over 500 einingar, over 10× vanleg mengd for vara, eller over 15 000 kr på éi linje.'},
    prisavvik:{namn:'Pris skil seg frå varelista', niva:'o', ikon:'tag', tekst:'Prisen på linja avvik meir enn 25 % frå prisen i varelista.'},
    mva:{namn:'Mva skil seg frå varelista', niva:'o', ikon:'percent', tekst:'Mva-satsen på linja er ikkje den same som i varelista.'},
    motstrid:{namn:'Motstridande registreringar', niva:'o', ikon:'alert', tekst:'Same vare har ulik pris eller mva på ulike linjer.'},
    ugyldig:{namn:'Ugyldige data', niva:'r', ikon:'x', tekst:'Mengd 0 eller negativ, manglande namn, ukjend seksjon eller ugyldig mva.'},
    synk:{namn:'Synkronisering', niva:'r', ikon:'cloud', tekst:'Filer som ikkje kan lesast, eller endringar frå dashboardet som ikkje er lagra.'},
    tomferdig:{namn:'Ferdig seksjon utan varer', niva:'o', ikon:'box', tekst:'Seksjonen er merka ferdig, men har ingen registrerte linjer.'},
    uferdig:{namn:'Seksjonar som ikkje er ferdige', niva:'i', ikon:'clock', tekst:'Har registreringar, men er ikkje merka ferdig.'}
  },
  sigOf(ls){ return ls.map(l => l.id + '@' + (l.updatedAt || '')).sort().join(','); },
  finn(aktive, C, varer, sek){
    const T = D.T, out = [], kont = D.kontroll;
    const push = (kat, id, tittel, detalj, ls, sekar, ekstra = {}) => {
      const sig = ekstra.sig || this.sigOf(ls || []);
      const k = kont[id]; const ok = !!(k && k.ok && k.sig === sig);
      out.push({kat, id, tittel, detalj, linjer:ls || [], sekar:sekar || [], niva:this.KAT[kat].niva, sig, ok, kont:k || null, ...ekstra});
    };
    /* manglar pris – per vare */
    varer.forEach(v => { if (v.utan) { const ls = v.linjer.filter(l => !harPris(l)); push('pris', 'pris:' + v.k, v.namn, `${qty(ls.reduce((s, l) => s + (parseNum(l.antal) || 0), 0))} ${v.eining} i ${[...new Set(ls.map(l => l.sek))].join(', ')}`, ls, [...new Set(ls.map(l => l.sek))], {vare:v.k}); } });
    /* fleire registreringar – same reglar som appen (godkjenning ligg i T.dobbel) */
    varer.forEach(v => {
      if (v.linjer.length < 2) return;
      const sig = v.linjer.map(l => l.id).sort().join(',');
      const chk = T.dobbel[v.k]; const ok = !!(chk && chk.ok && chk.sig === sig);
      const sekN = new Set(v.linjer.map(l => l.sek)).size;
      out.push({kat:'dobbel', id:'dobbel:' + v.k, tittel:v.namn, detalj:`${v.linjer.length} linjer · ${sekN > 1 ? sekN + ' seksjonar (' + [...new Set(v.linjer.map(l => l.sek))].join(', ') + ')' : 'same seksjon ' + v.linjer[0].sek} · ${[...v.tellarar].join(', ')}`,
        linjer:v.linjer, sekar:[...v.sek], niva:'o', sig, ok, dobbel:{k:v.k, ls:v.linjer, sig}, kont:chk || null, sameSek:sekN === 1});
    });
    /* mengd / verdi */
    const medianPer = new Map();
    varer.forEach(v => { const a = v.linjer.map(l => parseNum(l.antal) || 0).sort((x, y) => x - y); medianPer.set(v.k, a[Math.floor(a.length / 2)] || 0); });
    aktive.forEach(l => {
      const c = C.get(l.id), a = c.antal, med = medianPer.get(grpKey(l)) || 0, n = varer.get(grpKey(l)).linjer.length;
      const grunn = [];
      if (a > 500) grunn.push(`${qty(a)} ${l.eining || 'stk'}`);
      if (n >= 3 && med > 0 && a > med * 10) grunn.push(`over 10× vanleg mengd (${qty(med)})`);
      if (c.inkl > 15000) grunn.push(`${kr0(c.inkl)} kr på éi linje`);
      if (grunn.length) push('mengd', 'mengd:' + l.id, l.namn, `${l.sek} · ${grunn.join(' · ')} · talt av ${l.tellar || '?'}`, [l], [l.sek]);
      if (a <= 0 || isNaN(parseNum(l.antal))) push('ugyldig', 'ugyldig-antal:' + l.id, l.namn || '(utan namn)', `${l.sek} · mengd ${l.antal}`, [l], [l.sek]);
      if (!String(l.namn || '').trim()) push('ugyldig', 'ugyldig-namn:' + l.id, '(utan namn)', `${l.sek} · ${l.ean || l.varenr || ''}`, [l], [l.sek]);
      if (!MVA_SATSAR.includes(parseNum(l.mva))) push('ugyldig', 'ugyldig-mva:' + l.id, l.namn, `${l.sek} · mva «${l.mva}»`, [l], [l.sek]);
      if (!sekById(l.sek)) push('ugyldig', 'ugyldig-sek:' + l.id, l.namn, `Seksjon «${l.sek}» finst ikkje`, [l], [l.sek]);
      const it = itemOf(l);
      if (it && harPris(l) && parseNum(it.pris) > 0){
        const d = Math.abs(parseNum(l.pris) - parseNum(it.pris)) / parseNum(it.pris);
        if (d > 0.25) push('prisavvik', 'prisavvik:' + l.id, l.namn, `${l.sek} · linje ${kr(parseNum(l.pris))} kr, varelista ${kr(parseNum(it.pris))} kr`, [l], [l.sek], {vare:grpKey(l)});
      }
      if (it && it.mva != null && parseNum(it.mva) !== parseNum(l.mva)) push('mva', 'mva:' + l.id, l.namn, `${l.sek} · linja ${l.mva} %, varelista ${it.mva} %`, [l], [l.sek]);
    });
    varer.forEach(v => {
      if (v.prisar.size > 1 || v.mva.size > 1){
        const d = []; if (v.prisar.size > 1) d.push('prisar ' + [...v.prisar].map(p => kr(p)).join(' / ')); if (v.mva.size > 1) d.push('mva ' + [...v.mva].join(' / ') + ' %');
        push('motstrid', 'motstrid:' + v.k, v.namn, d.join(' · ') + ' · ' + [...v.sek].join(', '), v.linjer, [...v.sek]);
      }
    });
    Object.values(sek).forEach(S => {
      const st = T.status[S.s.id];
      if (st && st.ferdig && !S.n && !S.s.ukjend) push('tomferdig', 'tomferdig:' + S.s.id, `${S.s.id} ${S.s.namn}`, `Merka ferdig ${fmtDT(st.tid)} av ${st.av || '?'}`, [], [S.s.id], {sig:'s@' + (st.updatedAt || '')});
      if (S.n && !(st && st.ferdig)) out.push({kat:'uferdig', id:'uferdig:' + S.s.id, tittel:`${S.s.id} ${S.s.namn}`, detalj:`${S.n} linjer · sist ${siden(S.sist)}`, linjer:[], sekar:[S.s.id], niva:'i', ok:false, sig:''});
    });
    (D.badFiles || []).forEach(b => push('synk', 'synk:' + b.fil, b.fil, b.grunn, [], [], {sig:'f@' + b.fil + '@' + ((D.files[b.fil] || {}).sha || '')}));
    if (koTal() && D.sync.state !== 'ok' && D.sync.err) out.push({kat:'synk', id:'synk:ko', tittel:'Endringar frå dashboardet er ikkje lagra', detalj:`${koTal()} endringar ventar · ${D.sync.err}`, linjer:[], sekar:[], niva:'r', ok:false, sig:''});
    return out;
  }
};
