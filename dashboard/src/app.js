/* ------------------------------ skuffer (detaljvisingar) ------------------------------ */
const DR = {
  sek(id, c){
    const S = c.sek[id]; if (!S) return `<div class="dr-h"><h2>${esc(id)}</h2><button class="btn ghost sm" data-act="close-drawer">${ico('x')}</button></div><div class="dr-b"><div class="empty">Fann ikkje seksjonen</div></div>`;
    const st = UI.st('dr-sek'); st.sort = st.sort || 'tid'; st.dir = st.dir || 'desc';
    const ls = Object.values(D.T.linjer).filter(l => l.sek === id && (st.visSletta || !l.deleted));
    const s = S.st; const L = locked();
    const hist = feedEvents(c, true).filter(e => e.sek === id).slice(0, 40);
    return `<div class="dr-h">${codeChip(S.s.id, S.state)}<h2>${esc(S.s.namn)}</h2>${S.godkjent ? '<span class="bdg green">Godkjend</span>' : stBadge(S.state)}<button class="btn ghost sm" data-act="close-drawer" aria-label="Lukk">${ico('x')}</button></div>
    <div class="dr-b">
      <div class="kpis" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">
        ${kpi('Kostverdi', kr0(S.kost) + '<small>kr</small>', `${kr0(S.inkl)} kr inkl. mva`, 'noop')}${kpi('Linjer', S.n, `${S.keys.size} unike varer`, 'noop')}${kpi('Einingar', qty(S.units), '', 'noop')}${kpi('Utan pris', S.utan, '', 'noop', S.utan ? 'warn' : '')}${kpi('Avvik', S.avvik.r + S.avvik.o, '', 'noop', S.avvik.r ? 'err' : S.avvik.o ? 'warn' : '')}
      </div>
      <div class="card" style="margin-bottom:14px"><div class="card-b" style="display:flex;gap:16px;flex-wrap:wrap;align-items:center">
        <dl class="dlist" style="flex:1;min-width:260px"><dt>Stad</dt><dd>${esc(S.s.stad || '')} · ${esc(omrNamn(S.s.omr))}</dd><dt>Teljarar</dt><dd>${Object.entries(S.tellarar).map(([n, k]) => `<span class="link" data-act="open-tel" data-id="${esc(n)}">${esc(n)}</span> (${k})`).join(', ') || '–'}</dd>
          <dt>Starta</dt><dd>${esc(fmtDT(S.forst) || '–')}</dd><dt>Siste aktivitet</dt><dd>${S.sist ? esc(fmtDT(S.sist)) + ' (' + siden(S.sist) + ')' : '–'}</dd>
          <dt>Status</dt><dd>${s ? `${s.ferdig ? (s.godkjent ? 'Godkjend' : 'Ferdig') : 'Opna att'} ${esc(fmtDT(s.tid))} av ${esc(s.av || '')}` : 'Ikkje merka ferdig'}</dd></dl>
        ${L ? '' : `<div style="display:flex;gap:8px;flex-wrap:wrap">${S.ferdig ? `${S.godkjent ? '' : `<button class="btn ok" data-act="sek-godkjenn" data-id="${id}">${ico('check')}Godkjenn</button>`}<button class="btn" data-act="sek-opne" data-id="${id}">${ico('unlock')}Opne att</button>` : `<button class="btn ok" data-act="sek-godkjenn" data-id="${id}">${ico('check')}Merk ferdig og godkjenn</button>`}</div>`}
      </div></div>
      <div class="toolbar"><b>Registrerte varer</b><div class="sp"></div><label class="small"><input type="checkbox" data-act="tog-chk" data-k="dr-sek.visSletta" ${st.visSletta ? 'checked' : ''}> Vis sletta</label><button class="btn sm" data-act="exp-rapport" data-r="seksjon" data-sek="${id}" data-fmt="xlsx">${ico('download')}Excel</button><button class="btn sm" data-act="exp-rapport" data-r="seksjon" data-sek="${id}" data-fmt="pdf">PDF</button></div>
      ${linjeTabell(ls, {st, cols:['namn','varenr','antal','eining','pris','mva','kost','tellar','tid','status'], tab:'dr-sek', tom:'Ingen registreringar i denne seksjonen'})}
      <h3 style="margin:22px 0 8px;font-size:15px">Historikk</h3><div class="card"><div class="card-b"><div class="feed">${hist.map(feedRad).join('') || '<div class="empty small">Ingen hendingar</div>'}</div></div></div>
    </div>`;
  },
  tel(namn, c){
    const t = c.tel[namn]; if (!t) return `<div class="dr-h"><h2>${esc(namn)}</h2><button class="btn ghost sm" data-act="close-drawer">${ico('x')}</button></div><div class="dr-b"><div class="empty">Ingen data</div></div>`;
    const st = UI.st('dr-tel'); st.sort = st.sort || 'tid'; st.dir = st.dir || 'desc';
    const ls = c.aktive.filter(l => (l.tellar || '(ukjend)') === namn);
    return `<div class="dr-h">${avatar(namn, t.aktiv)}<h2>${esc(namn)}</h2>${t.aktiv === 'a' ? '<span class="bdg green">Aktiv no</span>' : t.aktiv === 'n' ? '<span class="bdg orange">Nyleg aktiv</span>' : ''}<button class="btn ghost sm" data-act="close-drawer" aria-label="Lukk">${ico('x')}</button></div>
    <div class="dr-b"><div class="kpis" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">${kpi('Linjer', t.n, `${t.keys.size} unike varer`, 'noop')}${kpi('Einingar', qty(t.units), '', 'noop')}${kpi('Kostverdi', kr0(t.kost) + '<small>kr</small>', `${kr0(t.inkl)} kr inkl. mva`, 'noop')}${kpi('Starta', t.forst ? fmtKl(t.forst) : '–', fmtD(t.forst), 'noop')}${kpi('Siste', t.sist ? fmtKl(t.sist) : '–', siden(t.akt), 'noop')}</div>
      <div class="card" style="margin-bottom:14px"><div class="card-b"><b>Seksjonar</b><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${Object.entries(t.sek).map(([s, n]) => `<button class="chip" data-act="open-sek" data-id="${esc(s)}">${codeChip(s, (c.sek[s] || {}).state)} ${esc(sekNamn(s))} · ${n}</button>`).join('') || '<span class="muted">Ingen enno</span>'}</div>${t.sistSek ? `<p class="small muted" style="margin:10px 0 0">Tel no i ${esc(t.sistSek)} ${esc(sekNamn(t.sistSek))} (${esc((sekById(t.sistSek) || {}).stad || '')}) – sist «${esc(t.sistVare)}».</p>` : ''}</div></div>
      <div class="toolbar"><b>Registreringar</b><div class="sp"></div><button class="btn sm" data-act="exp-rapport" data-r="tellar" data-tel="${esc(namn)}" data-fmt="xlsx">${ico('download')}Excel</button><button class="btn sm" data-act="exp-rapport" data-r="tellar" data-tel="${esc(namn)}" data-fmt="pdf">PDF</button></div>
      ${linjeTabell(ls, {st, cols:['sek','namn','antal','eining','pris','kost','tid','status'], tab:'dr-tel', tom:'Ingen registreringar'})}</div>`;
  },
  vare(k, c){
    const v = c.varer.get(k);
    const alle = Object.values(D.T.linjer).filter(l => grpKey(l) === k);
    if (!v && !alle.length) return `<div class="dr-h"><h2>Vare</h2><button class="btn ghost sm" data-act="close-drawer">${ico('x')}</button></div><div class="dr-b"><div class="empty">Vara har ingen aktive linjer</div></div>`;
    const f = v || {namn:alle[0].namn, varenr:alle[0].varenr, ean:alle[0].ean, linjer:[], units:0, kost:0, inkl:0, sek:new Set(), tellarar:new Set(), eining:alle[0].eining, key:alle[0].key};
    const it = f.key && D.catAll[f.key];
    const st = UI.st('dr-vare'); st.sort = st.sort || 'sek'; st.dir = st.dir || 'asc';
    const av = c.avvik.filter(a => a.linjer.some(l => grpKey(l) === k) && a.niva !== 'i');
    return `<div class="dr-h"><h2>${esc(f.namn)}</h2><button class="btn ghost sm" data-act="close-drawer" aria-label="Lukk">${ico('x')}</button></div>
    <div class="dr-b"><div class="kpis" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">${kpi('Talt i alt', qty(f.units) + '<small>' + esc(f.eining || 'stk') + '</small>', `${f.linjer.length} linjer`, 'noop')}${kpi('Kostverdi', kr0(f.kost) + '<small>kr</small>', `${kr0(f.inkl)} kr inkl. mva`, 'noop')}${kpi('Seksjonar', f.sek.size, [...f.sek].join(', '), 'noop')}${kpi('Teljarar', f.tellarar.size, [...f.tellarar].join(', '), 'noop')}</div>
      <div class="card" style="margin-bottom:14px"><div class="card-b" style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end"><dl class="dlist" style="flex:1;min-width:240px"><dt>Varenr.</dt><dd class="mono">${esc(f.varenr || '–')}</dd><dt>Strekkode</dt><dd class="mono">${esc(f.ean || '–')}</dd><dt>Varegruppe</dt><dd>${esc((it && it.grp) || '–')}</dd><dt>I varelista</dt><dd>${it ? `${harPris(it) ? kr(parseNum(it.pris)) + ' kr' : 'utan pris'} · ${esc(it.mva)} % mva${it.manuell ? ' · lagt til under teljinga' : ''}` : 'Ikkje i varelista'}</dd></dl>
        ${locked() ? '' : `<div class="fld" style="margin:0"><label for="v-pris">Pris inkl. mva for alle linjene</label><div style="display:flex;gap:6px"><input class="inp" id="v-pris" inputmode="decimal" style="width:130px;text-align:right" value="${esc(f.linjer[0] && harPris(f.linjer[0]) ? String(f.linjer[0].pris).replace('.', ',') : '')}" placeholder="0,00"><button class="btn pri" data-act="vare-pris" data-k="${esc(k)}">Lagre pris</button></div></div>`}</div></div>
      ${av.length ? `<div class="card" style="margin-bottom:14px"><div class="card-h"><h3>Kontrollpunkt</h3></div><div class="card-b" style="padding:0">${av.map(avvikRad).join('')}</div></div>` : ''}
      <div class="toolbar"><b>Alle registreringar av vara</b></div>
      ${linjeTabell(alle, {st, cols:['sek','antal','eining','pris','mva','kost','tellar','tid','status','merknad'], tab:'dr-vare'})}</div>`;
  }
};

/* ------------------------------ masseendring og dialogar ------------------------------ */
function linjerValde(){ return [...UI.sel].map(id => D.T.linjer[id]).filter(Boolean); }
const MASS = {
  mva(){ UI._cb = () => { const v = +$('#m-v').value; const ls = linjerValde(); let n = 0; ls.forEach(l => { if (OPS.endreLinje(l, 'mva', v)) n++; }); done(`Mva sett til ${v} % på ${n} linjer`); }; UI.modal(`<div class="mh">Sett mva på ${UI.sel.size} linjer</div><div class="mb"><div class="fld"><label>Mva-sats</label>${mvaSel('m-v', 25, false)}</div></div><div class="mf"><button class="btn" data-act="close-modal">Avbryt</button><button class="btn pri" data-act="modal-ok">Lagre</button></div>`); },
  grp(){
    const grupper = [...new Set(Object.values(D.catAll).map(i => i.grp).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb'));
    UI._cb = () => { const g = $('#m-v').value.trim(); if (!g) return UI.toast('Skriv ei varegruppe', 'err'); const keys = [...new Set(linjerValde().map(l => l.key).filter(k => k && D.catAll[k]))]; const n = OPS.settGrp(keys, g); done(`Varegruppe sett på ${n} varer`); };
    UI.modal(`<div class="mh">Sett varegruppe</div><div class="mb"><p class="small muted">Gjeld vara i varelista, så ho følgjer med i alle teljingar og rapportar. Linjer utan vare i varelista blir ikkje endra.</p><div class="fld"><label>Varegruppe</label><input class="inp" id="m-v" list="m-grl" placeholder="t.d. Jernvarer"><datalist id="m-grl">${grupper.map(g => `<option value="${esc(g)}">`).join('')}</datalist></div></div><div class="mf"><button class="btn" data-act="close-modal">Avbryt</button><button class="btn pri" data-act="modal-ok">Lagre</button></div>`);
  },
  sek(){ UI._cb = () => { const s = $('#m-v').value; if (!s) return; let n = 0; linjerValde().forEach(l => { if (OPS.endreLinje(l, 'sek', s)) n++; }); done(`${n} linjer flytta til ${s}`); }; UI.modal(`<div class="mh">Flytt ${UI.sel.size} linjer</div><div class="mb"><div class="fld"><label>Til seksjon</label>${sekSel('m-v', '', 'Vel seksjon')}</div></div><div class="mf"><button class="btn" data-act="close-modal">Avbryt</button><button class="btn pri" data-act="modal-ok">Flytt</button></div>`); },
  del(){ UI.confirm(`Slette ${UI.sel.size} linjer?`, 'Linjene blir markerte som sletta (same som i teljeappen) og kan gjenopprettast. Endringa blir loggført.', 'Slett', () => { const g = ($('#m-grunn') || {}).value || ''; let n = 0; linjerValde().forEach(l => { if (OPS.endreLinje(l, 'deleted', true, g)) n++; }); UI.sel.clear(); done(`${n} linjer sletta`); }, {dng:true, grunn:true, grunnPh:'t.d. talt dobbelt'}); },
  exp(){ EXP.lines(linjerValde(), 'xlsx', 'Utval'); }
};
function done(msg){ UI.closeModal(); saveKO(); rebuild(); UI.render(); UI.toast(msg, 'ok'); scheduleFlush(); }

/* full redigering av éi linje */
function redigerLinje(lid){
  const l = D.T.linjer[lid]; if (!l || locked()) return;
  const harPk = !!l.pakke;
  const fi = v => esc(v == null ? '' : String(v).replace('.', ','));
  UI._edit = {lid, pk:harPk};
  UI._cb = () => lagreLinje();
  UI.modal(`<div class="mh">Rediger linje</div><div class="mb">
    <p class="small muted" style="margin-top:0">Talt av ${esc(l.tellar || '?')} ${esc(fmtDT(l.tid))}${l.endraAv ? ' · sist endra av ' + esc(l.endraAv) : ''}</p>
    <div class="fld"><label for="e-namn">Varenamn</label><input class="inp" id="e-namn" value="${esc(l.namn || '')}"></div>
    <div class="seg" style="margin-bottom:12px"><button type="button" class="${harPk ? '' : 'on'}" data-act="e-modus" data-v="stk">Mengd</button><button type="button" class="${harPk ? 'on' : ''}" data-act="e-modus" data-v="pakke">Pakkar + rest</button></div>
    <div id="e-stk" class="${harPk ? 'hide' : ''}"><div class="fld"><label for="e-antal">Mengd</label><input class="inp" id="e-antal" inputmode="decimal" value="${fi(l.antal)}"></div></div>
    <div id="e-pk" class="${harPk ? '' : 'hide'}"><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;align-items:end">
      <div class="fld"><label for="e-ptal">Pakkar</label><input class="inp" id="e-ptal" inputmode="decimal" value="${fi(l.pakke ? l.pakke.tal : '')}"></div>
      <div class="fld"><label for="e-pper">I kvar pakke</label><input class="inp" id="e-pper" inputmode="decimal" value="${fi(l.pakke ? l.pakke.per : ((itemOf(l) || {}).perPakke || ''))}"></div>
      <div class="fld"><label for="e-prest">+ Rest</label><input class="inp" id="e-prest" inputmode="decimal" value="${fi(l.pakke ? l.pakke.rest : '')}"></div></div></div>
    <div id="e-sum" class="small" style="margin:-4px 0 12px;font-weight:650"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <div class="fld"><label for="e-eining">Eining</label><select class="inp" id="e-eining">${[...new Set([...EININGAR, l.eining || 'stk'])].map(e => `<option ${e === (l.eining || 'stk') ? 'selected' : ''}>${esc(e)}</option>`).join('')}</select></div>
      <div class="fld"><label for="e-pris">Pris inkl. mva (tom = manglar)</label><input class="inp" id="e-pris" inputmode="decimal" value="${harPris(l) ? fi(l.pris) : ''}"></div><div class="fld"><label for="e-inn">Innkjøpspris eks. mva (valfritt – råvare / emballasje)</label><input class="inp" id="e-inn" inputmode="decimal" value="${parseNum(l.innpris) > 0 ? fi(l.innpris) : ''}"></div>
      <div class="fld"><label for="e-mva">Mva</label>${mvaSel('e-mva', l.mva, false)}</div>
      <div class="fld"><label for="e-sek">Seksjon</label>${sekSel('e-sek', l.sek, 'Vel seksjon')}</div></div>
    <div class="fld"><label for="e-merknad">Merknad</label><input class="inp" id="e-merknad" value="${esc(l.merknad || '')}"></div>
    <div class="fld"><label for="m-grunn">Grunngiving (valfritt, blir loggført)</label><input class="inp" id="m-grunn"></div>
  </div><div class="mf"><button class="btn" data-act="close-modal">Avbryt</button><button class="btn pri" data-act="modal-ok">Lagre</button></div>`);
  eSum();
}
function eVals(){
  const pk = UI._edit.pk;
  const tal = parseNum($('#e-ptal').value) || 0, per = parseNum($('#e-pper').value) || 0, rest = parseNum($('#e-prest').value) || 0;
  const antal = pk ? round2(tal * per + rest) : parseNum($('#e-antal').value);
  return {pk, tal, per, rest, antal};
}
function eSum(){
  const el = $('#e-sum'); if (!el) return; const v = eVals(); const eining = $('#e-eining').value;
  if (v.pk) el.innerHTML = v.tal > 0 && !(v.per > 0) ? '<span style="color:var(--red)">Skriv kor mange det er i kvar pakke</span>' : `${qty(v.tal)} × ${qty(v.per)}${v.rest ? ' + ' + qty(v.rest) : ''} = ${qty(v.antal)} ${esc(eining)}`;
  else el.innerHTML = '';
}
function lagreLinje(){
  const l = D.T.linjer[UI._edit.lid]; if (!l) return UI.closeModal();
  const v = eVals();
  const namn = $('#e-namn').value.trim(); if (!namn) return UI.toast('Varenamn kan ikkje vere tomt', 'err');
  if (v.pk && v.tal > 0 && !(v.per > 0)) return UI.toast('Skriv kor mange det er i kvar pakke', 'err');
  if (isNaN(v.antal) || v.antal <= 0) return UI.toast('Mengda må vere større enn 0', 'err');
  const prisRaw = $('#e-pris').value.trim(); const pris = prisRaw === '' ? null : parseNum(prisRaw);
  if (pris !== null && (isNaN(pris) || pris < 0)) return UI.toast('Ugyldig pris', 'err');
  const innRaw = ($('#e-inn') || {value:''}).value.trim(); const inn = innRaw === '' ? null : parseNum(innRaw);
  if (inn !== null && (isNaN(inn) || inn < 0)) return UI.toast('Ugyldig innkjøpspris', 'err');
  const sek = $('#e-sek').value; if (!sek) return UI.toast('Vel seksjon', 'err');
  const patch = {namn, antal:Math.round(v.antal * 1000) / 1000, eining:$('#e-eining').value, pris:pris === null ? null : round2(pris), innpris:inn > 0 ? round2(inn) : null, mva:+$('#e-mva').value, sek, merknad:$('#e-merknad').value.trim()};
  if (patch.innpris === (parseNum(l.innpris) > 0 ? parseNum(l.innpris) : null)) delete patch.innpris;
  if (v.pk){ patch.pakke = {tal:v.tal, per:v.per, rest:v.rest}; patch.modus = 'pakke'; if (l.vekt) patch.vekt = null; }
  else if (l.pakke){ patch.pakke = null; patch.modus = 'stk'; }
  const ch = OPS.endreFelt(l, patch, ($('#m-grunn') || {}).value || '');
  if (!ch){ UI.closeModal(); return UI.toast('Ingen endringar'); }
  done('Linja er endra'); UI.drawerRender();
}

/* inline redigering i tabellar */
function startEdit(td){
  if (locked() || td.querySelector('input')) return;
  const l = D.T.linjer[td.dataset.lid], f = td.dataset.f; if (!l) return;
  const v = f === 'pris' ? (harPris(l) ? String(l.pris).replace('.', ',') : '') : f === 'antal' ? String(l.antal ?? '').replace('.', ',') : f === 'mva' ? String(l.mva) : (l[f] ?? '');
  td.innerHTML = `<input class="cell" value="${esc(v)}" ${f === 'merknad' ? 'style="text-align:left;min-width:160px"' : 'inputmode="decimal"'} aria-label="${esc(FELTNAMN[f])}">`;
  const i = td.querySelector('input'); i.focus(); i.select();
  let ferdig = false;
  const commit = (move) => {
    if (ferdig) return; ferdig = true;
    const raw = i.value.trim(); let val;
    if (f === 'merknad') val = raw;
    else if (f === 'pris'){ if (raw === ''){ val = null; } else { val = parseNum(raw); if (isNaN(val) || val < 0){ UI.toast('Ugyldig pris', 'err'); ferdig = false; i.focus(); return; } val = round2(val); } }
    else if (f === 'antal'){ val = parseNum(raw); if (isNaN(val) || val < 0){ UI.toast('Ugyldig mengd', 'err'); ferdig = false; i.focus(); return; } val = Math.round(val * 1000) / 1000; }
    else if (f === 'mva'){ val = parseNum(raw); if (!MVA_SATSAR.includes(val)){ UI.toast('Mva må vere 25, 15, 12 eller 0', 'err'); ferdig = false; i.focus(); return; } }
    const ch = OPS.endreLinje(l, f, val);
    if (ch){ saveKO(); rebuild(); scheduleFlush(); }
    UI.pendingRefresh = false; UI.render();
    if (move){ const cells = $$(`td.ed[data-f="${f}"]`); const ix = cells.findIndex(c => c.dataset.lid === l.id); const nx = cells[ix + (move > 0 ? 1 : -1)]; if (nx) startEdit(nx); }
  };
  i.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); commit(1); } else if (e.key === 'Escape'){ ferdig = true; UI.render(); } else if (e.key === 'Tab'){ e.preventDefault(); commit(e.shiftKey ? -1 : 1); } });
  i.addEventListener('blur', () => setTimeout(() => commit(0), 60));
}
/* pris-arbeidsflate */
function prisVerknad(k, raw){
  const c = CALC.get(), v = c.varer.get(k); if (!v) return '';
  const p = parseNum(raw); if (raw.trim() === '' || isNaN(p) || p < 0) return '';
  const modus = UI.st('utanpris').modus;
  let d = 0; v.linjer.forEach(l => { if (modus === 'utan' && harPris(l)) return; const a = lineCalc(l).kost, b = lineCalc({...l, pris:p}).kost; d += b - a; });
  return `<span class="${d >= 0 ? 'up' : ''}">${d >= 0 ? '+' : '−'}${kr(Math.abs(d))} kr</span><div class="tiny muted">→ ${kr0(c.tot.kost + d)} kr totalt</div>`;
}
function lagrePris(inp){
  const k = inp.dataset.k, raw = inp.value.trim(); if (raw === '') return false;
  const p = parseNum(raw); if (isNaN(p) || p < 0){ UI.toast('Ugyldig pris', 'err'); return false; }
  const v = CALC.get().varer.get(k); if (!v) return false;
  const alle = UI.st('utanpris').modus !== 'utan';
  const n = OPS.settPris(v.key, v.linjer, round2(p), alle);
  saveKO(); rebuild(); scheduleFlush();
  UI.toast(`Pris ${kr(p)} kr sett på «${v.namn}»${n ? ` (${n} linjer)` : ''}`, 'ok');
  return true;
}

/* ------------------------------ hendingar ------------------------------ */
function setF(path, val){ const [v, k] = path.split('.'); UI.st(v)[k] = val; UI.page[v] = 0; if (v === 'varer') UI.page.varerv = 0; }
const ACT = {
  menu:() => $('.side').classList.toggle('on'),
  go:el => { const f = el.dataset.f ? {[el.dataset.f]:el.dataset.fv} : null; UI.closeDrawer(); UI.go(el.dataset.v, f); },
  'go-varer-grp':el => UI.go('varer', {grp:el.dataset.id, modus:'varer'}),
  noop:() => {},
  'pull-now':() => POLL.now(true),
  'flush-now':() => flush().then(() => UI.toast('Lagra', 'ok')).catch(e => UI.toast(e.message, 'err')),
  tema:() => { const cur = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; lsSet(LSK.theme, cur); applyTheme(); },
  'open-sek':el => UI.open('sek', el.dataset.id), 'open-tel':el => UI.open('tel', el.dataset.id), 'open-vare':el => UI.open('vare', el.dataset.id),
  'close-drawer':() => UI.closeDrawer(), 'close-modal':() => UI.closeModal(),
  'ip-ok':el => {
    const g = (D.forslag || []).find(x => x.id === el.dataset.id); if (!g) return;
    const inp = document.querySelector(`.ip-pin[data-id="${CSS.escape(g.id)}"]`);
    const p = parseNum(inp ? inp.value : g.innpris);
    if (!(p > 0)) return UI.toast('Skriv ein pris større enn 0', 'err');
    const n = OPS.godkjennInnpris(g, p); UI.toast(`Godkjent – ${n} linje${n === 1 ? '' : 'r'} fekk innkjøpspris`, 'ok'); UI.render(); flush().catch(() => {});
  },
  'ip-nei':el => { const g = (D.forslag || []).find(x => x.id === el.dataset.id); if (!g) return; OPS.avvisInnpris(g); UI.render(); flush().catch(() => {}); },
  'ip-angre':el => { const g = (D.forslag || []).find(x => x.id === el.dataset.id); if (!g) return; OPS.angreInnpris(g); UI.render(); flush().catch(() => {}); },
  'modal-ok':() => { const cb = UI._cb; if (cb) cb(); },
  setf:el => { setF(el.dataset.k, el.dataset.v); UI.sel.clear(); UI.render(); },
  tog:el => { const [v, k] = el.dataset.k.split('.'); UI.st(v)[k] = el.dataset.cur !== '1'; UI.render(); },
  'tog-chk':el => { const [v, k] = el.dataset.k.split('.'); UI.st(v)[k] = el.checked; UI.refresh(); UI.drawerRender(); },
  'clear-f':el => { const m = UI.st(el.dataset.v).modus; UI.f[el.dataset.v] = {modus:m}; UI.render(); },
  sort:el => { const tab = el.closest('table').dataset.tab || UI.v; const st = UI.st(tab); if (st.sort === el.dataset.k) st.dir = st.dir === 'desc' ? 'asc' : 'desc'; else { st.sort = el.dataset.k; st.dir = ['antal','pris','inkl','kost','tid'].includes(el.dataset.k) ? 'desc' : 'asc'; } UI.drawer && tab.startsWith('dr-') ? UI.drawerRender() : UI.render(); },
  vsort:el => { const st = UI.st('varer'); if (st.vsort === el.dataset.k) st.vdir = st.vdir === 'desc' ? 'asc' : 'desc'; else { st.vsort = el.dataset.k; st.vdir = ['n','u','pris','i','ko'].includes(el.dataset.k) ? 'desc' : 'asc'; } UI.render(); },
  page:el => { UI.page[el.dataset.v] = +el.dataset.p; UI.render(); window.scrollTo(0, 0); },
  cols:() => { const s = UI.st('varer'); s.colmenu = !s.colmenu; UI.render(); },
  col:el => { const cur = (lsGet(LSK.cols, null) || LCOLS.filter(x => x[2]).map(x => x[0])); const k = el.dataset.k; const n = el.checked ? LCOLS.map(x => x[0]).filter(x => cur.includes(x) || x === k) : cur.filter(x => x !== k); lsSet(LSK.cols, n.length ? n : ['namn']); UI.render(); },
  sel:el => { const id = el.dataset.lid; el.checked ? UI.sel.add(id) : UI.sel.delete(id); UI.render(); },
  'sel-all':el => { const ls = UI._varerFilter || []; if (el.checked) ls.forEach(l => UI.sel.add(l.id)); else UI.sel.clear(); UI.render(); },
  'sel-none':() => { UI.sel.clear(); UI.render(); },
  mass:el => MASS[el.dataset.op](),
  edit:el => startEdit(el),
  'edit-line':el => redigerLinje(el.dataset.lid),
  'e-modus':el => { UI._edit.pk = el.dataset.v === 'pakke'; $$('#modal .seg button').forEach(b => b.classList.toggle('on', b === el)); $('#e-stk').classList.toggle('hide', UI._edit.pk); $('#e-pk').classList.toggle('hide', !UI._edit.pk); if (UI._edit.pk && !$('#e-ptal').value && !$('#e-prest').value) $('#e-prest').value = $('#e-antal').value; if (!UI._edit.pk && eVals && $('#e-ptal').value){ const t = parseNum($('#e-ptal').value) || 0, p = parseNum($('#e-pper').value) || 0, r = parseNum($('#e-prest').value) || 0; if (t * p + r > 0) $('#e-antal').value = String(round2(t * p + r)).replace('.', ','); } eSum(); },
  'del-line':el => { const l = D.T.linjer[el.dataset.lid]; UI.confirm('Slette linja?', `«${esc(l.namn)}» – ${qty(parseNum(l.antal))} ${esc(l.eining || 'stk')} i ${esc(l.sek)}, talt av ${esc(l.tellar || '?')}. Linja kan gjenopprettast.`, 'Slett', () => { OPS.endreLinje(l, 'deleted', true, ($('#m-grunn') || {}).value || ''); done('Linja er sletta'); UI.drawerRender(); }, {dng:true, grunn:true}); },
  undel:el => { const l = D.T.linjer[el.dataset.lid]; OPS.endreLinje(l, 'deleted', false); done('Linja er gjenoppretta'); UI.drawerRender(); },
  'vare-pris':el => { const v = CALC.get().varer.get(el.dataset.k); const raw = $('#v-pris').value.trim(); const p = parseNum(raw); if (!v) return; if (raw === '' || isNaN(p) || p < 0) return UI.toast('Skriv ein gyldig pris (0 eller meir)', 'err'); const n = OPS.settPris(v.key, v.linjer, round2(p), true); done(`Pris lagra på ${n} linjer`); UI.drawerRender(); },
  'sek-godkjenn':el => { const id = el.dataset.id, S = CALC.get().sek[id]; const w = S.utan ? ` ${S.utan} linjer manglar pris.` : ''; UI.confirm(`Godkjenne ${id} ${S.s.namn}?`, `Seksjonen blir merka ferdig og godkjend. Det synest i teljeappen.${w}`, 'Godkjenn', () => { OPS.settStatus(id, true, true); done(`${id} er godkjend`); UI.drawerRender(); }); },
  'sek-opne':el => { const id = el.dataset.id; UI.confirm(`Opne ${id} att?`, 'Seksjonen blir sett tilbake til «pågår», så teljarane kan halde fram.', 'Opne att', () => { OPS.settStatus(id, false, false); const g = ($('#m-grunn') || {}).value; if (g) KO.logg[KO.logg.length - 1].grunn = g; done(`${id} er opna att`); UI.drawerRender(); }, {grunn:true}); },
  'ok-dobbel':el => { const a = CALC.get().avvik.find(x => x.id === el.dataset.id); if (!a) return; OPS.godkjennDobbel(a.dobbel); done('Godkjent'); UI.drawerRender(); },
  'ok-avvik':el => { const a = CALC.get().avvik.find(x => x.id === el.dataset.id); if (!a) return; UI.confirm('Merke som kontrollert?', `<b>${esc(a.tittel)}</b><br><span class="small muted">${esc(a.detalj)}</span>`, 'Kontrollert', () => { OPS.kontrollert(a, ($('#m-grunn') || {}).value || ''); done('Merka som kontrollert'); UI.drawerRender(); }, {grunn:true, grunnPh:'Valfritt notat'}); },
  unkontroll:el => { if (el.dataset.id.startsWith('dobbel:')){ const k = el.dataset.id.slice(7); const d = D.T.dobbel[k]; if (d){ KO.dobbel[k] = {...d, ok:false, updatedAt:nowISO()}; logg('kontroll', 'Oppheva godkjenning av fleire registreringar', {felt:'dobbel', ny:'ikkje godkjent'}); } } else OPS.angreKontroll(el.dataset.id); done('Oppheva'); },
  lock:() => { const c = CALC.get(); const w = []; if (c.utanVarer.length) w.push(`${c.utanVarer.length} varer manglar pris`); if (c.avvikOpne.length) w.push(`${c.avvikOpne.length} avvik er opne`); const ik = c.sekList.filter(S => !S.ferdig && S.n).length; if (ik) w.push(`${ik} seksjonar er ikkje ferdige`); UI.confirm('Godkjenne og låse varetellinga?', `Endeleg lagerverdi: <b>${kr(c.tot.kost)} kr</b>.${w.length ? '<br><br><span style="color:var(--orange)">Merk: ' + w.join(', ') + '.</span>' : ''}<br><br>Teljeappen vil ikkje ta imot fleire endringar.`, 'Godkjenn og lås', () => { OPS.laas(true, ($('#m-grunn') || {}).value || ''); done('Varetellinga er godkjend og låst'); }, {grunn:!!w.length, grunnPh:'Kvifor godkjenne trass i merknadene?'}); },
  reopen:() => UI.confirm('Opne varetellinga att?', 'Teljeappen tek imot endringar igjen. Krev grunngiving.', 'Opne att', () => { const g = ($('#m-grunn') || {}).value.trim(); if (!g) return UI.toast('Skriv ei grunngiving', 'err'); OPS.laas(false, g); done('Varetellinga er opna att'); }, {grunn:true, dng:true}),
  'save-meta':() => { const T = D.T, p = {}; ['namn','firma','orgnr','stad','perDato'].forEach(k => { const v = $('#m-' + k).value.trim(); if (v !== String(T.meta[k] ?? '')) p[k] = v; }); const a = parseNum($('#m-avanse').value); if (isNaN(a) || a < 0 || a >= 100) return UI.toast('Avanse må vere mellom 0 og 99 %', 'err'); if (a !== parseNum(T.meta.avanse)) p.avanse = a; if (!Object.keys(p).length) return UI.toast('Ingen endringar'); OPS.settMeta(p); done('Lagra – verdiane er rekna om'); },
  'save-pref':() => { lsSet(LSK.admin, $('#s-admin').value.trim()); lsSet(LSK.poll, +$('#s-poll').value); lsSet(LSK.theme, $('#s-tema').value); POLL.ms = +$('#s-poll').value * 1000; POLL.start(); applyTheme(); UI.render(); UI.toast('Lagra', 'ok'); },
  logout:() => UI.confirm('Logge ut?', 'Nøkkelen blir fjerna frå denne nettlesaren – òg for teljeappen på denne maskina.', 'Logg ut', () => { setToken(''); location.reload(); }, {dng:true}),
  'byt-telling':el => { lsSet(LSK.tid, el.dataset.id); location.reload(); },
  'exp-varer':el => EXP.lines(UI._varerFilter || [], el.dataset.fmt, 'Varer'),
  'exp-rapport':el => EXP.rapport(el.dataset.r, el.dataset.fmt, {sek:el.dataset.sek, tel:el.dataset.tel}),
  installer:async () => { if (!INSTALL) return; INSTALL.prompt(); const r = await INSTALL.userChoice; INSTALL = null; UI.render(); if (r.outcome === 'accepted') UI.toast('Installerer …', 'ok'); },
  login:() => { const t = $('#tok').value.trim(); if (!t) return; setToken(t); location.reload(); }
};
document.addEventListener('click', e => {
  const nav = e.target.closest('[data-nav]'); if (nav){ e.preventDefault(); UI.closeDrawer(); UI.go(nav.dataset.nav); return; }
  const el = e.target.closest('[data-act]'); if (!el) { if (UI.st('varer').colmenu && !e.target.closest('.colmenu')){ UI.st('varer').colmenu = false; UI.render(); } return; }
  const a = el.dataset.act;
  if (a === 'sel' || a === 'sel-all' || a === 'col' || a === 'tog-chk'){ ACT[a](el); return; }
  if (el.closest('tr[data-act]') && el !== el.closest('tr[data-act]') && el.closest('[data-act]') !== el.closest('tr[data-act]')){ /* knapp inne i klikkbar rad */ }
  if (ACT[a]){ e.preventDefault(); e.stopPropagation(); ACT[a](el); }
});
let qT = null;
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f){ clearTimeout(qT); const d = t.type === 'search' ? 220 : 0; qT = setTimeout(() => { const pos = t.selectionStart; setF(t.dataset.f, t.value); UI.sel.clear(); UI.pendingRefresh = false; UI.render(); const n = $(`[data-f="${t.dataset.f}"]`); if (n && n.type === 'search'){ n.focus(); try{ n.setSelectionRange(pos, pos); }catch(_){} } }, d); return; }
  if (t.closest && t.closest('#modal') && /^e-(ptal|pper|prest|antal|eining)$/.test(t.id)){ eSum(); return; }
  if (t.classList.contains('pin')){ const c = $(`[data-imp="${CSS.escape(t.dataset.k)}"]`); if (c) c.innerHTML = prisVerknad(t.dataset.k, t.value); }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.f && t.tagName === 'SELECT'){ setF(t.dataset.f, t.value); UI.sel.clear(); UI.pendingRefresh = false; UI.render(); } });
document.addEventListener('keydown', e => {
  const t = e.target;
  if (t.classList && t.classList.contains('pin')){
    const all = $$('input.pin'); const i = all.indexOf(t);
    if (e.key === 'Enter'){ e.preventDefault(); const nextK = all[i + 1] && all[i + 1].dataset.k; if (lagrePris(t)){ UI.pendingRefresh = false; UI.render(); const n = nextK ? $(`input.pin[data-k="${CSS.escape(nextK)}"]`) : $('input.pin'); if (n) n.focus(); } else if (all[i + 1]) all[i + 1].focus(); }
    else if (e.key === 'ArrowDown' && all[i + 1]){ e.preventDefault(); all[i + 1].focus(); }
    else if (e.key === 'ArrowUp' && all[i - 1]){ e.preventDefault(); all[i - 1].focus(); }
    return;
  }
  if (e.key === 'Escape'){ if ($('#modal').classList.contains('on')) UI.closeModal(); else if (UI.drawer) UI.closeDrawer(); }
  if (e.key === 'Enter' && $('#modal').classList.contains('on') && t.tagName !== 'TEXTAREA'){ e.preventDefault(); ACT['modal-ok'](); }
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(t.tagName)){ const s = $('#main input[type=search]'); if (s){ e.preventDefault(); s.focus(); } }
});
document.addEventListener('focusout', () => setTimeout(() => { if (UI.pendingRefresh && !document.activeElement.matches('input,select,textarea')) UI.refresh(); }, 120));
window.addEventListener('hashchange', () => { const v = location.hash.replace(/^#\/?/, '').split('?')[0]; if (v && v !== UI.v && V[v]){ UI.v = v; UI.render(); } });
window.addEventListener('online', () => { UI.render(); POLL.now(); if (koTal()) scheduleFlush(100); });
window.addEventListener('offline', () => UI.render());
window.addEventListener('beforeunload', e => { if (koTal()){ e.preventDefault(); e.returnValue = ''; } });

/* ------------------------------ henting med jamne mellomrom ------------------------------ */
const POLL = {
  ms:(lsGet(LSK.poll, 20) || 20) * 1000, t:null, busy:false,
  start(){ clearInterval(this.t); this.t = setInterval(() => { if (!document.hidden) this.now(); }, window.KRB_TEST_FAST ? 1500 : this.ms); },
  async now(force){
    if (this.busy) return; this.busy = true; D.sync.busy = true; UI.syncPill();
    try{
      const ch = await pull(!!force);
      D.sync.last = nowISO(); if (D.sync.state !== 'feil' || !koTal()) { D.sync.state = 'ok'; D.sync.err = ''; }
      if (!D.arkiv2025Lasta){ D.arkiv2025Lasta = true; lastArkiv(); }
      if (koTal()) scheduleFlush(200);
      if (ch || force) UI.refresh(); else UI.syncPill();
    }catch(e){ D.sync.state = e.net ? 'offline' : 'feil'; D.sync.err = e.message; if (e.status === 401) return visLogin('Nøkkelen er ugyldig eller utgått.'); UI.syncPill(); if (!D.T) UI.render(); }
    finally{ this.busy = false; D.sync.busy = false; UI.syncPill(); }
  }
};
document.addEventListener('visibilitychange', () => { if (!document.hidden) POLL.now(); });
async function lastArkiv(){
  try{
    const g = await ghGetJson(`${ghCfg().dir}/arkiv/2025.json`); const a = g.json; if (!a || !Array.isArray(a.pages)) return;
    let inkl = 0, eks = 0; a.pages.forEach(p => { const s = parseNum(p.sum) || 0; inkl += s; eks += s / (1 + (parseNum(p.rate) || 0)); });
    const av = parseNum(a.avanse); const avF = av > 1 ? av / 100 : av;
    D.arkiv2025 = {dato:a.dato, merknad:a.merknad, sider:a.pages.length, inkl:round2(inkl), eks:round2(eks), kost:round2(eks * (1 - (avF || 0))), locked:a.locked};
    if (UI.v === 'okonomi' || UI.v === 'ferdig') UI.refresh();
  }catch(e){}
}
function applyTheme(){ const t = lsGet(LSK.theme, 'auto'); const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.theme = dark ? 'dark' : 'light'; }
function visLogin(msg){
  document.body.innerHTML = `<div class="login card"><div style="display:flex;gap:12px;align-items:center"><img src="../logo.png" alt="" style="height:38px" onerror="this.remove()"><div><h1 style="margin:0;font-size:20px">Varetelling – kontrollsenter</h1><div class="muted">Krambua Bensin &amp; Storkiosk</div></div></div>
    ${msg ? `<div class="banner err" style="margin-top:16px">${ico('alert')}<span>${esc(msg)}</span></div>` : ''}
    <p>Dashboardet brukar same GitHub-nøkkel som teljeappen. Har du kopla til teljeappen i denne nettlesaren, blir du logga inn automatisk.</p>
    <div class="fld"><label for="tok">GitHub-nøkkel (token)</label><input class="inp" id="tok" type="password" autocomplete="off" placeholder="github_pat_…"></div>
    <button class="btn pri" data-act="login">Logg inn</button> <a class="btn ghost" href="../telling/">Til teljeappen</a>
    <p class="small muted" style="margin-bottom:0">Nøkkelen blir berre lagra i denne nettlesaren.</p></div><div class="toast-w" id="toasts"></div>`;
}
async function init(){
  applyTheme(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  if (!getToken()) return visLogin('');
  UI.shell();
  const h = location.hash.replace(/^#\/?/, '').split('?')[0]; if (V[h]) UI.v = h;
  UI.render();
  if (koTal()) rebuild();
  await POLL.now(true);
  UI.render();
  POLL.start();
}
/* installerbar app */
let INSTALL = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL = e; if (UI.v === 'innstillingar') UI.refresh(); });
window.addEventListener('appinstalled', () => { INSTALL = null; UI.toast('Kontrollsenteret er installert', 'ok'); });
const erInstallert = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', {scope:'./'}).catch(() => {}));
window.addEventListener('DOMContentLoaded', init);
