/* ------------------------------ ikon ------------------------------ */
const IK = {
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  live:'<circle cx="12" cy="12" r="2.5"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  tag:'<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  shield:'<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  file:'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cog:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  coins:'<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7M3 12v5c0 1.7 2.7 3 6 3 1.4 0 2.6-.2 3.6-.6"/><circle cx="17" cy="16" r="4"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  unlock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  check:'<path d="m5 12 5 5L20 7"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  download:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  trend:'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  percent:'<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.5"/>',
  cloud:'<path d="M7 18a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.6 1.5A4 4 0 0 1 17.5 18z"/>',
  box:'<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  refresh:'<path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5M20 20v-4h-4"/>',
  cols:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  chev:'<path d="m9 6 6 6-6 6"/>',
  ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
};
const ico = (n, c = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="${c}" aria-hidden="true">${IK[n] || ''}</svg>`;
const STF = ['Ikkje starta', 'Pågår', 'Ferdig', 'Krev oppfølging', 'Feil eller avvik'];
const STB = ['grey', 'blue', 'green', 'orange', 'red'];
const stBadge = st => `<span class="bdg ${STB[st]}">${STF[st]}</span>`;
const codeChip = (id, st) => `<span class="code st${st ?? ''}">${esc(id)}</span>`;

/* ------------------------------ navigasjon ------------------------------ */
const NAV = [
  ['oversikt', 'Oversikt', 'home'], ['live', 'Live varetelling', 'live'], ['seksjonar', 'Seksjonar', 'grid'], ['teljarar', 'Teljarar', 'users'],
  ['varer', 'Alle varer', 'list'], ['utanpris', 'Varer utan pris', 'tag'], ['innpris', 'Innkjøpsprisar', 'coins'], ['avvik', 'Avvik og kontroll', 'shield'], ['okonomi', 'Økonomi', 'coins'],
  ['rapportar', 'Rapportar', 'file'], ['logg', 'Aktivitetslogg', 'clock'], ['ferdig', 'Ferdigstilling', 'lock'], ['innstillingar', 'Innstillingar', 'cog']
];
const UI = {
  v:'oversikt', drawer:null, f:{}, sel:new Set(), page:{}, pendingRefresh:false,
  st(v){ return this.f[v] || (this.f[v] = {}); },
  go(v, f){ if (f) Object.assign(this.st(v), f); this.v = v; this.page[v] = 0; location.hash = '#/' + v; this.render(); window.scrollTo(0, 0); $('.side').classList.remove('on'); },
  toast(t, k = ''){ const w = $('#toasts'); const e = document.createElement('div'); e.className = 'toast ' + k; e.textContent = t; w.appendChild(e); setTimeout(() => e.remove(), k === 'err' ? 6500 : 3200); },
  syncPill(){
    const p = $('#sync'); if (!p) return;
    const n = koTal(); let cls = 'ok', txt;
    if (!navigator.onLine){ cls = 'err'; txt = 'Fråkopla' + (n ? ` · ${n} ventar` : ''); }
    else if (D.sync.busy){ cls = 'busy'; txt = n ? `Lagrar ${n} endring${n > 1 ? 'ar' : ''} …` : 'Hentar …'; }
    else if (D.sync.state === 'feil' || D.sync.state === 'offline'){ cls = 'err'; txt = 'Feil: ' + D.sync.err; }
    else if (n){ cls = 'wait'; txt = `${n} endring${n > 1 ? 'ar' : ''} ventar`; }
    else txt = D.sync.last ? 'Oppdatert ' + fmtKl(D.sync.last) : 'Koplar til …';
    p.innerHTML = `<span class="dot ${cls}"></span><span class="lbl">${esc(txt)}</span>`;
    p.title = 'Hentar nye data kvart ' + (POLL.ms / 1000) + '. sekund. Klikk for å hente no.';
    const nb = $('#navcnt-innstillingar'); if (nb) nb.outerHTML = this.navCnt('innstillingar');
  },
  navCnt(v){
    if (!D.T) return `<span class="cnt hide" id="navcnt-${v}"></span>`;
    const c = CALC.get(); let n = 0, cls = '';
    if (v === 'utanpris'){ n = c.utanVarer.length; cls = n ? 'warn' : ''; }
    else if (v === 'innpris'){ n = (D.forslag || []).filter(g => ipStatus(g) === 'ventar').length; cls = n ? 'warn' : ''; }
    else if (v === 'avvik'){ n = c.avvikOpne.length; cls = c.avvikOpne.some(a => a.niva === 'r') ? 'err' : n ? 'warn' : ''; }
    else if (v === 'live'){ n = c.aktiveTellarar.length; cls = n ? 'live' : ''; }
    else if (v === 'seksjonar'){ n = c.totalSek - c.ferdig; }
    else if (v === 'innstillingar'){ n = koTal(); cls = n ? 'warn' : ''; }
    else if (v === 'ferdig'){ return D.T.avslutta && D.T.avslutta.status ? `<span class="cnt" id="navcnt-${v}">Låst</span>` : `<span class="cnt hide" id="navcnt-${v}"></span>`; }
    return `<span class="cnt ${cls} ${n ? '' : 'hide'}" id="navcnt-${v}">${n}</span>`;
  },
  shell(){
    document.body.innerHTML = `<div class="app">
      <aside class="side" id="side">
        <div class="brand"><img src="../logo.png" alt="" onerror="this.style.display='none'"><div><div class="bt">Krambua</div><div class="bs">Varetelling – kontrollsenter</div></div></div>
        <nav class="nav" id="nav"></nav>
        <div class="side-foot" id="sidefoot"></div>
      </aside>
      <div class="main">
        <header class="top"><button class="btn ghost sm menu-btn" data-act="menu" aria-label="Meny">${ico('menu')}</button><h1 id="title"></h1><div class="sp"></div>
          <button class="sync" id="sync" data-act="pull-now"></button>
          <button class="btn ghost sm" data-act="tema" aria-label="Byt lys/mørk">${ico('moon')}</button>
          <a class="btn ghost sm" href="../telling/" title="Opne teljeappen">${ico('ext')}<span class="hide-sm">Teljeappen</span></a></header>
        <main class="content" id="main"></main>
      </div></div>
      <div class="scrim" id="scrim" data-act="close-drawer"></div><aside class="drawer" id="drawer" aria-hidden="true"></aside>
      <div class="scrim" id="mscrim" data-act="close-modal"></div><div class="modal" id="modal" role="dialog"></div>
      <div class="toast-w" id="toasts" aria-live="polite"></div>`;
  },
  navHTML(){
    return NAV.map(([v, t, i], ix) => (ix === 8 ? '<div class="sep"></div>' : '') + `<a data-nav="${v}" class="${this.v === v ? 'on' : ''}">${ico(i)}<span>${t}</span>${this.navCnt(v)}</a>`).join('');
  },
  render(){
    if (!D.T){ $('#main').innerHTML = `<div class="empty">${ico('cloud')}Hentar varetellinga …</div>`; return; }
    $('#nav').innerHTML = this.navHTML();
    const T = D.T, c = CALC.get();
    $('#sidefoot').innerHTML = `<b>${esc(T.meta.namn || 'Varetelling')}</b><br>Verdsetting per ${esc(fmtD(T.meta.perDato))}${T.avslutta && T.avslutta.status ? '<br><span class="bdg green" style="margin-top:4px">'+ico('lock')+' Godkjend og låst</span>' : ''}<br><span class="tiny">Dashboard ${DASH_VER} · eining ${esc(DEV)}</span>`;
    const t = NAV.find(n => n[0] === this.v) || NAV[0];
    $('#title').textContent = t[1];
    document.title = t[1] + ' – Varetelling ' + TID();
    const fn = V[this.v] || V.oversikt;
    const y = window.scrollY;
    $('#main').innerHTML = (T.avslutta && T.avslutta.status && this.v !== 'ferdig' ? `<div class="banner ok">${ico('lock')}<span>Varetellinga er godkjend og låst ${esc(fmtDT(T.avslutta.tid))} av ${esc(T.avslutta.av)}. Endringar krev at ho blir opna att under Ferdigstilling.</span></div>` : '')
      + (!navigator.onLine ? `<div class="banner err">${ico('cloud')}<span>Ingen nettverkstilkopling. Endringar du gjer no blir lagra på denne maskina og sende når nettet er tilbake.</span></div>` : '')
      + fn(c);
    window.scrollTo(0, y);
    this.syncPill();
    if (this.drawer) this.drawerRender();
    if (this.after){ const a = this.after; this.after = null; a(); }
  },
  refresh(){
    const ae = document.activeElement;
    if (ae && (ae.matches('input.cell, input.pin, .modal input, .modal select, .modal textarea, .drawer input, .drawer textarea, .drawer select, #main input[type=text], #main input[type=search], #main textarea, #main select') )){ this.pendingRefresh = true; this.syncPill(); return; }
    this.pendingRefresh = false; this.render();
  },
  /* ---- skuff ---- */
  open(kind, id){ this.drawer = {kind, id}; this.drawerRender(); $('#drawer').classList.add('on'); $('#scrim').classList.add('on'); $('#drawer').setAttribute('aria-hidden', 'false'); },
  closeDrawer(){ this.drawer = null; $('#drawer').classList.remove('on'); $('#scrim').classList.remove('on'); $('#drawer').setAttribute('aria-hidden', 'true'); },
  drawerRender(){
    const d = this.drawer; if (!d) return;
    const el = $('#drawer'); const sc = el.querySelector('.dr-b'); const y = sc ? sc.scrollTop : 0;
    el.innerHTML = (DR[d.kind] || (() => ''))(d.id, CALC.get());
    const b = el.querySelector('.dr-b'); if (b) b.scrollTop = y;
  },
  /* ---- modal ---- */
  modal(html){ $('#modal').innerHTML = html; $('#modal').classList.add('on'); $('#mscrim').classList.add('on'); const f = $('#modal input:not([type=hidden]), #modal select, #modal textarea'); if (f) setTimeout(() => f.focus(), 30); },
  closeModal(){ $('#modal').classList.remove('on'); $('#mscrim').classList.remove('on'); $('#modal').innerHTML = ''; if (this.pendingRefresh) this.refresh(); },
  confirm(tittel, tekst, okTxt, cb, opt = {}){
    this._cb = cb;
    this.modal(`<div class="mh">${esc(tittel)}</div><div class="mb"><p style="margin:4px 0 12px">${tekst}</p>${opt.grunn ? `<div class="fld"><label>Grunngiving (blir loggført)</label><textarea class="inp" id="m-grunn" rows="3" style="height:auto;padding:8px 11px" placeholder="${esc(opt.grunnPh || 'Kvifor?')}"></textarea></div>` : ''}</div>
      <div class="mf"><button class="btn" data-act="close-modal">Avbryt</button><button class="btn ${opt.dng ? 'dng' : 'pri'}" data-act="modal-ok">${esc(okTxt)}</button></div>`);
  }
};

/* ------------------------------ felles byggjeklossar ------------------------------ */
function kpi(label, val, sub, act, cls = '', ik = ''){ return `<button class="kpi ${cls}" data-act="${act}">${'<div class="kl">' + (ik ? ico(ik) : '') + esc(label) + '</div>'}<div class="kv">${val}</div>${sub ? `<div class="ks">${sub}</div>` : ''}</button>`; }
function hbars(rows, max, valFmt = v => kr0(v) + ' kr'){
  if (!rows.length) return `<div class="empty small">Ingen data enno</div>`;
  max = max || Math.max(...rows.map(r => r.v), 1);
  return `<div class="hbars">${rows.map(r => `<div class="hb" ${r.act ? `data-act="${r.act}"` : ''} title="${esc(r.l)}"><span class="hbl">${r.lh || esc(r.l)}</span><span class="hbt"><i style="width:${Math.max(1.5, r.v / max * 100)}%;${r.c ? 'background:' + r.c : ''}"></i></span><span class="hbv">${valFmt(r.v)}</span></div>`).join('')}</div>`;
}
function ring(p, col = 'var(--green)'){
  const r = 48, c = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 118 118"><circle cx="59" cy="59" r="${r}" fill="none" stroke="var(--grey-bg)" stroke-width="12"/><circle cx="59" cy="59" r="${r}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c * p / 100} ${c}" transform="rotate(-90 59 59)"/><text x="59" y="56" text-anchor="middle" font-size="24" fill="var(--tx)">${p} %</text><text x="59" y="76" text-anchor="middle" font-size="11" fill="var(--tx2)">ferdig</text></svg>`;
}
function avatar(n, akt){ return `<span class="av" style="background:${farge(n)}">${esc(initialar(n))}<i class="on ${akt || ''}"></i></span>`; }
function sortRows(rows, key, dir, getters){
  const g = getters[key] || (r => r[key]);
  const m = dir === 'desc' ? -1 : 1;
  return rows.slice().sort((a, b) => { const x = g(a), y = g(b); if (typeof x === 'number' && typeof y === 'number') return (x - y) * m; return String(x ?? '').localeCompare(String(y ?? ''), 'nb', {numeric:true}) * m; });
}
function th(label, key, st, cls = ''){ if (!key) return `<th class="${cls}">${label}</th>`; const on = st.sort === key; return `<th class="sort ${cls} ${on ? 'on' : ''}" data-act="sort" data-k="${key}">${label}<span class="ar">${on ? (st.dir === 'desc' ? '↓' : '↑') : '↕'}</span></th>`; }
function pager(v, total, size){
  const p = UI.page[v] || 0, pages = Math.max(1, Math.ceil(total / size));
  if (total <= size) return `<div class="pager">${nf0.format(total)} rader</div>`;
  return `<div class="pager">Viser ${nf0.format(p * size + 1)}–${nf0.format(Math.min(total, (p + 1) * size))} av ${nf0.format(total)}<button class="btn sm" data-act="page" data-v="${v}" data-p="${p - 1}" ${p <= 0 ? 'disabled' : ''}>Førre</button><button class="btn sm" data-act="page" data-v="${v}" data-p="${p + 1}" ${p >= pages - 1 ? 'disabled' : ''}>Neste</button></div>`;
}
const locked = () => !!(D.T.avslutta && D.T.avslutta.status);
function mvaSel(id, val, alle = true){ return `<select class="inp" id="${id}">${alle ? '<option value="">Alle mva</option>' : ''}${MVA_SATSAR.map(m => `<option value="${m}" ${String(val) === String(m) ? 'selected' : ''}>${m} %</option>`).join('')}</select>`; }
function sekSel(id, val, tom = 'Alle seksjonar'){ return `<select class="inp" id="${id}"><option value="">${esc(tom)}</option>${allSek().map(s => `<option value="${s.id}" ${val === s.id ? 'selected' : ''}>${s.id} – ${esc(s.namn)}</option>`).join('')}</select>`; }
function tellarSel(id, val){ const c = CALC.get(); return `<select class="inp" id="${id}"><option value="">Alle teljarar</option>${Object.keys(c.tel).sort((a, b) => a.localeCompare(b, 'nb')).map(n => `<option ${val === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`; }
function grpSel(id, val){ const c = CALC.get(); return `<select class="inp" id="${id}"><option value="">Alle varegrupper</option>${Object.keys(c.grp).sort((a, b) => a.localeCompare(b, 'nb')).map(n => `<option ${val === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`; }
const prisTxt = l => harPris(l) ? kr(parseNum(l.pris)) : kostvare(l) ? `<span class="bdg" title="Råvare / emballasje – innkjøpspris eks. mva">Innkj. ${kr(parseNum(l.innpris))}</span>` : '<span class="bdg orange">Manglar</span>';
const verdiGrunn = () => { const T = D.T; return `Lagerverdi = kostverdi eks. mva: innkjøpspris × mengd der innkjøpspris finst, elles utsalspris eks. mva − avanse ${nf0.format(parseNum(T.meta.avanse) || 0)} %${Object.keys(T.meta.avanseOmr || {}).length ? ' (eigne satsar for nokre område)' : ''}. Varer utan pris er rekna som 0 kr.`; };

/* ------------------------------ linjetabell (brukt fleire stader) ------------------------------ */
const LCOLS = [
  ['sek', 'Seksjon', true], ['namn', 'Vare', true], ['varenr', 'Varenr.', true], ['ean', 'Strekkode', false], ['grp', 'Varegruppe', false],
  ['antal', 'Mengd', true], ['eining', 'Eining', true], ['pris', 'Pris inkl. mva', true], ['mva', 'Mva', true], ['inkl', 'Utsal inkl. mva', true], ['kost', 'Kostverdi', true],
  ['tellar', 'Talt av', true], ['tid', 'Tidspunkt', true], ['status', 'Status', true], ['merknad', 'Merknad', false]
];
const LGET = {
  sek:l => l.sek, namn:l => l.namn, varenr:l => l.varenr, ean:l => l.ean, grp:l => grpOf(l), antal:l => parseNum(l.antal) || 0, eining:l => l.eining,
  pris:l => harPris(l) ? parseNum(l.pris) : -1, mva:l => parseNum(l.mva), inkl:l => (CALC.get().C.get(l.id) || lineCalc(l)).inkl, kost:l => (CALC.get().C.get(l.id) || lineCalc(l)).kost,
  tellar:l => l.tellar, tid:l => l.tid || '', status:l => l.deleted ? 'sletta' : prisOk(l) ? 'ok' : 'utan pris', merknad:l => l.merknad || ''
};
function avvikFor(){ const m = new Map(); CALC.get().avvik.forEach(a => { if (a.ok || a.niva === 'i' || a.kat === 'dobbel') return; a.linjer.forEach(l => { (m.get(l.id) || m.set(l.id, []).get(l.id)).push(a); }); }); return m; }
function linjeRad(l, cols, sel, avm, editable){
  const c = CALC.get().C.get(l.id) || lineCalc(l); const av = avm.get(l.id) || [];
  const ed = (f, inner, cls = 'num') => editable && !l.deleted ? `<td class="${cls} ed" data-act="edit" data-lid="${l.id}" data-f="${f}" title="Klikk for å endre">${inner}</td>` : `<td class="${cls}">${inner}</td>`;
  const cell = {
    sek:() => `<td><span class="link" data-act="open-sek" data-id="${esc(l.sek)}">${esc(l.sek)}</span></td>`,
    namn:() => `<td class="nm"><span class="link" data-act="open-vare" data-id="${esc(grpKey(l))}" title="${esc(l.namn)}">${esc(l.namn)}</span>${l.vekt ? ' <span class="bdg grey">vege</span>' : ''}${l.pakke ? ` <span class="bdg grey" title="${esc(pkTxt(l.pakke))}">${esc(pkTxt(l.pakke))}</span>` : ''}</td>`,
    varenr:() => `<td class="mono">${esc(l.varenr || '')}</td>`, ean:() => `<td class="mono">${esc(l.ean || '')}</td>`, grp:() => `<td class="small">${esc(grpOf(l))}</td>`,
    antal:() => ed('antal', qty(c.antal)), eining:() => editable && !l.deleted ? `<td class="small ed" data-act="edit-line" data-lid="${l.id}" title="Klikk for å endre">${esc(l.eining || 'stk')}</td>` : `<td class="small">${esc(l.eining || 'stk')}</td>`,
    pris:() => ed('pris', prisTxt(l)), mva:() => ed('mva', esc(l.mva) + ' %'),
    inkl:() => `<td class="num">${kr(c.inkl)}</td>`, kost:() => `<td class="num">${kr(c.kost)}${c.metode === 'I' ? ' <span class="bdg purple" title="Rekna frå innkjøpspris">I</span>' : ''}</td>`,
    tellar:() => `<td class="nowrap small"><span class="link" data-act="open-tel" data-id="${esc(l.tellar || '')}">${esc(l.tellar || '')}</span>${l.endraAv && l.endraAv !== l.tellar ? `<div class="tiny muted">endra av ${esc(l.endraAv)}</div>` : ''}</td>`,
    tid:() => `<td class="nowrap small">${esc(fmtDT(l.tid))}</td>`,
    status:() => `<td class="nowrap">${l.deleted ? '<span class="bdg red">Sletta</span>' : av.length ? av.map(a => `<span class="bdg ${a.niva === 'r' ? 'red' : 'orange'}" title="${esc(a.detalj)}">${esc(AVVIK.KAT[a.kat].namn)}</span>`).join(' ') : harPris(l) ? '<span class="bdg green">OK</span>' : '<span class="bdg orange">Utan pris</span>'}</td>`,
    merknad:() => ed('merknad', esc(l.merknad || ''), 'small')
  };
  return `<tr class="${sel && sel.has(l.id) ? 'sel' : ''} ${l.deleted ? 'del' : ''}" data-lid="${l.id}">${sel ? `<td class="cb"><input type="checkbox" data-act="sel" data-lid="${l.id}" ${sel.has(l.id) ? 'checked' : ''} aria-label="Vel linje"></td>` : ''}${cols.map(k => cell[k]()).join('')}${editable ? `<td class="nowrap">${l.deleted ? `<button class="btn sm ghost" data-act="undel" data-lid="${l.id}">Gjenopprett</button>` : `<button class="btn sm ghost" data-act="edit-line" data-lid="${l.id}" title="Rediger linje" aria-label="Rediger">${ico('edit')}</button><button class="btn sm ghost" data-act="del-line" data-lid="${l.id}" title="Slett linje" aria-label="Slett">${ico('trash')}</button>`}</td>` : ''}</tr>`;
}
function sumRad(rows, cols, hasSel, editable){
  let a = 0, i = 0, k = 0; rows.forEach(l => { if (l.deleted) return; const c = CALC.get().C.get(l.id) || lineCalc(l); a += c.antal; i += c.inkl; k += c.kost; });
  const m = {antal:qty(a), inkl:kr(i), kost:kr(k)};
  return `<tfoot><tr>${hasSel ? '<td></td>' : ''}${cols.map((c, ix) => `<td class="${m[c] ? 'num' : ''}">${m[c] || (ix === 0 ? 'Sum (' + nf0.format(rows.filter(l => !l.deleted).length) + ' linjer)' : '')}</td>`).join('')}${editable ? '<td></td>' : ''}</tr></tfoot>`;
}
function linjeTabell(ls, opt = {}){
  const st = opt.st || {sort:'tid', dir:'desc'}; const cols = opt.cols || ['sek','namn','antal','pris','mva','kost','tellar','tid','status'];
  const editable = opt.editable !== false && !locked();
  const rows = sortRows(ls, st.sort || 'tid', st.dir || 'desc', LGET);
  const size = opt.size || 200, p = opt.pv ? (UI.page[opt.pv] || 0) : 0;
  const vis = rows.slice(p * size, (p + 1) * size);
  const avm = avvikFor();
  if (!rows.length) return `<div class="card"><div class="empty">${ico('box')}${esc(opt.tom || 'Ingen linjer')}</div></div>`;
  return `<div class="tw"><table class="t" data-tab="${opt.tab || ''}"><thead><tr>${opt.sel ? `<th class="cb"><input type="checkbox" data-act="sel-all" aria-label="Vel alle" ${rows.length && rows.every(l => opt.sel.has(l.id)) ? 'checked' : ''}></th>` : ''}${cols.map(k => { const c = LCOLS.find(x => x[0] === k); return th(c[1], k, st, ['antal','pris','mva','inkl','kost'].includes(k) ? 'num' : ''); }).join('')}${editable ? '<th></th>' : ''}</tr></thead>
    <tbody>${vis.map(l => linjeRad(l, cols, opt.sel, avm, editable)).join('')}</tbody>${sumRad(rows, cols, !!opt.sel, editable)}</table></div>${opt.pv ? pager(opt.pv, rows.length, size) : ''}`;
}
