/* ------------------------------ visningar ------------------------------ */
const V = {
  oversikt(c){
    const T = D.T, t = c.tot;
    const ro = c.avvikOpne.filter(a => a.niva === 'r').length;
    const units = c.varer.size;
    const top = [...c.varer.values()].sort((a, b) => b.kost - a.kost).slice(0, 6);
    const omr = Object.values(c.omr).sort((a, b) => b.kost - a.kost);
    const nyleg = feedEvents(c).slice(0, 7);
    const sekSt = c.sekList.filter(S => !S.s.ukjend);
    return `<div class="kpis">
      <button class="kpi hero" data-act="go" data-v="okonomi"><div class="kl">${ico('coins')}Lagerverdi (kostverdi eks. mva)</div><div class="kv">${kr(t.kost)}<small>kr</small></div><div class="ks">Utsalsverdi ${kr0(t.inkl)} kr inkl. mva · ${kr0(t.eks)} kr eks. mva</div></button>
      ${kpi('Varelinjer', nf0.format(t.n), `${nf0.format(units)} unike varer`, 'go" data-v="varer', '', 'list')}
      ${kpi('Talde einingar', qty(t.units), 'sum av alle mengder', 'go" data-v="varer', '', 'box')}
      ${kpi('Aktive teljarar', c.aktiveTellarar.length, `${Object.values(c.tel).filter(x => x.n).length} har talt i alt`, 'go" data-v="teljarar', c.aktiveTellarar.length ? 'good' : '', 'users')}
      ${kpi('Varer utan pris', c.utanVarer.length, `${nf0.format(t.utanLinjer)} linjer · ${qty(t.utanUnits)} einingar`, 'go" data-v="utanpris', c.utanVarer.length ? 'warn' : 'good', 'tag')}
      ${kpi('Ferdige seksjonar', `${c.ferdig}<small>/ ${c.totalSek}</small>`, `${c.pagaar} pågår · ${c.ikkje} ikkje starta`, 'go" data-v="seksjonar', '', 'grid')}
      ${kpi('Avvik til oppfølging', c.avvikOpne.length, ro ? `${ro} feil · ${c.avvikOpne.length - ro} til kontroll` : 'ingen feil', 'go" data-v="avvik', ro ? 'err' : c.avvikOpne.length ? 'warn' : 'good', 'shield')}
      ${kpi('Sist oppdatert', c.sist ? fmtKl(c.sist) : '–', c.sist ? siden(c.sist) + ' · ' + fmtD(c.sist) : 'ingen registreringar enno', 'go" data-v="live', '', 'clock')}
    </div>
    <div class="grid g-main">
      <div class="grid">
        <div class="card"><div class="card-h"><h2>Framdrift</h2><div class="sp"></div><button class="btn sm ghost" data-act="go" data-v="seksjonar">Alle seksjonar ${ico('chev')}</button></div>
          <div class="card-b" style="display:flex;gap:22px;align-items:center;flex-wrap:wrap">${ring(c.framdrift)}
            <div style="flex:1;min-width:240px"><div class="bar" style="height:12px"><i class="g" style="width:${c.ferdig / Math.max(1, c.totalSek) * 100}%"></i><i class="b" style="width:${c.pagaar / Math.max(1, c.totalSek) * 100}%"></i></div>
            <div class="legend"><span><i style="background:var(--green)"></i>Ferdig ${c.ferdig}</span><span><i style="background:var(--blue)"></i>Pågår ${c.pagaar}</span><span><i style="background:var(--grey)"></i>Ikkje starta ${c.ikkje}</span></div>
            <p class="small muted" style="margin:10px 0 0">Framdrift = seksjonar merka ferdige av ${c.totalSek} seksjonar i alt.</p>
            <div class="sec-strip" style="margin-top:12px">${sekSt.map(S => `<button class="st${S.state}" data-act="open-sek" data-id="${S.s.id}" title="${esc(S.s.id + ' ' + S.s.namn + ' – ' + STF[S.state])}">${S.s.id}</button>`).join('')}</div></div></div></div>
        <div class="card"><div class="card-h"><h2>Lagerverdi per område</h2><div class="sp"></div><button class="btn sm ghost" data-act="go" data-v="okonomi">Økonomi ${ico('chev')}</button></div><div class="card-b">${hbars(omr.map(o => ({l:o.namn, v:o.kost, act:`go" data-v="seksjonar`})))}</div></div>
        <div class="card"><div class="card-h"><h2>Varer med høgast lagerverdi</h2></div><div class="card-b">${hbars(top.map(v => ({l:v.namn, v:v.kost, act:`open-vare" data-id="${esc(v.k)}`})))}</div></div>
      </div>
      <div class="grid" style="align-content:start">
        ${c.avvikOpne.length || D.badFiles.length ? `<div class="card"><div class="card-h"><h2>Krev oppfølging</h2><div class="sp"></div><button class="btn sm ghost" data-act="go" data-v="avvik">Opne ${ico('chev')}</button></div><div class="card-b">${avvikSamandrag(c)}</div></div>` : ''}
        <div class="card"><div class="card-h"><h2>Teljarar no</h2><div class="sp"></div><button class="btn sm ghost" data-act="go" data-v="teljarar">Alle ${ico('chev')}</button></div><div class="card-b"><div class="ppl">${telListe(c, 6)}</div></div></div>
        <div class="card"><div class="card-h"><h2>Siste aktivitet</h2><div class="sp"></div><button class="btn sm ghost" data-act="go" data-v="logg">Logg ${ico('chev')}</button></div><div class="card-b"><div class="feed">${nyleg.map(feedRad).join('') || '<div class="empty small">Ingen aktivitet enno</div>'}</div></div></div>
      </div>
    </div>`;
  },

  live(c){
    const ev = feedEvents(c).filter(e => e.kind !== 'admin').slice(0, 60);
    const pagaar = c.sekList.filter(S => S.fase === 1).sort((a, b) => b.sist.localeCompare(a.sist));
    const now = Date.now(), slot = 10 * 60000, nS = 18, buck = new Array(nS).fill(0);
    c.aktive.forEach(l => { const t = new Date(l.tid).getTime(); const i = Math.floor((now - t) / slot); if (i >= 0 && i < nS) buck[nS - 1 - i]++; });
    const sisteTime = buck.slice(-6).reduce((a, b) => a + b, 0);
    return `<div class="kpis">
      ${kpi('Aktive no', c.aktiveTellarar.length, 'aktivitet siste 15 min', 'go" data-v="teljarar', c.aktiveTellarar.length ? 'good' : '', 'users')}
      ${kpi('Registreringar siste time', sisteTime, `${buck.reduce((a, b) => a + b, 0)} siste 3 timar`, 'go" data-v="varer', '', 'trend')}
      ${kpi('Seksjonar i arbeid', pagaar.length, `${c.ferdig} ferdige`, 'go" data-v="seksjonar', '', 'grid')}
      ${kpi('Sist registrert', c.sist ? fmtKl(c.sist) : '–', siden(c.sist), 'go" data-v="logg', '', 'clock')}
    </div>
    <div class="grid g-main">
      <div class="card"><div class="card-h"><h2>Registreringar fortløpande</h2><span class="bdg green">${ico('live')} Live</span><div class="sp"></div><span class="small muted">oppdaterer kvart ${POLL.ms / 1000}. sekund</span></div><div class="card-b"><div class="feed">${ev.map(feedRad).join('') || '<div class="empty">Ingen registreringar enno</div>'}</div></div></div>
      <div class="grid" style="align-content:start">
        <div class="card"><div class="card-h"><h2>Tempo siste 3 timar</h2></div><div class="card-b">${spark(buck)}<div class="small muted">Registreringar per 10. minutt</div></div></div>
        <div class="card"><div class="card-h"><h2>Teljarar</h2></div><div class="card-b"><div class="ppl">${telListe(c, 12)}</div></div></div>
        <div class="card"><div class="card-h"><h2>Seksjonar som pågår</h2></div><div class="card-b">${pagaar.length ? pagaar.map(S => `<div class="ai" data-act="open-sek" data-id="${S.s.id}" style="cursor:pointer;padding:9px 0"><div><div class="at">${codeChip(S.s.id, S.state)} ${esc(S.s.namn)}</div><div class="as">${S.n} linjer · ${Object.keys(S.tellarar).map(esc).join(', ')} · ${siden(S.sist)}</div></div><div class="num"><b>${kr0(S.kost)}</b> kr</div></div>`).join('') : '<div class="empty small">Ingen seksjonar i arbeid</div>'}</div></div>
      </div></div>`;
  },

  seksjonar(c){
    const st = UI.st('seksjonar');
    let L = c.sekList.slice();
    if (st.fase != null && st.fase !== '') L = L.filter(S => String(st.fase) === 'oppf' ? S.state >= 3 : S.fase === +st.fase);
    if (st.omr) L = L.filter(S => S.s.omr === st.omr);
    if (st.q){ const q = st.q.toLowerCase(); L = L.filter(S => (S.s.id + ' ' + S.s.namn + ' ' + (S.s.stad || '') + ' ' + Object.keys(S.tellarar).join(' ')).toLowerCase().includes(q)); }
    const omrar = [...new Set(c.sekList.map(S => S.s.omr))];
    const cnt = f => c.sekList.filter(S => f === 'oppf' ? S.state >= 3 : S.fase === f).length;
    return `<div class="toolbar"><div class="search">${ico('search')}<input class="inp" type="search" data-f="seksjonar.q" value="${esc(st.q || '')}" placeholder="Søk seksjon, stad eller teljar"></div>
      <div class="chipset">${[['', 'Alle', c.sekList.length], [0, 'Ikkje starta', cnt(0)], [1, 'Pågår', cnt(1)], [2, 'Ferdig', cnt(2)], ['oppf', 'Krev oppfølging', cnt('oppf')]].map(([v, l, n]) => `<button class="chip ${String(st.fase ?? '') === String(v) ? 'on' : ''}" data-act="setf" data-k="seksjonar.fase" data-v="${v}">${l} · ${n}</button>`).join('')}</div>
      <select class="inp" data-f="seksjonar.omr"><option value="">Alle område</option>${omrar.map(o => `<option value="${o}" ${st.omr === o ? 'selected' : ''}>${esc(omrNamn(o))}</option>`).join('')}</select></div>
      <div class="legend" style="margin:-2px 0 12px">${STF.map((s, i) => `<span><i style="background:var(--${['grey','blue','green','orange','red'][i]})"></i>${s}</span>`).join('')}</div>
      <div class="tiles">${L.map(S => tile(S)).join('') || '<div class="empty">Ingen seksjonar passar filteret</div>'}</div>`;
  },

  teljarar(c){
    const st = UI.st('teljarar'); st.sort = st.sort || 'akt'; st.dir = st.dir || 'desc';
    const rows = sortRows(Object.values(c.tel), st.sort, st.dir, {akt:t => t.akt || '', namn:t => t.namn, n:t => t.n, units:t => t.units, kost:t => t.kost, forst:t => t.forst || '', sist:t => t.sist || ''});
    return `<div class="tw"><table class="t"><thead><tr>${th('Teljar', 'namn', st)}${th('Status', 'akt', st)}<th>Tel no i</th>${th('Linjer', 'n', st, 'num')}${th('Einingar', 'units', st, 'num')}${th('Kostverdi', 'kost', st, 'num')}${th('Starta', 'forst', st)}${th('Siste registrering', 'sist', st)}<th>Seksjonar</th></tr></thead><tbody>
      ${rows.map(t => `<tr data-act="open-tel" data-id="${esc(t.namn)}" style="cursor:pointer"><td class="nowrap" style="display:flex;align-items:center;gap:9px">${avatar(t.namn, t.aktiv)}<b>${esc(t.namn)}</b></td>
        <td>${t.aktiv === 'a' ? '<span class="bdg green">Aktiv</span>' : t.aktiv === 'n' ? '<span class="bdg orange">Nyleg aktiv</span>' : t.n ? '<span class="bdg grey">Ikkje aktiv</span>' : '<span class="bdg grey">Ikkje starta</span>'}<div class="tiny muted">${t.akt ? siden(t.akt) : ''}</div></td>
        <td class="small">${t.sistSek ? codeChip(t.sistSek, (c.sek[t.sistSek] || {}).state) + ' ' + esc(sekNamn(t.sistSek)) + `<div class="tiny muted">${esc((sekById(t.sistSek) || {}).stad || '')}</div>` : '–'}</td>
        <td class="num">${nf0.format(t.n)}</td><td class="num">${qty(t.units)}</td><td class="num">${kr(t.kost)}</td>
        <td class="small nowrap">${esc(fmtDT(t.forst))}</td><td class="small nowrap">${esc(fmtDT(t.sist))}${t.sistVare ? `<div class="tiny muted nm" style="max-width:220px">${esc(t.sistVare)}</div>` : ''}</td>
        <td class="small">${t.ferdigSek.length ? `<span class="bdg green">${t.ferdigSek.length} ferdige</span> ` : ''}${t.pagaarSek.length ? `<span class="bdg blue">${t.pagaarSek.length} pågår</span>` : ''}</td></tr>`).join('')}
      </tbody></table></div><p class="small muted">Aktiv = registrering, endring eller ferdigmelding siste 15 minutt. Nyleg aktiv = siste time.</p>`;
  },

  varer(c){
    const st = UI.st('varer'); st.modus = st.modus || 'linjer';
    const T = D.T;
    let ls = Object.values(T.linjer);
    if (st.status !== 'sletta') ls = ls.filter(l => !l.deleted); else ls = ls.filter(l => l.deleted);
    if (st.sek) ls = ls.filter(l => l.sek === st.sek);
    if (st.tellar) ls = ls.filter(l => l.tellar === st.tellar);
    if (st.grp) ls = ls.filter(l => (grpOf(l) || 'Utan varegruppe') === st.grp);
    if (st.mva !== undefined && st.mva !== '') ls = ls.filter(l => String(l.mva) === String(st.mva));
    if (st.status === 'utan') ls = ls.filter(l => !prisOk(l));
    if (st.status === 'avvik'){ const m = avvikFor(); ls = ls.filter(l => m.has(l.id)); }
    if (st.status === 'endra') ls = ls.filter(l => l.endraAv);
    if (st.q){ const toks = st.q.toLowerCase().split(/\s+/).filter(Boolean); ls = ls.filter(l => { const s = (l.namn + ' ' + (l.varenr || '') + ' ' + (l.ean || '') + ' ' + l.sek + ' ' + (l.tellar || '') + ' ' + (l.merknad || '')).toLowerCase(); return toks.every(t => s.includes(t)); }); }
    const colsAll = LCOLS.map(x => x[0]);
    const cols = (lsGet(LSK.cols, null) || LCOLS.filter(x => x[2]).map(x => x[0])).filter(k => colsAll.includes(k));
    const filtrert = ['sek','tellar','grp','mva','status','q'].some(k => st[k] !== undefined && st[k] !== '');
    const tb = `<div class="toolbar"><div class="search">${ico('search')}<input class="inp" type="search" data-f="varer.q" value="${esc(st.q || '')}" placeholder="Søk namn, varenr., strekkode, teljar …"></div>
      <div class="seg"><button class="${st.modus === 'linjer' ? 'on' : ''}" data-act="setf" data-k="varer.modus" data-v="linjer">Teljelinjer</button><button class="${st.modus === 'varer' ? 'on' : ''}" data-act="setf" data-k="varer.modus" data-v="varer">Per vare</button></div>
      ${sekSel('', st.sek).replace('id=""', 'data-f="varer.sek"')}${tellarSel('', st.tellar).replace('id=""', 'data-f="varer.tellar"')}${grpSel('', st.grp).replace('id=""', 'data-f="varer.grp"')}${mvaSel('', st.mva).replace('id=""', 'data-f="varer.mva"')}
      <select class="inp" data-f="varer.status"><option value="">Alle aktive</option><option value="utan" ${st.status === 'utan' ? 'selected' : ''}>Utan pris</option><option value="avvik" ${st.status === 'avvik' ? 'selected' : ''}>Med avvik</option><option value="endra" ${st.status === 'endra' ? 'selected' : ''}>Endra i ettertid</option><option value="sletta" ${st.status === 'sletta' ? 'selected' : ''}>Sletta</option></select>
      ${filtrert ? `<button class="btn sm ghost" data-act="clear-f" data-v="varer">${ico('x')}Nullstill</button>` : ''}<div class="sp"></div>
      <span style="position:relative"><button class="btn" data-act="cols">${ico('cols')}Kolonnar</button>${st.colmenu ? `<div class="colmenu">${LCOLS.map(([k, l]) => `<label><input type="checkbox" data-act="col" data-k="${k}" ${cols.includes(k) ? 'checked' : ''}>${l}</label>`).join('')}</div>` : ''}</span>
      <button class="btn" data-act="exp-varer" data-fmt="xlsx">${ico('download')}Excel</button><button class="btn" data-act="exp-varer" data-fmt="csv">CSV</button></div>`;
    UI._varerFilter = ls;
    if (st.modus === 'varer'){
      const g = new Map(); ls.forEach(l => { const k = grpKey(l); g.has(k) ? g.get(k).push(l) : g.set(k, [l]); });
      let rows = [...g.entries()].map(([k, L]) => { const v = c.varer.get(k); let u = 0, ko = 0, i = 0; L.forEach(l => { const x = c.C.get(l.id) || lineCalc(l); u += x.antal; ko += x.kost; i += x.inkl; }); return {k, namn:L[0].namn, varenr:L[0].varenr || '', ean:L[0].ean || '', grp:grpOf(L[0]), n:L.length, u, ko, i, sek:[...new Set(L.map(l => l.sek))], tel:[...new Set(L.map(l => l.tellar))], utan:L.some(l => !harPris(l)), pris:harPris(L[0]) ? parseNum(L[0].pris) : null, eining:L[0].eining || 'stk', v}; });
      const vs = UI.st('varer'); vs.vsort = vs.vsort || 'ko'; vs.vdir = vs.vdir || 'desc';
      rows = sortRows(rows, vs.vsort, vs.vdir, {});
      const size = 200, p = UI.page.varerv || 0;
      let su = 0, sk = 0, si = 0; rows.forEach(r => { su += r.u; sk += r.ko; si += r.i; });
      const thv = (l, k, cls = '') => { const on = vs.vsort === k; return `<th class="sort ${cls} ${on ? 'on' : ''}" data-act="vsort" data-k="${k}">${l}<span class="ar">${on ? (vs.vdir === 'desc' ? '↓' : '↑') : '↕'}</span></th>`; };
      return tb + `<div class="tw"><table class="t"><thead><tr>${thv('Vare', 'namn')}${thv('Varenr.', 'varenr')}${thv('Varegruppe', 'grp')}${thv('Linjer', 'n', 'num')}${thv('Mengd', 'u', 'num')}${thv('Pris', 'pris', 'num')}${thv('Utsal inkl.', 'i', 'num')}${thv('Kostverdi', 'ko', 'num')}<th>Seksjonar</th><th>Talt av</th></tr></thead><tbody>
        ${rows.slice(p * size, (p + 1) * size).map(r => `<tr data-act="open-vare" data-id="${esc(r.k)}" style="cursor:pointer"><td class="nm"><b>${esc(r.namn)}</b>${r.n > 1 ? ` <span class="bdg grey">${r.n}×</span>` : ''}</td><td class="mono">${esc(r.varenr)}</td><td class="small">${esc(r.grp)}</td><td class="num">${r.n}</td><td class="num">${qty(r.u)} <span class="tiny muted">${esc(r.eining)}</span></td><td class="num">${r.utan ? '<span class="bdg orange">Manglar</span>' : kr(r.pris)}</td><td class="num">${kr(r.i)}</td><td class="num"><b>${kr(r.ko)}</b></td><td class="small">${r.sek.map(s => codeChip(s, (c.sek[s] || {}).state)).join(' ')}</td><td class="small">${r.tel.map(esc).join(', ')}</td></tr>`).join('')}
        </tbody><tfoot><tr><td>Sum (${nf0.format(rows.length)} varer)</td><td></td><td></td><td class="num">${nf0.format(ls.length)}</td><td class="num">${qty(su)}</td><td></td><td class="num">${kr(si)}</td><td class="num">${kr(sk)}</td><td></td><td></td></tr></tfoot></table></div>${pager('varerv', rows.length, size)}
        <p class="small muted">«Per vare» slår saman alle teljelinjer for same vare på tvers av seksjonar og teljarar. Summen er den same som for teljelinjene – ingenting blir telt dobbelt.</p>`;
    }
    const sel = UI.sel;
    const mass = sel.size && !locked() ? `<div class="massbar"><b>${sel.size} valde</b><div class="sp" style="flex:1"></div>
      <button class="btn sm" data-act="mass" data-op="mva">Sett mva</button><button class="btn sm" data-act="mass" data-op="grp">Sett varegruppe</button><button class="btn sm" data-act="mass" data-op="sek">Flytt til seksjon</button><button class="btn sm" data-act="mass" data-op="exp">Eksporter</button><button class="btn sm" data-act="mass" data-op="del">Slett</button><button class="btn sm" data-act="sel-none">Fjern val</button></div>` : '';
    return tb + mass + linjeTabell(ls, {st, cols, sel, pv:'varer', size:150, tab:'varer'}) + `<p class="small muted">Klikk på mengd, pris, mva eller merknad for å endre direkte. <kbd>Enter</kbd> lagrar, <kbd>Esc</kbd> avbryt, <kbd>Tab</kbd> går til neste. Alle endringar blir loggførte og synlege i teljeappen.</p>`;
  },

  utanpris(c){
    const st = UI.st('utanpris'); st.modus = st.modus || 'utan';
    let rows = st.modus === 'utan' ? c.utanVarer.slice() : [...c.varer.values()];
    if (st.q){ const toks = st.q.toLowerCase().split(/\s+/).filter(Boolean); rows = rows.filter(v => { const s = (v.namn + ' ' + v.varenr + ' ' + v.ean).toLowerCase(); return toks.every(t => s.includes(t)); }); }
    rows.sort((a, b) => b.units - a.units || a.namn.localeCompare(b.namn, 'nb'));
    if (st.modus !== 'utan') rows = rows.slice(0, 300);
    const tot = c.tot;
    const ingen = !rows.length;
    return `<div class="kpis">${kpi('Varer utan pris', c.utanVarer.length, `${nf0.format(tot.utanLinjer)} linjer`, 'setf" data-k="utanpris.modus" data-v="utan', c.utanVarer.length ? 'warn' : 'good', 'tag')}${kpi('Einingar utan pris', qty(tot.utanUnits), 'tel 0 kr i lagerverdien', 'setf" data-k="utanpris.modus" data-v="utan', '', 'box')}${kpi('Lagerverdi no', kr0(tot.kost) + '<small>kr</small>', 'blir rekna om straks du set pris', 'go" data-v="okonomi', '', 'coins')}</div>
      <div class="toolbar"><div class="search">${ico('search')}<input class="inp" type="search" data-f="utanpris.q" value="${esc(st.q || '')}" placeholder="Søk varenamn, varenr. eller strekkode"></div>
      <div class="seg"><button class="${st.modus === 'utan' ? 'on' : ''}" data-act="setf" data-k="utanpris.modus" data-v="utan">Utan pris</button><button class="${st.modus === 'alle' ? 'on' : ''}" data-act="setf" data-k="utanpris.modus" data-v="alle">Endre pris på talde varer</button></div>
      <div class="sp"></div><button class="btn" data-act="exp-rapport" data-r="utanpris" data-fmt="xlsx">${ico('download')}Eksporter</button></div>
      ${locked() ? '<div class="banner warn">' + ico('lock') + '<span>Teljinga er låst – prisar kan ikkje endrast.</span></div>' : ''}
      ${ingen ? `<div class="card"><div class="empty">${ico('check')}${st.modus === 'utan' ? 'Alle talde varer har pris.' : 'Ingen varer passar søket.'}</div></div>` : `
      <div class="tw"><table class="t" id="pristab"><thead><tr><th>Vare</th><th>Varenr. / strekkode</th><th class="num">Talt</th><th>Seksjonar</th><th>Talt av</th><th class="num">${st.modus === 'utan' ? 'Varelista' : 'Pris no'}</th><th class="num">Ny pris inkl. mva</th><th class="num">Verknad på lagerverdi</th></tr></thead><tbody>
      ${rows.map((v, i) => { const it = v.key && D.catAll[v.key]; const pNo = v.prisar.size === 1 ? [...v.prisar][0] : null; return `<tr class="prisrow" data-k="${esc(v.k)}"><td class="nm"><span class="link" data-act="open-vare" data-id="${esc(v.k)}"><b>${esc(v.namn)}</b></span>${v.utan && v.utan < v.linjer.length ? `<div class="tiny muted">${v.utan} av ${v.linjer.length} linjer manglar pris</div>` : ''}</td>
        <td class="mono">${esc(v.varenr || '')}<div class="tiny muted">${esc(v.ean || '')}</div></td><td class="num">${qty(v.units)} <span class="tiny muted">${esc(v.eining)}</span></td>
        <td class="small">${[...v.sek].map(s => codeChip(s, (c.sek[s] || {}).state)).join(' ')}</td><td class="small">${[...v.tellarar].map(esc).join(', ')}</td>
        <td class="num small">${st.modus === 'utan' ? (it && harPris(it) ? kr(parseNum(it.pris)) : '<span class="muted">–</span>') : (pNo != null ? kr(pNo) : v.prisar.size > 1 ? '<span class="bdg orange">Ulike</span>' : '<span class="bdg orange">Manglar</span>')}</td>
        <td class="num"><input class="inp pin" inputmode="decimal" data-k="${esc(v.k)}" data-i="${i}" ${locked() ? 'disabled' : ''} placeholder="${st.modus === 'utan' && it && harPris(it) ? esc(String(it.pris).replace('.', ',')) : '0,00'}" style="width:118px;text-align:right" aria-label="Ny pris for ${esc(v.namn)}"></td>
        <td class="num impact" data-imp="${esc(v.k)}"></td></tr>`; }).join('')}</tbody></table></div>
      <p class="small muted">Skriv pris inkl. mva og trykk <kbd>Enter</kbd> – prisen blir lagra og du går rett til neste vare. <kbd>↑</kbd>/<kbd>↓</kbd> flyttar mellom radene. Pris 0 er ein gyldig pris (t.d. gratisvarer); tomt felt betyr at prisen framleis manglar. Prisen blir sett på dei talde linjene ${st.modus === 'utan' ? 'som manglar pris' : 'for vara'} og i varelista, slik at nye skanningar òg får han.</p>`}`;
  },

  innpris(c){
    const st = UI.st('innpris'); st.modus = st.modus || 'ventar';
    const alle = D.forslag || [], M = D.forslagMeta || {};
    const fi = v => v == null || v === '' ? '' : String(v).replace('.', ',');
    const rows = alle.filter(g => st.modus === 'alle' || ipStatus(g) === st.modus);
    const n = s => alle.filter(g => ipStatus(g) === s).length;
    const sumV = gs => gs.reduce((a, g) => a + OPS.ipLinjer(g).reduce((b, l) => b + (parseNum(l.antal) || 0), 0) * (ipStatus(g) === 'ok' ? (D.kontroll['innpris:' + g.id].pris) : g.innpris), 0);
    if (!alle.length) return `<div class="card"><div class="empty">${ico(D.forslagFeil === 'tilgang' ? 'lock' : 'check')}${D.forslagFeil === 'tilgang' ? 'Kontrollsenteret får ikkje lese prisforslaga. Nøkkelen (GitHub-token) må ha lesetilgang til repoet Krambua-varelager-data.' : D.forslagFeil === 'nett' ? 'Fekk ikkje henta prisforslaga. Prøv igjen seinare.' : 'Ingen prisforslag å godkjenne.'}</div></div>`;
    const seg = (k, t) => `<button class="${st.modus === k ? 'on' : ''}" data-act="setf" data-k="innpris.modus" data-v="${k}">${t}</button>`;
    return `<div class="kpis">${kpi('Ventar på deg', n('ventar'), kr(sumV(alle.filter(g => ipStatus(g) === 'ventar'))) + ' kr i forslag', 'setf" data-k="innpris.modus" data-v="ventar', n('ventar') ? 'warn' : 'good', 'coins')}${kpi('Godkjende', n('ok'), kr(sumV(alle.filter(g => ipStatus(g) === 'ok'))) + ' kr i lagerverdi', 'setf" data-k="innpris.modus" data-v="ok', 'good', 'check')}${kpi('Avviste', n('avvist'), 'blir ikkje brukte', 'setf" data-k="innpris.modus" data-v="avvist', '', 'x')}</div>
      <div class="banner">${ico('tag')}<span>${esc(M.kjelde || 'Prisforslag')}. Prisen gjeld <b>per eining slik vara er talt</b> (eske, pose, stk …) og blir lagra som <b>innkjøpspris eks. mva</b> – ikkje som utsalspris. Ingenting blir endra før du trykkjer «Godkjenn». Du kan rette prisen før du godkjenner.</span></div>
      <div class="toolbar"><div class="seg">${seg('ventar', 'Ventar')}${seg('ok', 'Godkjende')}${seg('avvist', 'Avviste')}${seg('alle', 'Alle')}</div></div>
      ${locked() ? '<div class="banner warn">' + ico('lock') + '<span>Teljinga er låst – prisar kan ikkje endrast.</span></div>' : ''}
      ${rows.length ? `<div class="tw"><table class="t"><thead><tr><th>Vare hos ASKO</th><th>Pakning hos ASKO</th><th>Talt hos oss</th><th class="num">Innkjøpspris per eining</th><th class="num">Verdi</th><th></th></tr></thead><tbody>
      ${rows.map(g => {
        const ls = OPS.ipLinjer(g), s = ipStatus(g), k = D.kontroll['innpris:' + g.id];
        const mengd = ls.reduce((a, l) => a + (parseNum(l.antal) || 0), 0), pris = s === 'ok' ? k.pris : g.innpris;
        const borte = (g.linjer || []).length - ls.length;
        return `<tr data-ip="${esc(g.id)}"><td class="nm"><b>${esc(g.askoNamn)}</b><div class="tiny muted">ASKO ${esc(g.askoNr)}${g.sikker ? '' : ' · <span class="bdg orange">Sjekk</span>'}${g.merknad ? ' · ' + esc(g.merknad) : ''}</div></td>
          <td class="small">${esc(g.pakke)}<div class="tiny muted">${kr(g.pakkepris)} kr per ${esc(g.askoEining)}</div></td>
          <td class="small">${ls.map(l => `${codeChip(l.sek)} ${esc(l.namn)} · <b>${qty(parseNum(l.antal))} ${esc(l.eining || 'stk')}</b>`).join('<br>')}${borte ? `<div class="tiny muted">${borte} linje${borte > 1 ? 'r' : ''} finst ikkje lenger</div>` : ''}</td>
          <td class="num">${s === 'ventar' && !locked() ? `<input class="inp ip-pin" inputmode="decimal" data-id="${esc(g.id)}" value="${fi(pris)}" style="width:110px;text-align:right"><div class="tiny muted">kr per ${esc(g.eining)}</div>` : `<b>${kr(pris)}</b> <span class="tiny muted">per ${esc(g.eining)}</span>`}</td>
          <td class="num">${kr(mengd * pris)}</td>
          <td class="num" style="white-space:nowrap">${locked() ? '' : s === 'ventar' ? `<button class="btn pri sm" data-act="ip-ok" data-id="${esc(g.id)}" ${ls.length ? '' : 'disabled'}>${ico('check')}Godkjenn</button> <button class="btn sm" data-act="ip-nei" data-id="${esc(g.id)}">Avvis</button>` : `<span class="bdg ${s === 'ok' ? 'green' : ''}">${s === 'ok' ? 'Godkjend' : 'Avvist'}</span> <button class="btn sm" data-act="ip-angre" data-id="${esc(g.id)}">Angre</button>`}</td></tr>`;
      }).join('')}</tbody></table></div>` : `<div class="card"><div class="empty">${ico('check')}${st.modus === 'ventar' ? 'Alle forslaga er vurderte.' : 'Ingen forslag her.'}</div></div>`}
      <p class="small muted">Godkjend pris blir lagra på teljelinjene som innkjøpspris, og kostverdien blir mengd × innkjøpspris. Alt blir loggført. «Angre» tek prisen bort att.</p>`;
  },

  avvik(c){
    const st = UI.st('avvik');
    const g = {}; c.avvik.forEach(a => (g[a.kat] = g[a.kat] || []).push(a));
    const order = ['synk','ugyldig','pris','mengd','prisavvik','mva','motstrid','dobbel','tomferdig','uferdig'];
    const visOk = !!st.visOk;
    const tot = c.avvikOpne.length;
    return `<div class="toolbar"><div class="chipset"><button class="chip ${visOk ? '' : 'on'}" data-act="setf" data-k="avvik.visOk" data-v="">Opne</button><button class="chip ${visOk ? 'on' : ''}" data-act="setf" data-k="avvik.visOk" data-v="1">Vis òg kontrollerte</button></div><div class="sp"></div><button class="btn" data-act="exp-rapport" data-r="avvik" data-fmt="xlsx">${ico('download')}Avviksrapport</button></div>
      ${tot ? '' : `<div class="banner ok">${ico('check')}<span>Ingen opne avvik. Alt som er kontrollert, er merka.</span></div>`}
      <div class="avvik-g">${order.filter(k => g[k]).map(k => {
        const K = AVVIK.KAT[k]; const all = g[k]; const open = all.filter(a => !a.ok); const vis = visOk ? all : open;
        if (!vis.length && !visOk) return '';
        const coll = st['c_' + k] ?? (open.length > 8);
        return `<div class="card"><div class="ag-h" data-act="tog" data-k="avvik.c_${k}" data-cur="${coll ? 1 : 0}">${ico(K.ikon)}<h3>${esc(K.namn)}</h3><span class="bdg ${open.length ? (K.niva === 'r' ? 'red' : K.niva === 'i' ? 'blue' : 'orange') : 'green'}">${open.length} ${K.niva === 'i' ? '' : 'opne'}</span>${all.length - open.length ? `<span class="bdg green">${all.length - open.length} kontrollert</span>` : ''}<span class="muted" style="display:inline-flex;transform:rotate(${coll ? 0 : 90}deg);transition:transform .15s">${ico('chev')}</span></div>
          ${coll ? '' : `<div class="ag-b"><div class="ai" style="background:var(--panel2)"><div class="as">${esc(K.tekst)}</div><div></div></div>${vis.slice(0, 150).map(a => avvikRad(a)).join('')}${vis.length > 150 ? `<div class="ai"><div class="as">… og ${vis.length - 150} til</div></div>` : ''}</div>`}</div>`;
      }).join('')}</div>`;
  },

  okonomi(c){
    const T = D.T, t = c.tot;
    const sek = c.sekList.filter(S => S.n).sort((a, b) => b.kost - a.kost);
    const grp = Object.values(c.grp).sort((a, b) => b.kost - a.kost);
    const tel = Object.values(c.tel).filter(x => x.n).sort((a, b) => b.kost - a.kost);
    const omr = Object.values(c.omr).sort((a, b) => b.kost - a.kost);
    const top = [...c.varer.values()].sort((a, b) => b.kost - a.kost).slice(0, 15);
    const mva = Object.values(c.mvaS).sort((a, b) => b.sats - a.sats);
    const ark = D.arkiv2025;
    return `<div class="banner info">${ico('coins')}<span>${esc(verdiGrunn())} ${t.metodeI ? `${nf0.format(t.metodeI)} linjer er rekna frå innkjøpspris.` : 'Ingen linjer har innkjøpspris, så alt er rekna med avanse.'}</span></div>
      <div class="kpis">
        <button class="kpi hero" data-act="go" data-v="rapportar"><div class="kl">${ico('coins')}Varebeholdning til balansen</div><div class="kv">${kr(t.kost)}<small>kr</small></div><div class="ks">kostverdi eks. mva per ${esc(fmtD(T.meta.perDato))}</div></button>
        ${kpi('Utsalsverdi inkl. mva', kr0(t.inkl) + '<small>kr</small>', `herav mva ${kr0(t.mva)} kr`, 'go" data-v="varer', '', 'tag')}
        ${kpi('Utsalsverdi eks. mva', kr0(t.eks) + '<small>kr</small>', `avanse ${nf0.format(parseNum(T.meta.avanse) || 0)} % → kost`, 'go" data-v="innstillingar', '', 'percent')}
        ${kpi('Snittverdi per linje', kr0(t.n ? t.kost / t.n : 0) + '<small>kr</small>', `${kr0(c.varer.size ? t.kost / c.varer.size : 0)} kr per unik vare`, 'go" data-v="varer', '', 'trend')}
        ${kpi('Utan pris', c.utanVarer.length + '<small>varer</small>', `${qty(t.utanUnits)} einingar tel 0 kr`, 'go" data-v="utanpris', c.utanVarer.length ? 'warn' : 'good', 'alert')}
        ${ark ? kpi('Varetelling 2025', kr0(ark.kost) + '<small>kr</small>', locked() ? `${t.kost >= ark.kost ? '+' : '−'}${kr0(Math.abs(t.kost - ark.kost))} kr mot i fjor (kostverdi)` : `kostverdi i fjor – i år er ${c.framdrift} % av seksjonane ferdige`, 'go" data-v="ferdig', '', 'clock') : ''}
      </div>
      <div class="grid g2">
        <div class="card"><div class="card-h"><h2>Per seksjon</h2></div><div class="card-b">${hbars(sek.map(S => ({l:S.s.id + ' ' + S.s.namn, lh:codeChip(S.s.id, S.state) + ' ' + esc(S.s.namn), v:S.kost, act:`open-sek" data-id="${S.s.id}`})))}</div></div>
        <div class="card"><div class="card-h"><h2>Per varegruppe</h2></div><div class="card-b">${hbars(grp.map(g => ({l:g.namn, v:g.kost, act:`go-varer-grp" data-id="${esc(g.namn)}`})))}${grp.length === 1 && grp[0].namn === 'Utan varegruppe' ? '<p class="small muted">Varelista har ikkje varegrupper enno. Sett dei under Alle varer (vel linjer → «Sett varegruppe») eller importer varelista frå PCK med varegruppe-kolonne.</p>' : ''}</div></div>
        <div class="card"><div class="card-h"><h2>Per område / lokasjon</h2></div><div class="card-b">${hbars(omr.map(o => ({l:o.namn, v:o.kost})))}</div></div>
        <div class="card"><div class="card-h"><h2>Per teljar</h2></div><div class="card-b">${hbars(tel.map(x => ({l:x.namn, v:x.kost, c:farge(x.namn), act:`open-tel" data-id="${esc(x.namn)}`})))}</div></div>
        <div class="card"><div class="card-h"><h2>Per mva-sats</h2></div><div class="card-b"><table class="t"><thead><tr><th>Mva</th><th class="num">Linjer</th><th class="num">Inkl. mva</th><th class="num">Mva</th><th class="num">Eks. mva</th><th class="num">Kostverdi</th></tr></thead><tbody>${mva.map(m => `<tr><td>${m.sats} %</td><td class="num">${m.n}</td><td class="num">${kr(m.inkl)}</td><td class="num">${kr(m.mva)}</td><td class="num">${kr(m.eks)}</td><td class="num"><b>${kr(m.kost)}</b></td></tr>`).join('')}</tbody><tfoot><tr><td>Sum</td><td class="num">${t.n}</td><td class="num">${kr(t.inkl)}</td><td class="num">${kr(t.mva)}</td><td class="num">${kr(t.eks)}</td><td class="num">${kr(t.kost)}</td></tr></tfoot></table></div></div>
        <div class="card"><div class="card-h"><h2>Høgast lagerverdi</h2></div><div class="card-b">${hbars(top.map(v => ({l:v.namn, v:v.kost, act:`open-vare" data-id="${esc(v.k)}`})))}</div></div>
      </div>`;
  },

  rapportar(c){
    const st = UI.st('rapportar');
    const R = [
      ['full', 'Fullstendig varetellingsrapport', 'Alle teljelinjer per seksjon med summar, mva og kostverdi.', 'file'],
      ['okonomi', 'Økonomisk samandrag', 'Lagerverdi per seksjon, område, varegruppe, mva og teljar.', 'coins'],
      ['seksjon', 'Rapport per seksjon', 'Éin seksjon eller alle, med teljarar og status.', 'grid'],
      ['tellar', 'Rapport per teljar', 'Kva kvar teljar har registrert.', 'users'],
      ['grp', 'Rapport per varegruppe', 'Lagerverdi og varer per varegruppe.', 'tag'],
      ['utanpris', 'Varer utan pris', 'Alle varer som manglar pris, med mengd og stad.', 'alert'],
      ['avvik', 'Avviksrapport', 'Alle kontrollpunkt, opne og kontrollerte.', 'shield'],
      ['logg', 'Endringshistorikk', 'Alle registreringar og endringar med gammal og ny verdi.', 'clock']
    ];
    return `<div class="card" style="margin-bottom:16px"><div class="card-b"><div class="toolbar" style="margin:0"><b>Filter for rapportane:</b>${sekSel('', st.sek).replace('id=""', 'data-f="rapportar.sek"')}${tellarSel('', st.tellar).replace('id=""', 'data-f="rapportar.tellar"')}${grpSel('', st.grp).replace('id=""', 'data-f="rapportar.grp"')}<span class="small muted">Gjeld alle rapportane under. Summar og datoar kjem med.</span></div></div></div>
      <div class="tiles">${R.map(([id, t, s, i]) => `<div class="tile" style="cursor:default;--stc:var(--acc)"><div class="tt">${ico(i)}<span class="tn">${t}</span></div><div class="ts" style="white-space:normal">${s}</div>
        <div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap"><button class="btn sm" data-act="exp-rapport" data-r="${id}" data-fmt="xlsx">Excel</button><button class="btn sm" data-act="exp-rapport" data-r="${id}" data-fmt="csv">CSV</button><button class="btn sm" data-act="exp-rapport" data-r="${id}" data-fmt="pdf">Skriv ut / PDF</button></div></div>`).join('')}</div>
      <p class="small muted">Rapporten til revisor med signaturfelt og tellelister for utskrift ligg framleis i teljeappen (Rapport-sida), slik at oppsettet de har brukt blir uendra.</p>`;
  },

  logg(c){
    const st = UI.st('logg');
    let ev = feedEvents(c, true);
    if (st.type) ev = ev.filter(e => e.kind === st.type);
    if (st.av) ev = ev.filter(e => e.av === st.av);
    if (st.sek) ev = ev.filter(e => e.sek === st.sek);
    if (st.q){ const q = st.q.toLowerCase(); ev = ev.filter(e => (e.tekst + ' ' + (e.sub || '') + ' ' + (e.av || '')).toLowerCase().includes(q)); }
    const folk = [...new Set(feedEvents(c, true).map(e => e.av).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb'));
    const size = 100, p = UI.page.logg || 0;
    return `<div class="toolbar"><div class="search">${ico('search')}<input class="inp" type="search" data-f="logg.q" value="${esc(st.q || '')}" placeholder="Søk i historikken"></div>
      <select class="inp" data-f="logg.type"><option value="">Alle hendingar</option>${[['ny','Nye registreringar'],['endra','Endringar'],['sletta','Slettingar'],['ferdig','Seksjonsstatus'],['admin','Admin-endringar']].map(([v, l]) => `<option value="${v}" ${st.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <select class="inp" data-f="logg.av"><option value="">Alle personar</option>${folk.map(n => `<option ${st.av === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>${sekSel('', st.sek).replace('id=""', 'data-f="logg.sek"')}
      <div class="sp"></div><button class="btn" data-act="exp-rapport" data-r="logg" data-fmt="xlsx">${ico('download')}Eksporter</button></div>
      <div class="card"><div class="card-b"><div class="feed">${ev.slice(p * size, (p + 1) * size).map(feedRad).join('') || '<div class="empty">Ingen hendingar passar filteret</div>'}</div></div></div>${pager('logg', ev.length, size)}
      <p class="small muted">Hendingar frå teljeappen blir henta frå sjølve registreringane (oppretta, sist endra og av kven). Endringar gjorde i dashboardet blir i tillegg loggførte med gammal og ny verdi.</p>`;
  },

  ferdig(c){
    const T = D.T, L = locked();
    const ikkjeFerdig = c.sekList.filter(S => !S.s.ukjend && !S.ferdig && S.n);
    const tomme = c.sekList.filter(S => !S.s.ukjend && !S.ferdig && !S.n);
    const raude = c.avvikOpne.filter(a => a.niva === 'r'), oransje = c.avvikOpne.filter(a => a.niva === 'o');
    const synk = koTal() === 0 && !D.badFiles.length;
    const nyeTel = Object.values(c.tel).filter(x => x.aktiv === 'a');
    const ck = (ok, tittel, tekst, act, warnOnly) => `<div class="ck"><span class="ci ${ok ? 'ok' : warnOnly ? 'no' : 'bad'}">${ok ? '✓' : '!'}</span><div><b>${tittel}</b><div class="small muted">${tekst}</div></div>${act || ''}</div>`;
    return `${L ? `<div class="banner ok">${ico('lock')}<span><b>Godkjend og låst</b> ${esc(fmtDT(T.avslutta.tid))} av ${esc(T.avslutta.av)}. Teljeappen tek ikkje imot endringar.</span><div class="sp"></div><button class="btn sm" data-act="reopen">${ico('unlock')}Opne att</button></div>` : ''}
      <div class="grid g-main"><div class="card"><div class="card-h"><h2>Sjekkliste før godkjenning</h2></div><div class="card-b"><div class="checks">
        ${ck(!ikkjeFerdig.length, 'Alle seksjonar med varer er merka ferdige', ikkjeFerdig.length ? `${ikkjeFerdig.length} pågår: ${ikkjeFerdig.map(S => S.s.id).join(', ')}` : `${c.ferdig} ferdige`, ikkjeFerdig.length ? `<button class="btn sm" data-act="go" data-v="seksjonar" data-f="fase" data-fv="1">Vis</button>` : '')}
        ${ck(!tomme.length, 'Ingen seksjonar står urørte', tomme.length ? `${tomme.length} utan registreringar: ${tomme.map(S => S.s.id).join(', ')}. Merk dei ferdige om dei er tomme.` : 'Alle seksjonar er starta', tomme.length ? `<button class="btn sm" data-act="go" data-v="seksjonar" data-f="fase" data-fv="0">Vis</button>` : '', true)}
        ${ck(!c.utanVarer.length, 'Alle varer har pris', c.utanVarer.length ? `${c.utanVarer.length} varer (${qty(c.tot.utanUnits)} einingar) manglar pris og tel 0 kr` : 'Ingen manglar pris', c.utanVarer.length ? `<button class="btn sm" data-act="go" data-v="utanpris">Set prisar</button>` : '')}
        ${ck(!raude.length, 'Ingen feil i data', raude.length ? `${raude.length} feil må rettast` : 'Ingen ugyldige registreringar', raude.length ? `<button class="btn sm" data-act="go" data-v="avvik">Vis</button>` : '')}
        ${ck(!oransje.length, 'Alle kontrollpunkt er behandla', oransje.length ? `${oransje.length} avvik er ikkje merka kontrollerte` : 'Alt er kontrollert', oransje.length ? `<button class="btn sm" data-act="go" data-v="avvik">Vis</button>` : '', true)}
        ${ck(synk, 'Alt er synkronisert', synk ? 'Alle endringar frå dashboardet er lagra' : `${koTal()} endringar ventar${D.badFiles.length ? ', ' + D.badFiles.length + ' filer kan ikkje lesast' : ''}`, '')}
        ${ck(!nyeTel.length, 'Ingen teljarar er aktive no', nyeTel.length ? `${nyeTel.map(x => x.namn).join(', ')} har registrert siste 15 min` : 'Ingen aktivitet siste 15 min', '', true)}
      </div></div></div>
      <div class="card"><div class="card-h"><h2>Endeleg resultat</h2></div><div class="card-b"><dl class="dlist">
        <dt>Varetelling</dt><dd>${esc(T.meta.namn || '')}</dd><dt>Firma</dt><dd>${esc(T.meta.firma || '')}${T.meta.orgnr ? ' · ' + esc(T.meta.orgnr) : ''}</dd><dt>Verdsett per</dt><dd>${esc(fmtD(T.meta.perDato))}</dd>
        <dt>Varelinjer</dt><dd>${nf0.format(c.tot.n)}</dd><dt>Unike varer</dt><dd>${nf0.format(c.varer.size)}</dd><dt>Einingar</dt><dd>${qty(c.tot.units)}</dd>
        <dt>Utsal inkl. mva</dt><dd>${kr(c.tot.inkl)} kr</dd><dt>Lagerverdi</dt><dd style="font-size:18px">${kr(c.tot.kost)} kr</dd></dl>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">${L ? '' : `<button class="btn ok" data-act="lock">${ico('lock')}Godkjenn og lås</button>`}<button class="btn" data-act="exp-rapport" data-r="full" data-fmt="pdf">${ico('download')}Sluttrapport (skriv ut / PDF)</button><button class="btn" data-act="exp-rapport" data-r="full" data-fmt="xlsx">Excel</button></div>
        <p class="small muted" style="margin-bottom:0">Godkjenning låser teljinga i teljeappen òg. Opning krev grunngiving og blir loggført.</p></div></div></div>
      <div class="card" style="margin-top:16px"><div class="card-h"><h2>Historiske varetellingar</h2></div><div class="card-b" id="hist">${histHTML()}</div></div>`;
  },

  innstillingar(c){
    const T = D.T, m = T.meta, cfg = ghCfg();
    const devs = Object.values(D.devs).sort((a, b) => (b.skrive || '').localeCompare(a.skrive || ''));
    const tema = lsGet(LSK.theme, 'auto');
    return `<div class="grid g2">
      <div class="card"><div class="card-h"><h2>Om teljinga</h2></div><div class="card-b">
        ${[['namn','Namn på teljinga','text'],['firma','Firma','text'],['orgnr','Org.nr.','text'],['stad','Stad','text'],['perDato','Verdsett per (dato)','date'],['avanse','Avanse for kostverdi (%)','text']].map(([k, l, t]) => `<div class="fld"><label for="m-${k}">${l}</label><input class="inp" id="m-${k}" type="${t}" value="${esc(m[k] ?? '')}" ${locked() ? 'disabled' : ''}></div>`).join('')}
        <button class="btn pri" data-act="save-meta" ${locked() ? 'disabled' : ''}>Lagre</button><p class="small muted">Endringar her gjeld i teljeappen òg, og blir loggførte.</p></div></div>
      <div class="grid" style="align-content:start">
        <div class="card"><div class="card-h"><h2>Deg og visning</h2></div><div class="card-b">
          <div class="fld"><label for="s-admin">Namnet ditt (står i loggen)</label><input class="inp" id="s-admin" value="${esc(adminNamn())}"></div>
          <div class="fld"><label for="s-poll">Hent nye data kvar</label><select class="inp" id="s-poll">${[10,20,30,60].map(s => `<option value="${s}" ${POLL.ms === s * 1000 ? 'selected' : ''}>${s}. sekund</option>`).join('')}</select></div>
          <div class="fld"><label for="s-tema">Tema</label><select class="inp" id="s-tema">${[['auto','Følg maskina'],['light','Lyst'],['dark','Mørkt']].map(([v, l]) => `<option value="${v}" ${tema === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
          <button class="btn pri" data-act="save-pref">Lagre</button></div></div>
        <div class="card"><div class="card-h"><h2>Installer som app</h2></div><div class="card-b" style="display:flex;gap:14px;align-items:center"><img src="icon-192.png" alt="" style="width:56px;height:56px;border-radius:13px;flex:none"><div style="flex:1">${erInstallert() ? '<b>Installert</b><div class="small muted">Du brukar kontrollsenteret som eigen app.</div>' : INSTALL ? '<b>Krambua Kontrollsenter</b><div class="small muted">Eiga app med eige ikon, utan nettlesarlinja.</div>' : /iphone|ipad|ipod/i.test(navigator.userAgent) ? '<b>På iPhone/iPad</b><div class="small muted">Trykk Del-knappen i Safari og vel «Legg til på Hjem-skjerm».</div>' : '<b>Krambua Kontrollsenter</b><div class="small muted">Bruk installer-ikonet i adresselinja (Chrome/Edge), eller menyen → «Installer appen» / «Legg til på startskjermen».</div>'}</div>${INSTALL && !erInstallert() ? '<button class="btn pri" data-act="installer">Installer</button>' : ''}</div></div>
        <div class="card"><div class="card-h"><h2>Tilkopling og tilgang</h2></div><div class="card-b"><dl class="dlist">
          <dt>Repo</dt><dd class="mono">${esc(cfg.owner)}/${esc(cfg.repo)}</dd><dt>Teljing</dt><dd>${esc(TID())}</dd><dt>Nøkkel</dt><dd>${getToken() ? 'Lagra i denne nettlesaren (same som teljeappen)' : 'Manglar'}</dd>
          <dt>Denne eininga</dt><dd class="mono">${esc(DEV)}</dd><dt>Ventande</dt><dd>${koTal()} endringar</dd><dt>Sist lagra</dt><dd>${esc(fmtDT(D.sync.saved) || '–')}</dd></dl>
          <p class="small muted">Berre den som har ein GitHub-nøkkel med skrivetilgang til repoet kan endre noko. Dashboardet skriv berre i eigne filer, så det kan aldri overskrive det teljarane har lagra.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="pull-now">${ico('refresh')}Hent alt på nytt</button>${koTal() ? `<button class="btn" data-act="flush-now">Lagre ventande no</button>` : ''}<button class="btn dng" data-act="logout">Logg ut</button></div></div></div>
      </div></div>
      <div class="card" style="margin-top:16px"><div class="card-h"><h2>Einingar som har lagra data</h2></div><div class="card-b"><table class="t"><thead><tr><th>Eining</th><th>Sist lagra av</th><th>Sist lagra</th><th class="num">Filer</th><th>Status</th></tr></thead><tbody>
        ${devs.map(d => { const m2 = d.skrive ? (Date.now() - new Date(d.skrive).getTime()) / 60000 : 1e9; return `<tr><td class="mono">${esc(d.eining)}${d.dash ? ' <span class="bdg purple">dashboard</span>' : ''}</td><td>${esc(d.av)}</td><td class="small">${esc(fmtDT(d.skrive))} <span class="muted">(${siden(d.skrive)})</span></td><td class="num">${d.filer}</td><td>${m2 < 30 ? '<span class="bdg green">Synka nyleg</span>' : m2 < 24 * 60 ? '<span class="bdg grey">I dag</span>' : '<span class="bdg grey">Eldre</span>'}</td></tr>`; }).join('')}
      </tbody></table><p class="small muted">Kvar telefon lagrar til GitHub om lag kvart minutt. Ei eining som ikkje har nett, sender det ho har når nettet er tilbake – dashboardet ser ikkje slike ventande registreringar før dei er sende.</p></div></div>`;
  }
};

/* ------------------------------ hjelparar for visningane ------------------------------ */
function tile(S){
  const tel = Object.keys(S.tellarar);
  const col = ['var(--grey)','var(--blue)','var(--green)','var(--orange)','var(--red)'][S.state];
  return `<button class="tile" style="--stc:${col}" data-act="open-sek" data-id="${esc(S.s.id)}"><div class="tt">${codeChip(S.s.id, S.state)}<span class="tn">${esc(S.s.namn)}</span><span style="margin-left:auto">${S.godkjent ? '<span class="bdg green">Godkjend</span>' : stBadge(S.state)}</span></div>
    <div class="ts">${esc(S.s.stad || omrNamn(S.s.omr))}</div>
    <div class="tm"><div><b>${nf0.format(S.n)}</b>linjer</div><div><b>${nf0.format(S.keys.size)}</b>unike</div><div><b>${qty(S.units)}</b>einingar</div><div><b>${kr0(S.kost)}</b>kostverdi</div><div><b class="${S.utan ? '' : ''}" style="${S.utan ? 'color:var(--orange)' : ''}">${S.utan}</b>utan pris</div><div><b>${S.avvik.r + S.avvik.o}</b>avvik</div></div>
    <div class="tf">${tel.length ? ico('users').replace('class=""', 'style="width:13px;height:13px;vertical-align:-2px"') + ' ' + tel.map(esc).join(', ') : 'Ingen har talt her enno'}${S.sist ? ' · ' + siden(S.sist) : ''}</div></button>`;
}
function telListe(c, max){
  const L = Object.values(c.tel).sort((a, b) => (b.akt || '').localeCompare(a.akt || '')).slice(0, max);
  return L.map(t => `<div class="pp" data-act="open-tel" data-id="${esc(t.namn)}">${avatar(t.namn, t.aktiv)}<div><b>${esc(t.namn)}</b><div class="small muted">${t.sistSek ? esc(t.sistSek + ' ' + sekNamn(t.sistSek)) + ' · ' : ''}${t.akt ? siden(t.akt) : 'ikkje starta'}</div></div><div class="num small"><b>${nf0.format(t.n)}</b> linjer<div class="muted">${kr0(t.kost)} kr</div></div></div>`).join('') || '<div class="empty small">Ingen teljarar</div>';
}
function avvikSamandrag(c){
  const g = {}; c.avvikOpne.forEach(a => g[a.kat] = (g[a.kat] || 0) + 1);
  return Object.keys(g).map(k => `<div class="ai" data-act="go" data-v="avvik" style="cursor:pointer;padding:8px 0"><div class="at">${ico(AVVIK.KAT[k].ikon).replace('class=""', 'style="width:15px;height:15px;vertical-align:-3px;margin-right:6px"')}${esc(AVVIK.KAT[k].namn)}</div><span class="bdg ${AVVIK.KAT[k].niva === 'r' ? 'red' : 'orange'}">${g[k]}</span></div>`).join('');
}
function avvikRad(a){
  const act = [];
  if (a.kat === 'pris' && !locked()) act.push(`<button class="btn sm" data-act="go" data-v="utanpris" data-f="q" data-fv="${esc(a.tittel)}">Set pris</button>`);
  if (a.linjer.length === 1) act.push(`<button class="btn sm" data-act="open-vare" data-id="${esc(grpKey(a.linjer[0]))}">Opne</button>`);
  else if (a.linjer.length) act.push(`<button class="btn sm" data-act="open-vare" data-id="${esc(grpKey(a.linjer[0]))}">Vis linjer</button>`);
  if (a.sekar.length && a.kat !== 'pris' && !a.linjer.length) act.push(`<button class="btn sm" data-act="open-sek" data-id="${esc(a.sekar[0])}">Opne seksjon</button>`);
  if (a.kat === 'synk' && a.id === 'synk:ko') act.push(`<button class="btn sm" data-act="flush-now">Prøv igjen</button>`);
  if (!locked() && a.niva !== 'i' && a.id !== 'synk:ko'){
    if (a.ok) act.push(`<button class="btn sm ghost" data-act="unkontroll" data-id="${esc(a.id)}">Angre</button>`);
    else if (a.kat === 'dobbel') act.push(`<button class="btn sm ok" data-act="ok-dobbel" data-id="${esc(a.id)}">${ico('check')}Godkjenn</button>`);
    else if (a.kat !== 'pris') act.push(`<button class="btn sm ok" data-act="ok-avvik" data-id="${esc(a.id)}">${ico('check')}Kontrollert</button>`);
  }
  return `<div class="ai ${a.ok ? 'ok' : ''}"><div><div class="at"><b>${esc(a.tittel)}</b>${a.ok ? ` <span class="bdg green">Kontrollert${a.kont && a.kont.av ? ' av ' + esc(a.kont.av) : ''}</span>` : ''}</div><div class="as">${esc(a.detalj)}${a.kont && a.kont.notat ? ' · «' + esc(a.kont.notat) + '»' : ''}</div></div><div class="aa">${act.join('')}</div></div>`;
}
function feedEvents(c, alle){
  const T = D.T, ev = [];
  Object.values(T.linjer).forEach(l => {
    const n = qty(parseNum(l.antal) || 0) + ' ' + (l.eining || 'stk');
    if (l.tid) ev.push({tid:l.tid, kind:'ny', av:l.tellar, sek:l.sek, tekst:`${l.tellar || '?'} registrerte «${l.namn}»`, sub:`${n} i ${l.sek} ${sekNamn(l.sek)}${harPris(l) ? ' · ' + kr(parseNum(l.pris)) + ' kr' : kostvare(l) ? ' · innkj. ' + kr(parseNum(l.innpris)) + ' kr' : ' · utan pris'}`, lid:l.id});
    const u = l.updatedAt || '';
    if (l.deleted && u) ev.push({tid:u, kind:'sletta', av:l.endraAv || l.tellar, sek:l.sek, tekst:`${l.endraAv || l.tellar || '?'} sletta «${l.namn}»`, sub:`${n} i ${l.sek}`, lid:l.id});
    else if (u && l.tid && new Date(u) - new Date(l.tid) > 5000 && !(l.endraAv || '').includes('(admin)')) ev.push({tid:u, kind:'endra', av:l.endraAv || l.tellar, sek:l.sek, tekst:`${l.endraAv || l.tellar || '?'} endra «${l.namn}»`, sub:`no ${n} i ${l.sek}${harPris(l) ? ' · ' + kr(parseNum(l.pris)) + ' kr' : ''}`, lid:l.id});
  });
  Object.entries(T.status).forEach(([k, s]) => { if (s && s.tid && !String(s.av || '').includes('(admin)')) ev.push({tid:s.tid, kind:'ferdig', av:s.av, sek:k, tekst:`${s.av || '?'} ${s.ferdig ? 'merka' : 'opna att'} ${k} ${sekNamn(k)}${s.ferdig ? ' som ferdig' : ''}`, sub:''}); });
  Object.entries(T.dobbel).forEach(([k, s]) => { if (s && s.ok && s.tid && !String(s.av || '').includes('(admin)')) ev.push({tid:s.tid, kind:'ferdig', av:s.av, tekst:`${s.av || '?'} godkjende fleire registreringar av same vare`, sub:''}); });
  D.logg.forEach(e => ev.push({tid:e.tid, kind:'admin', av:e.av, sek:e.sek || '', tekst:`${e.av}: ${e.tekst}`, sub:(e.gammal !== undefined || e.ny !== undefined ? `Før: ${fmtV(e.felt, e.gammal)} → No: ${fmtV(e.felt, e.ny)}` : '') + (e.grunn ? ` · Grunn: ${e.grunn}` : '') + (e.linjer ? ` · ${e.linjer} linjer` : ''), e}));
  ev.sort((a, b) => (b.tid || '').localeCompare(a.tid || ''));
  return ev;
}
function fmtV(f, v){ if (v === null || v === undefined || v === '') return '–'; if (f === 'pris') return kr(parseNum(v)) + ' kr'; if (f === 'mva') return v + ' %'; if (f === 'deleted') return v ? 'sletta' : 'aktiv'; if (typeof v === 'number') return qty(v); return String(v); }
function feedRad(e){
  const ik = {ny:'plus', endra:'edit', sletta:'trash', ferdig:'check', admin:'shield'}[e.kind] || 'clock';
  return `<div class="fi"><span class="ic ${e.kind}">${ico(ik)}</span><div><div class="ft">${esc(e.tekst)}</div>${e.sub ? `<div class="fs">${esc(e.sub)}</div>` : ''}</div><div class="fw" title="${esc(fmtDT(e.tid))}">${esc(fmtKl(e.tid))}<div>${esc(fmtD(e.tid))}</div></div></div>`;
}
function spark(b){
  const w = 360, h = 70, max = Math.max(1, ...b), bw = w / b.length;
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Registreringar per 10 minutt">${b.map((v, i) => `<rect x="${i * bw + 2}" y="${h - (v / max) * (h - 6)}" width="${bw - 4}" height="${(v / max) * (h - 6)}" rx="3" fill="var(--acc)" opacity="${i === b.length - 1 ? 1 : .55}"><title>${v} registreringar</title></rect>`).join('')}</svg>`;
}
function histHTML(){
  const a = D.arkiv2025; const rows = [];
  if (a) rows.push(`<tr><td><b>Varetelling 2025</b><div class="tiny muted">${esc(a.merknad || '')}</div></td><td>${esc(fmtD(a.dato))}</td><td class="num">${a.sider} sider</td><td class="num">${kr(a.inkl)}</td><td class="num"><b>${kr(a.kost)}</b></td><td>${a.locked ? '<span class="bdg green">Låst</span>' : ''}</td></tr>`);
  (D.arkiv || []).filter(x => x !== TID()).forEach(x => rows.push(`<tr><td><b>Varetelling ${esc(x)}</b></td><td colspan="4" class="muted small">Ligg i data/telling-${esc(x)}</td><td><button class="btn sm" data-act="byt-telling" data-id="${esc(x)}">Opne</button></td></tr>`));
  if (!rows.length) return '<div class="empty small">Ingen tidlegare teljingar funne</div>';
  return `<table class="t"><thead><tr><th>Teljing</th><th>Per dato</th><th class="num">Omfang</th><th class="num">Utsal inkl. mva</th><th class="num">Kostverdi</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}
