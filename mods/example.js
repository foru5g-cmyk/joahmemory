// joa-mod mydeco 1 1.0.0
(() => {
// 1) 첫 줄의 mydeco와 아래 ID를 내 모드 이름(영어 소문자·숫자만)으로 똑같이 바꾸기
const ID = 'mydeco', KEY = 'x' + ID;
// 2) 크랙 화면 이름: AI = 상대 말풍선, ME = 내 말풍선
const AI = ':is(.rounded-\\[4px_20px_20px_20px\\],.rounded-\\[0px_10px_10px_10px\\])', ME = '.rounded-\\[20px_20px_4px_20px\\]';
// 3) 처음 값 · on이 false면 조아메모리 테마 그대로
let st = { bg: '#1B1C22', ink: 88, emo: '⭐ 🌙', size: 18, alpha: 25, gap: 90, show: true, on: false }, tab = 'color', stop = null;
const css = document.createElement('style');
const SETS = [['밤하늘', '#1B1C22', '⭐ 🌙'], ['숲', '#1F2D26', '🌿 🍄'], ['딸기', '#FFF1F2', '🍓 🍰']];

const tile = s => {
  const g = +s.gap, e = s.emo.trim().split(/\s+/);
  const t = [0, 1].map(i => `<text x="${g * i + g * .2}" y="${g * i + g * .6}" font-size="${s.size}">${esc(e[i % e.length])}</text>`).join('');
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${g * 2}" height="${g * 2}"><g opacity="${s.alpha / 100}">${t}</g></svg>`).replace(/'/g, '%27')}")`;
};
const look = s => ({ bg: s.bg, img: s.show && s.emo.trim() ? tile(s) : 'none', ink: `hsl(240 8% ${s.ink}%)` });
const paint = () => {
  const v = look(st);
  css.textContent = !st.on ? '' : `:root:root:root ${AI}{background-color:${v.bg}!important;background-image:${v.img}!important;background-size:auto!important}:root:root:root ${AI} .wrtn-markdown *:not(pre,pre *){color:${v.ink}!important}`;
};
const preview = s => { const v = look(s); return `<div style="background:${esc(v.bg)} ${esc(v.img)};color:${v.ink};border-radius:4px 16px 16px 16px;padding:14px;font-size:14px;line-height:1.6">그가 창밖을 보았다.<br>“늦었네.”</div>`; };
const bar = (k, name, min, max) => `<label class="mrow"><b style="width:64px">${name}</b><input type="range" data-${ID}="${k}" min="${min}" max="${max}" value="${st[k]}" style="flex:1"></label>`;
const btn = (act, arg, name, on) => `<button type="button" class="mpill" data-act="md:${ID}:${act}" data-arg="${arg}" aria-pressed="${on}">${name}</button>`;

const TABS = {
  color: ['색상', () => `<label class="mrow"><b>배경색</b><input type="color" data-${ID}="bg" value="${st.bg}"></label>${bar('ink', '글씨 밝기', 0, 100)}`],
  emoji: ['이모지', () => `<label class="mrow"><b style="width:64px">이모지</b><input type="text" data-${ID}="emo" value="${esc(st.emo)}" placeholder="띄어쓰기로 나눠요" style="flex:1;min-width:0"></label>${bar('size', '크기', 10, 40)}${bar('alpha', '진하기', 5, 100)}${bar('gap', '간격', 50, 200)}`],
  set: ['설정', () => `<div class="mrow"><b>이모지</b><div class="mpills">${btn('show', '1', '보이기', st.show)}${btn('show', '', '숨기기', !st.show)}</div></div><div style="display:grid;gap:10px;margin-top:8px">${SETS.map(([n, bg, emo], i) => `<div role="button" data-act="md:${ID}:pick" data-arg="${i}"><small>${n}</small>${preview({ ...st, bg, emo, ink: i === 2 ? 20 : 88 })}</div>`).join('')}</div>`]
};
const save = () => setValue(KEY, JSON.stringify(st));

MODS[ID] = {
  name: '내 꾸미기', ic: '🎨', by: '만든 사람 이름',
  news: '이번에 바뀐 것을 한 줄로 적어요',
  // true면 조아메모리 말풍선 테마가 잠깐 쉬어요(섞이지 않게) · false면 그대로 돌아와요
  over: () => st.on,
  // 다른 꾸미기 모드를 켜면 조아메모리가 불러요
  async off() { st.on = false; paint(); await save(); },
  // 모드 목록 카드 · 이 줄을 지우면 이름과 만든 사람만 있는 기본 카드가 나와요
  card: () => modeCard({ ic: '🎨', title: '내 꾸미기', sub: '만든 사람 이름', open: ID, heart: btn('on', st.on ? '' : '1', st.on ? '켜짐' : '꺼짐', st.on) }),
  async init() {
    try { st = { ...st, ...JSON.parse(String(await getValue(KEY, '')) || '{}') }; } catch (_) {}
    document.documentElement.appendChild(css); paint();
    stop = new AbortController();
    // 막대·색·글자 칸을 움직일 때
    root.addEventListener('input', e => {
      const k = e.target.dataset?.[ID]; if (!k) return;
      st[k] = e.target.type === 'range' ? +e.target.value : e.target.value; paint();
      const p = root.querySelector(`[data-pv="${ID}"]`); if (p) p.innerHTML = preview(st);
    }, { signal: stop.signal });
    root.addEventListener('change', e => { if (e.target.dataset?.[ID]) save(); }, { signal: stop.signal });
  },
  // 지우거나 새 판으로 바뀔 때 치우는 곳(꼭 두기)
  drop() { stop?.abort(); css.remove(); },
  page: () => `<div class="pg"><div class="pg-card"><div class="mrow"><b style="flex:1">덮어씌우기</b><div class="mpills">${btn('on', '1', '켜기', st.on)}${btn('on', '', '끄기', !st.on)}</div></div><div data-pv="${ID}">${preview(st)}</div><div class="mpills" style="margin:14px 0 6px;justify-content:flex-start">${Object.entries(TABS).map(([k, t]) => btn('tab', k, t[0], tab === k)).join('')}</div>${TABS[tab][1]()}</div></div>`,
  // 단추를 눌렀을 때
  async act(a, v, el, keep) {
    if (a === 'tab') tab = v;
    if (a === 'on') st.on = !!v;
    if (a === 'show') st.show = !!v;
    if (a === 'pick') { const [, bg, emo] = SETS[v]; st = { ...st, bg, emo, ink: +v === 2 ? 20 : 88 }; }
    paint(); keep(render); if (a !== 'tab') await save();
  }
};
})();
