'use strict';
/* =====================================================================
   Krambua Varetelling – admin-dashboard
   Les same data som teljeappen (data/telling-<id>/*.json + data/vareliste.json)
   og skriv berre eigne filer (<SEK>__<eining>.json og _meta__<eining>.json),
   slik at teljeappen og dashboardet aldri overskriv kvarandre.
   ===================================================================== */
/*@@APPKONST@@*/
const DASH_VER = '1.0';
const OLD = '2000-01-01T00:00:00.000Z';
const MVA_SATSAR = [25, 15, 12, 0];
const LSK = {token:'krambua-varetelling-gh-token', gh:'krb-telling-github', active:'krb-telling-aktiv', tellar:'krb-telling-tellar',
  dev:'krb-dash-eining', ko:'krb-dash-ko', admin:'krb-dash-admin', theme:'krb-dash-tema', poll:'krb-dash-intervall', cols:'krb-dash-kolonnar', tid:'krb-dash-telling'};
const GH_DEF = {owner:'kristoffertungesvik-stack', repo:'Krambua-varetelling', branch:'main', dir:'data'};

/* ------------------------------ små hjelparar ------------------------------ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nowISO = () => new Date().toISOString();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
function lsGet(k, d){ try{ const v = localStorage.getItem(k); if (v == null) return d; try{ return JSON.parse(v); }catch(e){ return v; } }catch(e){ return d; } }
function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function getToken(){ try{ const v = localStorage.getItem(LSK.token); if (!v) return ''; try{ const p = JSON.parse(v); return typeof p === 'string' ? p : v; }catch(e){ return v; } }catch(e){ return ''; } }
function setToken(t){ try{ if (t) localStorage.setItem(LSK.token, t); else localStorage.removeItem(LSK.token); }catch(e){} }
function parseNum(v){
  if (v == null) return NaN;
  if (typeof v === 'number') return v;
  let s = String(v).trim().replace(/[\s  ]/g, '').replace(/kr|nok/gi, '');
  if (!s) return NaN;
  s = s.replace(/[^0-9,.\-]/g, '');
  const lc = s.lastIndexOf(','), ld = s.lastIndexOf('.');
  if (lc > -1 && ld > -1) s = lc > ld ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (lc > -1){ const p = s.split(','); s = p.length > 2 ? p.join('') : s.replace(',', '.'); }
  else if (ld > -1){ const p = s.split('.'); if (p.length > 2) s = p.join(''); }
  const n = parseFloat(s); return isNaN(n) ? NaN : n;
}
const fmtKr = v => kr(v) + ' kr';
const harPris = l => l.pris !== null && l.pris !== '' && l.pris !== undefined && !isNaN(parseNum(l.pris));
/* råvare / emballasje: ingen utsalspris, men innkjøpspris – reknast som prissett */
const kostvare = l => !harPris(l) && parseNum(l.innpris) > 0;
const prisOk = l => harPris(l) || kostvare(l);
const ipStatus = g => { const k = D.kontroll && D.kontroll['innpris:' + g.id]; return k && k.ok ? 'ok' : k && k.avvist ? 'avvist' : 'ventar'; };
const nf0 = new Intl.NumberFormat('nb-NO', {maximumFractionDigits:0});
const nf2 = new Intl.NumberFormat('nb-NO', {minimumFractionDigits:2, maximumFractionDigits:2});
const nfq = new Intl.NumberFormat('nb-NO', {maximumFractionDigits:3});
const kr = v => nf2.format(v || 0);
const kr0 = v => nf0.format(Math.round(v || 0));
const qty = v => nfq.format(v || 0);
const pct = v => nf0.format(v) + ' %';
const pad = n => String(n).padStart(2, '0');
function fmtDT(s){ if (!s) return ''; const d = new Date(s); if (isNaN(d)) return ''; return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function fmtD(s){ if (!s) return ''; const d = s.length === 10 ? new Date(s + 'T12:00:00') : new Date(s); if (isNaN(d)) return ''; return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); }
function fmtKl(s){ const d = new Date(s); return isNaN(d) ? '' : pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function siden(s){
  if (!s) return '';
  const m = (Date.now() - new Date(s).getTime()) / 60000;
  if (m < 1) return 'no nettopp'; if (m < 60) return Math.floor(m) + ' min sidan';
  const h = m / 60; if (h < 24) return Math.floor(h) + ' t sidan';
  const d = h / 24; return d < 2 ? 'i går ' + fmtKl(s) : fmtDT(s);
}
function stable(o){
  if (o === null || typeof o !== 'object') return JSON.stringify(o);
  if (Array.isArray(o)) return '[' + o.map(stable).join(',') + ']';
  return '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + stable(o[k])).join(',') + '}';
}
function slug(s){ return String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function initialar(n){ return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase(); }
function farge(n){ let h = 0; for (const c of String(n)) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 52% 46%)`; }

/* ------------------------------ samanslåing (same reglar som teljeappen) ------------------------------ */
function newer(x, y){
  if (!x) return y; if (!y) return x;
  const a = x.updatedAt || '', b = y.updatedAt || '';
  if (a !== b) return b > a ? y : x;
  if (x === y) return x;
  if ('antal' in x && x.antal === y.antal && x.sek === y.sek && !!x.deleted === !!y.deleted && x.pris === y.pris && x.namn === y.namn && x.mva === y.mva) return x;
  return stable(y) > stable(x) ? y : x;
}
function mergeMap(a = {}, b = {}){ const o = {...a}; for (const k in b) o[k] = newer(a[k], b[k]); return o; }
const cleanItem = it => { if (!it) return it; const {_s, ...r} = it; return r; };

/* ------------------------------ GitHub ------------------------------ */
function ghCfg(){ return Object.assign({}, GH_DEF, lsGet(LSK.gh, {}) || {}); }
const FORSLAG_REPO = 'kristoffertungesvik-stack/Krambua-varelager-data';
const ghBase = () => { const c = ghCfg(); return `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}`; };
const encPath = p => p.split('/').map(encodeURIComponent).join('/');
function utf8ToB64(str){ const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); }
function b64ToUtf8(b64){ const bin = atob(b64.replace(/\s/g, '')); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return new TextDecoder().decode(b); }
async function ghFetch(url, opt = {}){
  if (!opt.method || opt.method === 'GET') url += (url.includes('?') ? '&' : '?') + '_=' + Date.now();
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 30000);
  try{ return await fetch(url, {cache:'no-store', signal:ctl.signal, ...opt, headers:{'Authorization':'Bearer ' + getToken(), 'Accept':'application/vnd.github+json', ...(opt.headers || {})}}); }
  catch(e){ const er = new Error(e.name === 'AbortError' ? 'GitHub svarte ikkje' : 'Ikkje kontakt med GitHub'); er.net = true; throw er; }
  finally{ clearTimeout(tm); }
}
async function ghErr(res){
  let t = ''; try{ const j = await res.json(); t = j.message || ''; }catch(e){}
  if (res.status === 429 || (res.status === 403 && /rate limit|abuse|secondary/i.test(t))){ const e = new Error('GitHub-grensa er nådd – prøver igjen om litt'); e.rate = true; return e; }
  const m = {401:'Ugyldig nøkkel (token)', 403:'Nøkkelen manglar skrivetilgang', 404:'Fann ikkje repoet eller fila'};
  const e = new Error((m[res.status] || 'GitHub-feil ' + res.status) + (t ? ': ' + t : '')); e.status = res.status; return e;
}
async function ghGetJson(path){
  const u = `${ghBase()}/contents/${encPath(path)}?ref=${encodeURIComponent(ghCfg().branch)}`;
  const res = await ghFetch(u);
  if (res.status === 404) return {sha:null, json:null, text:null};
  if (!res.ok) throw await ghErr(res);
  const meta = await res.json();
  let text;
  if (meta.content && meta.encoding === 'base64') text = b64ToUtf8(meta.content);
  else { const r2 = await ghFetch(u, {headers:{'Accept':'application/vnd.github.raw+json'}}); if (!r2.ok) throw await ghErr(r2); text = await r2.text(); }
  let json = null, bad = false; try{ json = JSON.parse(text); }catch(e){ bad = true; }
  return {sha:meta.sha, json, bad};
}
async function ghList(path){
  const res = await ghFetch(`${ghBase()}/contents/${encPath(path)}?ref=${encodeURIComponent(ghCfg().branch)}`);
  if (res.status === 404) return [];
  if (!res.ok) throw await ghErr(res);
  const j = await res.json(); return Array.isArray(j) ? j : [];
}
async function ghPutJson(path, json, sha, msg){
  const body = {message:msg, content:utf8ToB64(JSON.stringify(json)), branch:ghCfg().branch};
  if (sha) body.sha = sha;
  const res = await ghFetch(`${ghBase()}/contents/${encPath(path)}`, {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
  if (res.status === 409 || res.status === 422){ const e = new Error('Konflikt'); e.conflict = true; throw e; }
  if (!res.ok) throw await ghErr(res);
  const j = await res.json(); return {sha:j.content && j.content.sha};
}

/* ------------------------------ tilstand ------------------------------ */
let DEV = lsGet(LSK.dev, '');
if (!DEV || !/^d[a-z0-9]{5}$/.test(DEV)){ DEV = 'd' + Math.random().toString(36).slice(2, 7).padEnd(5, '0'); lsSet(LSK.dev, DEV); }
const TID = () => String(lsGet(LSK.tid, '') || lsGet(LSK.active, '2026') || '2026');
const dirPath = () => `${ghCfg().dir}/telling-${TID()}`;
const D = {
  files:{}, cat:{items:{}, meta:{}}, catSha:null, dirSha:null, legacySha:null, legacy:null,
  T:null, devs:{}, logg:[], kontroll:{}, badFiles:[], loaded:false, forslag:[], forslagMeta:{}, forslagSha:null,
  sync:{state:'av', err:'', last:null, busy:false}, online:navigator.onLine
};
/* Ventande endringar (overlever omlasting): blir sende til eigne filer på GitHub */
let KO = lsGet(LSK.ko, null);
if (!KO || KO.tid !== TID()) KO = {tid:TID(), linjer:{}, varer:{}, status:{}, dobbel:{}, kontroll:{}, meta:null, avslutta:null, logg:[]};
const saveKO = () => lsSet(LSK.ko, KO);
const koTal = () => Object.keys(KO.linjer).length + Object.keys(KO.varer).length + Object.keys(KO.status).length + Object.keys(KO.dobbel).length + Object.keys(KO.kontroll).length + (KO.meta ? 1 : 0) + (KO.avslutta ? 1 : 0) + KO.logg.length;
function adminNamn(){ const a = lsGet(LSK.admin, ''); if (a) return a; const t = lsGet(LSK.tellar, ''); return t || 'Admin'; }

/* ------------------------------ seksjonar ------------------------------ */
function romOk(o){ return ['J','B','L','K'].includes(o) || o === 'X' || !!(D.T && D.T.rom[o] && !D.T.rom[o].deleted); }
function omrNamn(o){ if (OMRADE[o]) return OMRADE[o]; const r = D.T && D.T.rom[o]; return r ? r.namn : OMRADE.X; }
function allSek(){
  const T = D.T; if (!T) return SEKSJONAR;
  const extra = Object.values(T.seksjonar).filter(s => s && !s.deleted && !SEKSJONAR.some(f => f.id === s.id)).sort((a, b) => a.id.localeCompare(b.id)).map(s => ({...s, omr:romOk(s.omr) ? s.omr : 'X'}));
  return [...SEKSJONAR, ...extra];
}
function sekById(id){ return allSek().find(s => s.id === id) || (D.T && D.T.seksjonar[id]) || null; }
const sekNamn = id => { const s = sekById(id); return s ? s.namn : id; };

/* ------------------------------ utrekning ------------------------------ */
function avanseFor(sekId){
  const T = D.T, s = sekById(sekId); const o = s && T.meta.avanseOmr ? T.meta.avanseOmr[s.omr] : null;
  const v = parseNum(o); return isNaN(v) ? (parseNum(T.meta.avanse) || 0) : v;
}
function lineCalc(l){
  const antal = parseNum(l.antal) || 0, pris = parseNum(l.pris) || 0, sats = parseNum(l.mva) || 0;
  const inkl = round2(antal * pris), eks = round2(inkl / (1 + sats / 100)), mva = round2(inkl - eks);
  const inn = parseNum(l.innpris), av = avanseFor(l.sek);
  let kost, metode;
  if (!isNaN(inn) && inn > 0){ kost = round2(antal * inn); metode = 'I'; } else { kost = round2(eks * (1 - av / 100)); metode = 'A'; }
  return {antal, inkl, eks, mva, kost, metode, avanse:av, manglar:!prisOk(l)};
}
function grpKey(l){ return l.key ? 'K:' + l.key : (l.ean ? 'E:' + String(l.ean).replace(/\s+/g, '') : 'N:' + slug(l.namn || '')); }
const itemOf = l => (l.key && (D.catAll || D.cat.items)[l.key]) || null;
const grpOf = l => { const it = itemOf(l); return (it && it.grp) || ''; };

/* ------------------------------ last inn frå GitHub ------------------------------ */
function rebuild(){
  const T = {id:TID(), meta:{namn:'Varetelling ' + TID(), perDato:'', firma:'', stad:'', avanse:38, avanseOmr:{}, ukurans:0, updatedAt:OLD},
    avslutta:{status:false, av:'', tid:'', updatedAt:OLD}, tellarar:{}, seksjonar:{}, rom:{}, status:{}, dobbel:{}, linjer:{}};
  const kontroll = {}, devs = {}, logg = [], cat = {...D.cat.items};
  const srcs = [];
  if (D.legacy) srcs.push(['(eldre fil)', D.legacy]);
  for (const n of Object.keys(D.files).sort()) if (D.files[n].json) srcs.push([n, D.files[n].json]);
  for (const [name, j] of srcs){
    if (!j || typeof j !== 'object') continue;
    if (j.linjer && typeof j.linjer === 'object') for (const lid in j.linjer){ const b = j.linjer[lid]; if (b && b.id && b.sek) T.linjer[lid] = newer(T.linjer[lid], b); }
    if (j.meta) T.meta = newer(T.meta, j.meta);
    if (j.avslutta) T.avslutta = newer(T.avslutta, j.avslutta);
    ['tellarar','seksjonar','rom','status','dobbel'].forEach(k => { if (j[k] && typeof j[k] === 'object' && !Array.isArray(j[k])) T[k] = mergeMap(T[k], j[k]); });
    if (j.varer && typeof j.varer === 'object') for (const k in j.varer){ const b = j.varer[k]; if (b && b.k) cat[k] = newer(cat[k], b); }
    if (j.kontroll) for (const k in j.kontroll) kontroll[k] = newer(kontroll[k], j.kontroll[k]);
    if (Array.isArray(j.logg)) j.logg.forEach(e => logg.push(e));
    if (j.eining){
      const d = devs[j.eining] || {eining:j.eining, av:'', skrive:'', filer:0, dash:/^d[a-z0-9]{5}$/.test(j.eining)};
      d.filer++; if ((j.skrive || '') >= d.skrive){ d.skrive = j.skrive || d.skrive; d.av = j.av || d.av; }
      devs[j.eining] = d;
    }
  }
  /* ventande lokale endringar ligg oppå (vist straks, sjølv før dei er lagra) */
  for (const lid in KO.linjer) T.linjer[lid] = newer(T.linjer[lid], KO.linjer[lid]);
  for (const k in KO.varer) cat[k] = newer(cat[k], KO.varer[k]);
  for (const k in KO.status) T.status[k] = newer(T.status[k], KO.status[k]);
  for (const k in KO.dobbel) T.dobbel[k] = newer(T.dobbel[k], KO.dobbel[k]);
  for (const k in KO.kontroll) kontroll[k] = newer(kontroll[k], KO.kontroll[k]);
  if (KO.meta) T.meta = newer(T.meta, KO.meta);
  if (KO.avslutta) T.avslutta = newer(T.avslutta, KO.avslutta);
  KO.logg.forEach(e => logg.push(e));
  const seen = new Set(); const lg = [];
  logg.forEach(e => { if (e && e.id && !seen.has(e.id)){ seen.add(e.id); lg.push(e); } });
  lg.sort((a, b) => (b.tid || '').localeCompare(a.tid || ''));
  ['tellarar','seksjonar','rom','status','dobbel'].forEach(k => { if (!T[k]) T[k] = {}; });
  if (!T.meta.avanseOmr) T.meta.avanseOmr = {};
  D.T = T; D.kontroll = kontroll; D.devs = devs; D.logg = lg; D.catAll = cat;
  CALC.invalidate();
}
async function pull(force = false){
  const dir = ghCfg().dir, tdir = 'telling-' + TID();
  const lst = await ghList(dir);
  const by = {}; lst.forEach(e => by[e.name] = e);
  let changed = false;
  const ce = by['vareliste.json'];
  if (ce && (force || ce.sha !== D.catSha)){
    const g = await ghGetJson(`${dir}/vareliste.json`);
    if (g.json && g.json.items){ D.cat = {items:g.json.items, meta:g.json.meta || {}}; changed = true; }
    D.catSha = g.sha || ce.sha;
  }
  /* forslag til innkjøpsprisar ligg i det private datarepoet (prisane skal ikkje vere opne) */
  if (force || !D.forslagTid || Date.now() - D.forslagTid > 5 * 60000){
    D.forslagTid = Date.now();
    try {
      const res = await ghFetch(`https://api.github.com/repos/${FORSLAG_REPO}/contents/data/innpris-forslag.json`);
      if (res.ok){ const m = await res.json(); if (m.sha !== D.forslagSha){ const j = JSON.parse(b64ToUtf8(m.content || '')); D.forslag = Array.isArray(j.forslag) ? j.forslag : []; D.forslagMeta = j; D.forslagSha = m.sha; changed = true; } D.forslagFeil = ''; }
      else D.forslagFeil = res.status === 404 ? 'ingen' : 'tilgang';
    } catch(e){ D.forslagFeil = 'nett'; }
  }
  const leg = by[`telling-${TID()}.json`];
  if (leg && (force || leg.sha !== D.legacySha)){ const g = await ghGetJson(`${dir}/telling-${TID()}.json`); D.legacy = g.json; D.legacySha = g.sha; changed = true; }
  const de = by[tdir];
  D.arkiv = lst.filter(e => e.type === 'dir' && /^telling-/.test(e.name)).map(e => e.name.slice(8));
  D.arkivFiler = by['arkiv'] ? true : false;
  if (de && (force || de.sha !== D.dirSha)){
    const files = await ghList(dirPath());
    const names = new Set();
    const bad = [];
    for (const f of files){
      if (f.type !== 'file' || !/\.json$/i.test(f.name)) continue;
      names.add(f.name);
      const have = D.files[f.name];
      if (have && have.sha === f.sha && !force) continue;
      const g = await ghGetJson(`${dirPath()}/${f.name}`);
      D.files[f.name] = {sha:g.sha || f.sha, json:g.json, bad:g.bad};
      changed = true;
    }
    for (const n of Object.keys(D.files)) if (!names.has(n)){ delete D.files[n]; changed = true; }
    for (const n of names){ const f = D.files[n]; if (f && f.bad) bad.push({fil:n, grunn:'Ugyldig JSON'}); else if (/^null__|^undefined__/.test(n)) bad.push({fil:n, grunn:'Fil utan seksjon (null)'}); }
    D.badFiles = bad;
    D.dirSha = de.sha;
  }
  if (changed || !D.T) rebuild();
  D.loaded = true;
  return changed;
}

/* ------------------------------ skriv (berre eigne filer) ------------------------------ */
function baseHead(){ return {v:2, telling:TID(), eining:DEV, av:adminNamn() + ' (dashboard)', skrive:nowISO()}; }
async function writeOwn(name, build){
  const path = `${dirPath()}/${name}`;
  for (let attempt = 0; attempt < 4; attempt++){
    const g = await ghGetJson(path);
    const cur = g.json && typeof g.json === 'object' ? g.json : {};
    const next = build(cur);
    try{
      const r = await ghPutJson(path, next, g.sha, `Telling ${TID()}: ${name.startsWith('_meta') ? 'admin/oppsett' : next.sek} (dashboard, ${adminNamn().split(' ')[0]})`);
      D.files[name] = {sha:r.sha, json:next};
      return;
    }catch(e){ if (!e.conflict || attempt === 3) throw e; }
  }
}
let flushing = null;
async function flush(){
  if (flushing) return flushing;
  if (!koTal()) return;
  flushing = (async () => {
    D.sync.busy = true; UI.syncPill();
    try{
      const snap = JSON.parse(JSON.stringify(KO));
      const bySek = {};
      for (const lid in snap.linjer){ const l = snap.linjer[lid]; (bySek[l.sek] = bySek[l.sek] || {})[lid] = l; }
      for (const sek in bySek){
        await writeOwn(`${sek}__${DEV}.json`, cur => {
          const linjer = {...(cur.linjer || {})};
          for (const lid in bySek[sek]) linjer[lid] = newer(linjer[lid], bySek[sek][lid]);
          /* ei linje som er flytta til ein annan seksjon høyrer ikkje lenger til denne fila */
          for (const lid in linjer) if (linjer[lid].sek !== sek) delete linjer[lid];
          return {...baseHead(), sek, linjer, varer:cur.varer || {}};
        });
      }
      const metaChanged = Object.keys(snap.varer).length || Object.keys(snap.status).length || Object.keys(snap.dobbel).length || Object.keys(snap.kontroll).length || snap.meta || snap.avslutta || snap.logg.length;
      if (metaChanged){
        await writeOwn(`_meta__${DEV}.json`, cur => {
          const o = {id:TID(), ...baseHead()};
          o.status = mergeMap(cur.status || {}, snap.status);
          o.dobbel = mergeMap(cur.dobbel || {}, snap.dobbel);
          o.kontroll = mergeMap(cur.kontroll || {}, snap.kontroll);
          o.varer = mergeMap(cur.varer || {}, snap.varer);
          if (cur.meta || snap.meta) o.meta = newer(cur.meta, snap.meta);
          if (cur.avslutta || snap.avslutta) o.avslutta = newer(cur.avslutta, snap.avslutta);
          const ids = new Set((cur.logg || []).map(e => e.id));
          o.logg = [...(cur.logg || []), ...snap.logg.filter(e => !ids.has(e.id))].slice(-3000);
          return o;
        });
      }
      /* fjern det som er lagra, men behald det som er endra på nytt medan vi skreiv */
      const same = (a, b) => stable(a) === stable(b);
      ['linjer','varer','status','dobbel','kontroll'].forEach(k => { for (const id in snap[k]) if (KO[k][id] && same(KO[k][id], snap[k][id])) delete KO[k][id]; });
      if (snap.meta && KO.meta && same(KO.meta, snap.meta)) KO.meta = null;
      if (snap.avslutta && KO.avslutta && same(KO.avslutta, snap.avslutta)) KO.avslutta = null;
      const done = new Set(snap.logg.map(e => e.id)); KO.logg = KO.logg.filter(e => !done.has(e.id));
      saveKO();
      D.sync.state = 'ok'; D.sync.err = ''; D.sync.saved = nowISO();
    }catch(e){
      D.sync.state = e.net ? 'offline' : 'feil'; D.sync.err = e.message || String(e);
      throw e;
    }finally{
      D.sync.busy = false; flushing = null; rebuild(); UI.syncPill(); UI.refresh();
    }
  })();
  return flushing;
}
let flushT = null;
function scheduleFlush(ms = 800){ clearTimeout(flushT); flushT = setTimeout(() => flush().catch(e => UI.toast('Ikkje lagra enno: ' + e.message + '. Prøver igjen automatisk.', 'err')), ms); }
function logg(type, tekst, extra = {}){
  const e = {id:uid(), tid:nowISO(), av:adminNamn(), type, tekst, ...extra};
  KO.logg.push(e); return e;
}
/* ---- endringsoperasjonar (alle loggførte) ---- */
const OPS = {
  endreLinje(l, felt, verdi, grunn){
    const gammal = l[felt];
    if (stable(gammal) === stable(verdi)) return false;
    const n = {...l, [felt]:verdi, updatedAt:nowISO(), endraAv:adminNamn() + ' (admin)'};
    KO.linjer[l.id] = n;
    logg('linje', `${felt === 'deleted' ? (verdi ? 'Sletta' : 'Gjenoppretta') : 'Endra ' + FELTNAMN[felt]} på «${l.namn}» i ${l.sek}`, {sek:l.sek, linje:l.id, felt, gammal, ny:verdi, grunn:grunn || ''});
    return true;
  },
  endreFelt(l, patch, grunn){
    /* fleire felt i éi endring (éin ny versjon av linja), kvart felt loggført */
    const endra = Object.keys(patch).filter(f => stable(l[f]) !== stable(patch[f]));
    if (!endra.length) return false;
    KO.linjer[l.id] = {...l, ...patch, updatedAt:nowISO(), endraAv:adminNamn() + ' (admin)'};
    endra.forEach(f => { if (f === 'pakke' || f === 'modus' || f === 'vekt') return; logg('linje', `Endra ${FELTNAMN[f] || f} på «${l.namn}» i ${l.sek}`, {sek:l.sek, linje:l.id, felt:f, gammal:l[f] ?? null, ny:patch[f], grunn:grunn || ''}); });
    if (endra.includes('pakke')) logg('linje', `Endra pakkar på «${l.namn}» i ${l.sek}`, {sek:l.sek, linje:l.id, felt:'pakke', gammal:l.pakke ? pkTxt(l.pakke) : 'ingen', ny:patch.pakke ? pkTxt(patch.pakke) : 'ingen', grunn:grunn || ''});
    return true;
  },
  settPris(key, linjer, pris, alleLinjer){
    /* pris på vara: alle aktive linjer for vara (eller berre dei utan pris) + varelista */
    const t = nowISO(); let n = 0;
    linjer.forEach(l => {
      if (l.deleted) return;
      if (!alleLinjer && harPris(l)) return;
      if (harPris(l) && parseNum(l.pris) === pris) return;
      KO.linjer[l.id] = {...l, pris, updatedAt:t, endraAv:adminNamn() + ' (admin)'}; n++;
    });
    const it = key && D.catAll[key];
    const gammal = it ? it.pris : (linjer[0] ? linjer[0].pris : null);
    if (it && parseNum(it.pris) !== pris) KO.varer[key] = {...cleanItem(it), pris, updatedAt:t};
    const namn = (it && it.namn) || (linjer[0] && linjer[0].namn) || key;
    logg('pris', `${gammal == null || gammal === '' ? 'Sette pris' : 'Endra pris'} på «${namn}»`, {key, felt:'pris', gammal:gammal ?? null, ny:pris, linjer:n});
    return n;
  },
  settGrp(keys, grp){
    const t = nowISO(); let n = 0;
    keys.forEach(k => { const it = D.catAll[k]; if (it && (it.grp || '') !== grp){ KO.varer[k] = {...cleanItem(it), grp, updatedAt:t}; n++; } });
    if (n) logg('vare', `Sette varegruppe «${grp}» på ${n} varer`, {felt:'grp', ny:grp, tal:n});
    return n;
  },
  settStatus(sek, ferdig, godkjent){
    const gl = D.T.status[sek];
    const s = {ferdig, av:adminNamn() + ' (admin)', tid:nowISO(), updatedAt:nowISO()};
    if (godkjent) s.godkjent = true;
    KO.status[sek] = s;
    logg('seksjon', `${godkjent ? 'Godkjende' : ferdig ? 'Merka ferdig' : 'Opna att'} seksjon ${sek} ${sekNamn(sek)}`, {sek, felt:'status', gammal:gl ? (gl.godkjent ? 'godkjend' : gl.ferdig ? 'ferdig' : 'pågår') : 'ikkje starta', ny:godkjent ? 'godkjend' : ferdig ? 'ferdig' : 'opna att'});
  },
  godkjennDobbel(g){
    KO.dobbel[g.k] = {ok:true, sig:g.sig, av:adminNamn() + ' (admin)', tid:nowISO(), updatedAt:nowISO()};
    logg('kontroll', `Godkjende fleire registreringar av «${g.ls[0].namn}» (${g.ls.length} linjer)`, {felt:'dobbel', ny:'ok'});
  },
  kontrollert(a, notat){
    KO.kontroll[a.id] = {ok:true, sig:a.sig, av:adminNamn(), tid:nowISO(), notat:notat || '', updatedAt:nowISO()};
    logg('kontroll', `Merka som kontrollert: ${a.tittel}`, {felt:'avvik', ny:'kontrollert', grunn:notat || ''});
  },
  /* innkjøpsprisar: godkjenn / avvis eit forslag (gjeld alle linjene i forslaget) */
  ipLinjer(g){ return (g.linjer || []).map(x => D.T.linjer[x.id]).filter(l => l && !l.deleted); },
  godkjennInnpris(g, pris){
    const p = round2(pris); const ls = OPS.ipLinjer(g);
    ls.forEach(l => OPS.endreFelt(l, {innpris:p}, `Innkjøpspris godkjend: ${g.askoNamn} (${g.pakke}), ${fmtKr(p)} per ${g.eining}`));
    KO.kontroll['innpris:' + g.id] = {ok:true, avvist:false, pris:p, av:adminNamn(), tid:nowISO(), updatedAt:nowISO()};
    logg('pris', `Godkjende innkjøpspris ${fmtKr(p)} per ${g.eining} for «${g.askoNamn}» (${ls.length} linje${ls.length === 1 ? '' : 'r'})`, {felt:'innpris', ny:String(p)});
    return ls.length;
  },
  avvisInnpris(g){
    KO.kontroll['innpris:' + g.id] = {ok:false, avvist:true, av:adminNamn(), tid:nowISO(), updatedAt:nowISO()};
    logg('pris', `Avviste forslag om innkjøpspris for «${g.askoNamn}»`, {felt:'innpris', ny:'avvist'});
  },
  angreInnpris(g){
    const k = D.kontroll['innpris:' + g.id];
    if (k && k.ok) OPS.ipLinjer(g).forEach(l => { if (parseNum(l.innpris) === k.pris) OPS.endreFelt(l, {innpris:null}, `Angra godkjend innkjøpspris for ${g.askoNamn}`); });
    KO.kontroll['innpris:' + g.id] = {ok:false, avvist:false, av:adminNamn(), tid:nowISO(), updatedAt:nowISO()};
    logg('pris', `Angra vurdering av innkjøpspris for «${g.askoNamn}»`, {felt:'innpris', ny:'ventar'});
  },
  angreKontroll(id){ const k = D.kontroll[id]; if (!k) return; KO.kontroll[id] = {...k, ok:false, updatedAt:nowISO()}; logg('kontroll', 'Oppheva kontroll-merking', {felt:'avvik', ny:'ikkje kontrollert'}); },
  settMeta(patch){
    const gl = D.T.meta; const n = {...gl, ...patch, updatedAt:nowISO()};
    KO.meta = n;
    Object.keys(patch).forEach(k => logg('oppsett', `Endra ${META_NAMN[k] || k}`, {felt:k, gammal:gl[k] ?? null, ny:patch[k]}));
  },
  laas(status, grunn){
    const gl = D.T.avslutta;
    KO.avslutta = {status, av:adminNamn() + ' (admin)', tid:nowISO(), updatedAt:nowISO(), grunn:grunn || ''};
    logg('avslutning', status ? 'Godkjende og låste varetellinga' : 'Opna varetellinga att', {felt:'avslutta', gammal:gl && gl.status ? 'låst' : 'open', ny:status ? 'låst' : 'open', grunn:grunn || ''});
  }
};
const pkTxt = p => `${p.tal} pk à ${p.per}${p.rest ? ' + ' + p.rest : ''}`;
const FELTNAMN = {antal:'mengd', pris:'pris', innpris:'innkjøpspris', mva:'mva', sek:'seksjon', merknad:'merknad', eining:'eining', namn:'varenamn', deleted:'sletting'};
const META_NAMN = {avanse:'avanse (%)', perDato:'verdsettingsdato', firma:'firmanamn', orgnr:'org.nr.', stad:'stad', namn:'namn på teljinga'};
