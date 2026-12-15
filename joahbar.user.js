// ==UserScript==
// @name         조아바
// @namespace    joahbar
// @version      0.1.39
// @description  화면 여기저기 떠 있는 확프 버튼을 한 줄 독에 모아요
// @license      All Rights Reserved
// @updateURL    https://raw.githubusercontent.com/foru5g-cmyk/joahmemory/refs/heads/main/joahbar.user.js
// @downloadURL  https://raw.githubusercontent.com/foru5g-cmyk/joahmemory/refs/heads/main/joahbar.user.js
// @match        https://crack.wrtn.ai/*
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      raw.githubusercontent.com
// @run-at       document-start
// ==/UserScript==
(function () {
  'use strict';
  if (document.getElementById('joahbar')) return;
  const oldGone = () => { for (const o of document.querySelectorAll('#crack-box')) o.remove(); }; oldGone(); setTimeout(oldGone, 1500); setTimeout(oldGone, 5000);

  const VER = '0.1.39', RAW = 'https://raw.githubusercontent.com/foru5g-cmyk/joahmemory/refs/heads/main/joahbar.user.js';
  const get = (k, d) => { try { const v = localStorage.getItem('joahbar:' + k); if (v != null) return JSON.parse(v); } catch (_) {} try { const g = typeof GM_getValue === 'function' ? GM_getValue(k, null) : null; if (typeof g === 'string') return JSON.parse(g); } catch (_) {} return d; };
  const set = (k, v) => { const t = JSON.stringify(v); try { localStorage.setItem('joahbar:' + k, t); } catch (_) {} try { if (typeof GM_setValue === 'function') GM_setValue(k, t); } catch (_) {} };

  let pick0 = get('box:pick', []), custom = get('box:custom', []).filter(x => Array.isArray(x.path) && typeof x.path[x.path.length - 1] === 'string' && (x.id[0] !== 'a' || pick0.includes(x.id)) && !/[가-힣]{2,}\s+[가-힣]{2,}\s+[가-힣]{2,}/.test(x.name) && !(x.path.length === 2 && /^#/.test(x.path[1])));
  let pick = get('box:pick', []), order = get('box:order', []), pos = get('box:pos', { side: 'l', y: 50 }), lock = get('box:lock', false), gone = get('box:gone', []);
  { const seen = new Set(); custom = custom.filter(x => { const k = JSON.stringify(x.path); if (seen.has(k)) return false; seen.add(k); return true; }); pick = pick.filter(id => custom.some(x => x.id === id)); }
  const ALL = () => custom;
  const inputBox = () => { const send = [...document.querySelectorAll('button[aria-label="메시지 보내기"]')].find(b => b.offsetParent); let n = send; while (n && n !== document.body) { if (n.querySelector('textarea,[contenteditable="true"]')) return n; n = n.parentElement; } return null; };
  const inHead = el => { const h = document.querySelector('button[aria-label="메시지 검색"]')?.parentElement?.parentElement, b = el.closest('button,[role="button"]'); return !!(h && b && h.contains(b) && !/^(메시지 검색|사이드 패널 열기)$/.test(b.getAttribute('aria-label') || '') && !/typo-|hover:bg-accent/.test(String(b.className)) && (b.innerText || '').trim().length <= 4 && !b.querySelector('h1,h2,h3,a[href]') && !b.closest('a[href]')); };
  const notOk = el => { if (!el.closest('#__next') || inHead(el)) return false; const box = inputBox(); return !box || !box.contains(el) || !!el.closest('textarea,[contenteditable="true"]'); };
  const isFixed = el => { const b = el.closest('button'); return !!(el.closest('#memo-note-inline,button[aria-label="메시지 보내기"]') || (b && b.getAttribute('aria-haspopup') === 'dialog' && b.querySelector('img[src*="/model-icon/"]'))); };
  const found = {}, hidden = new Map(), watch = new Map(), ping = new Set(), mute = {};
  let open = false, pop = false, note = '', help = false, newVer = '';

  const tops = () => [...(document.body?.children || []), ...document.documentElement.children].filter(h => h.shadowRoot && h.id !== 'joahbar' && h.id !== 'crack-box');
  const at = path => { const hit = walk(path); if (hit || path.length !== 2 || !/\[(aria-label|title)=/.test(path[1])) return hit; for (const h of tops()) { let e = null; try { e = h.shadowRoot.querySelector(path[1]); } catch (_) {} if (e) return { el: e, root: h.shadowRoot }; } return null; };
  const walk = path => { let root = document, el = null; for (let i = 0; i < path.length; i++) { el = root.querySelector(path[i]); if (!el) return null; if (i < path.length - 1) { root = el.shadowRoot; if (!root) return null; } } return { el, root }; };
  const locate = d => { if (d.path) return at(d.path); const el = document.querySelector(d.sel); if (el) return { el, root: document }; for (const h of tops()) { const e = h.shadowRoot.querySelector(d.sel); if (e) return { el: e, root: h.shadowRoot }; } return null; };
  const tail = d => d.path ? d.path[d.path.length - 1] : d.sel;

  const HIDE = '{display:none!important;visibility:hidden!important;position:fixed!important;left:-9999px!important;width:0!important;height:0!important;opacity:0!important;pointer-events:none!important}';
  const GHOST = '{visibility:hidden!important;opacity:0!important;pointer-events:none!important}', rule = d => (found[d.id]?.closest?.('#__next') ? HIDE : GHOST);
  const hideCss = document.createElement('style');
  hideCss.dataset.crackBox = 'doc';
  (document.head || document.documentElement).appendChild(hideCss);
  const docHide = () => { const t = ALL().filter(d => pick.includes(d.id) && (d.sel || d.path.length === 1)).map(d => tail(d) + rule(d)).join('\n'); if (hideCss.textContent !== t) hideCss.textContent = t; };

  const floaters = () => {
    const out = [];
    for (const r of [document, ...tops().filter(h => h.id !== 'memo-note-host').map(h => h.shadowRoot)]) for (const el of r.querySelectorAll('button,[role=button]')) {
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
  const autoScan = () => { const seen = new Set([...custom.map(d => JSON.stringify(d.path)), ...gone]); let add = false; for (const el of floaters()) { let path; try { path = pathOf(el); } catch (_) { continue; } const k = JSON.stringify(path); if (seen.has(k)) continue; seen.add(k); custom = [...custom, { id: 'a' + Date.now().toString(36) + custom.length, icon: iconOf(el), name: nameOf(el), path }]; add = true; } if (add) set('box:custom', custom); };
  let lastScan = 0;
  const hideSet = (id, sr, sel) => {
    const cur = hidden.get(id);
    if (cur && cur.sr === sr && (cur.sheet ? sr.adoptedStyleSheets.includes(cur.sheet) : cur.st?.parentNode === sr)) return;
    hideClear(id); const css = sel + GHOST;
    try { const sh = new CSSStyleSheet(); sh.replaceSync(css); sr.adoptedStyleSheets = [...sr.adoptedStyleSheets, sh]; hidden.set(id, { sr, sheet: sh }); return; } catch (_) {}
    const st = document.createElement('style'); st.dataset.crackBox = id; st.textContent = css; sr.appendChild(st); hidden.set(id, { sr, st });
  };
  const passed = new Map();
  const pass = (id, el) => { const old = passed.get(id); let fx = null; if (el && !el.closest('#__next')) for (let n = el.parentElement || el.getRootNode().host; n && n !== document.body && n !== document.documentElement; n = n.parentElement || n.getRootNode().host) { if (getComputedStyle(n).position !== 'fixed') continue; const r = n.getBoundingClientRect(); if (!n.shadowRoot && r.width <= 160 && r.height <= 160 && n.querySelectorAll('button,input,textarea,select,a[href],[role=button]').length === 1) fx = n; break; } if (old === fx) return; old?.style.removeProperty('pointer-events'); if (fx) { fx.style.setProperty('pointer-events', 'none', 'important'); passed.set(id, fx); } else passed.delete(id); };
  const hideClear = id => { const cur = hidden.get(id); if (!cur) return; if (cur.sheet) try { cur.sr.adoptedStyleSheets = cur.sr.adoptedStyleSheets.filter(x => x !== cur.sheet); } catch (_) {} cur.st?.remove(); hidden.delete(id); };
  const shownWhile = (d, fn) => {
    const cur = hidden.get(d.id), doc = d.sel || d.path.length === 1;
    if (doc) { const keep = hideCss.textContent; hideCss.textContent = ALL().filter(x => x.id !== d.id && tail(x) !== tail(d) && pick.includes(x.id) && (x.sel || x.path.length === 1)).map(x => tail(x) + rule(x)).join('\n'); try { fn(); } finally { hideCss.textContent = keep; } return; }
    if (cur?.sheet) { const sr = cur.sr; sr.adoptedStyleSheets = sr.adoptedStyleSheets.filter(x => x !== cur.sheet); try { fn(); } finally { sr.adoptedStyleSheets = [...sr.adoptedStyleSheets, cur.sheet]; } return; }
    if (cur?.st) { cur.st.disabled = true; try { fn(); } finally { cur.st.disabled = false; } return; }
    fn();
  };
  const NOTICE = /flash|new|dot|badge|noti|alert|unread|update|ping|pulse|count/i;
  const isNotice = m => {
    if (m.type === 'attributes') {
      const t = m.target, n = m.attributeName;
      if (n === 'class') { const was = new Set(String(m.oldValue || '').split(/\s+/)); return [...t.classList].some(c => !was.has(c) && NOTICE.test(c)); }
      if (n.startsWith('data-')) return NOTICE.test(n) && t.getAttribute(n) != null && m.oldValue == null;
      return false;
    }
    if (m.type === 'characterData') return /\d/.test(m.target.data) && m.target.data !== m.oldValue;
    return [...m.addedNodes].some(x => x.nodeType === 1 ? NOTICE.test((x.id || '') + ' ' + (typeof x.className === 'string' ? x.className : '')) || /^\s*\d+\+?\s*$/.test(x.textContent || '') : /^\s*\d+\+?\s*$/.test(x.data || ''));
  };
  const bad = new Map(), relinkAt = new Map(), normN = t => String(t || '').replace(/v?\d+(?:\.\d+)+/gi, '').replace(/\s+/g, ' ').trim();
  const relink = d => { const nm = normN(d.name), box = inputBox(); if (!nm && !d.icon) return null; let pool = []; try { pool = [...floaters(), ...(box ? box.querySelectorAll('button') : [])]; } catch (_) { return null; } const mine = new Set(); for (const o of ALL()) { if (o === d || (o.id[0] === 'a' && !pick.includes(o.id))) continue; try { const e = locate(o)?.el; if (e) mine.add(e); } catch (_) {} } const c = [...new Set(pool)].filter(x => !mine.has(x) && !isFixed(x) && !x.closest('#joahbar') && ((nm && nm !== '버튼' && normN(nameOf(x)) === nm) || (d.icon && iconOf(x) === d.icon))); if (c.length !== 1) return null; let np; try { np = pathOf(c[0]); } catch (_) { return null; } const k = JSON.stringify(np); d.path = np; d.name = nameOf(c[0]) || d.name; custom = custom.filter(o => o === d || !(o.id[0] === 'a' && !pick.includes(o.id) && JSON.stringify(o.path) === k)); set('box:custom', custom); docHide(); return c[0]; };
  const collect = () => {
    let changed = false;
    if (Date.now() - lastScan > 4000) { lastScan = Date.now(); try { autoScan(); } catch (_) {} }
    docHide();
    for (const d of ALL()) {
      let hit = null; try { hit = locate(d); } catch (_) {}
      let el = hit?.el || null;
      if (!el && pick.includes(d.id) && Date.now() - (relinkAt.get(d.id) || 0) > 3000) { relinkAt.set(d.id, Date.now()); const x = relink(d); if (x) { hit = locate(d); el = hit?.el || null; } }
      if (el && !isFixed(el) && inputBox() && notOk(el)) { const b = bad.get(d.id) || { n: 0, t: Date.now() }; b.n++; bad.set(d.id, b); if (b.n < 3 || Date.now() - b.t < 8000) el = null; } else if (el) bad.delete(d.id);
      if (el && (isFixed(el) || (inputBox() && notOk(el)))) { bad.delete(d.id); custom = custom.filter(x => x.id !== d.id); set('box:custom', custom); pick = pick.filter(x => x !== d.id); set('box:pick', pick); docHide(); el = null; }
      if (!!el !== !!found[d.id] || (el && el !== found[d.id])) changed = true;
      found[d.id] = el;
      if (!!el && pick.includes(d.id) && hit.root !== document) hideSet(d.id, hit.root, tail(d)); else hideClear(d.id);
      pass(d.id, el && pick.includes(d.id) ? el : null);
    }
    for (const d of ALL()) { const el = pick.includes(d.id) ? found[d.id] : null, w = watch.get(d.id); if (w && w.el === el) continue; w?.mo.disconnect(); watch.delete(d.id); if (!el) continue; const mo = new MutationObserver(list => { if (ping.has(d.id) || Date.now() - (mute[d.id] || 0) < 3000 || !list.some(isNotice)) return; ping.add(d.id); wrap.classList.add('ping'); draw(); }); mo.observe(el, { attributes: true, attributeOldValue: true, childList: true, subtree: true, characterData: true }); watch.set(d.id, { el, mo }); }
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
.handle{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;position:fixed;left:0;top:var(--y,50%);z-index:2147483000;width:14px;height:44px;margin-top:-22px;border-radius:0 9px 9px 0;color:var(--sub);font-size:12px;line-height:44px;text-align:center;opacity:.6;touch-action:none;cursor:grab;transition:opacity .1s,transform .12s}
.lock .handle{cursor:pointer}
@media (hover:hover){.handle:hover{opacity:1;width:18px}}
.drag .handle{opacity:1;width:18px}
@media (pointer:coarse){.handle{width:20px;height:60px;margin-top:-30px;line-height:60px;font-size:14px;opacity:.8}}
.drag .handle{cursor:grabbing;transition:none}
.open .handle{transform:translateX(-100%);opacity:0;pointer-events:none}
.dock{position:fixed;left:10px;top:var(--y,50%);z-index:2147482999;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 6px;border-radius:999px;transform:translate(calc(-100% - 14px),-50%);opacity:0;transition:transform .14s ease-out,opacity .1s;max-height:calc(100vh - 40px);overflow:auto;scrollbar-width:none}
.dock::-webkit-scrollbar{display:none}
.open .dock{transform:translate(0,-50%);opacity:1}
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
.pop{position:fixed;left:72px;top:var(--y,50%);z-index:2147482998;width:min(280px,calc(100vw - 88px));max-height:min(520px,calc(100vh - 40px));overflow:auto;border-radius:18px;padding:14px;transform:translate(-8px,-50%);opacity:0;pointer-events:none;transition:transform .12s ease-out,opacity .1s;color:var(--fg)}
.pop.on{transform:translate(0,-50%);opacity:1;pointer-events:auto}
.r .handle{left:auto;right:0;border-radius:9px 0 0 9px}
.r.open .handle{transform:translateX(100%)}
.r .dock{left:auto;right:10px;transform:translate(calc(100% + 14px),-50%)}
.r.open .dock{transform:translate(0,-50%)}
.r .pop{left:auto;right:72px;transform:translate(8px,-50%)}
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
.ping .handle::after{content:'';position:absolute;top:6px;right:3px;width:6px;height:6px;border-radius:50%;background:#e5484d}
.r.ping .handle::after{right:auto;left:3px}
.handle{position:fixed}
.udot::before{content:'';position:absolute;right:7px;top:7px;width:7px;height:7px;border-radius:50%;background:#3b82f6}
.dot::before{content:'';position:absolute;right:7px;top:7px;width:7px;height:7px;border-radius:50%;background:#e5484d}
.how{padding-left:18px;display:grid;gap:6px;font-size:12.5px;line-height:1.5}
.upd{display:block;margin-bottom:8px;padding:8px 10px;border-radius:10px;background:var(--acc);color:#fff;font-size:12.5px;font-weight:600;text-decoration:none;text-align:center}
.ver{display:block;margin-top:10px;color:var(--sub);font-size:12px;text-decoration:none}
.ver:hover{color:var(--acc)}
.note{color:var(--sub);font-size:11.5px;padding-top:8px;line-height:1.5}
.banner{position:fixed;left:50%;top:16px;z-index:2147483001;transform:translate(-50%,-20px);opacity:0;pointer-events:none;padding:10px 16px;border-radius:999px;color:var(--fg);font-size:13px;font-weight:600;transition:transform .2s,opacity .2s}
.banner small{color:var(--sub);font-weight:500;margin-left:6px}
.banner.on{transform:translate(-50%,0);opacity:1}
</style><div class="wrap"><button class="handle glass" aria-label="조아바 열기">›</button><nav class="dock glass" aria-label="조아바"></nav><section class="pop glass" aria-live="polite"></section><span class="tip"></span><div class="banner glass">독에 넣을 버튼을 눌러 주세요 <small>Esc 취소</small></div></div>`;

  const wrap = root.querySelector('.wrap'), hd = root.querySelector('.handle'), dock = root.querySelector('.dock'), popEl = root.querySelector('.pop'), tip = root.querySelector('.tip'), banner = root.querySelector('.banner');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const ico = i => /^https:/.test(i) ? '<img src="' + esc(i) + '" alt="">' : /^svg:<svg[\s>]/.test(i) && !/<(script|foreignObject)|\son\w+=|javascript:/i.test(i) ? '<span class="sv">' + i.slice(4) + '</span>' : esc(i);
  const inDock = () => ALL().filter(d => pick.includes(d.id) && found[d.id]).sort((a, b) => { const i = order.indexOf(a.id), j = order.indexOf(b.id); return (i < 0 ? 1e9 : i) - (j < 0 ? 1e9 : j); });

  const draw = () => {
    const L = inDock().map(d => `<button class="ap${found[d.id] ? '' : ' wait'}${ping.has(d.id) ? ' dot' : ''}" data-ext="${d.id}" data-name="${esc(d.name)}" aria-label="${esc(d.name)}">${ico(d.icon)}</button>`);
    dock.innerHTML = [...L, ...(L.length ? ['<i class="sep"></i>'] : []),
      `<button class="ap add${newVer ? ' udot' : ''}" data-add data-name="${newVer ? '조아바 새 판이 있어요' : '독에 넣기'}" aria-label="독에 넣기" aria-pressed="${pop && !help}">+</button>`,
      `<button class="ap small pin" data-lock data-name="${lock ? '고정됨 · 누르면 풀려요' : '손잡이 고정하기'}" aria-label="손잡이 고정" aria-pressed="${lock}">📌</button>`,
      `<button class="ap small" data-close data-name="접기" aria-label="접기">${pos.side === 'r' ? '›' : '‹'}</button>`,
      `<button class="ap small q" data-help data-name="쓰는 법" aria-label="쓰는 법" aria-pressed="${pop && help}">?</button>`].join('');
    popEl.classList.toggle('on', pop);
    if (!pop) { popEl.innerHTML = ''; return; }
    if (help) { popEl.innerHTML = '<p class="ph">조아바 쓰는 법</p><ul class="how"><li>손잡이를 톡 누르면 열려요 · 바깥을 톡 누르면 닫혀요</li><li>손잡이를 꾹 누른 채 끌면 옮겨져요 · 📌로 고정</li><li><b>+</b>에서 독에 넣을 버튼을 켜요</li><li>목록에 없는 버튼은 <b>화면에서 버튼 골라 넣기</b></li><li>독 아이콘을 누르면 원래 버튼이 눌려요</li><li>🔴 확프 아이콘에 빨간 점 = 그 확프에 새 알림 · 누르면 사라져요</li><li>🔵 + 에 파란 점 = 조아바 새 판 · + 맨 위에서 업데이트</li></ul>' + (newVer ? '<a class="upd" href="' + RAW + '" target="_blank" rel="noopener">새 판 ' + esc(newVer) + ' 나왔어요 · 눌러서 업데이트</a>' : '') + '<a class="ver" href="' + RAW + '" target="_blank" rel="noopener">조아바 ' + VER + (newVer ? '' : ' · 최신') + ' ›</a>'; return; }
    const ext = ALL().filter(d => found[d.id]), D = inDock();
    popEl.innerHTML = '<p class="ph">독에 넣기</p>' + (newVer ? '<a class="upd" href="' + RAW + '" target="_blank" rel="noopener">새 판 ' + esc(newVer) + ' · 업데이트</a>' : '') + (note ? '<p class="warn">' + esc(note) + '</p>' : '') + '<p class="lab">넣을 수 있는 버튼</p>'
      + (ext.length ? ext.map(d => '<div class="it"><span class="ic">' + ico(d.icon) + '</span><span class="tx"><b>' + esc(d.name) + '</b><small>' + (pick.includes(d.id) ? '독에 있어요' : '원래 자리에 있어요') + '</small></span>' + '<button class="mv" data-rm="' + d.id + '" aria-label="목록에서 빼기">×</button>' + '<button class="sw" role="switch" aria-checked="' + pick.includes(d.id) + '" data-pk="' + d.id + '" aria-label="' + esc(d.name) + ' 독에 넣기"></button></div>').join('') : '<p class="note">알아본 확프가 아직 없어요</p>')
      + '<button class="grab" data-grab>＋ 화면에서 버튼 골라 넣기</button>'
      + (D.length > 1 ? '<p class="lab">독 순서</p>' + D.map((d, i) => '<div class="it"><span class="ic">' + ico(d.icon) + '</span><span class="tx"><b>' + esc(d.name) + '</b></span><button class="mv" data-mv="' + d.id + '|-1" aria-label="위로"' + (i ? '' : ' disabled') + '>▲</button><button class="mv" data-mv="' + d.id + '|1" aria-label="아래로"' + (i < D.length - 1 ? '' : ' disabled') + '>▼</button></div>').join('') : '');
  };

  const selIn = (el, r) => { const tag = el.tagName.toLowerCase(), q = x => { try { return r.querySelectorAll(x).length === 1; } catch (_) { return false; } }; for (const a of ['aria-label', 'title', 'data-testid', 'name']) { const v = el.getAttribute(a); if (v) { const x = tag + '[' + a + '="' + CSS.escape(v) + '"]'; if (q(x)) return x; } } if (el.id && !/\d{3,}|:/.test(el.id) && q('#' + CSS.escape(el.id))) return '#' + CSS.escape(el.id); const parts = []; for (let n = el; n && n.parentElement && n !== r; n = n.parentElement) { let i = 1; for (let m = n.previousElementSibling; m; m = m.previousElementSibling) if (m.tagName === n.tagName) i++; parts.unshift(n.tagName.toLowerCase() + ':nth-of-type(' + i + ')'); if (n.id && q('#' + CSS.escape(n.id))) { parts[0] = '#' + CSS.escape(n.id); break; } } return parts.join(' > '); };
  const pathOf = el => { const out = []; for (let n = el; n;) { const r = n.getRootNode(); out.unshift(selIn(n, r === document ? document : r)); n = r === document ? null : r.host; } return out; };
  const nameOf = el => (el.getAttribute('aria-label') || el.title || (el.innerText || el.textContent || '').trim().split('\n')[0] || '').trim().replace(/\s+/g, ' ').slice(0, 20) || '버튼';
  const iconOf = el => { const im = el.querySelector('img[src]'); if (im && /^https:/.test(im.src)) return im.src; const sv = el.querySelector('svg'); if (sv && !(el.innerText || '').trim() && sv.outerHTML.length < 6000) return 'svg:' + sv.outerHTML; const t = (el.innerText || el.textContent || el.getAttribute('aria-label') || '').trim(), m = t.match(/\p{Extended_Pictographic}/u); return m ? m[0] : (t[0] || '•'); };
  const grab = () => {
    setOpen(false); banner.classList.add('on');
    const stop = ev => { if (ev.composedPath().includes(host)) return; ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); };
    const evs = ['pointerdown', 'mousedown', 'pointerup', 'mouseup'];
    const done = () => { banner.classList.remove('on'); evs.forEach(t => document.removeEventListener(t, stop, true)); document.removeEventListener('click', take, true); document.removeEventListener('keydown', quit, true); };
    const take = ev => {
      if (ev.composedPath().includes(host)) return; stop(ev); done();
      const el = ev.composedPath().find(n => n instanceof Element && n.matches('button,[role=button],a,[onclick]'));
      if (!(el instanceof Element)) { note = '버튼을 눌러 주세요'; setOpen(true); pop = true; draw(); return; }
      if (isFixed(el)) { note = '모델 · 조아 · 보내기 버튼은 그 자리에 둬요'; setOpen(true); pop = true; draw(); return; }
      if (notOk(el)) { note = '떠 있는 확프 버튼이랑 입력창 왼쪽 버튼만 넣을 수 있어요'; setOpen(true); pop = true; draw(); return; }
      const it = { id: 'c' + Date.now().toString(36), icon: iconOf(el), name: nameOf(el), path: pathOf(el) }, same = custom.find(x => JSON.stringify(x.path) === JSON.stringify(it.path));
      gone = gone.filter(k => k !== JSON.stringify(it.path)); set('box:gone', gone);
      if (same) { if (!pick.includes(same.id)) { pick = [...pick, same.id]; set('box:pick', pick); } } else { custom = [...custom, it]; set('box:custom', custom); pick = [...pick, it.id]; set('box:pick', pick); }
      note = ''; collect(); setOpen(true); pop = true; draw();
    };
    const quit = ev => { if (ev.key === 'Escape') done(); };
    evs.forEach(t => document.addEventListener(t, stop, true));
    document.addEventListener('click', take, true); document.addEventListener('keydown', quit, true);
  };

  const place = () => { wrap.classList.toggle('r', pos.side === 'r'); wrap.classList.toggle('lock', lock); wrap.style.setProperty('--y', pos.y + '%'); hd.textContent = pos.side === 'r' ? '‹' : '›'; hd.setAttribute('aria-label', lock ? '조아바 열기' : '조아바 열기 · 끌어서 옮기기'); };
  let openedAt = 0, dragged = 0;
  const setOpen = v => { open = v; if (v) openedAt = Date.now(); if (!v) { pop = false; help = false; note = ''; } tip.classList.remove('on'); wrap.classList.toggle('open', open); draw(); };

  { let st = null, moved = false, armed = false, armT = 0, dragged = 0;
    const move = (x, y) => { moved = true; wrap.classList.add('drag'); pos = { side: x > innerWidth / 2 ? 'r' : 'l', y: Math.round(Math.min(85, Math.max(15, y / innerHeight * 100))) }; place(); };
    const end = () => { if (st && moved) { set('box:pos', pos); dragged = Date.now(); } st = null; clearTimeout(armT); armed = false; moved = false; wrap.classList.remove('drag'); };
    hd.addEventListener('touchstart', e => { if (lock) return; const t = e.touches[0]; st = { x: t.clientX, y: t.clientY }; moved = false; armed = false; clearTimeout(armT); armT = setTimeout(() => { armed = true; wrap.classList.add('drag'); navigator.vibrate?.(10); }, 300); }, { passive: true });
    hd.addEventListener('touchmove', e => { if (!st) return; const t = e.touches[0]; if (!armed) { if (Math.hypot(t.clientX - st.x, t.clientY - st.y) > 10) { clearTimeout(armT); st = null; } return; } e.preventDefault(); move(t.clientX, t.clientY); }, { passive: false });
    hd.addEventListener('touchend', end); hd.addEventListener('touchcancel', end);
    hd.addEventListener('mousedown', e => { if (lock) return; st = { x: e.clientX, y: e.clientY }; moved = false; const mm = ev => { if (!st) return; if (!moved && Math.hypot(ev.clientX - st.x, ev.clientY - st.y) < 6) return; move(ev.clientX, ev.clientY); }, mu = () => { removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); end(); }; addEventListener('mousemove', mm); addEventListener('mouseup', mu); });
    hd.addEventListener('click', () => { if (Date.now() - dragged < 500) return; setOpen(!open); });
    hd.addEventListener('contextmenu', e => e.preventDefault()); }

  dock.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('[data-name]'); if (!b || pop) { tip.classList.remove('on'); return; } const r = b.getBoundingClientRect(); tip.textContent = b.dataset.name; tip.style.left = (pos.side === 'r' ? r.left - 14 : r.right + 14) + 'px'; tip.style.top = (r.top + r.height / 2) + 'px'; tip.classList.add('on'); });
  dock.addEventListener('pointerleave', () => tip.classList.remove('on'));
  dock.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    tip.classList.remove('on');
    if (b.hasAttribute('data-close')) return setOpen(false);
    if (b.hasAttribute('data-lock')) { lock = !lock; set('box:lock', lock); place(); draw(); return; }
    if (b.dataset.ext) { mute[b.dataset.ext] = Date.now(); ping.delete(b.dataset.ext); wrap.classList.toggle('ping', ping.size > 0); if (!found[b.dataset.ext]?.isConnected) collect(); const el = found[b.dataset.ext]; if (!el) return; e.stopPropagation(); setOpen(false); const d = ALL().find(x => x.id === b.dataset.ext); setTimeout(() => shownWhile(d, () => el.click()), 60); return; }
    if (b.hasAttribute('data-add')) { pop = !(pop && !help); help = false; note = ''; collect(); draw(); return; }
    if (b.hasAttribute('data-help')) { pop = !(pop && help); help = pop; draw(); if (help) checkUpd(600e3); }
  });
  popEl.addEventListener('click', e => {
    const t = e.target.closest('[data-pk],[data-mv],[data-grab],[data-rm]'); if (!t) return;
    if (t.hasAttribute('data-grab')) return grab();
    if (t.dataset.rm) { const id = t.dataset.rm, x = custom.find(c => c.id === id); if (x) { gone = [...gone.filter(k => k !== JSON.stringify(x.path)), JSON.stringify(x.path)].slice(-50); set('box:gone', gone); } custom = custom.filter(x => x.id !== id); set('box:custom', custom); pick = pick.filter(x => x !== id); set('box:pick', pick); delete found[id]; }
    else if (t.dataset.pk) { const id = t.dataset.pk, on = !pick.includes(id); pick = on ? [...pick, id] : pick.filter(x => x !== id); t.setAttribute('aria-checked', String(on)); const sm = t.parentElement.querySelector('small'); if (sm) sm.textContent = on ? '독에 있어요' : '원래 자리에 있어요'; setTimeout(() => { set('box:pick', pick); collect(); const L = dock.scrollTop; draw(); dock.scrollTop = L; }, 0); return; }
    else if (t.dataset.mv) { const [id, d] = t.dataset.mv.split('|'), L = inDock().map(x => x.id), i = L.indexOf(id), j = i + Number(d); if (i >= 0 && j >= 0 && j < L.length) { [L[i], L[j]] = [L[j], L[i]]; order = L; set('box:order', order); } }
    collect(); draw();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) setOpen(false); });
  { const inside = (x, y) => [dock, pop ? popEl : null].some(el => { if (!el) return false; const r = el.getBoundingClientRect(); return x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6; });
    const outside = (x, y) => { if (open && Date.now() - openedAt > 500 && !inside(x, y)) setOpen(false); };
    let ts = null;
    document.addEventListener('touchstart', e => { const t = e.touches[0]; ts = t ? { x: t.clientX, y: t.clientY, at: Date.now() } : null; }, { passive: true, capture: true });
    document.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (!ts || !t) return; const tap = Math.hypot(t.clientX - ts.x, t.clientY - ts.y) < 10 && Date.now() - ts.at < 500; ts = null; if (tap) outside(t.clientX, t.clientY); }, { passive: true, capture: true });
    document.addEventListener('mousedown', e => { if (!ts) outside(e.clientX, e.clientY); }, true); }

  place();
  draw();
  collect();
  const quickHide = n => { for (const d of ALL()) { if (!pick.includes(d.id) || d.path.length < 2) continue; let ok = false; try { ok = n.matches(d.path[0]); } catch (_) {} const go = (k = 0) => { const sr = n.shadowRoot; let inner = false; try { inner = !!sr?.querySelector(d.path[1]); } catch (_) {} if (!sr || (!ok && !inner)) { if (k < 20) setTimeout(() => go(k + 1), 25); return; } hideSet(d.id, sr, d.path[d.path.length - 1]); }; go(); } };
  const mo = new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.id === 'crack-box') n.remove(); else if (n.id !== 'joahbar') quickHide(n); } });
  mo.observe(document.documentElement, { childList: true });
  const whenBody = () => { if (document.body) { mo.observe(document.body, { childList: true }); for (const n of document.body.children) quickHide(n); collect(); } else setTimeout(whenBody, 30); };
  whenBody();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) collect(); });
  for (const ms of [1500, 4000, 9000]) setTimeout(collect, ms);
  const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  const checkUpd = async gap => {
    const last = get('box:upd', { at: 0, v: '' });
    if (Date.now() - last.at < gap) { if (last.v && newer(last.v, VER)) { newVer = last.v; draw(); } return; }
    try { const t = await (await fetch(RAW + '?t=' + Date.now(), { cache: 'no-store' })).text(), v = (t.match(/@version\s+(\S+)/) || [])[1] || ''; set('box:upd', { at: Date.now(), v }); newVer = v && newer(v, VER) ? v : ''; draw(); } catch (_) {}
  };
  setTimeout(() => checkUpd(12 * 3600e3), 3000);
})();
