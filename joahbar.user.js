// ==UserScript==
// @name         조아바
// @namespace    joahbar
// @version      0.1.6
// @description  화면 여기저기 떠 있는 확프 버튼을 한 줄 독에 모아요
// @license      All Rights Reserved
// @updateURL    https://raw.githubusercontent.com/foru5g-cmyk/joahmemory/refs/heads/main/joahbar.user.js
// @downloadURL  https://raw.githubusercontent.com/foru5g-cmyk/joahmemory/refs/heads/main/joahbar.user.js
// @match        https://crack.wrtn.ai/*
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      raw.githubusercontent.com
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';
  if (document.getElementById('crack-box')) return;

  const VER = '0.1.6', RAW = 'https://raw.githubusercontent.com/foru5g-cmyk/joahmemory/refs/heads/main/joahbar.user.js';
  const get = (k, d) => { try { return JSON.parse(GM_getValue(k, JSON.stringify(d))); } catch (_) { return d; } };
  const set = (k, v) => GM_setValue(k, JSON.stringify(v));

  let custom = get('box:custom', []).filter(x => Array.isArray(x.path) && typeof x.path[x.path.length - 1] === 'string');
  let pick = get('box:pick', []), order = get('box:order', []), pos = get('box:pos', { side: 'l', y: 50 }), lock = get('box:lock', false);
  const ALL = () => custom;
  const FIXED = 'button[aria-label="메시지 보내기"],#memo-note-inline,button[aria-haspopup="dialog"]:has(img[src*="/model-icon/"])';
  const isFixed = el => !!el.closest(FIXED) || !!el.querySelector?.(FIXED);
  const found = {}, hidden = new Map(), watch = new Map(), ping = new Set(), mute = {}, placed = new Map();
  let openAt = 0;
  let open = false, pop = false, note = '', help = false, newVer = '';

  const tops = () => [...document.body.children, ...document.documentElement.children].filter(h => h.shadowRoot && h.id !== 'crack-box');
  const at = path => { let root = document, el = null; for (let i = 0; i < path.length; i++) { el = root.querySelector(path[i]); if (!el) return null; if (i < path.length - 1) { root = el.shadowRoot; if (!root) return null; } } return { el, root }; };
  const locate = d => { if (d.path) return at(d.path); const el = document.querySelector(d.sel); if (el) return { el, root: document }; for (const h of tops()) { const e = h.shadowRoot.querySelector(d.sel); if (e) return { el: e, root: h.shadowRoot }; } return null; };
  const tail = d => d.path ? d.path[d.path.length - 1] : d.sel;

  const hideCss = document.createElement('style');
  hideCss.dataset.crackBox = 'doc';
  document.head.appendChild(hideCss);
  const docHide = () => { hideCss.textContent = ALL().filter(d => pick.includes(d.id) && (d.sel || d.path.length === 1)).map(d => tail(d) + '{display:none!important}').join('\n'); };

  const floaters = () => {
    const out = [];
    for (const r of [document, ...tops().filter(h => h.id !== 'memo-note-host').map(h => h.shadowRoot)]) for (const el of r.querySelectorAll('button,[role=button]')) {
      if (el.closest('#__next,#memo-note-host')) continue;
      const b = el.getBoundingClientRect(); if (!b.width || b.width > 140 || b.height > 90) continue;
      let n = el, fx = null; while (n && n !== document.documentElement) { if (getComputedStyle(n).position === 'fixed') { fx = n; break; } n = n.parentElement || n.getRootNode().host; }
      if (!fx) continue; const f = fx.getBoundingClientRect(); if (f.width > 160 || f.height > 160) continue;
      out.push(el);
    }
    return out;
  };
  const autoScan = () => { const seen = new Set(custom.map(d => JSON.stringify(d.path))); let add = false; for (const el of floaters()) { let path; try { path = pathOf(el); } catch (_) { continue; } const k = JSON.stringify(path); if (seen.has(k)) continue; seen.add(k); custom = [...custom, { id: 'a' + Date.now().toString(36) + custom.length, icon: iconOf(el), name: nameOf(el), path }]; add = true; } if (add) set('box:custom', custom); };
  const collect = () => {
    let changed = false;
    try { autoScan(); } catch (_) {}
    docHide();
    for (const d of ALL()) {
      let hit = null; try { hit = locate(d); } catch (_) {}
      let el = hit?.el || null;
      if (el && isFixed(el)) { custom = custom.filter(x => x.id !== d.id); set('box:custom', custom); pick = pick.filter(x => x !== d.id); set('box:pick', pick); docHide(); el = null; }
      if (!!el !== !!found[d.id] || (el && el !== found[d.id])) changed = true;
      found[d.id] = el;
      const want = !!el && pick.includes(d.id) && hit.root !== document, st = hidden.get(d.id);
      if (want && (!st || !st.isConnected || st.parentNode !== hit.root)) { st?.remove(); const n = document.createElement('style'); n.dataset.crackBox = d.id; n.textContent = tail(d) + '{display:none!important}'; hit.root.appendChild(n); hidden.set(d.id, n); }
      if (!want && st) { st.remove(); hidden.delete(d.id); }
    }
    for (const d of ALL()) { const el = pick.includes(d.id) ? found[d.id] : null, w = watch.get(d.id); if (w && w.el === el) continue; w?.mo.disconnect(); watch.delete(d.id); if (!el) continue; const mo = new MutationObserver(() => { if (ping.has(d.id) || Date.now() - (mute[d.id] || 0) < 3000) return; ping.add(d.id); wrap.classList.add('ping'); draw(); }); mo.observe(el, { attributes: true, attributeFilter: ['class', 'data-state', 'aria-label', 'title'], childList: true, subtree: true, characterData: true }); watch.set(d.id, { el, mo }); }
    if (changed && open) draw();
  };
  docHide();

  const host = document.createElement('div');
  host.id = 'crack-box';
  document.documentElement.appendChild(host);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
:host{all:initial;--glass:rgba(255,255,255,.86);--solid:#fff;--fg:#1c1b20;--sub:#8b8893;--line:rgba(28,27,32,.08);--soft:rgba(28,27,32,.06);--acc:#6b5bd6;font-family:'Pretendard Variable','Pretendard','Noto Sans KR','Apple SD Gothic Neo',system-ui,sans-serif}
@media (prefers-color-scheme:dark){:host{--glass:rgba(32,31,37,.86);--solid:#24232a;--fg:#edebf2;--sub:#9693a0;--line:rgba(255,255,255,.09);--soft:rgba(255,255,255,.07);--acc:#a99cf3}}
*{box-sizing:border-box;margin:0}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0;-webkit-tap-highlight-color:transparent}
.glass{background:var(--glass);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);box-shadow:0 8px 30px rgba(20,16,40,.16),0 0 0 1px var(--line)}
.handle{position:fixed;left:0;top:var(--y,50%);z-index:2147483000;width:14px;height:44px;margin-top:-22px;border-radius:0 9px 9px 0;color:var(--sub);font-size:12px;line-height:44px;text-align:center;opacity:.6;touch-action:none;cursor:grab;transition:opacity .15s,width .15s,transform .25s}
.lock .handle{cursor:pointer}
.handle:hover,.drag .handle{opacity:1;width:18px}
.drag .handle{cursor:grabbing;transition:none}
.open .handle{transform:translateX(-100%);opacity:0;pointer-events:none}
.dock{position:fixed;left:10px;top:var(--y,50%);z-index:2147482999;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 6px;border-radius:999px;transform:translate(calc(-100% - 14px),-50%);opacity:0;transition:transform .32s cubic-bezier(.2,.9,.25,1.15),opacity .2s;max-height:calc(100vh - 40px);overflow:auto;scrollbar-width:none}
.dock::-webkit-scrollbar{display:none}
.open .dock{transform:translate(0,-50%);opacity:1}
.ap{position:relative;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:19px;flex:none;transition:background .15s,transform .15s}
.ap:hover{background:var(--soft);transform:scale(1.06)}
.ap[aria-pressed=true]{background:var(--soft)}
.sv{display:grid;place-items:center;width:20px;height:20px;color:var(--fg)}
.sv svg{width:100%;height:100%}
.ap.live>*{visibility:hidden}
.ap.live{background:none!important;transform:none!important}
.ap.wait{opacity:.35}
.ap img{width:22px;height:22px;border-radius:6px;object-fit:cover}
.sep{width:20px;height:1px;background:var(--line);flex:none}
.add{color:var(--sub);font-size:20px;font-weight:300}
.small{width:28px;height:28px;color:var(--sub);font-size:13px}
.pin[aria-pressed=true]{color:var(--acc);background:var(--soft)}
.tip{position:fixed;z-index:2147483001;padding:4px 9px;border-radius:8px;background:var(--fg);color:var(--solid);font-size:11.5px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-4px,-50%);transition:opacity .12s,transform .12s}
.tip.on{opacity:1;transform:translate(0,-50%)}
.pop{position:fixed;left:72px;top:var(--y,50%);z-index:2147482998;width:min(280px,calc(100vw - 88px));max-height:min(520px,calc(100vh - 40px));overflow:auto;border-radius:18px;padding:14px;transform:translate(-8px,-50%);opacity:0;pointer-events:none;transition:transform .22s cubic-bezier(.2,.8,.2,1),opacity .18s;color:var(--fg)}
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
.sw::after{content:'';position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:var(--solid);box-shadow:0 1px 3px rgba(0,0,0,.2);transition:transform .18s}
.sw[aria-checked=true]{background:var(--acc)}
.sw[aria-checked=true]::after{transform:translateX(14px)}
.mv{width:26px;height:26px;border-radius:8px;color:var(--sub);font-size:10px;flex:none}
.mv:hover:not(:disabled){background:var(--soft);color:var(--fg)}
.mv:disabled{opacity:.25;cursor:default}
.grab{width:100%;margin-top:10px;padding:9px;border-radius:12px;background:var(--soft);color:var(--acc);font-size:12.5px;font-weight:600}
.warn{background:var(--soft);border-radius:10px;padding:8px 10px;font-size:12px;margin-bottom:8px}
.q{font-size:13px;font-weight:700}
.ping .handle::after{content:'';position:absolute;top:6px;right:3px;width:6px;height:6px;border-radius:50%;background:#e5484d}
.r.ping .handle::after{right:auto;left:3px}
.handle{position:fixed}
.dot::before{content:'';position:absolute;right:7px;top:7px;width:7px;height:7px;border-radius:50%;background:#e5484d}
.how{padding-left:18px;display:grid;gap:6px;font-size:12.5px;line-height:1.5}
.upd{display:block;margin-bottom:8px;padding:8px 10px;border-radius:10px;background:var(--acc);color:#fff;font-size:12.5px;font-weight:600;text-decoration:none;text-align:center}
.note{color:var(--sub);font-size:11.5px;padding-top:8px;line-height:1.5}
.banner{position:fixed;left:50%;top:16px;z-index:2147483001;transform:translate(-50%,-20px);opacity:0;pointer-events:none;padding:10px 16px;border-radius:999px;color:var(--fg);font-size:13px;font-weight:600;transition:transform .2s,opacity .2s}
.banner small{color:var(--sub);font-weight:500;margin-left:6px}
.banner.on{transform:translate(-50%,0);opacity:1}
</style><div class="wrap"><button class="handle glass" aria-label="조아바 열기">›</button><nav class="dock glass" aria-label="조아바"></nav><section class="pop glass" aria-live="polite"></section><span class="tip"></span><div class="banner glass">독에 넣을 버튼을 눌러 주세요 <small>Esc 취소</small></div></div>`;

  const wrap = root.querySelector('.wrap'), hd = root.querySelector('.handle'), dock = root.querySelector('.dock'), popEl = root.querySelector('.pop'), tip = root.querySelector('.tip'), banner = root.querySelector('.banner');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const ico = i => /^https:/.test(i) ? '<img src="' + esc(i) + '" alt="">' : /^svg:<svg[\s>]/.test(i) && !/<(script|foreignObject)|\son\w+=|javascript:/i.test(i) ? '<span class="sv">' + i.slice(4) + '</span>' : esc(i);
  const inDock = () => ALL().filter(d => pick.includes(d.id)).sort((a, b) => { const i = order.indexOf(a.id), j = order.indexOf(b.id); return (i < 0 ? 1e9 : i) - (j < 0 ? 1e9 : j); });

  const draw = () => {
    const L = inDock().map(d => `<button class="ap${found[d.id] ? '' : ' wait'}${ping.has(d.id) ? ' dot' : ''}" data-ext="${d.id}" data-name="${esc(d.name)}" aria-label="${esc(d.name)}">${ico(d.icon)}</button>`);
    dock.innerHTML = [...L, ...(L.length ? ['<i class="sep"></i>'] : []),
      `<button class="ap add${newVer ? ' dot' : ''}" data-add data-name="독에 넣기" aria-label="독에 넣기" aria-pressed="${pop && !help}">+</button>`,
      `<button class="ap small pin" data-lock data-name="${lock ? '고정됨 · 누르면 풀려요' : '손잡이 고정하기'}" aria-label="손잡이 고정" aria-pressed="${lock}">📌</button>`,
      `<button class="ap small" data-close data-name="접기" aria-label="접기">${pos.side === 'r' ? '›' : '‹'}</button>`,
      `<button class="ap small q" data-help data-name="쓰는 법" aria-label="쓰는 법" aria-pressed="${pop && help}">?</button>`].join('');
    if (open) setTimeout(placeLive, Math.max(0, 340 - (Date.now() - openAt)));
    popEl.classList.toggle('on', pop);
    if (!pop) { popEl.innerHTML = ''; return; }
    if (help) { popEl.innerHTML = '<p class="ph">조아바 쓰는 법</p><ul class="how"><li>손잡이를 누르면 열려요 · 끌면 옮겨져요 · 📌로 고정</li><li><b>+</b>에서 독에 넣을 버튼을 켜요</li><li>목록에 없는 버튼은 <b>화면에서 버튼 골라 넣기</b></li><li>독 아이콘을 누르면 원래 버튼이 눌려요</li><li>확프에 새 알림이 오면 빨간 점이 떠요</li></ul><p class="note">조아바 ' + VER + '</p>'; return; }
    const ext = ALL().filter(d => found[d.id]), D = inDock();
    popEl.innerHTML = '<p class="ph">독에 넣기</p>' + (newVer ? '<a class="upd" href="' + RAW + '" target="_blank" rel="noopener">새 판 ' + esc(newVer) + ' · 업데이트</a>' : '') + (note ? '<p class="warn">' + esc(note) + '</p>' : '') + '<p class="lab">넣을 수 있는 버튼</p>'
      + (ext.length ? ext.map(d => '<div class="it"><span class="ic">' + ico(d.icon) + '</span><span class="tx"><b>' + esc(d.name) + '</b><small>' + (pick.includes(d.id) ? '독에 있어요' : '원래 자리에 있어요') + '</small></span>' + '<button class="mv" data-rm="' + d.id + '" aria-label="목록에서 빼기">×</button>' + '<button class="sw" role="switch" aria-checked="' + pick.includes(d.id) + '" data-pk="' + d.id + '" aria-label="' + esc(d.name) + ' 독에 넣기"></button></div>').join('') : '<p class="note">알아본 확프가 아직 없어요</p>')
      + '<button class="grab" data-grab>＋ 화면에서 버튼 골라 넣기</button>'
      + (D.length > 1 ? '<p class="lab">독 순서</p>' + D.map((d, i) => '<div class="it"><span class="ic">' + ico(d.icon) + '</span><span class="tx"><b>' + esc(d.name) + '</b></span><button class="mv" data-mv="' + d.id + '|-1" aria-label="위로"' + (i ? '' : ' disabled') + '>▲</button><button class="mv" data-mv="' + d.id + '|1" aria-label="아래로"' + (i < D.length - 1 ? '' : ' disabled') + '>▼</button></div>').join('') : '');
  };

  const selIn = (el, r) => { const tag = el.tagName.toLowerCase(), q = x => { try { return r.querySelectorAll(x).length === 1; } catch (_) { return false; } }; if (el.id && !/\d{3,}|:/.test(el.id) && q('#' + CSS.escape(el.id))) return '#' + CSS.escape(el.id); for (const a of ['aria-label', 'title', 'data-testid', 'name']) { const v = el.getAttribute(a); if (v) { const x = tag + '[' + a + '="' + CSS.escape(v) + '"]'; if (q(x)) return x; } } const parts = []; for (let n = el; n && n.parentElement && n !== r; n = n.parentElement) { let i = 1; for (let m = n.previousElementSibling; m; m = m.previousElementSibling) if (m.tagName === n.tagName) i++; parts.unshift(n.tagName.toLowerCase() + ':nth-of-type(' + i + ')'); if (n.id && q('#' + CSS.escape(n.id))) { parts[0] = '#' + CSS.escape(n.id); break; } } return parts.join(' > '); };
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
      const el = ev.composedPath().find(n => n instanceof Element && n.matches('button,[role=button],a,[onclick]')) || ev.composedPath()[0];
      if (!(el instanceof Element)) return;
      if (isFixed(el)) { note = '모델 · 조아 · 보내기 버튼은 그 자리에 둬요'; setOpen(true); pop = true; draw(); return; }
      const it = { id: 'c' + Date.now().toString(36), icon: iconOf(el), name: nameOf(el), path: pathOf(el) };
      custom = [...custom, it]; set('box:custom', custom); pick = [...pick, it.id]; set('box:pick', pick);
      note = ''; collect(); setOpen(true); pop = true; draw();
    };
    const quit = ev => { if (ev.key === 'Escape') done(); };
    evs.forEach(t => document.addEventListener(t, stop, true));
    document.addEventListener('click', take, true); document.addEventListener('keydown', quit, true);
  };

  const place = () => { wrap.classList.toggle('r', pos.side === 'r'); wrap.classList.toggle('lock', lock); wrap.style.setProperty('--y', pos.y + '%'); hd.textContent = pos.side === 'r' ? '‹' : '›'; hd.setAttribute('aria-label', lock ? '조아바 열기' : '조아바 열기 · 끌어서 옮기기'); };
  const PROPS = ['position', 'left', 'top', 'right', 'bottom', 'margin', 'z-index'];
  const topHost = el => { let h = el; while (h.getRootNode() !== document) h = h.getRootNode().host; return h; };
  const unplace = () => { for (const [, x] of placed) { for (const k of PROPS) x.el.style.removeProperty(k); if (x.host !== x.el) { if (x.hz) x.host.style.setProperty('z-index', x.hz); else x.host.style.removeProperty('z-index'); } } placed.clear(); docHide(); hideCss.disabled = false; for (const st of hidden.values()) st.disabled = false; };
  const placeLive = () => {
    if (!open) return;
    hideCss.disabled = true; for (const st of hidden.values()) st.disabled = true;
    for (const d of inDock()) {
      const el = found[d.id], slot = dock.querySelector('[data-ext="' + d.id + '"]');
      if (!el || !el.isConnected || !slot || el.closest('#__next')) continue;
      const host = topHost(el), was = placed.get(d.id);
      if (!was) placed.set(d.id, { el, host, hz: host !== el ? host.style.getPropertyValue('z-index') : '' });
      if (host !== el) host.style.setProperty('z-index', '2147483001', 'important');
      for (const [k, v] of [['position', 'fixed'], ['right', 'auto'], ['bottom', 'auto'], ['margin', '0'], ['z-index', '2147483001']]) el.style.setProperty(k, v, 'important');
      const sr = slot.getBoundingClientRect(), er = el.getBoundingClientRect();
      if (er.width > 52 || er.height > 52) { for (const k of PROPS) el.style.removeProperty(k); const x = placed.get(d.id); if (x && x.host !== el) { if (x.hz) host.style.setProperty('z-index', x.hz); else host.style.removeProperty('z-index'); } placed.delete(d.id); const st = hidden.get(d.id); if (st) st.disabled = false; continue; }
      el.style.setProperty('left', Math.round(sr.left + (sr.width - er.width) / 2) + 'px', 'important');
      el.style.setProperty('top', Math.round(sr.top + (sr.height - er.height) / 2) + 'px', 'important');
      slot.classList.add('live');
    }
    hideCss.textContent = ALL().filter(d => pick.includes(d.id) && d.path.length === 1 && !placed.has(d.id)).map(d => tail(d) + '{display:none!important}').join('\n'); hideCss.disabled = false;
  };
  const setOpen = v => { open = v; if (!v) { unplace(); pop = false; help = false; note = ''; } else { openAt = Date.now(); collect(); } tip.classList.remove('on'); wrap.classList.toggle('open', open); draw(); };

  { let st = null, moved = false;
    hd.addEventListener('pointerdown', e => { st = { x: e.clientX, y: e.clientY }; moved = false; if (!lock) hd.setPointerCapture(e.pointerId); });
    hd.addEventListener('pointermove', e => { if (!st || lock) return; if (!moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 6) return; moved = true; wrap.classList.add('drag'); pos = { side: e.clientX > innerWidth / 2 ? 'r' : 'l', y: Math.round(Math.min(85, Math.max(15, e.clientY / innerHeight * 100))) }; place(); });
    hd.addEventListener('pointerup', () => { if (!st) return; st = null; wrap.classList.remove('drag'); if (moved) set('box:pos', pos); else setOpen(true); });
    hd.addEventListener('pointercancel', () => { st = null; wrap.classList.remove('drag'); }); }

  dock.addEventListener('pointerover', e => { const b = e.target.closest('[data-name]'); if (!b || pop) { tip.classList.remove('on'); return; } const r = b.getBoundingClientRect(); tip.textContent = b.dataset.name; tip.style.left = (pos.side === 'r' ? r.left - 14 : r.right + 14) + 'px'; tip.style.top = (r.top + r.height / 2) + 'px'; tip.classList.add('on'); });
  dock.addEventListener('pointerleave', () => tip.classList.remove('on'));
  dock.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    tip.classList.remove('on');
    if (b.hasAttribute('data-close')) return setOpen(false);
    if (b.hasAttribute('data-lock')) { lock = !lock; set('box:lock', lock); place(); draw(); return; }
    if (b.dataset.ext) { mute[b.dataset.ext] = Date.now(); ping.delete(b.dataset.ext); wrap.classList.toggle('ping', ping.size > 0); if (!found[b.dataset.ext]?.isConnected) collect(); const el = found[b.dataset.ext]; if (!el) return; setOpen(false); el.click(); return; }
    if (b.hasAttribute('data-add')) { pop = !(pop && !help); help = false; note = ''; collect(); draw(); return; }
    if (b.hasAttribute('data-help')) { pop = !(pop && help); help = pop; draw(); }
  });
  popEl.addEventListener('click', e => {
    const t = e.target.closest('[data-pk],[data-mv],[data-grab],[data-rm]'); if (!t) return;
    if (t.hasAttribute('data-grab')) return grab();
    if (t.dataset.rm) { const id = t.dataset.rm; custom = custom.filter(x => x.id !== id); set('box:custom', custom); pick = pick.filter(x => x !== id); set('box:pick', pick); delete found[id]; }
    else if (t.dataset.pk) { const id = t.dataset.pk; pick = pick.includes(id) ? pick.filter(x => x !== id) : [...pick, id]; set('box:pick', pick); }
    else if (t.dataset.mv) { const [id, d] = t.dataset.mv.split('|'), L = inDock().map(x => x.id), i = L.indexOf(id), j = i + Number(d); if (i >= 0 && j >= 0 && j < L.length) { [L[i], L[j]] = [L[j], L[i]]; order = L; set('box:order', order); } }
    collect(); draw();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) setOpen(false); });
  document.addEventListener('pointerdown', e => {
    if (!open) return; const path = e.composedPath(); if (path.includes(host)) return;
    const hit = [...placed.entries()].find(([, x]) => path.includes(x.el));
    if (hit) { mute[hit[0]] = Date.now(); ping.delete(hit[0]); wrap.classList.toggle('ping', ping.size > 0); document.addEventListener('click', () => setTimeout(() => setOpen(false), 0), { once: true, capture: true }); return; }
    setOpen(false);
  }, true);
  addEventListener('resize', () => { if (open) placeLive(); });

  place();
  draw();
  collect();
  const mo = new MutationObserver(() => collect());
  mo.observe(document.body, { childList: true });
  mo.observe(document.documentElement, { childList: true });
  for (const ms of [200, 800, 2000, 5000]) setTimeout(collect, ms);
  setTimeout(async () => {
    const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
    const last = get('box:upd', { at: 0, v: '' });
    if (Date.now() - last.at < 12 * 3600e3) { if (last.v && newer(last.v, VER)) { newVer = last.v; draw(); } return; }
    try { const t = await (await fetch(RAW + '?t=' + Date.now(), { cache: 'no-store' })).text(), v = (t.match(/@version\s+(\S+)/) || [])[1] || ''; set('box:upd', { at: Date.now(), v }); if (v && newer(v, VER)) { newVer = v; draw(); } } catch (_) {}
  }, 3000);
})();
