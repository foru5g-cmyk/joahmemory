// ==UserScript==
// @name         조아바
// @namespace    joahbar
// @version      0.1.55
// @description  화면 여기저기 떠 있는 확프 버튼을 한 줄 독에 모아요
// @license      All Rights Reserved
// @updateURL    https://raw.githubusercontent.com/foru5g-cmyk/joahmemory/refs/heads/main/joahbar.user.js
// @downloadURL  https://raw.githubusercontent.com/foru5g-cmyk/joahmemory/refs/heads/main/joahbar.user.js
// @match        https://crack.wrtn.ai/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM.getValue
// @grant        GM.setValue
// @connect      raw.githubusercontent.com
// @run-at       document-start
// ==/UserScript==
(function () {
  'use strict';
  if (document.getElementById('joahbar')) return;
  const oldGone = () => { for (const o of document.querySelectorAll('#crack-box')) o.remove(); }; oldGone(); setTimeout(oldGone, 1500); setTimeout(oldGone, 5000);

  const shut = new WeakMap(), rootOf = h => h.shadowRoot || shut.get(h) || null; { const P = Element.prototype, make = P.attachShadow; P.attachShadow = function (o) { const r = make.apply(this, arguments); if (o?.mode === 'closed') shut.set(this, r); return r; }; }

  const VER = '0.1.55', RAW = 'https://raw.githubusercontent.com/foru5g-cmyk/joahmemory/refs/heads/main/joahbar.user.js';
  const get = (k, d) => { try { const v = localStorage.getItem('joahbar:' + k); if (v != null) return JSON.parse(v); } catch (_) {} try { const g = typeof GM_getValue === 'function' ? GM_getValue(k, null) : null; if (typeof g === 'string') return JSON.parse(g); } catch (_) {} return d; };
  const set = (k, v) => { const t = JSON.stringify(v); try { localStorage.setItem('joahbar:' + k, t); } catch (_) {} try { if (typeof GM_setValue === 'function') GM_setValue(k, t); } catch (_) {} };
  const joaNews = (() => {
    const URL = 'https://raw.githubusercontent.com/foru5g-cmyk/joamemory_home/main/data/news.txt';
    const cmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
    const parse = (txt, name) => { let on = false; const o = { e: [], items: [] }; for (const l of String(txt || '').split(/\r?\n/)) { const t = l.trim(); if (!t || t[0] === '#') continue; const h = t.match(/^\[(.+)\]$/); if (h) { on = h[1].trim() === name; continue; } if (!on) continue; const e = t.match(/^이모지\s*[:：]\s*(.+)$/); if (e) { o.e = e[1].split(/\s+/).filter(Boolean).slice(0, 5); continue; } const hh = t.match(/^제목\s*[:：]\s*(.+)$/); if (hh) { o.h = hh[1].trim().slice(0, 40); continue; } const kk = t.match(/^단추\s*[:：]\s*(.+)$/); if (kk) { o.k = kk[1].trim().slice(0, 20); continue; } const p = t.split('|').map(x => x.trim()); if (p.length >= 3 && /^\d+(?:\.\d+)+$/.test(p[0]) && p[1]) { const k = o.items.filter(x => x.v === p[0]).length; o.items.push({ id: p[0] + '#' + k, v: p[0], t: p[1], b: p.slice(2).join(' | ').replace(/\\n/g, '\n') }); } } return o; };
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const CSS = '#joa-news{position:fixed;left:50%;top:50%;z-index:2147483646;box-sizing:border-box;width:min(290px,calc(100vw - 40px));padding:32px 20px 16px;border-radius:22px;background:#fff;color:#221E2E;transform:translate(-50%,-50%);box-shadow:0 14px 44px rgba(34,30,46,.24),0 0 0 1px rgba(34,30,46,.05);font:13px/1.55 "Pretendard Variable",Pretendard,-apple-system,system-ui,sans-serif;letter-spacing:-.01em;word-break:keep-all;text-align:left;animation:joa-news .2s ease-out}@keyframes joa-news{from{opacity:0;transform:translate(-50%,-46%)}}#joa-news .e{position:absolute;left:16px;top:-20px;display:flex;gap:2px;padding:5px 8px;border-radius:99px;background:#fff;box-shadow:0 4px 12px rgba(34,30,46,.14),0 0 0 1px rgba(34,30,46,.06)}#joa-news .e i{display:grid;place-items:center;width:30px;height:30px;font-style:normal;font-size:18px}#joa-news h3{margin:0 0 13px;padding:0;font-size:17px;font-weight:700;letter-spacing:-.03em;color:#221E2E}#joa-news ul{margin:0;padding:0;list-style:none;display:grid;gap:11px;max-height:58vh;overflow:auto;scrollbar-width:none}#joa-news li{color:#7B7489;margin:0;padding:0;white-space:pre-line}#joa-news li b{display:block;font-size:14px;font-weight:700;color:#221E2E}#joa-news button{all:unset;box-sizing:border-box;display:block;margin:16px 0 0 auto;width:max-content;padding:9px 17px 10px;border-radius:12px;background:#6B5BD6;color:#fff;font-size:13.5px;font-weight:700;cursor:pointer}#joa-news button:focus-visible{outline:2px solid #221E2E;outline-offset:2px}@media (prefers-reduced-motion:reduce){#joa-news{animation:none}}';
    let txt = null, txtAt = 0;
    const load = async () => { if (txt != null && Date.now() - txtAt < 6e5) return txt; try { const r = await fetch(URL + '?t=' + Math.floor(Date.now() / 6e5), { cache: 'no-store' }); txt = r.ok ? await r.text() : ''; } catch (_) { txt = ''; } txtAt = Date.now(); return txt; };
    const show = (head, o, list, onOk, tries = 0) => {
      head = o.h || head;
      if (!list.length || !document.body) return;
      if (document.getElementById('joa-news')) { if (tries < 20) setTimeout(() => show(head, o, list, onOk, tries + 1), 3000); return; }
      if (!document.getElementById('joa-news-css')) { const st = document.createElement('style'); st.id = 'joa-news-css'; st.textContent = CSS; document.head.appendChild(st); }
      const d = document.createElement('div'); d.id = 'joa-news'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', head);
      d.innerHTML = (o.e.length ? '<div class="e" aria-hidden="true">' + o.e.map(x => '<i>' + esc(x) + '</i>').join('') + '</div>' : '') + '<h3>' + esc(head) + '</h3><ul>' + list.map(x => '<li><b>' + esc(x.t) + '</b>' + esc(x.b) + '</li>').join('') + '</ul><button type="button">' + esc(o.k || '알겠어요') + '</button>';
      d.querySelector('button').onclick = () => { d.remove(); onOk(); };
      document.body.appendChild(d);
    };
    const run = async ({ name, head, ver, getSeen, setSeen, force }) => {
      const t = await load(); if (!t) return; const o = parse(t, name), mine = o.items.filter(x => cmp(x.v, ver) <= 0).sort((a, b) => cmp(b.v, a.v));
      const ids = mine.map(x => x.id), seen = await getSeen();
      if (!force && !Array.isArray(seen)) { await setSeen(ids); return; } if (!mine.length) return;
      const list = force ? mine.slice(0, 8) : mine.filter(x => !seen.includes(x.id)).slice(0, 6); if (!list.length) return;
      show(head, o, list, () => setSeen([...new Set([...(Array.isArray(seen) ? seen : []), ...ids])]));
    };
    return { parse, cmp, load, run };
  })();

  let pick0 = get('box:pick', []), custom = get('box:custom', []).filter(x => Array.isArray(x.path) && typeof x.path[x.path.length - 1] === 'string' && (x.id[0] !== 'a' || pick0.includes(x.id)) && !/[가-힣]{2,}\s+[가-힣]{2,}\s+[가-힣]{2,}/.test(x.name) && !(x.path.length === 2 && /^#/.test(x.path[1]) && !/^#/.test(x.path[0])));
  let pick = get('box:pick', []), order = get('box:order', []), pos = get('box:pos', null), lock = get('box:lock', false), gone = get('box:gone', []);
  { const seen = new Set(); custom = custom.filter(x => { const k = JSON.stringify(x.path); if (seen.has(k)) return false; seen.add(k); return true; }); pick = pick.filter(id => custom.some(x => x.id === id)); }
  const inCrack = p => { try { return typeof p === 'string' && p[0] === '/' && new URL(p, location.origin).origin === location.origin; } catch (_) { return false; } };
  let pages = get('box:pages', []).filter(x => x && inCrack(x.p)), news = false, newNews = [];
  const here = () => location.pathname + location.search, pageAt = () => pages.find(x => x.p === here());
  const QUICK = [{ p: '/cracker', n: '충전', e: '💎' }, { p: '/notifications', n: '알림', e: '🔔' }];
  const pageName = () => QUICK.find(x => x.p === here())?.n || String(document.title || '').replace(/\s*[|·–—-]\s*(크랙|뤼튼|wrtn|crack).*$/i, '').trim().slice(0, 20) || '이 화면';
  const pageIcon = x => (x.n.match(/^\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*/u) || [x.e])[0];
  const goPage = p => { if (p === here() || !inCrack(p)) return; const a = [...document.querySelectorAll('a[href]')].find(x => { try { const u = new URL(x.href); return u.origin === location.origin && u.pathname + u.search === p; } catch (_) { return false; } }); if (a) a.click(); else location.assign(p); };
  const EMO = [...'🐰🐻🐱🐶🦊🐼🐹🐥🐧🐳🦋🐝🐢🦔🦉🍓🍒🍑🍋🍇🥝🍀🌷🌻🌵🍄🌙⭐🌈🔥🍪🍩🧁🍬🎈🎀🎧🎲🧸🔮💎🪐🫧'], EMOJI = /\p{Extended_Pictographic}/u;
  const rndE = () => { const used = new Set([...pages, ...custom].map(x => x.e)), L = EMO.filter(x => !used.has(x)), P = L.length ? L : EMO; return P[Math.floor(Math.random() * P.length)]; };
  const letter = d => !/^(https:|svg:)/.test(d.icon || '') && !EMOJI.test(d.icon || '');
  { let ch = 0; for (const d of custom) if (!d.e && letter(d)) { d.e = rndE(); ch = 1; } if (ch) set('box:custom', custom); }
  { let ch = 0; for (const x of pages) if (!x.e) { x.e = rndE(); ch = 1; } if (ch) set('box:pages', pages); }
  const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  const ALL = () => custom;
  const inputBox = () => { const send = [...document.querySelectorAll('button[aria-label="메시지 보내기"]')].find(b => b.offsetParent); let n = send; while (n && n !== document.body) { if (n.querySelector('textarea,[contenteditable="true"]')) return n; n = n.parentElement; } return null; };
  const inHead = el => { const h = document.querySelector('button[aria-label="메시지 검색"]')?.parentElement?.parentElement, b = el.closest('button,[role="button"]'); return !!(h && b && h.contains(b) && !/^(메시지 검색|사이드 패널 열기)$/.test(b.getAttribute('aria-label') || '') && !/typo-|hover:bg-accent/.test(String(b.className)) && (b.innerText || '').trim().length <= 4 && !b.querySelector('h1,h2,h3,a[href]') && !b.closest('a[href]')); };
  const foreign = el => { const s = document.querySelector('button[aria-label="메시지 보내기"]'), k = s && Object.keys(s).find(x => x.startsWith('__reactFiber$')); return !!k && !(k in el); };
  const notOk = el => { if (!el.closest('#__next') || inHead(el) || foreign(el)) return false; const box = inputBox(); return !box || !box.contains(el) || !!el.closest('textarea,[contenteditable="true"]'); };
  const isFixed = el => { const b = el.closest('button'); return !!(el.closest('#memo-note-inline,button[aria-label="메시지 보내기"]') || (b && b.getAttribute('aria-haspopup') === 'dialog' && b.querySelector('img[src*="/model-icon/"]'))); };
  const found = {}, hidden = new Map(), watch = new Map(), ping = new Set(), mute = {};
  let tools = false, open = false, pop = false, note = '', help = false, newVer = '';

  const tops = () => [...(document.body?.children || []), ...document.documentElement.children].filter(h => rootOf(h) && h.id !== 'joahbar' && h.id !== 'crack-box');
  const at = path => { const hit = walk(path); if (hit || path.length !== 2 || !/\[(aria-label|title)=/.test(path[1])) return hit; for (const h of tops()) { let e = null; try { e = rootOf(h).querySelector(path[1]); } catch (_) {} if (e) return { el: e, root: rootOf(h) }; } return null; };
  const walk = path => { let root = document, el = null; for (let i = 0; i < path.length; i++) { el = root.querySelector(path[i]); if (!el) return null; if (i < path.length - 1) { root = rootOf(el); if (!root) return null; } } return { el, root }; };
  const SAFE = '[data-radix-popper-content-wrapper],[data-radix-portal],[role=menu],[role=dialog],[data-message-group-id],[data-message-id]';
  const safeHit = h => h && h.el && h.root === document && h.el.closest(SAFE) ? null : h;
  const locate = d => { if (d.path) return safeHit(at(d.path)); const el = document.querySelector(d.sel); if (el) return safeHit({ el, root: document }); for (const h of tops()) { const e = rootOf(h).querySelector(d.sel); if (e) return { el: e, root: rootOf(h) }; } return null; };
  const tail = d => d.path ? d.path[d.path.length - 1] : d.sel;

  const HIDE = '{display:none!important;visibility:hidden!important;position:fixed!important;left:-9999px!important;width:0!important;height:0!important;opacity:0!important;pointer-events:none!important}';
  const GHOST = '{visibility:hidden!important;opacity:0!important;pointer-events:none!important}', rule = d => (found[d.id]?.closest?.('#__next') ? HIDE : GHOST);
  const hideCss = document.createElement('style');
  hideCss.dataset.crackBox = 'doc';
  (document.head || document.documentElement).appendChild(hideCss);
  const NOT = ':not([data-radix-popper-content-wrapper]):not([data-radix-popper-content-wrapper] *):not([role=menu]):not([role=menu] *):not([data-message-group-id] *):not([data-message-id] *)';
  const hideSel = d => tail(d).split(',').map(x => x.trim() + NOT).join(',') + ',[data-joahbar-in="' + d.id + '"]';
  const docHide = () => { const t = ALL().filter(d => pick.includes(d.id) && (d.sel || d.path.length === 1)).map(d => hideSel(d) + rule(d)).join('\n'); if (hideCss.textContent !== t) hideCss.textContent = t; };

  const floaters = () => {
    const out = [];
    for (const r of [document, ...tops().filter(h => h.id !== 'memo-note-host').map(rootOf)]) for (const el of r.querySelectorAll('button,[role=button]')) {
      if (el.closest('#__next') && inHead(el)) { out.push(el); continue; }
      if (el.closest('#__next,#memo-note-host,[data-radix-popper-content-wrapper],[data-radix-portal],[role=dialog],[role=tooltip],[role=alert],[role=status],[aria-live],[data-sonner-toaster]')) continue;
      const tx = (el.getAttribute('aria-label') || el.innerText || '').trim(); if (tx.length > 24 || /[가-힣]{2,}\s+[가-힣]{2,}\s+[가-힣]{2,}/.test(tx)) continue;
      const b = el.getBoundingClientRect(); if (!b.width || b.width > 140 || b.height > 90) continue;
      let n = el, fx = null; while (n && n !== document.documentElement) { if (getComputedStyle(n).position === 'fixed') { fx = n; break; } n = n.parentElement || n.getRootNode().host; }
      if (!fx) continue; const f = fx.getBoundingClientRect(); if (f.width > 160 || f.height > 160) continue;
      out.push(el);
    }
    return out;
  };
  const late = new WeakMap(), findShut = () => {
    const q = [...(document.body?.children || []), ...document.documentElement.children].filter(h => h.tagName === 'DIV' && !h.firstChild && !rootOf(h) && (late.get(h) || 0) < 3); if (!q.length) return;
    for (const h of q) late.set(h, (late.get(h) || 0) + 1);
    const back = []; try {
      for (const [P, k] of [[HTMLElement.prototype, 'style'], [Element.prototype, 'classList']]) { const o = Object.getOwnPropertyDescriptor(P, k); if (!o?.get || !o.configurable) continue; back.push([P, k, o]); Object.defineProperty(P, k, { ...o, get() { const r = this.getRootNode(); if (r.host && r.mode === 'closed') shut.set(r.host, r); return o.get.call(this); } }); }
      dispatchEvent(new Event('resize'));
    } finally { for (const [P, k, o] of back) Object.defineProperty(P, k, o); }
  };
  const autoScan = () => { findShut(); const seen = new Set([...custom.map(d => JSON.stringify(d.path)), ...gone]); let add = false; const have = new Set(custom.map(d => { try { return locate(d)?.el; } catch (_) { return null; } })); for (const el of floaters()) { if (have.has(el)) continue; let path; try { path = pathOf(el); } catch (_) { continue; } const k = JSON.stringify(path); if (seen.has(k)) continue; seen.add(k); custom = [...custom, { id: 'a' + Date.now().toString(36) + custom.length, icon: iconOf(el), name: nameOf(el), path }]; { const d = custom[custom.length - 1]; if (letter(d)) d.e = rndE(); } add = true; } if (add) set('box:custom', custom); };
  let lastScan = 0;
  const hideSet = (id, sr, sel) => {
    const cur = hidden.get(id);
    if (cur && cur.sr === sr && cur.sel === sel && (cur.sheet ? sr.adoptedStyleSheets.includes(cur.sheet) : cur.st?.parentNode === sr)) return;
    hideClear(id); const css = sel + GHOST;
    try { const sh = new CSSStyleSheet(); sh.replaceSync(css); sr.adoptedStyleSheets = [...sr.adoptedStyleSheets, sh]; hidden.set(id, { sr, sel, sheet: sh }); return; } catch (_) {}
    const st = document.createElement('style'); st.dataset.crackBox = id; st.textContent = css; sr.appendChild(st); hidden.set(id, { sr, sel, st });
  };
  const passed = new Map();
  const pass = (id, el) => { const old = passed.get(id); let fx = null; if (el && !el.closest('#__next')) for (let n = el.parentElement || el.getRootNode().host; n && n !== document.body && n !== document.documentElement; n = n.parentElement || n.getRootNode().host) { if (getComputedStyle(n).position !== 'fixed') continue; const r = n.getBoundingClientRect(); if (!n.shadowRoot && r.width <= 160 && r.height <= 160 && n.querySelectorAll('button,input,textarea,select,a[href],[role=button]').length === 1) fx = n; break; } if (old === fx) return; old?.style.removeProperty('pointer-events'); if (fx) { fx.style.setProperty('pointer-events', 'none', 'important'); passed.set(id, fx); } else passed.delete(id); };
  const hideClear = id => { const cur = hidden.get(id); if (!cur) return; if (cur.sheet) try { cur.sr.adoptedStyleSheets = cur.sr.adoptedStyleSheets.filter(x => x !== cur.sheet); } catch (_) {} cur.st?.remove(); hidden.delete(id); };
  const shownWhile = (d, fn) => {
    const cur = hidden.get(d.id), doc = d.sel || d.path.length === 1;
    if (doc) { const keep = hideCss.textContent; hideCss.textContent = ALL().filter(x => x.id !== d.id && tail(x) !== tail(d) && pick.includes(x.id) && (x.sel || x.path.length === 1)).map(x => hideSel(x) + rule(x)).join('\n'); try { fn(); } finally { hideCss.textContent = keep; } return; }
    if (cur?.sheet) { const sr = cur.sr; sr.adoptedStyleSheets = sr.adoptedStyleSheets.filter(x => x !== cur.sheet); try { fn(); } finally { sr.adoptedStyleSheets = [...sr.adoptedStyleSheets, cur.sheet]; } return; }
    if (cur?.st) { cur.st.disabled = true; try { fn(); } finally { cur.st.disabled = false; } return; }
    fn();
  };
  const NOTICE = /flash|new|dot|badge|noti|alert|unread|update|ping|pulse|count/i;
  const NEWVER = /새 ?(?:버전|판)(?!\s*이에요)|업데이트 ?(?:있|가능|나왔)|(?:new version|update) available/i, BADGE = /(?:^|[-_\s])(?:dot|badge|noti|unread|alert)(?:$|[-_\s])/i;
  const moving = t => NEWVER.test(String(t).replace(/\\/g, '')) || /\d\\?\.\d/.test(t);
  const marks = el => { const out = new Set(); for (const n of [el, ...el.querySelectorAll('*')]) { for (const a of n.attributes) if (/^(title|aria-label)$/.test(a.name) ? NEWVER.test(a.value) : a.name.startsWith('data-') && NOTICE.test(a.name)) out.add('!' + a.name + a.value); if (n !== el && (n.hidden || getComputedStyle(n).display === 'none')) continue; for (const c of [n.id, ...n.classList]) if (NOTICE.test(c)) out.add((n !== el && BADGE.test(c) ? '!' : '') + c); if (!n.children.length && /^\s*\d+\+?\s*$/.test(n.textContent)) out.add(n.textContent.trim()); } return out; };
  const known = {}, seen = get('box:ack', {}), check = d => { const el = pick.includes(d.id) && found[d.id]; if (!el) return false; const was = known[d.id], now = known[d.id] = marks(el); if (ping.has(d.id) || Date.now() - (mute[d.id] || 0) < 3000 || ![...now].some(x => was ? !was.has(x) : x[0] === '!' && !seen[d.id]?.includes(x))) return false; ping.add(d.id); wrap.classList.add('ping'); return true; };
  const bad = new Map(), relinkAt = new Map(), normN = t => String(t || '').replace(/v?\d+(?:\.\d+)+/gi, '').replace(/\s+/g, ' ').trim();
  const relink = d => { const nm = normN(d.name), box = inputBox(); if (!nm && !d.icon) return null; let pool = []; try { pool = [...floaters(), ...(box ? box.querySelectorAll('button') : [])]; } catch (_) { return null; } const mine = new Set(); for (const o of ALL()) { if (o === d || (o.id[0] === 'a' && !pick.includes(o.id))) continue; try { const e = locate(o)?.el; if (e) mine.add(e); } catch (_) {} } const c = [...new Set(pool)].filter(x => !mine.has(x) && !isFixed(x) && !x.closest('#joahbar') && ((nm && nm !== '버튼' && normN(nameOf(x)) === nm) || (d.icon && iconOf(x) === d.icon))); if (c.length !== 1) return null; let np; try { np = pathOf(c[0]); } catch (_) { return null; } const k = JSON.stringify(np); d.path = np; d.name = nameOf(c[0]) || d.name; custom = custom.filter(o => o === d || !(o.id[0] === 'a' && !pick.includes(o.id) && JSON.stringify(o.path) === k)); set('box:custom', custom); docHide(); return c[0]; };
  const collect = () => { autoSeat();
    let changed = false;
    if (Date.now() - lastScan > 4000) { lastScan = Date.now(); try { autoScan(); } catch (_) {} }
    docHide();
    const own = new Map();
    for (const d of [...ALL()].sort((a, b) => pick.includes(b.id) - pick.includes(a.id))) {
      let hit = null; try { hit = locate(d); } catch (_) {}
      let el = hit?.el || null;
      if (!el && pick.includes(d.id) && Date.now() - (relinkAt.get(d.id) || 0) > 3000) { relinkAt.set(d.id, Date.now()); const x = relink(d); if (x) { hit = locate(d); el = hit?.el || null; } }
      if (el && !isFixed(el) && inputBox() && notOk(el)) { const b = bad.get(d.id) || { n: 0, t: Date.now() }; b.n++; bad.set(d.id, b); if (b.n < 3 || Date.now() - b.t < 8000) el = null; } else if (el) bad.delete(d.id);
      if (el && (isFixed(el) || (inputBox() && notOk(el)))) { bad.delete(d.id); custom = custom.filter(x => x.id !== d.id); set('box:custom', custom); pick = pick.filter(x => x !== d.id); set('box:pick', pick); docHide(); el = null; }
      if (el && own.has(el)) el = null;
      if (el) own.set(el, d.id);
      if (!!el !== !!found[d.id] || (el && el !== found[d.id])) changed = true;
      found[d.id] = el;
      if (el && pick.includes(d.id)) { if (el.getAttribute('data-joahbar-in') !== d.id) el.setAttribute('data-joahbar-in', d.id); if (moving(tail(d))) { const np = pathOf(el); if (!moving(np[np.length - 1])) { d.path = np; set('box:custom', custom); } } }
      if (!!el && pick.includes(d.id) && hit.root !== document) hideSet(d.id, hit.root, hideSel(d)); else hideClear(d.id);
      pass(d.id, el && pick.includes(d.id) ? el : null);
    }
    for (const d of ALL()) { const el = pick.includes(d.id) ? found[d.id] : null, w = watch.get(d.id); if (w && w.el === el) continue; w?.mo.disconnect(); watch.delete(d.id); if (!el) continue; const mo = new MutationObserver(() => { if (check(d)) draw(); }); mo.observe(el, { attributes: true, childList: true, subtree: true, characterData: true }); if (check(d)) changed = true; watch.set(d.id, { el, mo }); }
    docHide();
    if (changed && open) draw();
  };
  docHide();

  const host = document.createElement('div');
  host.id = 'joahbar';
  document.documentElement.appendChild(host);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
:host{all:initial;--glass:rgba(255,255,255,.86);--solid:#fff;--fg:#1c1b20;--sub:#8b8893;--line:rgba(28,27,32,.08);--soft:rgba(28,27,32,.06);--acc:#6b5bd6;font-family:'Pretendard Variable','Pretendard','Noto Sans KR','Apple SD Gothic Neo',system-ui,sans-serif}
@media (prefers-color-scheme:dark){:host{--glass:rgba(32,31,37,.86);--solid:#24232a;--fg:#edebf2;--sub:#9693a0;--line:rgba(255,255,255,.09);--soft:rgba(255,255,255,.07);--acc:#a99cf3}}
*{box-sizing:border-box;margin:0}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.glass{background:var(--solid);box-shadow:0 6px 20px rgba(20,16,40,.14),0 0 0 1px var(--line)}
.handle{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;position:fixed;left:var(--x,0px);top:var(--y,50%);z-index:2147483000;width:14px;height:44px;margin-top:-22px;border-radius:0 9px 9px 0;color:var(--sub);font-size:12px;line-height:44px;text-align:center;opacity:.6;touch-action:none;cursor:grab;transition:opacity .1s,transform .12s}
.lock .handle{cursor:pointer}
@media (hover:hover){.handle:hover{opacity:1;width:18px}}
.drag .handle{opacity:1;width:18px}
@media (pointer:coarse){.handle{width:20px;height:60px;margin-top:-30px;line-height:60px;font-size:14px;opacity:.8}}
@media (pointer:coarse){.handle::after{content:"";position:absolute;top:-12px;bottom:-12px;left:0;right:-22px}.r .handle::after{left:-22px;right:0}}
.drag .handle{cursor:grabbing;transition:none}
.open .handle{transform:translateX(-100%);opacity:0;pointer-events:none}
.dock{position:fixed;left:calc(var(--x,0px) + 10px);top:var(--y,50%);z-index:2147482999;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 6px;border-radius:999px;transform:translateX(calc(-100% - 14px));opacity:0;transition:transform .14s ease-out,opacity .1s;max-height:calc(100vh - 40px);max-height:calc(100svh - 40px)}
.ls{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:none;padding:3px}
.ls::-webkit-scrollbar{display:none}
.more svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:transform .16s}
.more[aria-expanded=true] svg{transform:rotate(180deg)}
.tl{display:flex;flex-direction:column;align-items:center;gap:6px;flex:none}
.tl.go{animation:tl .16s ease-out}@keyframes tl{from{opacity:0;clip-path:inset(0 0 100% 0)}}
@media (prefers-reduced-motion:reduce){.tl.go{animation:none}}
.open .dock{transform:none;opacity:1;pointer-events:auto}
.ap{position:relative;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:19px;flex:none;transition:none}
@media (hover:hover){.ap:hover{background:var(--soft);transform:scale(1.06)}}
.ap[aria-pressed=true]{background:var(--soft)}
.sv{display:grid;place-items:center;width:20px;height:20px;color:var(--fg)}
.sv svg{width:100%;height:100%}
.ap.wait{opacity:.35}
.ap img{width:22px;height:22px;border-radius:6px;object-fit:cover}
.sep{width:20px;height:1px;background:var(--line);flex:none}
.add{color:var(--sub);font-size:20px;font-weight:300}
.small{width:28px;height:28px;color:var(--sub);font-size:13px}
.pin[aria-pressed=true]{color:var(--acc);background:var(--soft)}
.tip{position:fixed;z-index:2147483001;padding:4px 9px;border-radius:8px;background:var(--fg);color:var(--solid);font-size:11.5px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-4px,-50%);transition:opacity .12s,transform .12s}
.tip.on{opacity:1;transform:translate(0,-50%)}
.pop{position:fixed;left:calc(var(--x,0px) + 72px);top:var(--y,50%);z-index:2147482998;width:min(280px,calc(100vw - 88px));max-height:min(520px,calc(100vh - 40px));overflow:auto;border-radius:18px;padding:14px;transform:translate(-8px,-50%);opacity:0;pointer-events:none;transition:transform .12s ease-out,opacity .1s;color:var(--fg)}
.pop.on{transform:translate(0,-50%);opacity:1;pointer-events:auto}
.r .handle{left:auto;right:var(--x,0px);border-radius:9px 0 0 9px}
@media (hover:hover) and (pointer:fine){.handle{width:22px;height:72px;margin-top:-36px;line-height:72px;font-size:15px;opacity:1;color:var(--fg);border-radius:0 12px 12px 0;box-shadow:0 6px 20px rgba(20,16,40,.22),0 0 0 1px rgba(28,27,32,.16)}.handle:hover,.drag .handle{width:26px}.r .handle{border-radius:12px 0 0 12px}.fl .handle{border-radius:12px}}
.fl .dock{left:var(--dl,10px)}.fl .pop{left:var(--pl,72px)}.al .handle{border-radius:12px 0 0 12px}.ar .handle{border-radius:0 12px 12px 0}
.r.open .handle{transform:translateX(100%)}
.r .dock{left:auto;right:calc(var(--x,0px) + 10px);transform:translateX(calc(100% + 14px))}
.r.open .dock{transform:none}
.r .pop{left:auto;right:calc(var(--x,0px) + 72px);transform:translate(8px,-50%)}
.r .pop.on{transform:translate(0,-50%)}
.r .tip{transform:translate(calc(-100% + 4px),-50%)}
.r .tip.on{transform:translate(-100%,-50%)}
.ph{font-size:13.5px;font-weight:700;margin-bottom:8px}
.lab{color:var(--sub);font-size:11px;font-weight:600;letter-spacing:.04em;margin:12px 4px 2px}
.ph+.lab,.warn+.lab{margin-top:0}
.it{display:flex;align-items:center;gap:10px;padding:7px 4px;border-radius:12px}
.ic{width:32px;height:32px;border-radius:10px;background:var(--soft);display:grid;place-items:center;font-size:16px;flex:none}
.ic img{width:20px;height:20px;border-radius:5px;object-fit:cover}
.tx{flex:1;min-width:0}
.tx b{display:block;font-size:13px;font-weight:600}
.tx small{display:block;color:var(--sub);font-size:11px;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sw{position:relative;width:34px;height:20px;border-radius:999px;background:var(--soft);box-shadow:inset 0 0 0 1px var(--line);flex:none;transition:background .15s}
.sw::after{content:'';position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:var(--solid);box-shadow:0 1px 3px rgba(0,0,0,.2);transition:transform .1s}
.sw[aria-checked=true]{background:var(--acc)}
.sw[aria-checked=true]::after{transform:translateX(14px)}
.mv{width:26px;height:26px;border-radius:8px;color:var(--sub);font-size:10px;flex:none}
@media (hover:hover){.mv:hover:not(:disabled){background:var(--soft);color:var(--fg)}}
.mv:disabled{opacity:.25;cursor:default}
.grab{width:100%;margin-top:10px;padding:9px;border-radius:12px;background:var(--soft);color:var(--acc);font-size:12.5px;font-weight:600}
.warn{background:var(--soft);border-radius:10px;padding:8px 10px;font-size:12px;margin-bottom:8px}
.q{font-size:13px;font-weight:700}
.ping .handle::after{content:'';position:absolute;top:6px;left:50%;margin-left:-3px;width:6px;height:6px;border-radius:50%;background:#e5484d}
.handle{position:fixed}
.udot::before{content:'';position:absolute;left:50%;top:0;margin-left:-3px;width:6px;height:6px;border-radius:50%;background:#3b82f6}
.dot::before{content:'';position:absolute;left:50%;top:1px;margin-left:-3px;width:6px;height:6px;border-radius:50%;background:#e5484d}
.how{padding-left:18px;display:grid;gap:6px;font-size:12.5px;line-height:1.5}
.ver{display:block;margin-top:10px;color:var(--sub);font-size:12px;text-decoration:none}
.ver:hover{color:var(--acc)}
.note{color:var(--sub);font-size:11.5px;padding-top:8px;line-height:1.5}
.pg{width:34px;height:34px;margin:3px 0;border-radius:12px;background:var(--soft);font-size:15px;font-weight:700}
.pg[aria-current]{box-shadow:0 0 0 2px var(--acc)}
.nm{width:100%;border:0;border-bottom:1px solid transparent;background:none;color:var(--fg);font:600 13px/1.5 inherit;font-family:inherit;padding:1px 0;outline:0}
.nm:focus{border-color:var(--acc)}
@media (pointer:coarse){.nm{font-size:16px}}
.keep{flex:none;padding:7px 12px;border-radius:10px;background:var(--acc);color:var(--solid);font-size:12.5px;font-weight:700}
.qk{display:flex;gap:6px;margin-top:4px}.qk button{padding:7px 11px;border-radius:10px;background:var(--soft);font-size:12.5px;font-weight:600}
.nl{display:grid;gap:9px;margin:0;padding:0;list-style:none;font-size:12.5px;line-height:1.5;color:var(--sub);word-break:keep-all}
.nl b{display:block;color:var(--fg);font-size:13.5px}
.slip{position:fixed;left:50%;top:50%;z-index:2147483001;width:min(264px,calc(100vw - 40px));padding:30px 18px 14px;border-radius:22px;color:var(--fg);transform:translate(-50%,-50%);animation:sl .18s ease-out}
@keyframes sl{from{opacity:0;transform:translate(-50%,-46%)}}
@media (prefers-reduced-motion:reduce){.slip{animation:none}}
.slip[hidden]{display:none}
.pk{position:absolute;left:14px;top:-19px;display:flex;gap:2px;padding:4px 6px;border-radius:999px;background:var(--solid);box-shadow:0 3px 10px rgba(20,16,40,.12),0 0 0 1px var(--line)}
.pk i{display:grid;place-items:center;width:30px;height:30px;font-style:normal;font-size:16px}.pk img{width:20px;height:20px;border-radius:6px}
.slip h3{font-size:16px;font-weight:700;margin-bottom:12px}
.slip .nl{max-height:60vh;overflow:auto;scrollbar-width:none}.slip .nl::-webkit-scrollbar{display:none}
.bt{display:flex;justify-content:flex-end;align-items:center;gap:4px;margin-top:14px}
.bt>*{padding:9px 14px;border-radius:11px;color:var(--sub);font-size:13px;font-weight:700;text-decoration:none}
.bt .go{background:var(--acc);color:var(--solid)}
.banner{position:fixed;left:50%;top:16px;z-index:2147483001;transform:translate(-50%,-20px);opacity:0;pointer-events:none;padding:10px 16px;border-radius:999px;color:var(--fg);font-size:13px;font-weight:600;transition:transform .2s,opacity .2s}
.banner small{color:var(--sub);font-weight:500;margin-left:6px}
.banner.on{transform:translate(-50%,0);opacity:1}
</style><div class="wrap"><button class="handle glass" aria-label="조아바 열기">›</button><nav class="dock glass" aria-label="조아바"></nav><section class="pop glass" aria-live="polite"></section><span class="tip"></span><aside class="slip glass" hidden></aside><div class="banner glass">독에 넣을 버튼을 눌러 주세요 <small>Esc 취소</small></div></div>`;

  const wrap = root.querySelector('.wrap'), hd = root.querySelector('.handle'), dock = root.querySelector('.dock'), popEl = root.querySelector('.pop'), tip = root.querySelector('.tip'), banner = root.querySelector('.banner'), slip = root.querySelector('.slip');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const ico = i => /^https:/.test(i) ? '<img src="' + esc(i) + '" alt="">' : /^svg:<svg[\s>]/.test(i) && !/<(script|foreignObject)|\son\w+=|javascript:/i.test(i) ? '<span class="sv">' + i.slice(4) + '</span>' : esc(i);
  const inDock = () => ALL().filter(d => pick.includes(d.id) && found[d.id]).sort((a, b) => { const i = order.indexOf(a.id), j = order.indexOf(b.id); return (i < 0 ? 1e9 : i) - (j < 0 ? 1e9 : j); });

  const newsHtml = L => '<ul class="nl">' + L.map(x => '<li><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</li>').join('') + '</ul>';
  const drawSlip = () => {
    const up = newVer && get('box:later', '') !== newVer, L = up ? newNews : []; slip.hidden = !up; if (slip.hidden) { slip.innerHTML = ''; return; }
    const ic = [...pages.map(x => pageIcon(x)), ...inDock().map(d => ico(d.e || d.icon))].slice(0, 4);
    slip.innerHTML = '<div class="pk">' + (ic.length ? ic : ['🐰', '🍓', '🌙']).map(x => '<i>' + x + '</i>').join('') + '</div><h3>' + (up ? '조아바 새 판이 나왔어요' : '조아바가 새로워졌어요') + '</h3>' + (L.length ? newsHtml(L) : '') + '<div class="bt">' + (up ? '<button data-ok>나중에</button><a class="go" href="' + RAW + '" target="_blank" rel="noopener">업데이트</a>' : '<button class="go" data-ok>알겠어요</button>') + '</div>';
  };
  let seatH = 0;
  const seat = () => { const mid = hd.offsetTop + hd.offsetHeight / 2, vh = mid * 100 / pos.y, h = dock.offsetHeight; if (!tools) seatH = h; const top = Math.max(10, Math.min(mid - seatH / 2, vh - h - 10)); dock.style.top = Math.round(top) + 'px'; };
  const popSeat = () => { const h = popEl.offsetHeight, mid = hd.offsetTop + hd.offsetHeight / 2; popEl.style.top = Math.round(Math.max(h / 2 + 10, Math.min(mid, innerHeight - h / 2 - 10))) + 'px'; };
  addEventListener('resize', () => { if (!FINE) return seat(); autoSeat(); place(); popSeat(); });
  const draw = () => {
    const L = inDock().map(d => `<button class="ap${found[d.id] ? '' : ' wait'}${ping.has(d.id) ? ' dot' : ''}" data-ext="${d.id}" data-name="${esc(d.name)}" aria-label="${esc(d.name)}">${ico(d.e || d.icon)}</button>`);
    const P = pages.map((x, i) => `<button class="ap pg" data-pg="${i}" data-name="${esc(x.n)}" aria-label="${esc(x.n)} 열기"${x.p === here() ? ' aria-current="page"' : ''}>${esc(pageIcon(x))}</button>`);
    const n = P.length + L.length, many = n > 5, y = dock.querySelector('.ls')?.scrollTop || 0;
    const T = [`<button class="ap add" data-add data-name="추가하기" aria-label="추가하기" aria-pressed="${pop && !help}">+</button>`,
      `<button class="ap small pin" data-lock data-name="${lock ? '고정됨 · 누르면 풀려요' : '손잡이 고정하기'}" aria-label="손잡이 고정" aria-pressed="${lock}">📌</button>`,
      `<button class="ap small" data-close data-name="접기" aria-label="접기">${(pos.x ? pos.a === 'l' : pos.side === 'r') ? '›' : '‹'}</button>`,
      `<button class="ap small q${newVer ? ' udot' : ''}" data-help data-name="${newVer ? '조아바 새 판이 있어요' : '쓰는 법'}" aria-label="쓰는 법" aria-pressed="${pop && help}">?</button>`].join('');
    dock.innerHTML = (n ? '<div class="ls">' + [...P, ...(P.length && L.length ? ['<i class="sep"></i>'] : []), ...L].join('') + '</div><i class="sep"></i>' : '') + (many ? '<button class="ap small more' + (newVer && !tools ? ' udot' : '') + '" data-more data-name="' + (tools ? '메뉴 접기' : '메뉴 펼치기') + '" aria-label="' + (tools ? '메뉴 접기' : '메뉴 펼치기') + '" aria-expanded="' + !!tools + '"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg></button>' + (tools ? '<div class="tl' + (tools === 1 ? ' go' : '') + '">' + T + '</div>' : '') : T); if (tools) tools = 2;
    seat();
    if (y) dock.querySelector('.ls').scrollTop = y;
    popEl.classList.toggle('on', pop); if (FINE) requestAnimationFrame(popSeat);
    if (!pop) { popEl.innerHTML = ''; return; }
    if (help) { popEl.innerHTML = '<p class="ph">조아바 쓰는 법</p><ul class="how"><li>손잡이를 톡 누르면 열려요 · 바깥을 톡 누르면 닫혀요</li><li>손잡이를 꾹 누른 채 끌면 옮겨져요 · 📌로 고정</li><li>채팅방에서 <b>+</b> → <b>바로가기 추가</b>를 누르면 아이콘이 생겨요 · 누르면 그 방으로 가요</li><li>바로가기 이름은 눌러서 바꿔요 · 이름 앞에 이모지를 쓰면 아이콘이 그걸로 바뀌어요</li><li><b>+</b>에서 독에 넣을 확프 버튼을 켜요</li><li>아이콘이 6개부터는 아래 메뉴가 <b>화살표</b>로 접혀요</li><li>목록에 없는 버튼은 <b>화면에서 버튼 골라 넣기</b></li><li>독 아이콘을 누르면 원래 버튼이 눌려요</li><li>🔴 확프 아이콘에 빨간 점 = 그 확프에 새 판이나 알림 · 누르면 사라져요</li><li>🔵 ? 에 파란 점 = 조아바 새 판</li></ul>' + '<a class="ver" href="' + RAW + '" target="_blank" rel="noopener">조아바 ' + VER + (newVer ? ' · 새 판 ' + esc(newVer) + ' 받기' : ' · 최신') + ' ›</a>'; return; }
    const ext = ALL().filter(d => found[d.id]), D = inDock();
    popEl.innerHTML = (pageAt() ? '' : '<p class="lab" style="margin-top:0">지금 화면</p><div class="it"><span class="tx"><b>' + esc(pageName()) + '</b></span><button class="keep" data-keep>바로가기 추가</button></div>') + (L2 => L2.length ? '<div class="qk">' + L2.map(x => '<button data-quick="' + x.p + '">' + x.e + ' ' + x.n + ' 추가</button>').join('') + '</div>' : '')(QUICK.filter(x => x.p !== here() && !pages.some(y => y.p === x.p)))
      + (pages.length ? '<p class="lab">바로가기</p>' + pages.map((x, i) => '<div class="it"><span class="ic">' + esc(pageIcon(x)) + '</span><span class="tx"><input class="nm" data-nm="' + i + '" maxlength="20" value="' + esc(x.n) + '" aria-label="이름 바꾸기"></span><button class="mv" data-pmv="' + i + '" aria-label="위로"' + (i ? '' : ' disabled') + '>▲</button><button class="mv" data-prm="' + i + '" aria-label="바로가기 빼기">×</button></div>').join('') : '') + (note ? '<p class="warn">' + esc(note) + '</p>' : '') + '<p class="lab">넣을 수 있는 버튼</p>'
      + (ext.length ? ext.map(d => '<div class="it"><span class="ic">' + ico(d.e || d.icon) + '</span><span class="tx"><b>' + esc(d.name) + '</b><small>' + (pick.includes(d.id) ? '독에 있어요' : '원래 자리에 있어요') + '</small></span>' + '<button class="mv" data-rm="' + d.id + '" aria-label="목록에서 빼기">×</button>' + '<button class="sw" role="switch" aria-checked="' + pick.includes(d.id) + '" data-pk="' + d.id + '" aria-label="' + esc(d.name) + ' 독에 넣기"></button></div>').join('') : '<p class="note">알아본 확프가 아직 없어요</p>')
      + '<button class="grab" data-grab>＋ 화면에서 버튼 골라 넣기</button>'
      + (D.length > 1 ? '<p class="lab">독 순서</p>' + D.map((d, i) => '<div class="it"><span class="ic">' + ico(d.e || d.icon) + '</span><span class="tx"><b>' + esc(d.name) + '</b></span><button class="mv" data-mv="' + d.id + '|-1" aria-label="위로"' + (i ? '' : ' disabled') + '>▲</button><button class="mv" data-mv="' + d.id + '|1" aria-label="아래로"' + (i < D.length - 1 ? '' : ' disabled') + '>▼</button></div>').join('') : '');
  };

  const selIn = (el, r) => { const tag = el.tagName.toLowerCase(), q = x => { try { return r.querySelectorAll(x).length === 1; } catch (_) { return false; } }; for (const a of ['aria-label', 'title', 'data-testid', 'name']) { const v = el.getAttribute(a); if (v && !moving(v)) { const x = tag + '[' + a + '="' + CSS.escape(v) + '"]'; if (q(x)) return x; } } if (el.id && !/\d{3,}|:/.test(el.id) && q('#' + CSS.escape(el.id))) return '#' + CSS.escape(el.id); const parts = []; for (let n = el; n && n !== r && (n.parentElement || r !== document); n = n.parentElement) { let i = 1; for (let m = n.previousElementSibling; m; m = m.previousElementSibling) if (m.tagName === n.tagName) i++; parts.unshift(n.tagName.toLowerCase() + ':nth-of-type(' + i + ')'); if (n.id && q('#' + CSS.escape(n.id))) { parts[0] = '#' + CSS.escape(n.id); break; } } return parts.join(' > '); };
  const pathOf = el => { const out = []; for (let n = el; n;) { const r = n.getRootNode(); out.unshift(selIn(n, r === document ? document : r)); n = r === document ? null : r.host; } return out; };
  const nameOf = el => normN([el.getAttribute('aria-label'), el.title].find(x => x && !NEWVER.test(x)) || (el.innerText || el.textContent || '').trim().split('\n')[0] || '').trim().replace(/\s+/g, ' ').slice(0, 20) || '버튼';
  const iconOf = el => { const im = el.querySelector('img[src]'); if (im && /^https:/.test(im.src)) return im.src; const sv = el.querySelector('svg'); if (sv && !(el.innerText || '').trim() && sv.outerHTML.length < 6000) return 'svg:' + sv.outerHTML; const t = (el.innerText || el.textContent || el.getAttribute('aria-label') || '').trim(), m = t.match(/\p{Extended_Pictographic}/u); return m ? m[0] : (t[0] || '•'); };
  const grab = () => {
    setOpen(false); banner.classList.add('on');
    const stop = ev => { if (ev.composedPath().includes(host)) return; ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); };
    const evs = ['pointerdown', 'mousedown', 'pointerup', 'mouseup'];
    const done = () => { banner.classList.remove('on'); evs.forEach(t => document.removeEventListener(t, stop, true)); document.removeEventListener('click', take, true); document.removeEventListener('keydown', quit, true); };
    const take = ev => {
      if (ev.composedPath().includes(host)) return; stop(ev); done();
      let way = ev.composedPath().filter(n => n instanceof Element);
      if (way[0] && shut.has(way[0])) { const top = way[0]; for (let n = shut.get(top).elementFromPoint(ev.clientX, ev.clientY), a = []; n && n !== top; n = n.parentElement) { a.push(n); way = [...a, top]; } }
      const el = way.find(n => n.matches('button,[role=button],a,[onclick]')) || way.filter(n => n.getRootNode() === way[0].getRootNode() && n.offsetWidth <= 160 && /^(pointer|grab|move)$/.test(getComputedStyle(n).cursor)).pop();
      if (!(el instanceof Element)) { note = '버튼을 눌러 주세요'; setOpen(true); pop = true; draw(); return; }
      if (isFixed(el)) { note = '모델 · 조아 · 보내기 버튼은 그 자리에 둬요'; setOpen(true); pop = true; draw(); return; }
      if (notOk(el)) { note = '떠 있는 확프 버튼이랑 입력창 왼쪽 버튼만 넣을 수 있어요'; setOpen(true); pop = true; draw(); return; }
      const it = { id: 'c' + Date.now().toString(36), icon: iconOf(el), name: nameOf(el), path: pathOf(el) }; if (letter(it)) it.e = rndE(); const same = custom.find(x => JSON.stringify(x.path) === JSON.stringify(it.path));
      gone = gone.filter(k => k !== JSON.stringify(it.path)); set('box:gone', gone);
      if (same) { if (!pick.includes(same.id)) { pick = [...pick, same.id]; set('box:pick', pick); } } else { custom = [...custom, it]; set('box:custom', custom); pick = [...pick, it.id]; set('box:pick', pick); }
      note = ''; collect(); setOpen(true); pop = true; draw();
    };
    const quit = ev => { if (ev.key === 'Escape') done(); };
    evs.forEach(t => document.addEventListener(t, stop, true));
    document.addEventListener('click', take, true); document.addEventListener('keydown', quit, true);
  };

  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches; let autoPos = !pos; pos ||= { side: 'l', y: 50 }; if (!FINE) { delete pos.x; delete pos.a; pos.y = Math.min(85, Math.max(15, pos.y)); } else if (pos.side === 'r') delete pos.x;
  const boxEl = () => { let b = document.querySelector('.ProseMirror'); if (!b) return null; for (let i = 0; i < 3 && b.parentElement && b.parentElement.offsetWidth - b.offsetWidth < 8; i++) b = b.parentElement; return b.offsetWidth ? b : null; };
  const frame = () => { let n = document.getElementById('__next'); for (let d = 0; n && d < 8; d++) { let main = null; for (const c of n.children) { const r = c.getBoundingClientRect(); if (r.left <= 1 && r.height > innerHeight * .7 && r.width > 30 && r.width < innerWidth * .4) return { edge: Math.round(r.right), el: c }; if (!main && c.offsetWidth > innerWidth * .6 && c.offsetHeight > innerHeight * .5) main = c; } n = main; } return null; };
  const anchorPos = (a, y) => { if (a === 's') { const f = frame(); return f ? { side: 'l', a, x: f.edge, y } : { side: 'l', a, y }; } const r = boxEl()?.getBoundingClientRect(); return r ? { side: 'l', a, x: Math.max(1, Math.round(a === 'l' ? r.left - 22 : r.right)), y: Math.round((r.top + r.height / 2) / innerHeight * 1000) / 10 } : { side: 'l', a, y: 88 }; };
  let roEls = []; const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => autoSeat()) : null;
  const autoSeat = () => { if (!FINE || wrap.classList.contains('drag') || !(autoPos || pos.a)) return; const p = anchorPos(pos.a || 'r', pos.y); if (JSON.stringify(p) !== JSON.stringify(pos)) { pos = p; place(); }
    if (ro) { const els = [frame()?.el, boxEl()].filter(Boolean); if (els.length !== roEls.length || els.some((e, i) => e !== roEls[i])) { ro.disconnect(); roEls = els; for (const e of els) ro.observe(e); } } };
  if (FINE) { const later = () => { for (const ms of [400, 1500, 4000]) setTimeout(autoSeat, ms); }; document.addEventListener('click', later, true); addEventListener('popstate', later); }
  const place = () => { const x = Math.min(pos.x || 0, innerWidth - 30), dl = Math.max(10, Math.min(innerWidth - 62, pos.a === 'l' ? x - 30 : pos.a ? x : x - 15)); wrap.style.setProperty('--x', x + 'px'); wrap.style.setProperty('--dl', dl + 'px'); wrap.style.setProperty('--pl', (dl + 62 + 280 > innerWidth - 10 ? Math.max(10, dl - 290) : dl + 62) + 'px'); wrap.classList.toggle('fl', !!pos.x); wrap.classList.toggle('al', pos.a === 'l' && !!pos.x); wrap.classList.toggle('ar', (pos.a === 'r' || pos.a === 's') && !!pos.x); wrap.classList.toggle('r', pos.side === 'r'); wrap.classList.toggle('lock', lock); wrap.style.setProperty('--y', pos.y + (CSS.supports('top', '1svh') ? 'svh' : '%')); seat(); hd.textContent = (pos.x ? pos.a === 'l' : pos.side === 'r') ? '‹' : '›'; hd.setAttribute('aria-label', lock ? '조아바 열기' : '조아바 열기 · 끌어서 옮기기'); };
  let openedAt = 0, dragged = 0, hitAt = 0, forced = 0;
  const setOpen = v => { if (v) collect(); open = v; if (v) openedAt = Date.now(); if (!v) { pop = false; help = false; note = ''; tools = false; } tip.classList.remove('on'); wrap.classList.toggle('open', open); draw(); };

  { let st = null, moved = false, armed = false, armT = 0, dragged = 0;
    const move = (x, y, free) => { moved = true; wrap.classList.add('drag'); const yy = lo => Math.round(Math.min(100 - lo, Math.max(lo, y / innerHeight * 100)));
      if (!free) pos = { side: x > innerWidth / 2 ? 'r' : 'l', y: yy(15) };
      else { const r = boxEl()?.getBoundingClientRect(), a = r && y > r.top - 30 && y < r.bottom + 30 ? (x > r.left - 50 && x < r.left + 16 ? 'l' : x > r.right - 16 && x < r.right + 50 ? 'r' : '') : '';
        const f = a ? null : frame(); pos = a ? anchorPos(a) : f && Math.abs(x - f.edge) < 30 ? anchorPos('s', yy(6)) : x < 35 ? { side: 'l', y: yy(6) } : x > innerWidth - 35 ? { side: 'r', y: yy(6) } : { side: 'l', x: Math.round(x - 11), y: yy(6) }; }
      place(); };
    const end = () => { if (st && moved) { autoPos = false; set('box:pos', pos); dragged = Date.now(); } st = null; clearTimeout(armT); armed = false; moved = false; wrap.classList.remove('drag'); };
    hd.addEventListener('touchstart', e => { if (lock) return; const t = e.touches[0]; st = { x: t.clientX, y: t.clientY }; moved = false; armed = false; clearTimeout(armT); armT = setTimeout(() => { armed = true; wrap.classList.add('drag'); navigator.vibrate?.(10); }, 300); }, { passive: true });
    hd.addEventListener('touchmove', e => { if (!st) return; const t = e.touches[0]; if (!armed) { if (Math.hypot(t.clientX - st.x, t.clientY - st.y) > 10) { clearTimeout(armT); st = null; } return; } e.preventDefault(); move(t.clientX, t.clientY); }, { passive: false });
    hd.addEventListener('touchend', end); hd.addEventListener('touchcancel', end);
    hd.addEventListener('mousedown', e => { if (lock) return; if (FINE) e.preventDefault(); st = { x: e.clientX, y: e.clientY }; moved = false; const mm = ev => { if (!st) return; if (!moved && Math.hypot(ev.clientX - st.x, ev.clientY - st.y) < 6) return; move(ev.clientX, ev.clientY, FINE); }, mu = () => { removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); end(); }; addEventListener('mousemove', mm); addEventListener('mouseup', mu); });
    hd.addEventListener('click', () => { hitAt = Date.now(); if (hitAt - dragged < 500 || hitAt - forced < 700) return; setOpen(!open); });
    hd.addEventListener('contextmenu', e => e.preventDefault()); }

  dock.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('[data-name]'); if (!b || pop) { tip.classList.remove('on'); return; } const r = b.getBoundingClientRect(); tip.textContent = b.dataset.name; tip.style.left = (pos.side === 'r' ? r.left - 14 : r.right + 14) + 'px'; tip.style.top = (r.top + r.height / 2) + 'px'; tip.classList.add('on'); });
  dock.addEventListener('pointerleave', () => tip.classList.remove('on'));
  const dockTap = (b, e) => {
    if (!b) return;
    tip.classList.remove('on');
    if (b.hasAttribute('data-more')) { tools = tools ? false : 1; if (!tools) { pop = false; help = false; } draw(); return; }
    if (b.hasAttribute('data-close')) return setOpen(false);
    if (b.hasAttribute('data-lock')) { lock = !lock; set('box:lock', lock); place(); draw(); return; }
    if (b.dataset.pg) { const x = pages[+b.dataset.pg]; setOpen(false); if (x) goPage(x.p); return; }
    if (b.dataset.ext) { mute[b.dataset.ext] = Date.now(); ping.delete(b.dataset.ext); if (found[b.dataset.ext]) { seen[b.dataset.ext] = [...marks(found[b.dataset.ext])].filter(x => x[0] === '!'); set('box:ack', seen); } wrap.classList.toggle('ping', ping.size > 0); if (!found[b.dataset.ext]?.isConnected) collect(); const el = found[b.dataset.ext]; if (!el) return; e?.stopPropagation(); setOpen(false); const d = ALL().find(x => x.id === b.dataset.ext); setTimeout(() => shownWhile(d, () => el.click()), 60); return; }
    if (b.hasAttribute('data-add')) { pop = !(pop && !help); help = false; note = ''; collect(); draw(); return; }
    if (b.hasAttribute('data-help')) { pop = !(pop && help); help = pop; draw(); if (help) checkUpd(600e3); }
  };
  dock.addEventListener('click', e => { hitAt = Date.now(); if (hitAt - forced > 700) dockTap(e.target.closest('button'), e); });
  let down = null, up = null, rolled = 0; const kept = new WeakSet();
  const DLG = '[role=dialog],[role=menu],[role=alertdialog],[aria-modal=true]';
  const barAt = e => { const L = document.elementsFromPoint(e.clientX, e.clientY), i = L.indexOf(host), b = i >= 0 && root.elementsFromPoint(e.clientX, e.clientY).find(n => root.contains(n))?.closest('button'); return b && (b === hd || dock.contains(b)) ? { b, over: L.slice(0, i) } : null; };
  const inner = (n, x, y) => { const r = rootOf(n); return r ? [n, ...r.elementsFromPoint(x, y).filter(k => r.contains(k)).flatMap(k => inner(k, x, y))] : [n]; };
  const clear = el => {
    if (!el.getClientRects().length || el.closest('button,a,input,textarea,[contenteditable=true],' + DLG)) return false;
    for (let n = el; n && n !== document.body && n !== document.documentElement; n = n.parentElement || n.getRootNode().host) { const s = getComputedStyle(n); if ((n === el || s.pointerEvents === 'none') && +s.opacity && (n.matches('img,svg,canvas,video,iframe') || [...n.childNodes].some(c => c.nodeType === 3 && c.data.trim()) || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || s.borderStyle !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(s.backgroundColor))) return false; }
    return true;
  };
  const force = d => { if (up !== d) return; up = null; if (hitAt >= d.t || !d.over.flatMap(n => inner(n, d.x, d.y)).every(clear)) return; d.over.forEach(n => kept.add(n)); forced = Date.now(); d.b === hd ? setOpen(true) : open && dockTap(d.b); };
  dock.addEventListener('scroll', () => { rolled = Date.now(); }, true);
  addEventListener('pointerdown', e => { forced = 0; const h = e.isPrimary && !e.button && Date.now() - rolled > 150 && barAt(e); down = h && ![...document.querySelectorAll(DLG)].some(d => { const q = d.getBoundingClientRect(); return q.width && q.right > 0 && q.bottom > 0 && q.left < innerWidth && q.top < innerHeight && (d.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true); }) ? { ...h, t: Date.now(), x: e.clientX, y: e.clientY } : null; }, true);
  addEventListener('pointerup', e => { const d = down; down = null; if (!d || Date.now() - d.t > 700 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || barAt(e)?.b.outerHTML !== d.b.outerHTML) return; up = d; d.k = d.over.every(n => kept.has(n)); setTimeout(force, d.k ? 100 : 300, d); }, true);
  addEventListener('click', () => { if (up?.k) setTimeout(force, 0, up); }, true);
  popEl.addEventListener('click', e => {
    const t = e.target.closest('[data-pk],[data-mv],[data-grab],[data-rm],[data-keep],[data-quick],[data-prm],[data-pmv]'); if (!t) return;
    if (t.hasAttribute('data-keep') || t.dataset.quick || t.dataset.prm || t.dataset.pmv) { const i = +(t.dataset.pmv || 0); if (t.dataset.pmv) [pages[i - 1], pages[i]] = [pages[i], pages[i - 1]]; else if (t.dataset.prm) pages.splice(+t.dataset.prm, 1); else if (pages.length >= 12) note = '바로가기는 12개까지 넣을 수 있어요'; else pages.push({ ...(QUICK.find(x => x.p === (t.dataset.quick || here())) || { p: here(), n: pageName(), e: rndE() }) }); set('box:pages', pages); draw(); note = ''; return; }
    if (t.hasAttribute('data-grab')) return grab();
    if (t.dataset.rm) { const id = t.dataset.rm, x = custom.find(c => c.id === id); if (x) { gone = [...gone.filter(k => k !== JSON.stringify(x.path)), JSON.stringify(x.path)].slice(-50); set('box:gone', gone); } custom = custom.filter(x => x.id !== id); set('box:custom', custom); pick = pick.filter(x => x !== id); set('box:pick', pick); delete found[id]; }
    else if (t.dataset.pk) { const id = t.dataset.pk, on = !pick.includes(id); pick = on ? [...pick, id] : pick.filter(x => x !== id); t.setAttribute('aria-checked', String(on)); const sm = t.parentElement.querySelector('small'); if (sm) sm.textContent = on ? '독에 있어요' : '원래 자리에 있어요'; setTimeout(() => { set('box:pick', pick); collect(); draw(); }, 0); return; }
    else if (t.dataset.mv) { const [id, d] = t.dataset.mv.split('|'), L = inDock().map(x => x.id), i = L.indexOf(id), j = i + Number(d); if (i >= 0 && j >= 0 && j < L.length) { [L[i], L[j]] = [L[j], L[i]]; order = L; set('box:order', order); } }
    collect(); draw();
  });
  popEl.addEventListener('change', e => { const i = e.target.dataset.nm; if (i == null || !pages[+i]) return; pages[+i].n = e.target.value.trim().slice(0, 20) || pages[+i].n; set('box:pages', pages); draw(); });
  for (const t of ['keydown', 'keyup', 'keypress']) popEl.addEventListener(t, e => { if (!e.target.matches('.nm')) return; e.stopPropagation(); if (t === 'keydown' && e.key === 'Enter' && !e.isComposing) e.target.blur(); });
  slip.addEventListener('click', e => { if (!e.target.closest('[data-ok],a')) return; if (newVer) { set('box:later', newVer); set('box:seen', newVer); } else set('box:seen', VER); news = false; drawSlip(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) setOpen(false); });
  { const inside = (x, y) => [dock, pop ? popEl : null].some(el => { if (!el) return false; const r = el.getBoundingClientRect(); return x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6; });
    const outside = (x, y) => { if (open && Date.now() - openedAt > 500 && !inside(x, y)) setOpen(false); };
    let ts = null;
    document.addEventListener('touchstart', e => { const t = e.touches[0]; ts = t ? { x: t.clientX, y: t.clientY, at: Date.now() } : null; }, { passive: true, capture: true });
    document.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (!ts || !t) return; const tap = Math.hypot(t.clientX - ts.x, t.clientY - ts.y) < 10 && Date.now() - ts.at < 500; ts = null; if (tap) outside(t.clientX, t.clientY); }, { passive: true, capture: true });
    document.addEventListener('mousedown', e => { if (!ts) outside(e.clientX, e.clientY); }, true); }

  setTimeout(() => joaNews.run({ name: '조아바', head: '조아바가 새로워졌어요', ver: VER, getSeen: async () => get('newsIds', null), setSeen: async v => set('newsIds', v) }), 2500); set('box:seen', VER);
  place();
  draw();
  drawSlip();
  collect();
  const quickHide = n => { for (const d of ALL()) { if (!pick.includes(d.id) || d.path.length < 2) continue; let ok = false; try { ok = n.matches(d.path[0]); } catch (_) {} const go = (k = 0) => { const sr = rootOf(n); let inner = false; try { inner = !!sr?.querySelector(d.path[1]); } catch (_) {} if (!sr || !inner) { if (k < 20) setTimeout(() => go(k + 1), 25); if (ok && sr && k === 4) { relinkAt.delete(d.id); collect(); } if (!sr || !ok) return; } hideSet(d.id, sr, hideSel(d)); if (!found[d.id]?.isConnected) collect(); }; go(); } };
  const mo = new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.id === 'crack-box') n.remove(); else if (n.id !== 'joahbar') quickHide(n); } });
  mo.observe(document.documentElement, { childList: true });
  const whenBody = () => { if (document.body) { mo.observe(document.body, { childList: true }); for (const n of document.body.children) quickHide(n); collect(); } else setTimeout(whenBody, 30); };
  whenBody();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) collect(); });
  for (const ms of [1500, 4000, 9000]) setTimeout(collect, ms);
  const checkUpd = async gap => {
    const last = get('box:upd', { at: 0, v: '' });
    if (Date.now() - last.at < gap) { if (last.v && newer(last.v, VER)) { newVer = last.v; newNews = last.n || []; draw(); drawSlip(); } return; }
    try { const t = await (await fetch(RAW + '?t=' + Date.now(), { cache: 'no-store' })).text(), v = (t.match(/@version\s+(\S+)/) || [])[1] || ''; let n = []; try { n = joaNews.parse(await joaNews.load(), '조아바').items.filter(x => joaNews.cmp(x.v, v) <= 0 && joaNews.cmp(x.v, VER) > 0).sort((a, b) => joaNews.cmp(b.v, a.v)).slice(0, 4).map(x => [x.t, x.b]); } catch (_) {} set('box:upd', { at: Date.now(), v, n }); newVer = v && newer(v, VER) ? v : ''; newNews = newVer ? n : []; draw(); drawSlip(); } catch (_) {}
  };
  setTimeout(() => checkUpd(12 * 3600e3), 3000);
})();
