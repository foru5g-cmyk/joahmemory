// joa-etc 6.1.2
const LOT_HAN = n => (n >= 20 ? '二三四'[Math.floor(n / 10) - 2] : '') + (n >= 10 ? '十' : '') + (n % 10 ? '一二三四五六七八九'[n % 10 - 1] : '');
const LOT_RUNE = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺ';
const lotBall = (n, on, E) => E === LOT_ERA.old ? `<span class="lt-stick${on ? ' on' : ''}">${LOT_HAN(n)}</span>` : E === LOT_ERA.west ? `<span class="lt-tkt${on ? '' : ' off'}">${n}</span>` : E === LOT_ERA.fantasy ? `<span class="lt-rune${on ? '' : ' off'}"><i>${LOT_RUNE[n % 9]}</i>${n}</span>` : `<span class="lt-ball${on ? '' : ' off'}${E === LOT_ERA.fantasy ? ' gold' : ''}" style="--b:${n <= 10 ? '#FFC94D' : n <= 20 ? '#7EB8F2' : n <= 30 ? '#FF8FA3' : n <= 40 ? '#B9B3D6' : '#8FD6A2'}">${n}</span>`;
lotHtml = function lotHtml() {
const head = devSeg(), E = lotEra(), era = E === LOT_ERA.old ? 'old' : E === LOT_ERA.west ? 'west' : E === LOT_ERA.fantasy ? 'fan' : 'mod', d = lotDay();
if (!lot || lotChat !== chatIdFromPath()) { lotLoad(chatIdFromPath()).then(() => isOpen() && render()); return head + emptyBox('복권방을 여는 중…'); }
if (d == null) return head + emptyBox('이야기 날짜를 아직 몰라요 · 조아 노트를 한 번 정리하고 오세요');
{ const old = lot.t.filter(t => !t.put && (t.k === 'd' ? (t.scr || t.day < d) && d - t.day > 7 : t.seen && d - t.draw > 7)); if (old.length) { lot.t = lot.t.filter(t => !old.includes(t)); lotSave(); } }
const today = lot.t.find(t => t.day === d), sel = nav.lotSel || [], kind = nav.lotKind || 'd';
const buy = today ? `<p class="lt-sub">오늘(이야기 날짜)은 이미 1장 샀어요 · 내일 또 와요</p>` : `<div class="lt-pick"><button data-act="lotkind" data-arg="d" aria-pressed="${kind === 'd'}"><i>${E.dIc}</i><b>${E.day}</b><small>바로 긁어서 결과 확인</small></button><button data-act="lotkind" data-arg="w" aria-pressed="${kind === 'w'}"><i>${E.wIc}</i><b>${E.wk}</b><small>이레마다 추첨 · 번호 6개</small></button></div>${kind === 'w' ? `<p class="lt-jack">${E.jackTxt} <b>${lotJack(lotDraw(d), E)}</b></p>` : ''}`
+ (kind === 'w' ? `<div class="lt-grid">${[...Array(45)].map((_, i) => `<button data-act="lotnum" data-arg="${i + 1}" aria-pressed="${sel.includes(i + 1)}">${i + 1}</button>`).join('')}</div><div class="lt-acts"><button class="lt-b" data-act="lotauto">🎲 자동</button><button class="lt-go" data-act="lotbuy" data-arg="w"${sel.length === 6 ? '' : ' disabled'}>${E.wIc} 이 번호로 사기 · ${sel.length}/6</button></div>` : `<div class="lt-acts"><button class="lt-go" data-act="lotbuy" data-arg="d">${E.dIc} ${E.day} ${E.play === 'scr' ? '1장 사기' : '하기'}</button></div>`);
const card = t => { const res = lotRes(t), name = t.k === 'd' ? E.day : E.wk, ic = t.k === 'd' ? E.dIc : E.wIc, won = t.k === 'd' ? t.scr && t.rank : res && t.rank;
const big = t.k === 'w' && t.rank === 1 && res, put = res ? (t.put ? `<span class="lt-put done">📖 서사에 넣음${t.iv ? ' · 🎤 인터뷰함' : ''}</span>` : big && nav.lotIv === t.id ? `<div class="lt-iv"><p class="lt-sub">🎤 ${esc(E.news)}에 익명으로 실려요</p>${E.q.map((q, i) => `<label>${esc(q)}<input data-iv="${t.id}-${i}" maxlength="60" placeholder="한 줄로"></label>`).join('')}<div class="lt-pick"><button data-act="lotface" data-arg="0" aria-pressed="${!nav.lotFace}"><i>🙈</i><b>얼굴 모자이크</b></button><button data-act="lotface" data-arg="1" aria-pressed="${!!nav.lotFace}"><i>😎</i><b>얼굴 공개</b><small>알아보는 사람이 생길 수 있어요</small></button></div><div class="lt-acts"><button class="lt-b" data-act="lotivx">취소</button><button class="lt-go" data-act="lotivgo" data-arg="${t.id}">🎤 인터뷰하고 서사에 넣기</button></div></div>` : big ? `<div class="lt-acts"><button class="lt-b" data-act="lotiv" data-arg="${t.id}">🎤 인터뷰하고 넣기</button><button class="lt-put" style="margin:0" data-act="lotput" data-arg="${t.id}">📖 인터뷰 없이 넣기</button></div>` : `<button class="lt-put" data-act="lotput" data-arg="${t.id}">📖 서사에 넣기</button>`) : '';
const body = t.k === 'd' && E.play !== 'scr' ? lotPlayHtml(t, E) : t.k === 'd' ? `<div class="lt-scr"><div class="lt-cells">${t.cells.map(x => `<span class="${t.scr && t.rank && t.cells.filter(y => y === x).length === 3 ? 'hit' : ''}">${x}</span>`).join('')}</div>${t.scr ? '' : `<canvas class="lt-foil" data-id="${t.id}"></canvas><b class="lt-rub">${E.rub}</b>`}</div>`
: `<div class="lt-tk"><small>🧾 ${P_STR(t.day)} 산 번호 · 추첨 ${P_STR(t.draw)}${res ? '' : ' · D-' + Math.max(0, t.draw - d)}</small><div>${t.nums.map(n => lotBall(n, !res || t.dr.includes(n), E)).join('')}</div>${res ? `<small>추첨 번호</small><div>${t.dr.map(n => lotBall(n, t.nums.includes(n), E)).join('')} <small>+</small> ${lotBall(t.bn, t.rank === 2, E)}</div>` : `<p class="lt-sub">⏳ ${E.wait}</p>`}</div>`;
return `<div class="lt-card${won ? ' won' : ''}">${won ? `<em class="lt-badge">${t.rank === 1 ? (t.k === 'd' ? 'JACKPOT ✨' : 'JACKPOT ✨') : E.win}</em>` : ''}<p class="lt-h"><i>${ic}</i><b>${name}</b><small>${P_STR(t.day)}</small></p>${body}${res || (t.k === 'd' && t.scr) ? `<p class="lt-res">${won ? '🎉 ' + res : E.lose + (t.k === 'w' ? ' · ' + res : '')}</p>` : ''}${put}</div>`; };
setTimeout(lotPaint, 0);
return head + `<div class="lt lt-${era}"><p class="lt-top"><b>🎟 복권방</b><span>이야기 날짜 ${P_STR(d)}</span></p><p class="lt-sub">${E.where}</p><div class="lt-sub">이야기 날짜로 하루 1장 · 당첨은 「📖 서사에 넣기」를 눌러야 이야기에 들어가요 <details class="pg-hq qi" style="display:inline-block"><summary class="nf-q">?</summary><span class="pg-hb">지난 복권은 이야기 날짜로 7일이 지나면 지워져요 · 꽝도, 서사에 넣지 않은 당첨도 지워져요 · 「📖 서사에 넣기」를 누른 당첨만 「🗂 지난 복권」에 계속 남아요</span></details></div><div class="lt-card lt-buy"><p class="lt-h"><b>무슨 복권 살까?</b></p>${buy}</div>${(ts => { const live = t => t.k === 'd' ? t.day === d || !t.scr || (t.rank && !t.put) : !lotRes(t) || (t.rank && !t.put), now = ts.filter(live), past = ts.filter(t => !live(t)); return now.map(card).join('') + (past.length ? `<details class="lt-past"${nav.lotPast ? ' open' : ''}><summary data-act="lotpast">🗂 지난 복권 ${past.length}장</summary>${past.map(card).join('')}</details>` : ''); })(lot.t.slice().reverse())}</div>`;
};
function lotPlayHtml(t, E) { const R = lotRng((t.seed ^ 0x51ed) >>> 0), k = t.rank;
if (!t.scr) return `<div class="lt-play lt-${E.play}"><button class="lt-go" data-act="lotplay" data-arg="${t.id}">${E.go}</button></div>`;
if (E.play === 'yut') { const name = k === 1 ? '모' : k === 2 ? '윷' : ['도', '개', '걸', '빽도'][Math.floor(R() * 4)], up = { 모: 0, 윷: 4, 도: 1, 개: 2, 걸: 3, 빽도: 1 }[name]; return `<div class="lt-play lt-yut pop">${[0, 1, 2, 3].map(i => `<span class="${i < up ? 'up' : 'dn'}${name === '빽도' && i === 0 ? ' bk' : ''}"></span>`).join('')}<b>${name}!</b></div>`; }
if (E.play === 'card') { const suit = ['♥', '♦', '♠', '♣'][Math.floor(R() * 4)], v = k === 1 ? 'A' : k === 2 ? ['K', 'Q', 'J'][Math.floor(R() * 3)] : String(2 + Math.floor(R() * 9)), su = k === 1 ? '♥' : suit; return `<div class="lt-play lt-card3 pop"><span class="bk"></span><span class="fc${/[♥♦]/.test(su) ? ' r' : ''}"><i>${v}</i><b>${su}</b><i>${v}</i></span><span class="bk"></span></div>`; }
return `<div class="lt-play lt-orb pop ${k === 1 ? 'rb' : k === 2 ? 'gd' : 'gy'}"><span></span></div>`; }
function lotPaint() { for (const c of root.querySelectorAll('canvas.lt-foil')) { if (c.__ok) continue; c.__ok = 1; const r = c.getBoundingClientRect(); c.width = r.width; c.height = r.height; const g = c.getContext('2d'), era = c.closest('.lt-old') ? ['#C8463F', '#8A2420'] : c.closest('.lt-fan') ? ['#7C6CF0', '#6FC3F0'] : ['#E9DFFF', '#D9F1FF'], gr = g.createLinearGradient(0, 0, r.width, r.height); gr.addColorStop(0, era[0]); gr.addColorStop(1, era[1]); g.fillStyle = gr; g.fillRect(0, 0, r.width, r.height); g.fillStyle = 'rgba(255,255,255,.45)'; for (let y = 8; y < r.height; y += 22) for (let x = (y / 22 % 2) * 11 + 6; x < r.width; x += 22) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } } }
const PHONE_PROMPT = unveil('gevphu/5TyApDd6Kot3Mwozp1YHy6lnBp7Teq96C7t1Fgen/lbC2EN6R7oPG8Ynf95nmkRLajI6BxtFNjt7bnu6BEtyRioHl9U2I4cNSlZCq3bemhtfBTYnz/pjJrdm7lhhKNIvV1YH5x1nGt4jfvNIyjfD9TYPw1cG5lPCBhuvQh9fErcWSiqLdupqo2IvZ5Yfc9rua2ICi2sr6jenFr9ie8rHekKLa/f9BhsLzg8TJARLclbaGz/SA8PFPnuSV2ZyOFof6/U2Ox+qe5LUS3b2GSoTj2Yn3xp7kqRLblbqB/MGG7slBUpWmltySqkqD/NWJ58uf+q3wh96j7oP82Y7E+57ysd6XsvTdhOrUj9rTsM7Gm6TZnMJPjfjUgfL2WcahlN6hxoTqyY7e25nzuRLagLWG3fmG+tFPnvqw3rOv2//3i9/pQ2UplYqy3bCaSoXT7jhnQlKbtbcQ3oP2g/vdienPWpKmltuXjkqEy8WO/s9SkoGK3KyTgdzVhu7JT5nRkd6Qsh9QT43xxYHP8pW0shDZtPKE6eVFhuPylLSm27iiSoPB5Y7h71KSir7boZKGyOFNifjlmfO52buWGEqD/c2Jze+e4K3eraoWgcb1ge7xg9X5xoKZ8IEuIordzK/Yn/+Y36mmFoDX0YbE8IPv+Q3epbba8udBhsLhhOHdwZWwEtr/5YvexUFPnuWN3pCy3NrvQYH22U+Z9b7YiLL03YTI+Ynm857erfCHdnuB4OVNjsrjmeqJ3peyFob664bv+YT53QMS27meh+nAhtXEg+XpxrikEtr2z43N5YbKzlnGtpPekepPjfjvhuXmkqaWHhLa99tBgfjVhN7Fwa+EEtr2z43N5YH44lnGvrDfo95PjPXZgfHiWcGSsd6r6k+KxPGGxdqSr6oQfGYphODRjsvDUpWxktyStoHK3U2O/P+Yyo0S3aeugeX1TY7K/5n2qR4Q2bPSguvVifD3UpWvntqDgqjYiuHlge3elbqiENiB0oTt7Y7M81KVs7rbuKJKg/zRjsrjUpW+htu5kkRlTE2J78Oe8okS2oGWhs/0V0WB8sqSgY7cr65KhdLpj9XmsM7BlbHYjuOt1oHC7IPD/O+F27CuhvLVr9KByPOVurfyhdrs443r6K/YmM2t2IO29N2C+dWJ1MKe5K0Sa9iO2oP32EWG6sqUp4pt3qH6T43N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wOhBh9XxR57ZsdmamxaG+OeB+NlPn+yxEtyWskZPjfXBgOzyWceFiNm66oTA8UxBT5jFkdiMjtv/80GB4dyFwNDBr4TZn95PjOLRhuLmUUtdXFZTGEaKzPlNhPDhxrq02IXKT4vV3Yfd/lcN2IiK2vfbiuLhTYLn5Q3elLbazfOKy8mG2fKUqYIQ2I7eT4vV5YfW/pWKshDesvSE6/mO5stcWcaYmNmlyk+KxPGGxdqVuqIQ3qvyhM7Vj93vUpWzutyvskqC9OmJ9/uZ87kS3KWwgeTFV0WB7d6Vq77dp66A3MFNif7XmdOF3qe03eD7QYfd3YTT5Ma9tBLa7vGN8NGH3NJVDd62v93N543w6a/YmcCp2YCy9N2E98yO3cqe5JkS3LG+hvnVTY7v957hhRLbm6KBxcmG7/lPmM6V3pSjFoHF5k2P3fOZ3qEa24uygd/hgfjZhPDhDd6Xo9raxo369YbI/lnGmIDekepPjfjvhuXmkqaWGRwWh/rBTYnw01KSh5vbk6uo2I3zwIbcxpOVgtuVukqD/+WO5/tSkoSm25iehvHEgfjtT57yid+8mt3hy09NjubLmdyVEtyvjoHD3YH49U+Z0LnZmpra8+9BgcfohNfh74XckqqBxciB+NlPmMuU3omq3cPbQYHw5U+Z6bHZu5YYYE9BgfjtguTwFxLbt46H5dmB+PVPnvKN2Ya29N2D/8GOzcqwzsGxrd+v9oP2/UWGyOyTn74Y3qjGhNPhifDbmdCZEtykg0qE6sWJ8eteWcCnqd6194P82Y7E21KVq77bgqOH+vmH1+FDUpKiuhDYhvaE5P1Fgfj0kqemEN6r0oTN0Ynw25nQmRLckqOByc1NifjnUpK9rhDZtN6D9sBMQ0+YyJ3ZrqoWge3VgfLAg+/5Dd6kstr+743w0YH44pWprhDZtPKD+cWO5stSm62mEN6g3oT1+Yn6/1KVvoLbuKKGyOFFiOPXnuS13pCiFob63YHu8K3Fkoe33aC+qNiN3OCv2J7xjd6Xo/Tdg+XNjsHTsM7HioDZgOqt1obq6YTC7M+ylhsaSoP30Y7K55n7tRLcrKaGzN1BRYfX+pW4kxDft8aF2d1JTYXDycasqN6E8k+N8NGGyfa7mtmZpt3Ax0GB9t2E+O0N2YK23czoi9TpgcjyWcGvhBLa99eKwdmG5MeTn74eEtrNz4ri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');
const fixNoteBody = d => { for (const k of ['memo', 'secret']) if (Array.isArray(d?.[k])) d[k] = d[k].map(x => typeof x === 'string' ? { title: x.split('\n')[0].slice(0, 20), body: x } : x && !String(x.body || '').trim() ? { ...x, body: x.text || x.content || x.memo || x.note || '' } : x); return d; };
const REC_TAIL = new Set(['thread', 'talk', 'comments', 'rows', 'members']);
const REC_ID = ['title', 'caption', 'name', 'subject', 'q', 'item', 'photo', 'text', 'from', 'me', 'date', 'amount', 'kind', 'dur'];
const recId = x => { if (!x || typeof x !== 'object') return JSON.stringify(x); const id = x.with || x.title || x.caption || x.name || x.subject;
return id && Object.values(x).some(Array.isArray) ? 'g' + JSON.stringify(id) : JSON.stringify([...REC_ID.map(k => x[k] ?? ''), x.text != null ? x.time ?? '' : '']); };
function addRec(old, now, tail = false) {
if (now == null || now === '') return old;
if (Array.isArray(now)) { if (!Array.isArray(old)) return now;
const out = old.slice(), add = [];
for (const x of now) { const i = out.findIndex(o => recId(o) === recId(x)); if (i >= 0) out[i] = addRec(out[i], x); else if (!add.some(a => recId(a) === recId(x))) add.push(x); }
return tail ? [...out, ...add] : [...add, ...out]; }
if (typeof now === 'object') { if (!old || typeof old !== 'object' || Array.isArray(old)) return now;
const o = { ...old }; for (const [k, v] of Object.entries(now)) o[k] = addRec(old[k], v, REC_TAIL.has(k)); return o; }
return now;
}
const phoneWho = (name, users) => { const rest = users.filter(u => u !== name), line = u => `[유저] ${u.join(', ')} — 이 사람과의 일은 노트에 있던 일만, 이 사람이 보낸 메시지를 지어내지 말 것\n`;
if (users.includes(name)) return `[폰 주인] ${name} — 이번 폰은 유저 본인의 폰이다. 주인이 혼자 쓰는 것(인스타 게시물·당근 판매글·메모·검색·그 밖의 앱)은 다른 인물의 폰과 똑같이 노트에 드러난 성격·생활대로 채운다. 유저 글을 만들지 않는다는 규칙은 이 폰에서 주인이 다른 인물과 주고받은 메시지·DM·댓글에만 해당한다: 그건 노트에 있던 연락만.\n` + (rest.length ? line(rest) : '');
return users.length ? line(users) : '[유저] 노트에 표시 없음 — RP 상대로 보이는 주인공과의 일은 노트에 있던 일만\n'; };
makePhone = async function makePhone(name, from = 0, to = 0, update = false) {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot) return;
const upd = update && phoneData[name] ? phoneData[name] : null; if (upd) { from = recUpto(upd) + 1; to = turnEnd(); if (from > to) { toast('지난번 뒤로 새 대화가 없어요.', 'info', 2500); return; } }
busyOn(true); startGen('phone'); render(); toast(`${josa(name, '이', '가')} 폰을 꾸미는 중이에요… (30초~1분)`);
try {
const others = Object.entries(phoneData).filter(([n]) => n !== name).map(([n, r]) => `${n}: 팔로워 ${r.data?.insta?.followers || '-'} · 잔고 ${r.data?.bank?.balance || '-'} · 씀씀이 ${r.data?.bank?.spend || '-'} · 거래처 ${(r.data?.bank?.tx || []).map(t => t.title).slice(0, 6).join('/') || '-'} · 메모 ${(r.data?.memo || []).map(t => t.title).slice(0, 8).join('/') || '-'} · 아이디 ${r.data?.insta?.id || '-'}`).join('\n');
const users = [...PROF.entries()].filter(([, v]) => v.isUser).map(([n]) => n);
const raw = await askModelRetry(withRules(PHONE_PROMPT, etcRoll(true) + phoneRoll()), `[인물] ${name}\n${phoneWho(name, users)}\n${others ? `[이미 만든 다른 인물의 폰 — 이것과 겹치지 않게, 이 인물답게 다르게]\n${others}\n\n` : ''}${await etcLog(chatId, from, to, '이 장면들에서 이 인물이 겪고 느낀 일을 폰 속(메시지·메모·검색·사진·통화 등)에 특히 많이 반영할 것. 유저가 보낸 말은 지어내지 말 것')}${upd ? updateAsk(upd, '폰') : ''}`, `📱${name}${upd ? ' 갱신' : ''}`);
let data; try { data = fixNoteBody(parseJsonLoose(raw)); } catch (_) { throw new Error('AI 답을 읽지 못했어요. 한 번 더 눌러 주세요.'); }
const baseFilled = d => ['messages', 'calls', 'search', 'calendar', 'music', 'album', 'memo', 'secret'].filter(k => (d?.[k] || []).length).length;
const broken = d => baseFilled(d) < 4 || !(d?.memo || []).length || (d?.secret || []).some(x => !String(x?.body || '').trim());
if (!upd && broken(data)) {
toast('답이 중간에 깨진 것 같아 한 번 더 만드는 중이에요…', 'ok', 3000);
try { const again = fixNoteBody(parseJsonLoose(await askModelRetry(...askModelRetry.last))); if (!broken(again) || baseFilled(again) > baseFilled(data)) data = again; } catch (_) {}
if (broken(data)) toast('폰 내용이 일부만 왔어요(AI 답이 중간에 깨짐). 다시 만들기를 눌러 주세요.', 'err', 5000);
}
phoneData = await phones(chatId); phoneData[name] = { at: Date.now(), turns: snapshot.note?.turns || 0, from: upd ? upd.from : from, to, upto: to || turnEnd(), data: upd ? addRec(upd.data, data) : data };
await setValue('phone:' + chatId, JSON.stringify(phoneData));
nav.phScreen = 'home'; toast(`${name}의 폰이 열렸어요 📱`, 'ok', 2500);
} catch (e) { toast('폰 만들기 실패 · ' + errMsg(e), 'err'); }
finally { busyOff(); render(); }
};
function phView(x) {
const R = (Array.isArray(x.rows) ? x.rows : []).filter(r => r && (r.title || r.sub || r.right)).slice(0, 10), v = String(x.view || '');
if (!R.length || !v || v === 'list') return '';
const c = /^#[0-9a-f]{3,8}$/i.test(x.color || '') ? x.color : '#5856D6', T = r => esc(r.title || ''), S = r => esc(r.sub || ''), E = r => esc(r.right || '');
const num = r => { const n = Number(r.value); if (Number.isFinite(n) && n) return n; const m = String(r.right || r.title || '').replace(/,/g, '').match(/-?\d+(?:\.\d+)?/); return m ? Number(m[0]) : 0; };
const hh = t => { let h = 7; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }, emo = r => esc(String(r.emoji || '').slice(0, 4));
const list = rows => rows.map(r => `<div class="bk-tx"><span><b>${emo(r) ? emo(r) + ' ' : ''}${T(r)}</b><small>${S(r)}</small></span><em>${E(r)}</em></div>`).join('');
const N = R.map(num), mx = Math.max(1, ...N.map(Math.abs));
if (v === 'photos') return `<div class="pv-ph">${R.map(r => `<span style="--h:${hh(r.title) % 360}"><i>${emo(r) || '📷'}</i><small>${T(r)}</small></span>`).join('')}</div>`;
if (v === 'map') { const P = R.map((r, i) => { const h = hh(r.title + i); return [Math.round(30 + (R.length < 2 ? 110 : i * 220 / (R.length - 1)) + (h % 17) - 8), 30 + (h >>> 9) % 120]; });
return `<div class="pv-map" style="--c:${c}"><svg viewBox="0 0 280 190"><path d="M0 150 Q140 110 280 140" stroke="#AAD3F2" stroke-width="16" fill="none"/><path d="M60 0V190M190 0V190M0 70H280" stroke="#fff" stroke-width="7"/><polyline points="${P.map(q => q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="3.5" stroke-dasharray="7 5" stroke-linecap="round"/></svg>${R.map((r, i) => `<b style="left:${P[i][0] / 2.8}%;top:${P[i][1] / 1.9}%">${emo(r) || i + 1}<small>${T(r)}</small></b>`).join('')}</div>${list(R)}`; }
if (v === 'line') { const pts = N.map((n, i) => `${R.length < 2 ? 140 : 10 + i * 260 / (R.length - 1)},${100 - (n / mx) * 82}`).join(' ');
return `<div class="pv-card"><svg viewBox="0 0 280 110" class="pv-line"><polyline points="${pts}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>${pts.split(' ').map(q => `<circle cx="${q.split(',')[0]}" cy="${q.split(',')[1]}" r="3.5" fill="${c}"/>`).join('')}</svg><p class="pv-ax"><span>${T(R[0])}</span><span>${T(R[R.length - 1])}</span></p></div>${R.some(r => r.sub) ? list(R) : ''}`; }
if (v === 'bars') return `<div class="pv-card"><div class="pv-bars">${R.map((r, i) => `<span><em>${E(r) || N[i]}</em><i style="height:${Math.max(4, Math.abs(N[i]) / mx * 100)}%;background:${c}"></i><small>${T(r)}</small></span>`).join('')}</div></div>${R.some(r => r.sub) ? list(R) : ''}`;
if (v === 'ring') { const pc = Math.max(0, Math.min(100, N[0])), L = 2 * Math.PI * 42;
return `<div class="pv-card pv-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="rgba(120,120,128,.18)" stroke-width="10"/><circle cx="50" cy="50" r="42" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${L * pc / 100} ${L}" transform="rotate(-90 50 50)"/></svg><span><b>${E(R[0]) || pc + '%'}</b><small>${T(R[0])}</small><small>${S(R[0])}</small></span></div>${list(R.slice(1))}`; }
if (v === 'big') return `<div class="pv-big">${R.map(r => `<div><small>${emo(r)} ${T(r)}</small><b style="color:${c}">${E(r)}</b><small>${S(r)}</small></div>`).join('')}</div>`;
if (v === 'timeline') return `<div class="pv-tl" style="--c:${c}">${R.map(r => `<div><small>${S(r)}</small><b>${emo(r) ? emo(r) + ' ' : ''}${T(r)}</b>${r.right ? `<em>${E(r)}</em>` : ''}</div>`).join('')}</div>`;
if (v === 'check') return `<div class="pv-ck" style="--c:${c}">${R.map(r => `<p class="${r.done ? 'on' : ''}"><i>${r.done ? '✓' : ''}</i><span>${T(r)}${r.sub ? `<small>${S(r)}</small>` : ''}</span><em>${E(r)}</em></p>`).join('')}</div>`;
if (v === 'calendar') { const day = r => { const m = String(r.title || '').match(/(\d{1,2})\s*일/) || String(r.title || '').match(/(\d{1,2})\s*$/) || String(r.sub || '').match(/(\d{1,2})\s*일/); const d = m ? Number(m[1]) : 0; return d >= 1 && d <= 31 ? d : 0; }, mk = new Map(R.map(r => [day(r), r]).filter(q => q[0]));
return `<div class="pv-card pv-cal" style="--c:${c}">${'일월화수목금토'.split('').map(w => `<small>${w}</small>`).join('')}${Array.from({ length: 31 }, (_, i) => mk.has(i + 1) ? `<b>${i + 1}<i>${emo(mk.get(i + 1)) || '•'}</i></b>` : `<span>${i + 1}</span>`).join('')}</div>${list(R)}`; }
if (v === 'wave') return `<div class="pv-wv">${R.map(r => { const h = hh(r.title); return `<div><b>${T(r)}</b><small>${S(r)}</small><p><i style="background:${c}">▶</i><span>${Array.from({ length: 34 }, (_, k) => `<u style="height:${20 + ((h >> (k % 24)) & 7) * 10}%"></u>`).join('')}</span><em>${E(r)}</em></p></div>`; }).join('')}</div>`;
if (v === 'player') return `<div class="pv-pl" style="--h:${hh(R[0].title) % 360}"><i>${emo(R[0]) || '🎵'}</i><b>${T(R[0])}</b><small>${S(R[0])}</small><p><u style="width:${30 + hh(R[0].title) % 55}%"></u></p><small>${E(R[0])}</small></div>${list(R.slice(1))}`;
if (v === 'receipt') { const sum = N.reduce((a, n) => a + n, 0);
return `<div class="pv-rc"><p class="pv-rh">${esc(x.name || '')}</p>${R.map((r, i) => `<p><span>${T(r)}${r.sub ? `<small>${S(r)}</small>` : ''}</span><em>${E(r) || N[i].toLocaleString()}</em></p>`).join('')}<p class="pv-rt"><span>합계</span><em>${sum.toLocaleString()}</em></p></div>`; }
if (v === 'ticket') return R.map(r => `<div class="pv-tk" style="--c:${c}"><i>${emo(r) || '🎟'}</i><span><b>${T(r)}</b><small>${S(r)}</small></span><em>${E(r)}</em></div>`).join('');
if (v === 'cards') return `<div class="pv-cd">${R.map(r => `<span style="--h:${hh(r.title) % 360}"><i>${emo(r) || '🃏'}</i><b>${T(r)}</b><small>${S(r)}</small></span>`).join('')}</div>`;
if (v === 'stars') return R.map((r, i) => { const n = Math.max(0, Math.min(5, Math.round(Number(r.value) || N[i]))); return `<div class="bk-tx"><span><b>${emo(r) ? emo(r) + ' ' : ''}${T(r)}</b><small>${S(r)}</small></span><em class="pv-st">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</em></div>`; }).join('');
return '';
}
const marketOf = d => (Array.isArray(d?.market) ? { items: d.market } : d?.market || { items: [] });
const PH_ICON = {
insta: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="#fff" stroke="none"/></svg>',
msg: '<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 3.5c5 0 9 3.3 9 7.4s-4 7.4-9 7.4c-.9 0-1.8-.1-2.6-.3L5 20l1.1-3.6C4.2 15.1 3 13.1 3 10.9 3 6.8 7 3.5 12 3.5z"/></svg>',
album: '<svg viewBox="0 0 24 24">' + [['#FF9500', 0], ['#FFCC00', 45], ['#34C759', 90], ['#5AC8FA', 135], ['#007AFF', 180], ['#AF52DE', 225], ['#FF2D55', 270], ['#FF3B30', 315]].map(([c, r]) => `<ellipse cx="12" cy="7" rx="2.6" ry="4.6" fill="${c}" opacity=".88" transform="rotate(${r} 12 12)"/>`).join('') + '</svg>',
market: '<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 21.5c-.6 0-1-.5-1.3-1.2L7.6 11.4C7.2 10 8.2 8.8 9.6 8.8h4.8c1.4 0 2.4 1.2 2 2.6l-3.1 8.9c-.3.7-.7 1.2-1.3 1.2z"/><path fill="#fff" d="M11.3 8.2C10.4 6.6 9 5.6 7.4 5.4c.6 1.5 2 2.6 3.6 2.9zM12 7.9c-.2-1.9.4-3.6 1.6-4.6.5 1.6 0 3.4-1.2 4.6zm.8.4c1-1.4 2.5-2.2 4.1-2.1-.8 1.4-2.4 2.3-4 2.3z"/></svg>',
memo: '<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="0" fill="#fff"/><rect x="2" y="2" width="20" height="5.5" fill="#FFD60A"/><path stroke="#d1d1d6" stroke-width="1" d="M5 11h14M5 14.5h14M5 18h9"/></svg>',
bank: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="3" y="6" width="18" height="12.5" rx="2.5"/><path d="M3 10h18"/><path d="M6.5 15h4" stroke-linecap="round"/></svg>',
};
const PH_STATUS = '<span class="ph-sb"><svg viewBox="0 0 18 12" width="17" height="11"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg>'
+ '<svg viewBox="0 0 16 12" width="15" height="11"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0z"/><path d="M3.4 6.8a6.5 6.5 0 0 1 9.2 0l-1.2 1.2a4.8 4.8 0 0 0-6.8 0z"/><path d="M1.2 4.6a9.6 9.6 0 0 1 13.6 0l-1.2 1.2a7.9 7.9 0 0 0-11.2 0z"/></svg>'
+ '<svg viewBox="0 0 27 12" width="25" height="12"><rect x=".5" y=".5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="2"/><path d="M24 4v4a2 2 0 0 0 0-4z" opacity=".4"/></svg></span>';
const SYS_APPS = [
{ key: 'calls', label: '전화', title: '최근 통화', color: '#34C759', emoji: '📞', dock: true,
row: x => [x.name || '', `${x.kind || ''}${x.dur ? ' · ' + x.dur : ''}`, x.time || '', /부재중/.test(x.kind || '') ? 'miss' : ''] },
{ key: 'search', label: '사파리', title: '검색 기록', color: '#0A84FF', emoji: '🧭', dock: true,
row: x => [x.q || '', x.site || '', x.time || ''] },
{ key: 'calendar', label: '캘린더', title: '일정', color: '#FF3B30', emoji: '📅', dock: false,
row: x => [x.title || '', x.note || '', `${x.date || ''}${x.time ? ' ' + x.time : ''}`] },
{ key: 'music', label: '음악', title: '재생 목록', color: '#FF2D55', emoji: '🎵', dock: false,
row: x => [x.title || '', x.artist || '', x.note || ''] },
];
const phUniq = d => { const n = t => String(t || '').replace(/\s+/g, '').toLowerCase();
const seen = new Set(['인스타', '인스타그램', 'instagram', '당근', '당근마켓', '메모', '메모장', '전화', '통화', '사파리', 'safari', '캘린더', '달력', '음악', '뮤직', '사진', '갤러리', '앨범', '메시지', '문자', d?.bank?.bank, ...SYS_APPS.map(s => s.label)].map(n).filter(Boolean));
return ([x]) => { const k = n(x?.name); if (!k) return true; if (seen.has(k)) return false; seen.add(k); return true; }; };
const sysBtn = s => `<button class="ph-app" data-act="phgo" data-arg="sys:${s.key}"><i class="ic-x" style="background:${s.color}">${s.emoji}</i><span>${s.label}</span></button>`;
function scrubUser(d0) {
const users = [...PROF.entries()].filter(([, v]) => v.isUser).map(([n]) => n);
if (!users.length || !d0) return d0;
const lc = x => String(x || '').trim().toLowerCase(), keys = new Set();
users.forEach(u => { [u, canon(u), ...personAlias(u), d0.ids?.[u]].forEach(x => { if (lc(x)) keys.add(lc(x)); }); });
const isU = x => { const k = lc(x); return !!k && (keys.has(k) || keys.has(lc(canon(x)))); };
const d = { ...d0 };
d.dms = (d0.dms || []).filter(m => !isU(m.with) && !isU(m.saved));
d.messages = (d0.messages || []).filter(m => m.group || (!isU(m.with) && !isU(m.saved)))
.map(m => m.group ? { ...m, members: (m.members || []).filter(x => !isU(x)), thread: (m.thread || []).filter(x => x.me || !isU(x.from)) } : m);
d.calls = (d0.calls || []).filter(x => !isU(x.name));
if (d0.insta) d.insta = { ...d0.insta, posts: (d0.insta.posts || []).map(q => ({ ...q, comments: (q.comments || []).filter(c => !isU(c.from)) })) };
return d;
}
function phClock() {
const now = new Date(), p2 = n => String(n).padStart(2, '0'), DAY = ['일', '월', '화', '수', '목', '금', '토'];
let t = `${now.getHours()}:${p2(now.getMinutes())}`, date = `${now.getMonth() + 1}월 ${now.getDate()}일 ${DAY[now.getDay()]}요일`;
try {
const sc = blocksOf(bodyOf('현재상태')).filter(b => /시점|장소|기준/.test(b.title || '')).flatMap(b => b.lines).join(' ');
const tm = sc.match(/(?:^|[^\d])([01]?\d|2[0-3]):([0-5]\d)(?!\d)/), dm = yy4(sc).match(/(\d{4})[.\-/]\s?(\d{1,2})[.\-/]\s?(\d{1,2})/);
if (tm) t = `${Number(tm[1])}:${tm[2]}`;
if (dm) { const d = new Date(+dm[1], +dm[2] - 1, +dm[3]); if (!isNaN(d)) date = `${d.getMonth() + 1}월 ${d.getDate()}일 ${DAY[(d.getDay() + (rpWk(P_UTC(+dm[1], +dm[2], +dm[3])) || 0)) % 7]}요일`; }
} catch (_) {}
return { t, date };
}
phoneHtml = function phoneHtml() {
if (!snapshot?.note && !freshTurns()) return devSeg() + emptyBox('아직 대화가 없어요.');
const names = etcPeople(), who = names.includes(nav.phWho) ? nav.phWho : names[0];
if (!who) return devSeg() + `<div class="bd"><div class="bd-empty"><b>이 세계 사람들의 폰</b><small>고른 대화에 나온 인물들을 한 번에 · AI를 1번 불러요 · 기억 노트엔 안 들어가요</small><button class="ph-make" data-act="npcrange">📱 폰 열어 보기</button></div></div>${npcSheet()}`;
nav.phWho = who;
const picker = `<div class="tl-who">${names.map(n => `<button data-act="phwho" data-arg="${esc(n)}" aria-pressed="${n === who}">${avatar(n)}<small>${esc(n)}</small>${phoneData[n] ? '' : '<i class="ph-new">새</i>'}</button>`).join('')}${addBtn()}</div>${nameAdder()}`;
const rec = phoneData[who], d = scrubUser(rec?.data || {}), [bg, fg] = avColor(who), face = PROF.get(who)?.emoji || ANIM.get(who) || animalOf(who);
const idOf = d.ids || {}, byId = new Map(Object.entries(idOf).map(([n, id]) => [String(id), canon(n)]));
const faceOf = idOrName => { const n = byId.get(String(idOrName)) || (people().has(canon(idOrName)) ? canon(idOrName) : '');
return n ? avatar(n) : `<span class="av ph-anon">${esc([...String(idOrName || '?')][0].toUpperCase())}</span>`; };
const idFor = n => idOf[n] || n;
const clk = phClock(), bar = `<div class="ph-status"><b>${clk.t}</b>${PH_STATUS}</div>`;
const screen = (body, title = '', right = '', back = false) => `${bar}${title || right || back ? `<div class="ph-nav"><button data-act="phback">‹</button><b>${title}</b>${right || '<span></span>'}</div>` : ''}<div class="ph-body">${body}</div>`;
const pic = (item, path, big) => item?.img && /^data:image\//i.test(item.img) ? `<img class="ph-img" src="${esc(item.img)}" alt="${esc(item.photo || '')}">`
: `<span class="ph-fake">${esc(item?.emoji || '📷')}${big ? `<small>${esc(item?.photo || '')}</small>` : ''}</span>`;
const bubbles = (th, cls) => { const lastMe = th.map(x => !!x.me).lastIndexOf(true);
return th.map((x, i, a) => { const gap = i > 0 && x.time && a[i - 1].time && x.time !== a[i - 1].time && i % 6 === 0, tail = i === a.length - 1 || !!a[i + 1].me !== !!x.me;
const emo = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F|\u200D|\s){1,16}$/u.test(String(x.text || '').trim()) && /\p{Extended_Pictographic}/u.test(x.text || '');
const from = !x.me && x.from && (i === 0 || a[i - 1].me || a[i - 1].from !== x.from) ? `<p class="im-from">${esc(x.from)}</p>` : '';
return `${gap ? `<p class="im-time">${esc(x.time)}</p>` : ''}${from}<p class="${cls} ${x.me ? 'me' : 'them'}${tail ? ' tail' : ''}${emo ? ' emo' : ''}">${esc(x.text)}</p>${i === lastMe && i === a.length - 1 ? `<p class="im-read">${cls === 'dm-b' ? '읽음' : '읽음'}</p>` : ''}`; }).join(''); };
let inner;
if (!rec) inner = `${bar}<div class="ph-lock" style="--wb:${bg};--wf:${fg}"><span class="ph-clock">${clk.t}</span><span class="ph-date">${esc(clk.date)}</span><span class="ph-date" style="font-size:13px;font-weight:500">${esc(who)}의 폰</span>
        <button class="ph-make" data-act="phmake" data-arg="${esc(who)}"${busyNow ? ' disabled' : ''}>${busyNow ? '꾸미는 중…' : '📱 폰 열어 보기'}</button>
        <small>AI를 1번 불러요 · 노트에 맞춰 성격대로 · 기억 노트엔 안 들어가요</small></div>`;
else {
const sc = nav.phScreen || 'home', ins = d.insta || {}, posts = ins.posts || [], dms = d.dms || [], msgs = d.messages || [], mk = marketOf(d), items = mk.items || [], memo = fixNoteBody({ memo: d.memo }).memo || [], album = d.album || [], bank = d.bank || null, secret = fixNoteBody({ secret: d.secret }).secret || [];
const [scr, arg] = sc.split(':'), at = Number(arg);
if (scr === 'home') {
const app = (key, label, cls, emo, n) => `<button class="ph-app" data-act="phapp" data-arg="${key}"><i class="${cls}">${PH_ICON[key] || emo}</i><span>${label}</span>${n ? `<em>${n}</em>` : ''}</button>`;
const unread = msgs.filter(m => !(m.thread || []).slice(-1)[0]?.me).length, dmUnread = dms.filter(m => !(m.thread || []).slice(-1)[0]?.me).length;
inner = `${bar}<div class="ph-home" style="--wb:${bg};--wf:${fg}"><div class="ph-widget"><span>${face}</span><b>${esc(who)}</b><small>${rec.turns}턴 시점</small></div>
          <div class="ph-grid">${d.insta ? app('insta', '인스타', 'ic-insta', '📷', dmUnread) : ''}${d.market ? app('market', '당근', 'ic-market', '🥕', items.reduce((a, x) => a + (Number(x.chats) || 0), 0) || '') : ''}${memo.length || secret.length ? app('memo', '메모', 'ic-memo', '📝', '') : ''}${bank ? `<button class="ph-app" data-act="phapp" data-arg="bank"><i class="ic-bank" style="background:linear-gradient(${fg},${fg}cc)">${PH_ICON.bank}</i><span>${esc(String(bank.bank || '은행').slice(0, 5))}</span></button>` : ''}${SYS_APPS.filter(s => s.dock === false && (d[s.key] || []).length).map(s => sysBtn(s)).join('')}${(d.apps || []).map((x, i) => [x, i]).filter(phUniq(d)).map(([x, i]) => `<button class="ph-app" data-act="phgo" data-arg="xapp:${i}"><i class="ic-x" style="background:${esc(x.color || '#5856D6')}">${esc(x.emoji || '📱')}</i><span>${esc(String(x.name || '').slice(0, 6))}</span></button>`).join('')}</div>
          ${SYS_APPS.some(s => s.dock && (d[s.key] || []).length) || msgs.length || album.length ? `<div class="ph-dock">${SYS_APPS.filter(s => s.dock && (d[s.key] || []).length).map(s => sysBtn(s)).join('')}${msgs.length ? app('msg', '메시지', 'ic-msg', '💬', unread) : ''}${album.length ? app('album', '사진', 'ic-photos', '🌼', '') : ''}</div>` : ''}</div>`;
} else if (scr === 'insta') {
inner = screen(`<div class="ig-top"><span class="ig-av" style="background:${bg}">${face}</span><div class="ig-nums"><p><b>${posts.length}</b>게시물</p><p><b>${esc(ins.followers || '0')}</b>팔로워</p><p><b>${esc(ins.following || '0')}</b>팔로잉</p></div></div>
          <p class="ig-name">${esc(ins.name || who)}</p><p class="ig-bio">${esc(ins.bio || '')}</p>
          <div class="ig-btns"><span>프로필 편집</span><span>프로필 공유</span></div>
          ${(ins.highlights || []).length ? `<div class="ig-hl">${ins.highlights.map(h => `<span><i>${esc(h.emoji || '✨')}</i><small>${esc(h.title || '')}</small></span>`).join('')}</div>` : ''}
          <div class="ig-tabs"><b>▦</b><span>▶</span><span>👤</span></div>
          <div class="ig-grid">${posts.map((p, i) => `<button data-act="phgo" data-arg="post:${i}" style="--pb:${AV[i % AV.length][0]}">${pic(p, 'post:' + i, false)}</button>`).join('')}</div>`,
esc(ins.id || who), `<button class="ph-navr" data-act="phgo" data-arg="dm">✈${dms.length ? `<em>${dms.length}</em>` : ''}</button>`);
} else if (scr === 'post') {
const p = posts[at] || {}, likes = Number(p.likes) || 0, cms = p.comments || [];
inner = screen(`<div class="ig-post"><div class="ig-ph"><span class="ig-av sm" style="background:${bg}">${face}</span><span><b>${esc(ins.id || who)}</b>${p.place ? `<small>${esc(p.place)}</small>` : ''}</span><i>···</i></div>
          <div class="ig-photo" style="--pb:${bg}">${pic(p, 'post:' + at, true)}</div>
          <p class="ig-acts"><span>♡ 💬 ➤</span><span>🔖</span></p>
          <p class="ig-likes">${p.liked_by ? `<b>${esc(p.liked_by)}</b>님 외 <b>${fmt(Math.max(0, likes - 1))}명</b>이 좋아합니다` : `좋아요 ${fmt(likes)}개`}</p>
          <p class="ig-cap"><b>${esc(ins.id || who)}</b> ${esc(p.caption || '')}</p><p class="ig-date">${esc(p.ago || p.date || '')}</p>
          <div class="ig-cms"><p class="ig-cmh">댓글</p>${cms.map(c => `<div class="ig-cmrow${c.reply ? ' re' : ''}">${faceOf(c.from)}<div><p><b>${esc(c.from)}</b> <span>${esc(c.ago || '')}</span></p><p>${esc(c.text)}</p><small>${c.likes ? `좋아요 ${esc(String(c.likes))}개 · ` : ''}답글 달기</small></div><i>♡</i></div>`).join('')}</div>
          <div class="ig-add">${avatar(who)}<span>${esc(ins.id || who)}(으)로 댓글 달기...</span></div></div>`, '게시물');
} else if (scr === 'dm') {
inner = screen(`<div class="dm-tabs"><b>메시지</b><span>요청</span></div><div class="im-list">${dms.map((m, i) => { const last = (m.thread || []).slice(-1)[0] || {}, unread = !last.me;
return `<button data-act="phgo" data-arg="dmt:${i}">${faceOf(idFor(m.with))}<span><b>${esc(m.with)}</b><small${unread ? ' class="ur"' : ''}>${esc(last.me ? '회원님: ' + (last.text || '') : last.text || '')} · ${esc(last.time || '')}</small></span>${unread ? '<i class="dot"></i>' : '<em>📷</em>'}</button>`; }).join('') || '<p class="ph-empty">DM이 없어요</p>'}</div>`,
esc(ins.id || who));
} else if (scr === 'dmt') {
const m = dms[at] || {}, th = m.thread || [];
inner = `${bar}<div class="im-head dm"><button data-act="phback">‹</button><span class="im-hav row">${faceOf(idFor(m.with))}<span><b>${esc(m.with || '')}</b><small>${esc(m.active || '활동 중')}</small></span></span><span>📞</span></div>
          <div class="ph-body"><div class="im-thread">${bubbles(th, 'dm-b')}</div></div><div class="dm-input"><i>📷</i><span>메시지 보내기...</span><i>🎙</i></div>`;
} else if (scr === 'msg') {
inner = screen(`<div class="im-search">🔍 검색</div><div class="im-list">${msgs.map((m, i) => { const last = (m.thread || []).slice(-1)[0] || {}, unread = !last.me;
return `<button data-act="phgo" data-arg="thread:${i}">${unread ? '<i class="dot im"></i>' : ''}${m.group ? '<span class="av ph-anon">👥</span>' : avatar(canon(m.with) || m.with)}<span><b>${esc(m.saved || m.with)}</b><small>${esc(last.text || '')}</small></span><em>${esc(m.day && m.day !== '오늘' ? m.day : last.time || '')} ›</em></button>`; }).join('') || '<p class="ph-empty">대화가 없어요</p>'}</div>`, '메시지');
} else if (scr === 'thread') {
const m = msgs[at] || {}, th = m.thread || [];
inner = `${bar}<div class="im-head"><button data-act="phback">‹</button><span class="im-hav">${m.group ? '<span class="av ph-anon">👥</span>' : avatar(canon(m.with) || m.with)}<small>${esc(m.saved || m.with || '')}${m.group && (m.members || []).length ? ` (${m.members.length + 1})` : ''} ›</small></span><span></span></div>
          <div class="ph-body"><div class="im-thread"><p class="im-time"><b>${esc(m.day || '오늘')}</b> ${esc(th[0]?.time || '')}</p>${bubbles(th, 'im-b')}</div></div>
          <div class="im-input"><i>＋</i><span>iMessage</span><i>🎙</i></div>`;
} else if (scr === 'album') {
inner = screen(album.length ? `<p class="al-head">최근 항목 <small>${album.length}장</small></p><div class="al-grid">${album.map((p, i) => `<button data-act="phgo" data-arg="photo:${i}" style="--pb:${AV[i % AV.length][0]}">${pic(p, 'album:' + i, false)}</button>`).join('')}</div>`
: '<p class="ph-empty">사진이 없어요</p>', '사진');
} else if (scr === 'photo') {
const p = album[at] || {};
inner = screen(`<div class="al-view"><div class="ig-photo" style="--pb:${bg}">${pic(p, 'album:' + at, true)}</div><p class="ig-date" style="text-align:center">${esc(p.date || '')}</p></div>`, esc(p.date || '사진'));
} else if (scr === 'market') {
inner = screen(`<div class="mk-me">${avatar(who)}<span><b>${esc(mk.nick || who)}</b><small>매너온도 <em>${esc(mk.temp || '36.5')}°C</em> 😊</small></span></div>
          ${items.length ? `<div class="mk-list">${items.map((x, i) => `<button class="mk-item" data-act="phgo" data-arg="item:${i}"><span class="mk-th">${pic(x, 'market:' + i, false)}</span><span class="mk-tx"><b>${esc(x.title)}</b>
            <small>${esc(x.place || '동네')} · ${esc(x.ago || '방금 전')}</small><span>${x.status && x.status !== '판매중' ? `<em class="mk-st${x.status === '거래완료' ? ' done' : ''}">${esc(x.status)}</em> ` : ''}<strong>${esc(x.price || '')}</strong></span>
            <span class="mk-meta">💬 ${esc(String(x.chats ?? 0))} ♡ ${esc(String(x.likes ?? 0))}</span></span></button>`).join('')}</div>`
: '<p class="ph-empty">판매 중인 물건이 없어요<br><small>이 인물은 중고거래를 안 할 것 같대요</small></p>'}`, '나의 당근');
} else if (scr === 'item') {
const x = items[at] || {};
inner = screen(`<div class="mk-photo">${pic(x, 'market:' + at, true)}</div>
          <div class="mk-seller">${avatar(who)}<span><b>${esc(mk.nick || who)}</b><small>${esc(x.place || '동네')}</small></span><em>${esc(mk.temp || '36.5')}°C</em></div>
          <div class="mk-body"><h4>${x.status && x.status !== '판매중' ? `<em class="mk-st${x.status === '거래완료' ? ' done' : ''}">${esc(x.status)}</em> ` : ''}${esc(x.title || '')}</h4><small>${esc(x.ago || '')}</small><p>${esc(x.desc || '')}</p>
          <small>채팅 ${esc(String(x.chats ?? 0))} · 관심 ${esc(String(x.likes ?? 0))} · 조회 ${esc(String(x.views ?? 0))}</small></div>
          ${(x.talk || []).length ? `<div class="mk-talk"><p class="mk-th2">💬 채팅</p>${(x.talk || []).map(t => `<p class="mk-b ${t.me ? 'me' : 'them'}">${t.me ? '' : `<small>${esc(t.from || '구매자')}</small>`}${esc(t.text)}<i>${esc(t.time || '')}</i></p>`).join('')}</div>` : ''}
          <div class="mk-bar"><span>♡</span><b>${esc(x.price || '')}</b><span class="mk-go">채팅하기</span></div>`, '', '', true);
} else if (scr === 'bank' && bank) {
inner = screen(`<div class="bk-top" style="background:${bg}"><small>${esc(bank.bank || '은행')}</small><p>${esc(bank.account || '입출금 통장')}</p><b>${esc(bank.balance || '0원')}</b>${bank.month ? `<p class="bk-m">이번 달 ${esc(bank.month)} 썼어요</p>` : ''}<div class="bk-btns"><span>송금</span><span>내역</span></div></div>
          ${bank.savings ? `<div class="bk-card"><small>적금·투자</small><p>${esc(bank.savings)}</p></div>` : ''}
          ${bank.spend ? `<div class="bk-card"><small>소비 습관</small><p>${esc(bank.spend)}</p></div>` : ''}${(bank.loans || []).length ? `<p class="bk-h">대출·카드</p>${bank.loans.map(l => `<div class="bk-tx"><span><b>${esc(l.name || '')}</b><small>${esc(l.note || '')}</small></span><em>${esc(l.left || '')}</em></div>`).join('')}` : ''}<p class="bk-h">최근 거래</p>${(bank.tx || []).map(t => { const plus = /^\s*\+/.test(t.amount || ''); return `<div class="bk-tx"><span><b>${esc(t.title || '')}</b><small>${esc(t.date || '')}${t.memo ? ` · ${esc(t.memo)}` : ''}</small></span><em class="${plus ? 'in' : ''}">${esc(t.amount || '')}</em></div>`; }).join('')}`, esc(bank.bank || '은행'));
} else if (scr === 'sys') {
const s = SYS_APPS.find(x => x.key === arg) || SYS_APPS[0], list = d[s.key] || [];
inner = screen(`<div style="--xc:${s.color}"><p class="xa-h">${s.title}</p>${list.map(x => { const r = s.row(x); return `<div class="sy-row"><b>${esc(r[0])}</b>${r[1] ? `<small>${esc(r[1])}</small>` : ''}${r[2] ? `<em class="${r[3] || ''}">${esc(r[2])}</em>` : ''}</div>`; }).join('') || '<p class="ph-empty">비어 있어요</p>'}</div>`, s.label, '', true);
} else if (scr === 'xapp') {
const x = (d.apps || [])[at] || {};
inner = screen(`<p class="xa-h" style="--xc:${esc(x.color || '#5856D6')}">${esc(x.title || x.name || '')}</p>${phView(x) || (x.rows || []).map(r => `<div class="bk-tx"><span><b>${esc(r.title || '')}</b><small>${esc(r.sub || '')}</small></span><em>${esc(r.right || '')}</em></div>`).join('') || '<p class="ph-empty">비어 있어요</p>'}`, esc(x.name || ''), '', true);
} else if (scr === 'secret') {
inner = nav.phUnlock === who
? screen(`<p class="nt-big">🔒 잠긴 메모</p><div class="nt-list">${secret.map((x, i) => `<button data-act="phgo" data-arg="snote:${i}"><b>${esc(x.title)}</b><small>${esc(x.date || '')}</small></button>`).join('') || '<p class="ph-empty">잠긴 메모가 없어요</p>'}</div>`, '', '', true)
: `${bar}<div class="ph-lockme"><span>🔒</span><b>이 메모는 잠겨 있어요</b><button data-act="phunlock" data-arg="${esc(who)}">Face ID로 보기</button><button class="sub" data-act="phback">돌아가기</button></div>`;
} else if (scr === 'snote') {
const x = secret[at] || {};
inner = screen(`<div class="nt-view"><small>${esc(x.date || '')} · 🔒</small><h4>${esc(x.title || '')}</h4>${String(x.body || '').split('\n').map(l => `<p>${esc(l) || '&nbsp;'}</p>`).join('')}</div>`, '', '<span class="nt-done">완료</span>', true);
} else if (scr === 'memo') {
const row = ([x, i]) => `<button data-act="phgo" data-arg="note:${i}"><b>${esc(x.title || String(x.body || '').split('\n')[0].slice(0, 20) || '새로운 메모')}</b><small>${esc(x.date || '')}  <span>${esc(String(x.body || '').replace(/- \[[ xX]\] /g, '').replace(/\s+/g, ' ').slice(0, 26))}</span></small></button>`;
const all = memo.map((x, i) => [x, i]), groups = [];
const pinned = all.filter(([x]) => x.pinned);
if (pinned.length) groups.push(['📌 고정됨', pinned]);
const folders = [...new Set(all.filter(([x]) => !x.pinned).map(([x]) => String(x.folder || '').trim() || '메모'))];
folders.sort((a, b) => (a === '메모') - (b === '메모'));
folders.forEach(f => groups.push([f === '메모' ? '메모' : '📁 ' + f, all.filter(([x]) => !x.pinned && (String(x.folder || '').trim() || '메모') === f)]));
inner = screen(`<p class="nt-big">메모</p><div class="im-search">🔍 검색</div>${groups.map(([name, list]) => `<p class="nt-sec">${esc(name)}</p><div class="nt-list">${list.map(row).join('')}</div>`).join('')}
          ${secret.length ? `<p class="nt-sec">폴더</p><div class="nt-list"><button data-act="phgo" data-arg="secret"><b>🔒 잠긴 메모</b><small>${secret.length}개</small></button></div>` : ''}
          <p class="nt-count">메모 ${memo.length}개</p>`, '', '', true);
} else if (scr === 'note') {
const x = memo[at] || {};
const body = String(x.body || '').split('\n').map(l => { const c = l.match(/^\s*-\s*\[([ xX])\]\s*(.*)$/); return c ? `<p class="nt-chk${c[1] !== ' ' ? ' on' : ''}"><i>${c[1] !== ' ' ? '✓' : ''}</i>${esc(c[2])}</p>` : `<p>${esc(l) || '&nbsp;'}</p>`; }).join('');
inner = screen(`<div class="nt-view"><small>${esc(x.date || '')}</small><h4>${esc(x.title || '')}</h4>${body}</div>`, '', '<span class="nt-done">완료</span>', true);
}
}
const foot = rec ? `<p class="muted" style="text-align:center;margin:10px 0 0">${rec.turns}턴 시점에 만든 폰${rec.from ? ` · ${rec.from}~${rec.to}턴 대화 참고` : ''} · <button class="linkbtn" data-act="devimg" data-arg="phone">이미지로 저장</button> · <button class="linkbtn" data-act="phmake" data-arg="${esc(who)}"${busyNow ? ' disabled' : ''}>다시 만들기</button>${turnEnd() > recUpto(rec) ? ` · <button class="linkbtn" data-act="phupd" data-arg="${esc(who)}"${busyNow ? ' disabled' : ''}>새 이야기 반영 (${recUpto(rec) + 1}~${turnEnd()}턴)</button>` : ''}</p>` : '';
return devSeg() + genCard() + picker + `<div class="iphone"><i class="ph-island"></i><div class="ph-screen">${inner}</div><i class="ph-homebar" data-act="phhome"></i></div>` + foot
+ (nav.bdRange && nav.rgKind === 'phone' && nav.rgWho === who ? rangeSheet(rec ? '다시 만들기' : '만들기') : '') + npcSheet() + devImgSheet();
};
const ETC_LANG = '\n- 언어: 외국어로 말하는 인물이 쓴 글은 그 언어로 쓰고 한국어 번역을 괄호로 붙인다. 번역 붙이는 방식은 글의 종류에 따라 둘로 나뉜다.\n  ① 대사·채팅·메시지·댓글·토론·검색어처럼 짧게 끊어지는 말: 한 줄마다 바로 뒤에 괄호 번역을 붙인다. 크랙 채팅방 대사와 똑같은 꼴이다.\n     꼴: 원문 (번역)   —  맞는 예: Hi (안녕)  /  I missed you (보고 싶었어)  /  Don\u2019t go (가지 마)\n     틀린 예(절대 이렇게 쓰지 않는다): Hi 안녕  /  Hi, 안녕!  /  Hi - 안녕  /  "Hi" "안녕"  /  번역만 쓰기  /  원문만 쓰기\n  ② 메모·일기·편지·메모장·문서·초안처럼 여러 줄로 이어지는 글: 줄마다 번역을 달지 않는다. 원문을 여러 줄 그대로 끝까지 쓰고, 맨 마지막 줄에 괄호를 한 번만 열어 그 글 전체의 한국어 번역을 한 덩어리로 넣는다.\n     꼴: 원문 첫 줄 / 원문 둘째 줄 / … / (전체 번역)\n     틀린 예: 원문 줄마다 괄호를 붙이기  /  번역을 맨 위나 중간에 두기  /  번역만 쓰기  /  원문만 쓰기\n     체크리스트(- [ ] 항목)도 항목마다 번역을 달지 않고, 목록이 끝난 뒤 마지막 줄에 한 번만 번역한다.\n- 한국어 글자 뒤에 영어를 괄호로 붙이는 꼴(한글(English))은 어디서도 절대 쓰지 않는다. 괄호는 언제나 영어 원문 뒤에 한국어 번역 한 방향뿐이고, 한국어로 말하는 사람의 글에는 영어 괄호를 붙이지 않는다. 이름·장소·용어도 한국어(영어)로 병기하지 않는다.\n- 번역 말투: 번역은 그 인물이 한국어로 말했다면 할 법한 구어체로 쓴다. 영어 문장 구조를 그대로 옮긴 번역투(~하는 것을 원해, ~라고 생각해요 남발, 불필요한 주어·대명사 \"그는/그녀는/당신은\", ~에 의해)는 쓰지 않는다. 그 인물의 나이·성격·말버릇과 이 이야기의 세계관·시대·장르 분위기, 그리고 말을 거는 상대와의 관계(노트에 적힌 호칭·존댓말/반말)에 맞는 말로 쓴다. 현대 톡 말투를 어울리지 않는 세계에 그대로 끼우지 않는다.\n- 괄호 번역이 하나도 없으면 틀린 것이다(한 줄짜리 말은 줄마다, 여러 줄 글은 맨 끝에 한 번). 한국어로 말하는 인물은 한국어로만 쓰고 괄호를 붙이지 않는다. 짧은 감탄·이모지·숫자·아이디·앱 이름·고유명사는 번역하지 않는다. 그 인물이 어느 언어로 어떤 말투로 쓸지는 노트에 적힌 성격·말버릇·국적에서 유추한다.\n- 로그에 있던 대사를 가져올 때는 크랙에 적힌 「Hi (안녕)」을 괄호까지 통째로 복사한다(괄호를 떼거나 번역을 새로 만들지 않는다). 위 꼴로 직접 지어 쓰는 것은 로그에 없는 새 글·댓글·메시지일 때만이다.';
const ETC_KO = '\n- 언어: 이 사이트는 한국어 사이트다. 모든 글·댓글·본문·제목은 한국어로만 쓰고, 영어 원문+괄호 번역 꼴도, 한글 뒤에 영어를 괄호로 병기하는 꼴(한글(English))도 쓰지 않는다. 외국어 인물의 말을 옮길 때도 한국어로 옮겨 적는다(한국 커뮤 사람들이 흔히 섞는 영어 단어 한두 개 정도는 괜찮다).';
const MEMO_KINDS = ['일기 한 토막', '보낼까 하다 안 보낸 문자 초안', '누군가의 취향·생일·알레르기 기록', '업무·수업·작전 메모', '돈·물건 숫자 계산',
'레시피', '운동·식단 기록', '시·가사·문장 조각', '꿈 기록', '욕 참는 메모', '사고 싶은 것 목록', '책·영화·노래 목록', '단어 하나나 날짜만 적은 메모',
'주소·전화번호·비밀번호 힌트', '혼잣말', '사과문·고백 연습', '누군가에게 하고 싶은 말 정리', '버킷리스트', '오늘 있었던 일 한 줄', '참은 것·못 한 말',
'몰래 적어 둔 관찰 기록', '규칙·다짐 목록', '병원·약 기록', '여행·장소 메모', '창피한 실수 기록', '이름 짓기·별명 후보', '선물 아이디어'];
const pickN = (a, n) => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).slice(0, n).map(x => x[1]);
const APP_KINDS = ['운세·사주·타로·궁합 앱(누구와 궁합을 봤는지)', '배달 주문 내역(새벽 주문·늘 시키는 것)', '쇼핑 장바구니·찜(담아만 둔 것·남몰래 산 것)', '익명 커뮤니티·고민 게시판에 몰래 쓴 글', '지우지 못한 소개팅·만남 앱', '차단 목록·숨긴 친구', '숙박·호텔 예약 내역', '택시·대리 이용 내역(새벽 행선지)', '위치 공유 앱(누구 위치를 보는지)',
'술·담배·금주 기록', '도박·복권·주식·코인 내역', '알람 목록(알람 이름에 속마음)', '지도 즐겨찾기·최근 간 곳', '녹음 파일 목록', '최근 삭제한 항목', '숨긴 사진첩(제목·설명만)', '몰래 하는 덕질·팬 계정', '성인 웹툰·소설 보관함·결제 내역(성인 인물만)'];
const APP_ADULT = '성인 영상 앱의 시청 기록·찜·검색어(성인 인물만 · 노트에 드러난 이 인물의 취향대로 · 제목·태그·검색어는 순화하지 않고 그대로)';
const phoneRoll = () => ['\n[이번 폰 주사위 — 방향만, 개수는 이 인물답게]',
`- 기본 앱 말고 이 인물만 깔아 둘 법한 앱(apps): ${dice([2, 3, 3, 4, 4, 5])}개 — 이 인물이 실제로 썼을 법한 앱 중에서 자극적인 것으로(무난한 앱 말고 열어 보면 이 인물의 취향·욕망·찌질함·숨긴 면이 드러나는 앱), 다른 인물과 겹치지 않게. 이번 폰엔 이런 것도 깔려 있을 수 있다: ${[...(Math.random() < .7 ? [APP_ADULT] : []), ...pickN(APP_KINDS, dice([2, 3, 3, 4]))].join(' · ')} (어울리면 이 인물·세계관에 맞게 바꿔 쓰고, 안 어울리면 다른 걸로)`,
`- 메모: ${dice([4, 5, 6, 6, 7, 8, 10])}개쯤 — 한 줄짜리 대충 쓴 메모부터 긴 글까지.${(kinds => kinds.length ? ` 이번 메모장엔 이런 것도 섞여 있을 수 있다: ${kinds.join(' · ')} (어울리면 이 인물에 맞게 바꿔 쓰고, 안 어울리면 다른 걸로). 나머지는 목록에 없는, 이 인물만 쓸 법한 메모로.` : ' 종류는 전부 이 인물만 쓸 법한 것으로 자유롭게.')(pickN(MEMO_KINDS, dice([0, 1, 2, 2, 3, 3])))}`,
`- 인스타를 한다면 게시물: ${dice([3, 4, 5, 6, 6, 8, 9])}개쯤(은둔형이면 이보다 적게, 인기인이면 더)`,
`- 당근을 한다면 글: ${dice([2, 3, 3, 4, 5, 6])}개쯤 — 판매중·예약중·거래완료가 섞이게(한 줄짜리 대충 쓴 글부터 사연 긴 글까지 · 왜 파는지에 이 인물 사정이 새어 나오게)`,
`- 이 인물의 폰 사용량: ${dice(['필요한 것만 쓰는 편', '보통', '많이 씀', '폰 중독'])}`,
`- 이 폰에서 제일 털어 볼 맛 나는 곳: ${dice(['메시지', '메모', '비밀 메모', '검색 기록', '은행·카드 내역', '사진첩', '이 인물만 쓸 법한 앱', '통화 기록', '일정'])} — 이 인물의 집착·찌질함·웃긴 구석·숨긴 면이 여기에 몰려 있게`].join('\n');
const etcRoll = lite => ['\n[이번 회차 주사위 — 만들 때마다 바뀌는 값. 위 지침에 적힌 개수·비율과 어긋나면 이 줄을 따른다]',
`- 이모지·텍스트 이모티콘이 붙는 줄의 비율: ${dice(['거의 없음(화면 전체에서 한두 줄만)', '거의 없음(화면 전체에서 한두 줄만)', '열 줄에 한 줄쯤', '넷에 하나쯤', '셋에 하나쯤', '절반쯤'])}. 나머지 줄은 이모지 없이 쓴다`,
`- 이모지를 몰아 쓰는 사람(한 줄에 두 개 이상): ${dice([0, 0, 0, 1, 1, 2])}명`,
`- 노트 인물(NPC)이 몰래 끼어드는 글·댓글·토론·채팅: 화면 전체에서 ${dice([0, 0, 0, 0, 1, 1, 2])}개`,
...lite ? [] : [`- 소문·루머의 세기: ${dice(['없음(소문 글 없이 잡담·정보·일상 위주)', '없음(소문 글 없이 잡담·정보·일상 위주)', '조용함(소문 글 하나쯤)', '보통', '시끄러움', '커뮤니티가 뒤집힘'])}`,
`- 터무니없는 거짓 루머: ${dice([0, 0, 0, 1])}개`,
`- 씨앗 ${Math.random().toString(36).slice(2, 8)} — 씨앗이 다르면 글감·말투·화제도 달라야 한다. 지난번에 썼을 법한 소재는 피한다`]].join('\n');
const DEVICES = [['phone', '📱 폰'], ['gc', '💬 단톡방'], ['pc', '💻 컴퓨터'], ['board', '🗨 커뮤니티'], ['news', '📰 뉴스'], ['wiki', '📚 위키'], ['live', '📺 실시간톡'], ['if', '💭 속마음'], ['talk', '🎤 토크쇼'], ['rv', '💞 리뷰'], ['lot', '🎟 복권방']];
const nameAdder = () => '';
const addBtn = () => `<button data-act="npcrange" aria-pressed="false" title="고른 턴의 대화에서 인물 불러오기"${busyNow ? ' disabled' : ''}><span class="av ph-anon">+</span><small>더 찾기</small></button>`;
const npcSheet = () => nav.bdRange && nav.rgKind === 'npc' ? rangeSheet('인물 찾기') : '';
const recUpto = rec => rec ? (rec.upto || rec.to || rec.turns || 0) : 0;
const updateAsk = (rec, kind) => `\n\n[이번엔 '새 이야기 반영' — 처음부터 새로 만들지 말 것]\n- 아래 [기존 ${kind}]을 그대로 바탕으로 한다. 기존 항목(메시지·메모·기록 등)은 이미 저장돼 있으니 다시 쓰지 않는다.\n- 맨 아래 [새로 나온 대화]에서 이 인물이 새로 겪고 느낀 일만 새 항목으로 쓴다. 잔고·상태·프로필처럼 바뀐 값은 그 값만 쓴다.\n- 출력은 처음 만들 때와 같은 모양의 JSON 하나에 새 것·바뀐 값만 담는다. 기존 대화방·게시물에 새 말·댓글이 생기면 그 방(with)·게시물을 그대로 쓰고 안에는 새 것만. 안 바뀐 칸은 뺀다.\n\n[기존 ${kind}]\n${JSON.stringify(rec.data).slice(0, 40000)}`;
const etcLog = async (chatId, from, to, hint) => snapshot?.note
? `[기억 노트]\n${dropProofLines(noteMemory())}${await rangeLogText(chatId, from, to, hint)}`
: (await rangeLogText(chatId, from || Math.max(1, freshTurns() - 29), to || freshTurns(), '기억 노트가 없어 대화 원문으로 대신함. 인물·관계는 여기서 읽을 것. ' + hint, 120000)).trim();
const devSeg = () => `<div class="seg devseg">${DEVICES.map(([k, l]) => `<button data-act="dev" data-arg="${k}" aria-pressed="${(nav.dev || 'phone') === k}">${l}</button>`).join('')}</div>`;
const PC_PROMPT = unveil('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');
const PC_FUN = {
bot: ['몰래 물어본 것', '🤖', 'chat', '남에게 못 물을 것을 묻고 우기고 말 돌리기. 답하는 쪽은 눈치 없이 정확하거나 무덤덤함'],
ars: ['고객센터 상담', '🎧', 'chat', '상담원과 사소한 일로 끝까지 실랑이하다 속사정이 새어 나옴'],
game: ['게임 채팅', '🎮', 'chat', '아무도 모르는 별명으로 게임에서 만난 낯선 사람과 나눈 말. 이름을 숨겨서 평소보다 조금 솔직함'],
self: ['나와의 채팅', '🪞', 'chat', '자기 자신에게 보내고 자기가 대답함. me:false는 다른 때의 자기(아침의 나·취한 나 등)'],
trans: ['번역기 기록', '🈯', 'chat', '번역하거나 다듬어 달라고 넣은 말과 나온 말. 넣을수록 본심이 길어짐'],
edits: ['지웠다 쓴 글', '📝', 'steps', '진심에서 시작해 고칠수록 멀쩡해지거나 엉뚱해지는 3~6단계'],
nick: ['이름 바꾼 기록', '🏷️', 'steps', '별명·저장 이름·상태 글을 바꿔 온 순서. 그때그때 무슨 일이 있었는지 보임'],
draft: ['고쳐 쓴 핑계', '🫠', 'steps', '핑계를 점점 그럴듯하게(또는 점점 말도 안 되게) 고쳐 감'],
takes: ['연습 녹음', '🎙️', 'takes', '해야 할 말을 혼자 연습하다 꼬임'],
sleep: ['잠꼬대 녹음', '😴', 'takes', '수면 기록 프로그램이 잡은 잠꼬대와 소리. 깨어 있을 땐 안 하는 말'],
mic: ['켜진 줄 몰랐던 마이크', '🔴', 'takes', '꺼진 줄 알고 혼자 한 말·콧노래·투덜거림'],
sheet: ['혼자 만든 표', '📊', 'table', '진지하게 만들었지만 남이 보면 우스운 관찰·계산·대책'],
rank: ['순위표', '🏆', 'table', '아무도 안 시켰는데 매긴 순위와 엄격한 심사평'],
bill: ['정산서', '🧾', 'table', '마음·신세·빚진 것까지 돈이나 점수로 따진 정산'],
plan: ['작전 계획', '🗺️', 'table', '별것 아닌 일을 큰 작전처럼 짠 시간표와 변수 대비'],
test: ['심리테스트', '🔮', 'qa', '자기 얘기가 아닌 척 고른 답과 받아들이지 못하는 결과'],
survey: ['설문·후기 응답', '📋', 'qa', '평범한 설문에 지나치게 솔직하거나 길게 답함'],
exam: ['혼자 낸 시험', '💯', 'qa', '누군가(또는 자기)에 대해 문제를 내고 스스로 풀고 채점함'],
review: ['남긴 리뷰', '⭐', 'note', '가게·물건에 별점과 함께 남긴 글. 물건 얘기로 시작해 딴 얘기로 샘'],
pact: ['각서·계약서', '📜', 'note', '혼자 쓴 조항. 빠져나갈 구멍이나 뒤끝이 있음'],
novel: ['몰래 쓴 소설', '📖', 'note', '이름만 바꾼 자기 얘기. 주인공만 지나치게 멋짐'],
watchlog: ['관찰 일지', '🔭', 'note', '사람·동물·이웃·냉장고 등을 학자처럼 관찰'],
qna: ['익명 질문글', '🙋', 'note', '친구 얘기라며 올린 글과 밑에 달린 댓글(댓글도 body 안에)'],
apology: ['안 낸 반성문', '🙇', 'note', '반성으로 시작해 남 탓이나 자랑으로 끝남'],
alarm: ['알람 이름', '⏰', 'rows', '알람마다 자기에게 붙인 말. 시간이 갈수록 다급하거나 포기함'],
playlist: ['재생목록', '🎵', 'rows', '가상의 노래 제목만 이어 읽어도 무슨 일이 있었는지 보임'],
calc: ['계산기 기록', '🧮', 'rows', '계산식과 옆에 적은 말. 쓸데없이 진지한 계산'],
route: ['길찾기 기록', '📍', 'rows', '우연인 척 지나가려던 길, 돌아간 길, 문 앞까지 갔다 온 길'],
cam: ['홈캠 알림', '📹', 'rows', '움직임 감지 시각과 찍힌 장면. 혼자 있을 때의 행동'],
pw: ['비밀번호 바꾼 기록', '🗝️', 'rows', '거절당한 비밀번호와 이유. 비밀번호에 속마음이 드러남'],
fortune: ['운세 뽑기', '🥠', 'rows', '마음에 드는 게 나올 때까지 다시 뽑은 기록'],
todo: ['할 일 목록', '✅', 'rows', '한 일·미룬 일·일부러 지운 일. 목록 밖의 일을 몰래 끼워 넣음'],
auction: ['입찰 전쟁', '🔨', 'rows', '쓸데없는 물건을 두고 낯선 사람과 벌인 입찰과 중얼거림'],
autofix: ['자동고침 사전', '🔤', 'rows', '등록해 둔 말 → 바뀌는 말. 직업·말버릇·자주 틀리는 것이 보임'],
spam: ['스팸 규칙', '🚫', 'rows', '걸러 내기로 정한 말·사람·물건과 까닭, 예외로 둔 것'],
blocked: ['차단된 페이지', '⛔', 'rows', '회사·학교·가족이 막아 둔 곳에 들어가려던 기록과 차단 까닭, 돌아가려던 꾀'],
slide: ['발표 자료', '🖥️', 'slides', '남을 설득하려고 만든 진지한 발표 슬라이드, 주제가 엉뚱함'],
poster: ['만들다 만 포스터', '🖼️', 'poster', '현상수배·초대장·실종 전단·공연 포스터·모집 공고·분실물 중 이 인물이 만들 법한 것. 진지한데 내용이 사소함'],
week: ['주간 시간표', '🗓️', 'timetable', '한 주를 칸으로 짠 시간표. 칸 이름에 속마음이 섞임'],
chart: ['엑셀 차트', '📉', 'chart', '돈·시간·마음을 숫자로 나눈 막대 차트. 항목 이름이 웃김'],
kanban: ['할 일 보드', '📌', 'kanban', '작은 일을 프로젝트처럼 할 일·하는 중·끝으로 나눈 보드'],
meet: ['화상회의', '🎥', 'meet', '화상회의 화면과 채팅창. 누가 음소거·카메라 끔인지 보이고 회의 주제는 사소함'],
report: ['결재 보고서', '🗂️', 'report', '윗사람에게 올린 보고서와 결재 칸. 도장 대신 반려가 찍히기도 함'],
org: ['조직도', '🧑‍💼', 'org', '주변 사람들을 회사처럼 나눈 조직도. 직책 이름에 본심이 보임'],
gantt: ['일정표', '📆', 'gantt', '이번 주 일을 막대로 그린 일정표. 미룬 일은 막대가 밀림'],
idcard: ['신분증', '🪪', 'idcard', '이 사람이 들고 다닐 신분증·명함·출입증 같은 것 한 장. 맨 밑 메모에 사연'],
postpone: ['미룬 업데이트', '🔄', 'rows', '알림을 미룬 시각과 그때 하고 있던 일, 고른 버튼'],
pulse: ['심박수 기록', '💓', 'rows', '시각·심박수·그때 있었던 일. 본인이 적은 까닭은 딴소리'],
cowork: ['문서 댓글', '🗒️', 'chat', '같이 쓰는 문서에서 글자 하나·칸 하나를 두고 동료와 벌인 댓글'],
voice: ['음성비서 기록', '🔈', 'chat', '시킨 일과 알아들은 일이 어긋남. 대답은 짧고 기계적임'],
trade: ['중고거래', '🥕', 'chat', '팔거나 사면서 값·설명·만날 곳을 두고 낯선 사람과 벌인 실랑이'],
stock: ['모의투자', '📈', 'table', '사람·물건·일을 종목처럼 사고판 기록과 수익률, 매매 까닭'],
wikiwar: ['백과 편집 기록', '📚', 'steps', '한 문장을 두고 남과 고치고 되돌린 순서. 편집 이유까지'],
avatar: ['캐릭터 꾸미기', '🕹️', 'qa', '게임 캐릭터를 만들며 고른 것과 까닭. result는 완성된 모습'],
};
const PC_SHAPE = { chat: '{"title":"","app":"어디서(가상)","time":"","thread":[{"me":true,"text":""},{"me":false,"text":""}]}', steps: '{"title":"","to":"보내려던 곳(있으면)","time":"","steps":["먼저 쓴 것","바꾼 것"],"final":"끝에 남은 것(안 보냈거나 없으면 빈칸)"}',
takes: '{"title":"","time":"","takes":["한 번에 녹음된 말(끊긴 곳·딴소리까지)"],"after":"그 뒤 어떻게 했는지"}', table: '{"title":"","cols":"칸|칸|칸","rows":["값|값|값"],"note":"맨 밑에 적은 한 줄"}(줄마다 칸 수를 cols와 같게)',
qa: '{"title":"","time":"","qa":[{"q":"","a":"","note":"망설인 흔적(있으면)"}],"result":"","after":"결과를 보고 한 짓"}', note: '{"title":"","time":"","body":"여러 줄","note":"덧붙은 한 줄(있으면)"}', rows: '{"title":"","items":["시각이나 순서 · 내용"],"note":"끝에 적은 한 줄(있으면)"}',
slides: '{"title":"","theme":"밝음|차분함|어두움|귀여움","slides":[{"head":"제목","sub":"작은 글(있으면)","big":"크게 보일 숫자·한 낱말(있으면)","points":["한 줄"]}],"note":""}(3~5장)',
poster: '{"title":"파일 이름","poster":{"kind":"현상수배|초대장|실종 전단|공연|모집|분실물","head":"큰 글자","emoji":"이모지 하나","lines":["한 줄"],"big":"현상금·날짜 등 크게","small":"맨 밑 작은 글씨","stamp":"도장 글(있으면)"}}',
timetable: '{"title":"","timetable":{"days":"월|화|수|목|금","slots":[{"time":"09","cells":"칸|칸|칸|칸|칸(빈 칸은 비움)"}]},"note":""}(3~5줄)',
chart: '{"title":"","chart":{"sub":"목표·기간 한 줄","unit":"%","bars":[{"label":"","value":40}]},"note":""}(막대 3~6개)',
kanban: '{"title":"","board":{"todo":[""],"doing":[""],"done":[""]},"note":""}(칸마다 1~4개)',
meet: '{"title":"회의 이름","time":"00:47:12","meet":{"people":[{"name":"","emoji":"","state":"말하는 중|음소거|카메라 끔|(비움)"}],"chat":["이름: 말"]}}(2~6명 · 채팅 1~4줄)',
report: '{"title":"파일 이름","report":{"head":"보고서 제목","sign":[{"role":"담당","name":"","ok":true}],"fields":["항목|내용"],"verdict":"승인|반려|보류(있으면)"}}',
org: '{"title":"","org":{"top":{"name":"","emoji":"","role":""},"members":[{"name":"","emoji":"","role":""}]},"note":""}(2~6명)',
gantt: '{"title":"","gantt":{"days":"월|화|수|목|금|토|일","tasks":[{"name":"","from":1,"to":3}],"today":4},"note":""}(일 3~6개 · from·to·today는 1부터 센 칸 번호)',
idcard: '{"title":"파일 이름","card":{"org":"소속","emoji":"","name":"","role":"직책","no":"번호","memo":"맨 밑 메모"}}' };
const PC_VIS = ['slides', 'poster', 'timetable', 'chart', 'kanban', 'meet', 'report', 'org', 'gantt', 'idcard'];
function pcVis(x) { const A = v => Array.isArray(v) ? v : [], S = v => esc(String(v ?? '').trim()), cells = r => Array.isArray(r) ? r : String(r ?? '').split('|'), F = (n, v) => { const k = String(n || '').trim(), m = k && (ANIM.get(k) || PROF.get(k)?.emoji); return m ? S(m) : E(v) || '🙂'; }, E = v => { const t = String(v || '').trim(); let g = ''; try { g = [...new Intl.Segmenter().segment(t)][0]?.segment || ''; } catch (_) { g = [...t].slice(0, 2).join(''); } return /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(g) ? S(g) : ''; };  let h = '';
if (A(x.slides).length) { const th = { '밝음': 'b', '차분함': 'c', '어두움': 'd', '귀여움': 'k' }[String(x.theme || '').trim()] || 'c'; h += `<div class="pc-sl t-${th}">${A(x.slides).slice(0, 8).map((p, i) => { p = p && typeof p === 'object' ? p : { head: p }; return `<section><small>${i + 1} / ${A(x.slides).length}</small>${p.big ? `<em>${S(p.big)}</em>` : ''}<h4>${S(p.head)}</h4>${p.sub ? `<p>${S(p.sub)}</p>` : ''}${A(p.points).length ? `<ul>${A(p.points).map(t => `<li>${S(t)}</li>`).join('')}</ul>` : ''}</section>`; }).join('')}</div>`; }
const P = x.poster; if (P && typeof P === 'object') h += `<div class="pc-po ${[[/초대/, 't-i'], [/실종|찾습/, 't-m'], [/공연|콘서트|라이브|전시|축제/, 't-g'], [/모집|구인|공고|구함/, 't-r'], [/분실|잃어/, 't-l']].find(([r]) => r.test(String(P.kind || '')))?.[1] || ''}"><small>${S(P.kind)}</small><h4>${S(P.head)}</h4>${P.emoji ? `<span class="pc-po-ph">${E(P.emoji)}</span>` : ''}${P.stamp ? `<b class="pc-po-st">${S(P.stamp)}</b>` : ''}${A(P.lines).map(t => `<p>${S(t)}</p>`).join('')}${P.big ? `<strong>${S(P.big)}</strong>` : ''}${P.small ? `<p class="pc-po-sm">${S(P.small)}</p>` : ''}</div>`;
const T = x.timetable; if (T && typeof T === 'object') { const dy = cells(T.days).map(t => String(t).trim()).filter(Boolean).slice(0, 7); h += `<div class="pc-tt" style="--n:${dy.length || 5}"><span></span>${dy.map(t => `<b>${S(t)}</b>`).join('')}${A(T.slots).slice(0, 8).map(r => { const c = cells(r?.cells); return `<i>${S(r?.time)}</i>` + dy.map((_, j) => { const t = String(c[j] ?? '').trim(); return t ? `<span class="c${parseInt(fxH(t), 36) % 5}">${S(t)}</span>` : '<span></span>'; }).join(''); }).join('')}</div>`; }
const C = x.chart; if (C && typeof C === 'object') { const bs = A(C.bars).filter(b => b && typeof b === 'object').slice(0, 8), mx = Math.max(1, ...bs.map(b => Math.abs(Number(b.value) || 0))); h += `<div class="pc-ch">${C.sub ? `<p class="pc-meta">${S(C.sub)}</p>` : ''}${bs.map((b, i) => `<div><span>${S(b.label)}</span><i style="width:${Math.round(Math.abs(Number(b.value) || 0) / mx * 100)}%" class="c${i % 5}"></i><b>${S(b.value)}${S(C.unit)}</b></div>`).join('')}</div>`; }
const B = x.board; if (B && typeof B === 'object') h += `<div class="pc-kb">${[['todo', '할 일'], ['doing', '하는 중'], ['done', '끝']].map(([k, l]) => `<div><b>${l} ${A(B[k]).length}</b>${A(B[k]).map(t => `<p${k === 'done' ? ' class="dn"' : ''}>${S(t)}</p>`).join('')}</div>`).join('')}</div>`;
const V = x.meet; if (V && typeof V === 'object') h += `<div class="pc-vc"><div${A(V.people).length > 2 ? ' class="n3"' : ''}>${A(V.people).slice(0, 6).map(p => { p = p && typeof p === 'object' ? p : { name: p }; const st = String(p.state || ''); return `<figure class="${/말하/.test(st) ? 'sp' : ''}"><span>${/카메라/.test(st) ? '⬛' : F(p.name, p.emoji)}</span><figcaption>${S(p.name)}${/음소거/.test(st) ? ' 🔇' : ''}${st && !/음소거/.test(st) ? ' · ' + S(st) : ''}</figcaption></figure>`; }).join('')}</div>${A(V.chat).flatMap(t => String(t ?? '').split(/\s+·\s+(?=[^:：·]{1,24}[:：]\s)/)).map((t, i) => { const m = t.match(/^([^:：]{1,24})[:：]\s*([\s\S]*)$/); return `<p class="pc-vc-c">${i ? '' : '💬 '}${m ? `<b>${S(m[1])}</b>${S(m[2])}` : S(t)}</p>`; }).join('')}</div>`;
const R = x.report; if (R && typeof R === 'object') h += `<div class="pc-rp"><table class="pc-rp-s"><tr>${A(R.sign).map(g => `<td>${S(g?.role)}</td>`).join('')}</tr><tr>${A(R.sign).map(g => `<td>${g?.ok === false ? '<b class="no">반려</b>' : `<b class="ok">${S(g?.name || '✓')}</b>`}</td>`).join('')}</tr></table><h4>${S(R.head || '보 고 서')}</h4><dl>${A(R.fields).map(r => { const c = cells(r); return `<dt>${S(c[0])}</dt><dd>${S(c.slice(1).join('|'))}</dd>`; }).join('')}</dl>${R.verdict ? `<p class="pc-rp-v">${S(R.verdict)}</p>` : ''}</div>`;
const O = x.org; if (O && typeof O === 'object') { const nd = (p, top) => { p = p && typeof p === 'object' ? p : { name: p }; return `<div class="${top ? 'top' : ''}"><b>${F(p.name, p.emoji)} ${S(p.name)}</b><small>${S(p.role)}</small></div>`; }; h += `<div class="pc-og">${O.top ? nd(O.top, true) : ''}<div>${A(O.members).slice(0, 8).map(p => nd(p)).join('')}</div></div>`; }
const G = x.gantt; if (G && typeof G === 'object') { const dy = cells(G.days).map(t => String(t).trim()).filter(Boolean).slice(0, 14), n = dy.length || 7, cl = v => Math.min(n, Math.max(1, Math.round(Number(v) || 1))), td = Number(G.today) >= 1 ? cl(G.today) : 0; h += `<div class="pc-gt" style="--n:${n}"><span></span>${dy.map((t, i) => `<b${i + 1 === td ? ' class="td"' : ''}>${S(t)}</b>`).join('')}${A(G.tasks).slice(0, 8).map((k, i) => { const a = cl(k?.from), z = Math.max(a, cl(k?.to)); return `<i style="grid-row:${i + 2}">${S(k?.name)}</i><span class="c${i % 5}" style="grid-row:${i + 2};grid-column:${a + 1}/${z + 2}"></span>`; }).join('')}</div>`; }
const D = x.card; if (D && typeof D === 'object') h += `<div class="pc-id"><p>${S(D.org)}</p><span>${F(D.name, D.emoji)}</span><b>${S(D.name)}</b><small>${S(D.role)}${D.no ? ' · ' + S(D.no) : ''}</small><i></i>${D.memo ? `<p class="pc-id-m">${S(D.memo)}</p>` : ''}</div>`;
return h; }
const PC_PLAIN = { mail: '"mail":[{"box":"받은편지함|보낸편지함|임시보관함","from":"","to":"","subject":"","body":"","time":"","unread":false}]', browser: '"browser":{"tabs":[{"title":"","site":"","body":""}],"history":[{"title":"","site":"","time":"","secret":false,"body":""}]}', docs: '"docs":[{"name":"이름.확장자","folder":"","date":"","body":""}]',
calendar: '"calendar":[{"title":"","date":"","time":"","note":""}]', photos: '"photos":[{"emoji":"🌃","photo":"찍힌 것(10자 안팎)","date":""}]', watch: '"watch":[{"title":"","channel":"","note":"왜 봤는지","time":""}]', cart: '"cart":[{"item":"","price":"","note":"안 산 이유"}]' };
const PC_TOPIC = ['말 한마디의 속뜻', '선물', '먹을 것', '잠', '체면', '질투', '돈·빚', '동물', '날씨', '옷·머리', '내기', '약속 시간', '거짓말', '칭찬', '사과', '고마움', '이름·호칭', '키·힘·나이', '청소·정리', '요리', '몸 상태', '꿈', '소문', '경쟁 상대', '윗사람', '동료', '이웃', '가족', '어린 시절', '취미', '노래', '춤', '운동', '무서운 것', '벌레', '잃어버린 물건', '고장 난 것', '영수증', '사진 한 장', '냄새', '손', '웃음소리', '비밀 장소', '생일·기념일', '첫인상', '별명', '무기·연장', '책·영화', '게임', '술', '커피·차', '빨래', '화분', '신발', '우산', '의자 자리', '문 앞에서 생긴 일', '전화', '침묵', '눈 마주침', '말다툼', '누가 먼저', '다음에 만나면', '미래의 집', '은퇴 뒤', '세상이 끝난다면'];
const PC_TONE = ['쓸데없이 진지함', '허세가 무너짐', '변명이 변명을 부름', '통계로 우김', '지나친 솔직함', '뒤끝', '소심한 복수', '혼자 감동함', '큰 오해', '들키기 직전', '갑자기 전문가인 척', '끝에 가서 본심', '남 얘기인 척', '포기가 빠름', '작은 일에 목숨 걺', '칭찬에 약함', '자랑인 줄 모르는 자랑', '말 돌리기', '논리가 이상하게 완벽함', '혼자 삐졌다 혼자 풀림'];
const pcOwn = d => (Array.isArray(d?.own) ? d.own : []).filter(x => x && typeof x === 'object');
const pcTitles = d => [...pcOwn(d).map(x => (x.name || '') + ' ' + (x.title || '')), ...Object.keys(PC_FUN).flatMap(k => (Array.isArray(d?.[k]) ? d[k] : []).map(x => String(x?.title || '')))].map(x => x.trim().slice(0, 40)).filter(Boolean);
const pcDeal = (a, n) => { const l = a.slice(), o = []; while (l.length && o.length < n) o.push(l.splice(Math.floor(Math.random() * l.length), 1)[0]); return o; };
function pcRoll(past = [], lastApps = [], usedApps = []) {
const want = 3 + Math.floor(Math.random() * 3), own = dice([2, 2, 3]), all = Object.keys(PC_FUN), late = k => lastApps.includes(k) ? 2 : usedApps.includes(k) ? 1 : 0, order = [0, 1, 2].flatMap(n => pcDeal(all.filter(k => late(k) === n), 99)), kinds = {}, apps = [];
const vis = 1 + Math.floor(Math.random() * 2), vo = order.filter(k => PC_VIS.includes(PC_FUN[k][2])); if (Math.random() < 0.2 && !lastApps.includes('meet')) vo.unshift(...vo.splice(vo.indexOf('meet'), 1));  for (const k of vo.slice(0, vis)) { kinds[PC_FUN[k][2]] = 1; apps.push(k); }
for (const k of order) { const t = PC_FUN[k][2]; if (!apps.includes(k) && apps.length < want && (kinds[t] || 0) < (PC_VIS.includes(t) ? 1 : 2)) { kinds[t] = (kinds[t] || 0) + 1; apps.push(k); } }
const topics = pcDeal(PC_TOPIC, apps.length * 2), tones = pcDeal([...PC_TONE, ...PC_TONE], apps.length * 2), plain = pcDeal(Object.keys(PC_PLAIN), 2), lock = Math.random() < 0.6, trash = Math.random() < 0.5, cnt = () => dice([1, 1, 1, 2, 2, 3]);
const text = '\n\n[이번에 넣을 칸 — 만들 때마다 주사위로 뽑힘. 개수를 따르고, 소재·웃기는 방식은 둘 중 이 인물에게 맞는 쪽을 고른다]\n- "own":[{"name":"프로그램 이름(10자 안팎)","icon":"이모지 하나", 이어서 아래 꼴 하나의 칸들}] 이 인물만의 프로그램 ' + own + '개 · 직업·기술·취미·사는 곳·비밀·최근 겪은 일에서 이 사람 컴퓨터에만 있을 프로그램을 새로 짓는다. 누구 컴퓨터에나 있을 것(일기·메모·녹음·검색)과 아래 칸·다른 인물 컴퓨터에 나온 것은 안 된다. 꼴은 하나씩 다르게: ' + pcDeal(Object.values(PC_SHAPE), own + 1).join(' / ') + '\n' + apps.map((k, i) => { const [nm, , t, how] = PC_FUN[k]; return '- "' + k + '":[' + PC_SHAPE[t] + '] ' + nm + ' ' + cnt() + '개 · ' + how + ' · 소재: ' + topics[i * 2] + ' 또는 ' + topics[i * 2 + 1] + ' · 웃기는 방식: ' + [...new Set([tones[i * 2], tones[i * 2 + 1]])].join(' 또는 '); }).join('\n')
+ '\n' + plain.map(k => '- ' + PC_PLAIN[k] + ' · ' + cnt() + '개(무난하게, 짧게)').join('\n')
+ (trash ? '\n- "trash":[{"name":"지운 파일 이름","body":"","note":"왜 지웠는지"}] · ' + cnt() + '개' : '') + (lock ? '\n- "locked":{"hint":"","pw":"","files":[{"name":"이름.확장자(사진은 .jpg · 영상은 .mp4 · 녹음은 .m4a · 글은 .txt 등)","emoji":"사진·영상이면 찍힌 것 이모지 하나","body":"남에게 안 보여 줄 내용"}]} · pw는 이 인물 마음에 가장 크게 남은 순간에서 고른 짧은 말 하나(그날 날짜·상대를 부르는 말·그때 물건이나 한마디 · 유저와 얽힌 순간이면 더 좋음), hint는 pw를 그대로 말하지 않고 그 순간을 이 인물 말투로 돌려 말한 수수께끼 한 줄(이야기를 따라온 사람은 풀고 처음 본 사람은 못 풀게) · files는 그 비밀과 이어진 것 2~4개, 사진·영상·녹음·글 중 두 가지 이상 섞어서(그 순간의 사진·몰래 찍은 영상·새벽 녹음·안 보낸 글 등)' : '')
+ '\n- 보는 꼴(슬라이드·포스터·시간표·차트·보드·회의·보고서·조직도·일정표·신분증)은 이 사람의 나이·직업·사는 곳·시대에 맞는 모습으로 바꿔 쓴다. 이름도 그에 맞게.'
+ '\n- 길이: thread 4~10줄, steps 3~6, takes 2~5, 표 3~6줄, qa 2~4, items 3~8, body 3~10줄, 슬라이드 3~5장, 시간표 3~5줄, 막대 3~6개. 소재가 이 인물·시대에 안 맞으면 가까운 것으로 바꾼다.'
+ (past.length ? '\n- 지난번에 이미 쓴 것(같은 소재·같은 웃음·비슷한 제목 금지): ' + past.join(' / ') : '')
+ '\n- 성격이 먼저(꼭 지킴): 주사위와 성격이 부딪히면 성격을 따른다. 노트를 아는 사람이 읽고 바로 이 사람이라고 알아볼 만해야 한다. 혼자 있는 곳이라 속마음은 평소보다 드러나도 되지만 말투·말버릇·가치관·아는 것·체면·감정의 크기는 그대로이고, 과장은 조금만 한다. 말수 적은 사람은 적은 말로, 점잖은 사람은 점잖은 채로 웃긴다. 우스워지려고 성격에 없는 취미·버릇·애교·주접·유치함을 붙이지 않고, 무거운 일(상처·죽음·트라우마)을 우스갯거리로 만들지 않는다.'
+ '\n- 언어(꼭 지킴): 이 인물이 대화에서 외국어로 말하면 위 모든 칸(제목·묻고 답한 말·표의 칸과 값·목록·메일·검색·포스트잇·파일·휴지통·잠긴 폴더)을 그 언어로 쓴다. 한 줄짜리는 뒤에 (한국어 번역), 여러 줄 글은 맨 끝에 (전체 번역) 한 번. 이 지침이 한국어라고 한국어로 쓰지 않는다. 한국어로 말하는 인물은 한국어로만. pw는 번역 없이 하나로.';
return { text, apps };
}
const foreignSaid = name => { const ppl = [...new Set([...etcPeople(), ...PROF.keys(), name])].map(n => [n, personAlias(n).filter(a => a && a.length >= 2)]), L = (noteMemory() + '\n' + (snapshot?.all || []).filter(m => msgRole(m) === 'assistant').slice(-12).map(m => stripBlocks(msgText(m))).join('\n')).split('\n').filter(l => l.trim()), out = [];
L.forEach((l, i) => { for (const m of l.matchAll(/["“]([^"”\n]{6,140})["”]/g)) { const o = splitTr(m[1])[0]; if (/[가-힣]/.test(o) || (o.match(/[A-Za-z\u00c0-\u024f\u0400-\u04ff\u3040-\u30ff\u4e00-\u9fff]/g) || []).length < 6) continue;
const near = t => { let best = '', at = -1; for (const [n, al] of ppl) for (const a of al) { const q = t.lastIndexOf(a); if (q > at) { at = q; best = n; } } return best; }, who = near(l.slice(0, m.index)) || near(L[i - 1] || ''); if (who && sameName(who, name)) out.push(m[0]); } });
return [...new Set(out)].slice(-4); };
makePc = async function makePc(name, from = 0, to = 0, update = false) {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot) return;
const upd = update && pcData[name] ? pcData[name] : null; if (upd) { from = recUpto(upd) + 1; to = turnEnd(); if (from > to) { toast('지난번 뒤로 새 대화가 없어요.', 'info', 2500); return; } }
busyOn(true); startGen('pc'); render(); toast(`${josa(name, '이', '가')} 컴퓨터를 켜는 중이에요… (30초~1분)`);
try {
const users = [...PROF.entries()].filter(([, v]) => v.isUser).map(([n]) => n);
const ph = phoneData[name]?.data, phone = ph ? `[이 인물의 폰 — 같은 사람답게 이어지게] 씀씀이 ${ph.bank?.spend || '-'} · 메모 ${(ph.memo || []).map(t => t.title).slice(0, 8).join('/') || '-'} · 검색 ${(ph.search || []).map(t => t.q).slice(0, 6).join('/') || '-'}\n` : '';
const others = Object.entries(pcData).filter(([n]) => n !== name).map(([n, r]) => `${n}: ${r.data?.os || '-'} · 바탕화면 ${(r.data?.desktop || []).map(x => x.name).slice(0, 6).join('/') || '-'} · 메일 ${(r.data?.mail || []).map(x => x.subject).slice(0, 4).join('/') || '-'} · 재밌는 것 ${pcTitles(r.data).slice(0, 8).join('/') || '-'}`).join('\n');
const was = pcData[name], past = [...new Set([...(was?.past || []), ...pcTitles(was?.data)])].slice(-40), roll = pcRoll(past, was?.apps, Object.entries(pcData).filter(([n]) => n !== name).flatMap(([, r]) => r.apps || [])), fs = foreignSaid(name);
const raw = await askModelRetry(withRules(PC_PROMPT, ETC_LANG + etcRoll(true)) + roll.text, `[인물] ${name}\n${fs.length ? `[이 인물이 실제로 한 말 — 컴퓨터 속 글도 이 언어로 쓰고 한국어 번역을 괄호로]\n${fs.join('\n')}\n` : ''}${users.length ? `[유저] ${users.join(', ')} — 이 사람과의 일은 노트에 있던 일만, 이 사람이 보낸 메일·메시지를 지어내지 말 것\n` : '[유저] 노트에 표시 없음 — RP 상대로 보이는 주인공과의 일은 노트에 있던 일만\n'}${phone}\n${others ? `[이미 만든 다른 인물의 컴퓨터 — 이것과 겹치지 않게]\n${others}\n\n` : ''}${await etcLog(chatId, from, to, '이 장면들에서 이 인물이 겪고 느낀 일을 컴퓨터 속 칸들에 특히 많이 반영할 것. 유저가 보낸 메일·메시지는 지어내지 말 것')}${upd ? updateAsk(upd, '컴퓨터') : ''}`, `💻${name}${upd ? ' 갱신' : ''}`);
let data; try { data = parseJsonLoose(raw); } catch (_) { throw new Error('AI 답을 읽지 못했어요. 한 번 더 눌러 주세요.'); }
pcData = await pcs(chatId); pcData[name] = { at: Date.now(), turns: snapshot.note?.turns || 0, from: upd ? upd.from : from, to, upto: to || turnEnd(), data: upd ? addRec(upd.data, data) : data, apps: roll.apps, ...(past.length ? { past } : {}) };
await setValue('pc:' + chatId, JSON.stringify(pcData));
nav.pcScreen = 'home'; toast(`${name}의 컴퓨터가 켜졌어요 💻`, 'ok', 2500);
} catch (e) { toast('컴퓨터 만들기 실패 · ' + errMsg(e), 'err'); }
finally { busyOff(); render(); }
};
function scrubPcUser(d0) {
const users = [...PROF.entries()].filter(([, v]) => v.isUser).map(([n]) => n);
if (!users.length || !d0) return d0;
const isU = x => { const k = String(x || '').trim(); return !!k && users.some(u => k === u || canon(k) === u || personAlias(u).includes(k)); };
return { ...d0, chat: (d0.chat || []).filter(c => !isU(c.with)).map(c => ({ ...c, thread: (c.thread || []).filter(x => x.me || !isU(x.from)) })),
mail: (d0.mail || []).filter(m => !isU(m.from)) };
}
const PC_APPS = [
...Object.entries(PC_FUN).map(([k, [nm, ic]]) => ['fun:' + k, nm, ic, d => Array.isArray(d[k]) && d[k].length]),
['browser', '브라우저', '🌐', d => (d.browser?.tabs || []).length || (d.browser?.history || []).length],
['mail', '메일', '✉️', d => (d.mail || []).length], ['docs', '문서', '📁', d => (d.docs || []).length],
['chat', '메신저', '💬', d => (d.chat || []).length], ['calendar', '캘린더', '📅', d => (d.calendar || []).length],
['photos', '사진', '🖼️', d => (d.photos || []).length], ['watch', '시청 기록', '▶️', d => (d.watch || []).length],
['cart', '장바구니', '🛒', d => (d.cart || []).length], ['locked', '잠긴 폴더', '🔒', d => d.locked?.files?.length],
['trash', '휴지통', '🗑️', d => (d.trash || []).length],
];
const FILE_ICON = { folder: '📁', doc: '📄', img: '🖼️', zip: '🗜️', app: '🧩' };
pcHtml = function pcHtml() {
if (!snapshot?.note && !freshTurns()) return devSeg() + emptyBox('아직 대화가 없어요.');
const names = etcPeople(), who = names.includes(nav.phWho) ? nav.phWho : names[0];
if (!who) return devSeg() + `<div class="bd"><div class="bd-empty"><b>이 세계 사람들의 컴퓨터</b><small>고른 대화에 나온 인물들을 한 번에 · AI를 1번 불러요 · 기억 노트엔 안 들어가요</small><button class="ph-make" data-act="npcrange">💻 컴퓨터 켜 보기</button></div></div>${npcSheet()}`;
nav.phWho = who;
const picker = `<div class="tl-who">${names.map(n => `<button data-act="phwho" data-arg="${esc(n)}" aria-pressed="${n === who}">${avatar(n)}<small>${esc(n)}</small>${pcData[n] ? '' : '<i class="ph-new">새</i>'}</button>`).join('')}${addBtn()}</div>${nameAdder()}`;
const rec = pcData[who], d = scrubPcUser(rec?.data || {}), [bg, fg] = avColor(who), clk = phClock();
const bar = `<div class="pc-bar"><b>${d.os === 'win' ? '⊞' : ''} ${esc(d.login || who)}</b><span>${esc(clk.date)} ${clk.t}</span></div>`;
const txt = t => String(t || '').split('\n').map(l => `<p>${esc(l) || '&nbsp;'}</p>`).join('');
const list = (rows, open) => `<div class="pc-list">${rows.map((r, i) => `<button${open ? ` data-act="pcgo" data-arg="${open}:${i}"` : ' disabled'}><b>${r[0]}</b>${r[1] ? `<small>${r[1]}</small>` : ''}${r[2] ? `<em>${r[2]}</em>` : ''}</button>`).join('') || '<p class="pc-empty">비어 있어요</p>'}</div>`;
const win = (title, body, back = 'home') => `<div class="pc-win"><div class="pc-wt"><i></i><i></i><i></i><button data-act="pcgo" data-arg="${back}">${back === 'home' ? '✕' : '‹ 뒤로'}</button><b>${title}</b></div><div class="pc-wb">${body}</div></div>`;
let inner = '';
if (!rec) inner = `<div class="pc-lock" style="--wb:${bg};--wf:${fg}">${avatar(who)}<b>${esc(who)}</b>
        <button class="ph-make" data-act="pcmake" data-arg="${esc(who)}"${busyNow ? ' disabled' : ''}>${busyNow ? '켜는 중…' : '💻 컴퓨터 켜 보기'}</button>
        <small>AI를 1번 불러요 · 노트에 맞춰 성격대로 · 기억 노트엔 안 들어가요</small></div>`;
else if (d.none) inner = `<div class="pc-lock" style="--wb:${bg};--wf:${fg}"><b>컴퓨터가 없어요</b><small>${esc(d.none)}</small></div>`;
else {
const [scr, a, a2, a3] = String(nav.pcScreen || 'home').split(':'), at = Number(a), arr = v => Array.isArray(v) ? v : v ? [v] : [], desk = d.desktop || [], br = d.browser || {}, mails = d.mail || [], docs = d.docs || [], chats = d.chat || [];
let w = '';
if (scr === 'file') { const x = desk[at] || {}; w = win(esc(x.name || ''), `<p class="pc-meta">${esc(x.date || '')}</p>${txt(x.body)}`); }
else if (scr === 'browser') w = win('브라우저', `<p class="pc-h">열린 탭</p>${list((br.tabs || []).map(x => [esc(x.title), esc(x.site)]), 'tab')}
          <p class="pc-h">방문 기록</p>${list((br.history || []).map(x => [`${x.secret ? '🕶️ ' : ''}${esc(x.title)}`, esc(x.site), esc(x.time)]), 'hist')}
          ${(br.bookmarks || []).length ? `<p class="pc-h">즐겨찾기</p>${list(br.bookmarks.map(x => ['⭐ ' + esc(x.title), esc(x.site)]))}` : ''}`);
else if (scr === 'mail') { const boxes = [...new Set(mails.map(m => m.box || '받은편지함'))];
w = win('메일', boxes.map(bx => `<p class="pc-h">${esc(bx)}</p><div class="pc-list">${mails.map((m, i) => [m, i]).filter(([m]) => (m.box || '받은편지함') === bx)
.map(([m, i]) => `<button data-act="pcgo" data-arg="mailv:${i}"><b>${m.unread ? '● ' : ''}${esc(m.subject)}</b><small>${esc(/보낸|임시/.test(bx) ? '받는 사람: ' + (m.to || '') : m.from)}</small><em>${esc(m.time)}</em></button>`).join('')}</div>`).join('')); }
else if (scr === 'mailv') { const m = mails[at] || {}; w = win(esc(m.subject || ''), `<p class="pc-meta">보낸 사람 ${esc(m.from || '')} · 받는 사람 ${esc(m.to || '')} · ${esc(m.time || '')}</p>${txt(m.body)}`, 'mail'); }
else if (scr === 'docs') w = win('문서', list(docs.map(x => [`📄 ${esc(x.name)}`, esc(x.folder), esc(x.date)]), 'doc'));
else if (scr === 'doc') { const x = docs[at] || {}; w = win(esc(x.name || ''), `<p class="pc-meta">${esc(x.folder || '')} · ${esc(x.date || '')}</p>${txt(x.body)}`, 'docs'); }
else if (scr === 'chat') w = win('메신저', list(chats.map(c => [`${esc(c.with)}`, esc(c.app), esc((c.thread || []).slice(-1)[0]?.text || '')]), 'chatv'));
else if (scr === 'chatv') { const c = chats[at] || {}; w = win(`${esc(c.with || '')} <small>${esc(c.app || '')}</small>`, `<div class="pc-chat">${(c.thread || []).map(x =>
`<p class="${x.me ? 'me' : 'them'}">${!x.me && x.from ? `<small>${esc(x.from)}</small>` : ''}${esc(x.text)}<em>${esc(x.time || '')}</em></p>`).join('')}</div>`, 'chat'); }
else if (scr === 'tab' || scr === 'hist') { const x = (scr === 'tab' ? br.tabs : br.history)?.[at] || {};
w = win(esc(x.title || ''), `<p class="pc-meta">${x.secret ? '🕶️ 시크릿 창 · ' : ''}${esc(x.site || '')}${x.time ? ' · ' + esc(x.time) : ''}</p>${txt(x.body || '(내용 기록 없음)')}`, 'browser'); }
else if (scr === 'calendar') w = win('캘린더', list((d.calendar || []).map(x => [esc(x.title), esc(x.note), `${esc(x.date || '')} ${esc(x.time || '')}`])));
else if (scr === 'photos') w = win('사진', `<div class="pc-photos">${(d.photos || []).map(x => `<figure><span>${esc(x.emoji || '📷')}</span><figcaption>${esc(x.photo || '')}<small>${esc(x.date || '')}</small></figcaption></figure>`).join('')}</div>`);
else if (scr === 'watch') w = win('시청 기록', list((d.watch || []).map(x => [`▶ ${esc(x.title)}`, `${esc(x.channel)}${x.note ? ' · ' + esc(x.note) : ''}`, esc(x.time)])));
else if (scr === 'cart') w = win('장바구니', list((d.cart || []).map(x => [esc(x.item), esc(x.note), esc(x.price)])));
else if (scr === 'trash') w = win('휴지통', list((d.trash || []).map(x => [`🗑 ${esc(x.name)}`, esc(x.note)]), 'trashv'));
else if (scr === 'trashv') { const x = (d.trash || [])[at] || {}; w = win(esc(x.name || ''), `<p class="pc-meta">${esc(x.note || '')}</p>${txt(x.body)}`, 'trash'); }
else if (scr === 'fun' && PC_FUN[a]) w = win(PC_FUN[a][0], list(arr(d[a]).map(v => { const x = v && typeof v === 'object' ? v : { title: v }, n = arr(x.takes || x.items || x.qa || x.rows).length; return [PC_FUN[a][1] + ' ' + esc(x.title), esc(x.app || (x.to ? '→ ' + x.to : '') || x.result || ''), esc(x.time || (n ? n + '개' : ''))]; }), 'funv:' + a));
else if (scr === 'own' || scr === 'funv' && PC_FUN[a]) { const own = scr === 'own', v = own ? pcOwn(d)[at] || {} : arr(d[a])[Number(a2)], nm = own ? v.name : PC_FUN[a][0], x = v && typeof v === 'object' ? v : { title: v, body: v }, meta = [x.to ? '→ ' + x.to : '', x.time].filter(Boolean).join(' · '), st = arr(x.steps), n = Math.min(Number(own ? a2 : a3) || 1, st.length + 1), end = n > st.length, cells = r => Array.isArray(r) ? r : String(r ?? '').split('|'), col = x.cols ? cells(x.cols) : [];
const row = r => { const z = cells(r); return '<tr>' + col.map((_, i) => `<td>${esc(String(i === col.length - 1 ? z.slice(i).join('|') : z[i] ?? '').trim())}</td>`).join('') + '</tr>'; };
w = win(`${esc(x.title || nm || '')}${x.app || own && x.title ? ` <small>${esc(x.app || nm)}</small>` : ''}`, (meta ? `<p class="pc-meta">${esc(meta)}</p>` : '')
+ (arr(x.thread).length ? `<div class="pc-chat">${arr(x.thread).map(m => `<p class="${m?.me ? 'me' : 'them'}">${esc(m?.text ?? m)}</p>`).join('')}</div>` : '')
+ (st.length ? st.slice(0, n).map((t, i) => `<p class="pc-ed${end || i < n - 1 ? ' off' : ''}">${esc(t)}</p>`).join('') + (end ? `<p class="pc-ed last">${x.final ? esc(x.final) : '<i>(남은 것 없음)</i>'}</p>` : `<button class="btn sm" data-act="pcgo" data-arg="${own ? 'own:' + at : 'funv:' + a + ':' + Number(a2)}:${n + 1}">${n < st.length ? '그다음' : '끝에 남은 것'}</button>`) : '')
+ arr(x.takes).map((t, i) => `<div class="pc-tk"><b>▶ 녹음 ${i + 1}</b>${txt(t)}</div>`).join('')
+ (col.length ? `<div class="pc-sh"><table><thead><tr>${col.map(h => `<th>${esc(String(h).trim())}</th>`).join('')}</tr></thead><tbody>${arr(x.rows).map(row).join('')}</tbody></table></div>` : '')
+ arr(x.qa).map((m, i) => `<div class="pc-tk"><b>Q${i + 1}. ${esc(m?.q ?? m)}</b><p>✔ ${esc(m?.a ?? '')}</p>${m?.note ? `<small>${esc(m.note)}</small>` : ''}</div>`).join('') + (x.result ? `<p class="pc-ed last">${esc(x.result)}</p>` : '')
+ pcVis(x) + (x.body ? txt(x.body) : '') + arr(x.items).map(t => `<div class="pc-tk"><p>${esc(t && typeof t === 'object' ? Object.values(t).join(' · ') : t)}</p></div>`).join('')
+ [x.after, x.note].filter(Boolean).map(t => `<p class="pc-end">${esc(t)}</p>`).join(''), own ? 'home' : 'fun:' + a); }
else if (scr === 'locked' || scr === 'lockv') { const L = d.locked || {}, files = Array.isArray(L.files) ? L.files.filter(x => x && typeof x === 'object') : [], kind = n => /\.(jpe?g|png|heic|gif|webp)$/i.test(n) ? 'img' : /\.(mp4|mov|avi|mkv)$/i.test(n) ? 'vid' : /\.(mp3|m4a|wav|aac)$/i.test(n) ? 'aud' : 'doc', em = x => { const g = String(x.emoji || '').trim(); return /\p{Extended_Pictographic}/u.test(g) ? esc([...g].slice(0, 2).join('')) : ''; }, cap = x => esc(String(x.body || '').split('\n').find(l => l.trim()) || '');
const face = x => { const n = String(x.name || ''), t = kind(n); return t === 'img' ? `<span class="pc-lf img"><i>${em(x) || '🖼️'}</i><small>${cap(x)}</small></span>` : t === 'vid' ? `<span class="pc-lf vid"><i>${em(x) || '🎞️'}</i><b>▶</b><small>${cap(x)}</small></span>` : t === 'aud' ? `<span class="pc-lf aud"><i>${'<u></u>'.repeat(14)}</i><small>${cap(x)}</small></span>` : `<span class="pc-lf doc"><small>${esc(String(x.body || '').split('\n').filter(l => l.trim()).slice(0, 4).join('\n'))}</small></span>`; };
if (nav.pcOpen !== who) { const me = esc(ANIM.get(who) || PROF.get(who)?.emoji || '🙂'), tr = nav.pcTry?.who === who ? nav.pcTry.n : 0;
w = win('🔒 잠긴 폴더', `<div class="pc-lk"><span class="pc-lk-av">${me}</span><b>${esc(who)}</b><small>${files.length}개 파일 · 잠김</small>${L.pw ? `<div class="pc-lk-f${tr ? ' bad' : ''}"><input class="pc-in" type="password" data-out="pcpw" placeholder="비밀번호" autocomplete="off"><button data-act="pctry" aria-label="열기">→</button></div><p class="pc-lk-h">힌트 · ${esc(L.hint || '없음')}</p>${tr ? `<p class="pc-no">틀렸어요 · ${tr}번째${tr >= 3 ? ` · 첫 글자는 “${esc([...String(L.pw)][0] || '')}”` : ''}</p>` : ''}<button class="linkbtn" data-act="pcunlock">그냥 열어 보기</button>` : '<button class="btn sm pri" data-act="pcunlock">몰래 열어 보기</button>'}</div>`); }
else if (scr === 'locked') w = win('🔓 잠긴 폴더', `<p class="pc-un">🔓 잠금 해제</p><div class="pc-lg">${files.map((x, n) => `<button data-act="pcgo" data-arg="lockv:${n}">${face(x)}<b>${esc(x.name || '')}</b></button>`).join('')}</div>`);
else { const x = files[at] || {}, t = kind(String(x.name || '')); w = win(esc(x.name || ''), (t === 'doc' ? '' : `<div class="pc-lv">${face(x)}</div>`) + txt(x.body), 'locked'); } }
const icons = pcOwn(d).map((x, i) => `<button class="pc-ic" data-act="pcgo" data-arg="own:${i}"><i>${esc(String(x.icon || '🧩').slice(0, 8))}</i><span>${esc(x.name || x.title || '')}</span></button>`).join('') + PC_APPS.filter(([, , , has]) => has(d)).map(([k, l, e]) => `<button class="pc-ic" data-act="pcgo" data-arg="${k}"><i>${e}</i><span>${l}</span></button>`).join('')
+ desk.map((x, i) => `<button class="pc-ic" data-act="pcgo" data-arg="file:${i}"><i>${FILE_ICON[x.kind] || '📄'}</i><span>${esc(x.name)}</span></button>`).join('');
const sticky = (d.sticky || []).map(s => `<p class="pc-sticky">${esc(s)}</p>`).join('');
inner = `${bar}<div class="pc-desk${w ? ' on' : ''}" style="--wb:${bg};--wf:${fg}"><span class="pc-wall">${esc(d.wallpaper || '')}</span><div class="pc-icons${sticky ? ' stk' : ''}">${icons}</div>${sticky ? `<div class="pc-stk">${sticky}</div>` : ''}${w}</div>`;
}
const foot = rec ? `<p class="muted" style="text-align:center;margin:10px 0 0">${rec.turns}턴 시점에 만든 컴퓨터${rec.from ? ` · ${rec.from}~${rec.to}턴 대화 참고` : ''} · <button class="linkbtn" data-act="devimg" data-arg="pc">이미지로 저장</button> · <button class="linkbtn" data-act="pcmake" data-arg="${esc(who)}"${busyNow ? ' disabled' : ''}>다시 만들기</button>${turnEnd() > recUpto(rec) ? ` · <button class="linkbtn" data-act="pcupd" data-arg="${esc(who)}"${busyNow ? ' disabled' : ''}>새 이야기 반영 (${recUpto(rec) + 1}~${turnEnd()}턴)</button>` : ''}</p>` : '';
return devSeg() + genCard() + picker + `<div class="pc"><div class="pc-screen">${inner}</div></div><i class="pc-stand"></i>` + foot
+ (nav.bdRange && nav.rgKind === 'pc' && nav.rgWho === who ? rangeSheet(rec ? '다시 만들기' : '만들기') : '') + npcSheet() + devImgSheet();
};
const BOARD_PROMPT = unveil('gevphu/5TyApDd60itzZ60GB8OWD5ekN3q663eD7QYHeyYTc3ca5uN+92k+N78mB8saUp4oQ36PyhOP1jsjTUpWKttyVqobd+Yb60U+Yx5XZmYIWgdzVgfLBT57akdm6phaH481NidD3n/y93oiSFobx8IfV7YT53QMSa9iO2oP32EWG6sqUp4pt3qvyT43p3Yfc9pOZsvKF2ujDi9zRr9ie5JXZnI703YXV7Y/e67DOwbms3pb6g/b9RYbI7JWbghwS3N3XQYHh1YXB/Q3esp7d9OOK/sGB8sZZwaGA2bz+T43WwYbB1pKmut25hoHK3U2I69qe3pXZka4WgcjthvbNhPndAzhr3pHqguPBRYfd8SQnHxDQru9Pjdj5gfXClamSChLa9s+NzeVFg/DVwaiZ3qj6T43X9YbJ35SpghnYhupPjf7RTYXK+e+F276lgNfhgfjtT57Zpdm8shaByO2G9smD1fkN3qW43eD7iubBQ0+e5Y3ekLIWhvLVhsPpg+/9Ddm7u93uy43z4a/YEADGk6wS2vnfjcrlTYPn88eBkB4WhvPBgcXtg+/hDdm8strow6Paievimd6l3q2+9N2C9+SO4vae5KkS3JW2hvnVhufZhcPJxrCoEt3m743mxU2D0uzAp6jekepPjfjvhuXmkqaWHhLa9s+NzeWG5eZZxrCY2aXOg/zZRYfd+5WxjtuTqkqE0tmP3N+Z+7US3LS6gcPZgfnRhNPlDdmjltr370GGwuGC88XGlbwS2/P7jc35gfjiWcGqlNmT0oTqyU2G3MqVsIrcr4JKg/LZRYfX8pWwshDeoeyD/OFMQ2VfWcGukN6W6oP47UWG6sqUp4oQ3qvShM3Rjv7LnuSZEtySqoby3U2I7N9SlLSm3JKqgeTFV0WG/upZwbCc3qvehMTRRYbcylnGmJnYhMOE6tlJTYP/we+F3KWGhvrBTYnw957ygR4Q2aTdhOrZSU2DwvXGr4zevfZDQYb09YPvzQ3ZnIba4MdBgefBg+/NxrGg2bz+T4vd5YHk35WwthDeluuF1tSJze6e5ZHZka4YSoTk1Yjn157uvRLcuZKGz/2GxPFPnuel3qe63ef3QYH40U+e3bwS27CegfzFgfjZT5nKmdiBgt3o90GG9smD7/0N2Ze+2//zQYfX7oPv/Q3ZhrLb+O+Ky8mH3NJZwYSk3o7LgvT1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64P81UWB68OVjbMQ2Zryg+PBS02D5M3GuKAS3Njjjeb5gOPilbCG26GWSoTO1Ynp3pn8qd6uoh6B9/GG7/lPmfu13q2G3NrvQYD8+IP53cCnqN6R6k+N+O+B8vJZwa+I2ZrWRo369U2E/vnAp6wS2u7ejc3kgfLKWcaVoB4Wh/flge7Jg+/hDd+6i9rK+kGBwvyE+dEF3rSD3dnro9qJyu+e7oDwh96r0oPD6Kfag+zcwaeQEt353kiB+OlPn++I36WuFof38YH9yU+f6LHfqLb03YTI1YnUwlqVlpbbnJJKhMb9iOXDsM7BpITZmdKt1obV5YTV9Q3YgLLayteN9cGH3NJVDd6Rgt3L3kGG6e2D8fjBr7AS2vfbQYH42YPnxceKgBLa7OJBgfjVhN7F74XcsbeH9shES2dCUpWmrtySplBPiujdgOXKWcCqtN6oxoPi7Iju857ktRLaioaGy+FNiebzntm92Im+2s3visrpQ2VfWc+qtRLa9+ONyuVNhcD1wbms37r6T4vd8Ibg9lnBkqDYhOpHjdv5hs/XWcGStN6h+k+L1eWGyPqSppYQ36//g/zVTFdPnuSh3peyFoDX4a/ShuPhk5Wy3K+2SoPB6Y7b71KSnarblaaG8tWH1s1DUpOVstuVvoHkxU2O1Oue/6Depob03YPV5Ynp3p7LmfCH3pfahMDcp9qD9sjBkrES3eziiubRTYPW6A3ZoaoWhvLVgebsg+/NDdmjltr824vd4Ybk1lcN3pGG3eb8isr1QU9VB8CnhN6s/kiN39FBT57gqdiDk9r8201Nic3/nue73q2yFob51YD59UNSlbOi3K6WqNiN8NCGxfdZx4C83r32gu39j97TUpOYntuBsoby1U2J+OdSkr2q27iiSoTG/Yjlw5jJrRLdp6pKg8XpifDbmeSR2b+2Fobx6YH50YTbzQ3Yh4oWgNfhgfjpT57Ltd6tvt3c74zp1U2E+d3BuawS2vnbiubBQ0+e8bXerLbd4PtBgfnpT1WVvoLclbZKg/Tnjuf7UpOfsRcS3fv/QYfV7YPV+QXZn4ra7t6K6OGB8eK7mt+ottrhy0GBwvyE+dEN36ii2vLLSIbC4U+f7ZHfparc2c9Bh9LVT5nJu96not3g+0GBxeWE/vkN2bKc2tz7jcrlTYPn88a4pNm9zkFBgfjhg9X5x4KwEtr3443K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/8GOzuOe5JES242mhvLVhvjRT5/ssRLciZKBwcWG7uWC+cnBpaAS2//zivz1TYXC+cGVsNmR5k+L3sWGysqSppYeEm2B5MmG6ugysM5237+f3cvzPK/SI4Lx/Q3YgKva9+9Bh9nBhNTVwKOs2bz+T43N4YHdxpW6oty2qkqC9PFFht36WcGvhN+j8kFrQEWB6f6SgYryhdza743myFdPnv+h2ZyKFoDX4YH49U+e77zerbIWhvLVhtflT5/jod6AmhaGzN2B58GD7v3Br6gS2uzjisHdTYP2wceKgNmT1k+K+dWGysqSppYY3qHsg/zhifDbmdCZEty0uoHD2U2P1e9Slbq03K+CSoTqyY7I11KTlbLagqaG892GxPFGXFnBoYgS3f/jiufxTYTY0MeAmdm93q3WgdzZhP/txq+M8IGG8tSGz+hPntmx2YOG9N2F0NmO6edSkr6W3K+2SoPs3afag8TtwYqREtzWw4rLyYbDzpOVgvKF2srzit7RTYTC4sa4pBLc0u9BgcH8g+XpwbasHBaG5/mB+emE18UN2b2mFob3zYbFyYP25Q3ep4La/8+j2onp3p7klRLcuJKG1fWG9smtxZKiuvKF2+XCis3ATYP55caLtPCBgNzdh9Tdg/DV74XagqeGyOmv0oHz0pWbrty2koby5U2J8Pef4ZTYg44WhunthsnVg+7FxpOsEt3r8ovU6YHI8lnAsJTerN6E6slNgevDlbCKEN6r0oTN0Yn6/1KSobLdp6pKg/TRiPjzUpWrvtuejoHg5U2J6+OZ1ZXwh9+hzoTy8Y7w057klRLcuq6Gy+GB+dGE0+XGuKQS3frziubBQ0+Z/JXYg5rayu6N8N1Ng/bIwKS53qruT4rB/YHt3pKnphDepdqDxu1Fgfr4kqem27mSQ0FBgePhhN7Bwa+oEtrI6orI/a/Yn/SR3pey3eD7QYfX0ITT5e+F3bm2gcnNhu/5T5nJhN67r9r320GGwsmEwPEN2bue3ffTjfjZTYLn5ca5lBwWhunthsnVg+/5Dd6Qtt3c70GB+NlPnuSZ3qWO3NLfjfD9TYTm7cC3vN6r1oTA8UWB7PqSjK4Q3pH5hOv5jubLXHMAEtqDhobI8k2OzseZ0ZXZuqYWhvLVhtflT5/jod6AmhaGzN2B58GD7v0N2ICu2uL3isrpgO7OUR3erYbdw9tBgfDlT57trRseEtzb343K9k2E0dHGmojZvP5Pjfjhgff6WcC2gNma3oTq5Yn66ZnzuRLctLqBw9mB+NmE+d0XEtu3jofl2YHy/U+e7YXepaXay9+N3c1Ng+X/wa+EEtrN74370YbtylnAq5nZvdOC9PFFgen+koGKGN60xoPn4Yj481KVsI7cr4JKhOP1jvDTmMmtEtugkobI8ID75YT47Q3eupba1u+N8NmGzu5ZxoSw36TqhdDdju/3XlnBpbnZrNuC9PFFht/ClLa23LaSqNiN8OmGxdqSjJLyhdrow4rz6YHy9lnBrKjZnNFPjcr/gfLyWcGVsNmcw0ZPTYnvw5nnodmjltr370GH0tWFw8EN3pe22s3zjd/9hvDOWcadj9iFyk+M492B8vZZx4K42avWT43m3YH1wpOekhwS2v/risHRhuD2WcGSpd6W/4L09YnK71KSh4ndp6qB5MVDRYbk2lnHg4DekflPis7NhsfKk52yENmz0oLr1Yn6/1KVs7rbuKJKg+PBiebLnuSpEtugkobI8IHz2U+Z8oXekKfb//eNyuWG5eZZwae62bz+hOrJSw==');
makeBoard = async function makeBoard(from = 0, to = 0) {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot) return;
busyOn(true); startGen('board', 12); render(); toast('커뮤니티를 여는 중이에요… (30초~1분)');
try {
const users = [...PROF.entries()].filter(([, v]) => v.isUser).map(([n]) => n);
const who = users.length ? `[유저] ${users.join(', ')} — 이 사람이 쓴 글·댓글은 만들지 말 것` : '[유저] 노트에 표시 없음 — RP 상대로 보이는 주인공이 쓴 글은 만들지 말 것';
let log = '';
if (from && to) { let t = 0; const pick = (await readAll(chatId)).filter(m => { if (msgRole(m) === 'user') t++; return t >= from && t <= to; });
log = pick.map(m => `[${msgRole(m) === 'user' ? 'USER' : 'AI'}]\n${cleanLog(msgText(m), msgRole(m) !== 'user')}`).join('\n\n').slice(-24000); }
const raw = await askModel(withRules(BOARD_PROMPT, ETC_KO + etcRoll()), [who, '', ...(!snapshot?.note ? [await etcMemory(chatId, from, to)] : ['[기억 노트]', dropProofLines(noteMemory()), ...(log ? ['', `[참고할 대화 ${from}~${to}턴 — 이 장면들을 커뮤니티 화제로 특히 많이 쓸 것]`, log] : [])])].join('\n'), '🗨커뮤니티');
let data; try { data = parseJsonLoose(raw); } catch (_) { throw new Error('AI 답을 읽지 못했어요. 한 번 더 눌러 주세요.'); }
boardData = { at: Date.now(), turns: snapshot.note?.turns || 0, from, to, upto: (snapshot.note?.turns || 0) + freshTurns(), data }; scrubBoardUser(boardData);
await setValue('board:' + chatId, JSON.stringify(boardData));
nav.bdPost = null; nav.bdBoard = ''; toast('커뮤니티가 열렸어요 🗨', 'ok', 2500);
} catch (e) { toast('커뮤니티 만들기 실패 · ' + errMsg(e), 'err'); }
finally { busyOff(); render(); }
};
const BOARD_MORE = `\n\n[이번엔 '새로고침']\n- 이미 만들어진 커뮤니티에 방금 올라온 새 글만 만든다. 사이트 이름·소개·게시판·공지·핫플은 다시 만들지 않는다. 위의 개수 규칙(전체 10~14개 등)과 출력 형식은 무시하고, JSON은 {"posts":[...]} 하나만 낸다(글 모양은 위와 같다).\n- 새 글은 4~6개. 게시판은 [이미 있는 게시판] 이름 중에서만, 여러 게시판에 고루. 글마다 댓글 4~8개(대댓글 섞기). 방금 올라온 글이므로 ago는 '방금'·'3분 전'·'20분 전'·'1시간 전' 정도, 조회·추천은 아직 적은 편(hot은 대부분 false).\n- [이미 올라온 글 제목]과 겹치거나 비슷한 글은 쓰지 않는다. 같은 화제를 이어 가더라도 후속 글·반응·다른 사람의 목격담처럼 새 각도로.
- 세 줄 요약 요구·"이게 맞냐"·주작 의심 같은 단골 멘트는 이번 새 글 전체에서 한 번 이하.`;
const BOARD_THEMES = ['테마 없이 자유(실제 커뮤처럼 아무 글이나 자연스럽게)', '테마 없이 자유(실제 커뮤처럼 아무 글이나 자연스럽게)', '지금까지 없던 테마를 새로 정해 굴리기', '폭로·저격 대전', '뻘글·드립 폭주', '분탕 난입과 조리돌림', '연애·썸 썰 대전', '음모론·카더라 꼬리물기', '목격담 릴레이', '과거 박제·들추기', '편 가르기 투표와 키배', '실시간 중계 글 폭주', '해명글과 역풍', '어그로 낚시글 연쇄', '익명 제보·찌라시 살포'];
const boardOne = (name, vibe) => `\n\n[이번엔 '${name}' 게시판만 새로고침]
- 이 게시판(${vibe || '분위기는 이름에 맞게'})에 방금 올라온 새 글만 만든다. 다른 게시판 글·사이트 정보·공지·핫플은 만들지 않는다. 위의 개수 규칙과 출력 형식은 무시하고 JSON은 {"posts":[...]} 하나만(글 모양은 위와 같다). board는 모두 "${name}".
- 이번 회차 주사위: 새 글 ${dice([4, 5, 6, 7])}개 · 그중 판이 크게 터지는 글 ${dice([1, 2, 2, 3])}개 · 이번 테마 "${dice(BOARD_THEMES)}" · 분탕 ${dice(['없음', '1명', '1명', '2명'])} · 선 넘는 글 ${dice(['0개', '1개', '1개', '2개'])}(그 게시판 기준으로 평소보다 수위 높고 아슬아슬한 글. 음지가 아니어도 됨, 아래 '쓰지 않는 것'의 선만 지킴).
- 주사위는 출발점이다. 이 게시판·이 이야기에 더 맞고 더 재밌는 글이 있으면 벗어나도 된다(수위·마라맛은 그대로).
- 주사위에 쓰인 테마 이름·낱말은 방향일 뿐이다. 그 말을 제목·본문·댓글에 그대로 쓰지 않고, 이 이야기에 맞는 새 말로 매번 다르게 쓴다.
- 테마는 이 게시판 글 흐름의 중심일 뿐, 위 지침의 형식 목록(1탄·타임라인·투표 등)을 다 채우지 않는다. 글마다 길이·형식·말투를 다르게 하고, 같은 드립·말버릇을 글마다 되풀이하지 않는다.
- 이 게시판의 분위기·말투·수위는 위 지침 그대로 끝까지 유지한다.
- 이번 새 글끼리도 화제·제목 꼴·첫 문장·드립이 서로 겹치지 않게. 매번 처음 보는 신박한 각도로(뻔한 전개면 버리고 다른 걸로).
- [이 게시판에 이미 있는 글]과 겹치거나 비슷한 제목·화제·드립은 쓰지 않는다. 같은 사건이라도 새 각도(후속·반응·다른 목격자·역풍)로.
- [다른 게시판 인기글]은 소문이 건너온 것처럼 이어받아 써도 된다(그 글을 그대로 다시 쓰지는 않음).
- 방금 올라온 글이라 ago는 '방금'~'1시간 전', 조회·추천은 아직 적은 편.`;
refreshBoard = async function refreshBoard(only = '') {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot || !boardData?.data) return;
busyOn(true); startGen('more', 5); render(); toast('새 글을 불러오는 중이에요… (10~30초)');
try {
const d = boardData.data, posts = d.posts || [];
const names = (d.boards || []).map(b => typeof b === 'string' ? b : b.name).filter(Boolean);
if (!names.length) names.push(...new Set(posts.map(p => p.board).filter(Boolean)));
if (!names.length) throw new Error('게시판이 없어요. 다시 만들어 주세요.');
const users = [...PROF.entries()].filter(([, v]) => v.isUser).map(([n]) => n);
const who = users.length ? `[유저] ${users.join(', ')} — 이 사람이 쓴 글·댓글은 만들지 말 것` : '[유저] 노트에 표시 없음 — RP 상대로 보이는 주인공이 쓴 글은 만들지 말 것';
const vibeOne = only ? ((d.boards || []).find(b => (typeof b === 'string' ? b : b.name) === only)?.vibe || '') : '';
const titles = only ? posts.filter(p => p.board === only).slice(0, 120).map(p => p.title).join('\n')
: posts.slice(0, 40).map(p => `${p.board}: ${p.title}`).join('\n');
const crossHot = only ? posts.filter(p => p.board !== only).sort((a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0) || (b.likes || 0) - (a.likes || 0)).slice(0, 5).map(p => `${p.board}: ${p.title}`).join('\n') : '';
const base = boardData.upto || boardData.to || boardData.turns || 0, end = (snapshot.note?.turns || 0) + freshTurns(), last = only ? (boardData.uptoBy?.[only] ?? base) : base;
const newLog = end > last ? await rangeLogText(chatId, last + 1, end, '지난번 뒤 새로 나온 대화 — 이번 새 글은 이 일들을 주로 화제로 삼을 것', 60000) : '';
const raw = await askModelRetry(withRules(BOARD_PROMPT, ETC_KO + etcRoll()) + (only ? boardOne(only, vibeOne) : BOARD_MORE), [who, '', `[사이트] ${d.name || ''} — ${d.about || ''}`, only ? `[새로고침할 게시판] ${only}` : `[이미 있는 게시판] ${names.join(', ')}`, only ? '[이 게시판에 이미 있는 글]' : '[이미 올라온 글 제목]', titles, ...(crossHot ? ['', '[다른 게시판 인기글]', crossHot] : []), '', '[기억 노트]', dropProofLines(await etcMemory(chatId)), newLog].join('\n'), '🗨커뮤니티 새로고침');
let data; try { data = parseJsonLoose(raw); } catch (_) { throw new Error('AI 답을 읽지 못했어요. 한 번 더 눌러 주세요.'); }
const norm = t => String(t || '').replace(/[\s\p{P}\p{S}]/gu, '');
const like = (a, b) => { if (!a.size || !b.size) return false; let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.min(a.size, b.size) > 0.5; };
const pool = posts.filter(p => !only || p.board === only).map(p => grams(p.title));
const have = { has: t => { const g = grams(t); return pool.some(x => like(g, x)); } };
const batch = (boardData.refreshed || 0) + 1, fresh = (data.posts || []).filter(p => p && p.title && !have.has(p.title) && (pool.push(grams(p.title)), true)).slice(0, 8).map((p, i) => ({ ...p, batch, board: only || (fitBoard(d.boards || names, p.board)?.name ?? names[i % names.length]) }));
if (!fresh.length) throw new Error((data.posts || []).length ? '새로 온 글이 다 이미 있는 글이랑 겹쳐서 버렸어요. 한 번 더 눌러 주세요.' : '새 글이 오지 않았어요. 한 번 더 눌러 주세요.');
d.posts = [...fresh, ...posts].slice(0, 400); scrubBoardUser(boardData);
boardData.refreshed = batch;
if (only) (boardData.uptoBy || (boardData.uptoBy = {}))[only] = Math.max(end, last);
else { boardData.upto = Math.max(end, last); boardData.uptoBy = {}; }
await setValue('board:' + chatId, JSON.stringify(boardData));
nav.bdPost = null; if (only) (nav.bdPage || (nav.bdPage = {}))[only] = 1; toast(`${only ? `'${only}'에 ` : ''}새 글 ${fresh.length}개가 올라왔어요 🔄`, 'ok', 2500);
} catch (e) { toast('새로고침 실패 · ' + e.message, 'err'); }
finally { busyOff(); render(); }
};
const VIBE = {};
const boardColors = nm => [['#FF7A59', '#FFB36B'], ['#7B61FF', '#C08CFF'], ['#13B38B', '#7EDBB8'], ['#E24A6A', '#FF9AA2'], ['#2E3A59', '#6B7FB0'], ['#F2994A', '#F2C94C']][[...String(nm || '')].reduce((a, ch) => a + ch.codePointAt(0), 0) % 6];
const REPLY_PROMPT = `너는 RP 세계 안 커뮤니티 게시판의 댓글러들이다. [글]과 지금까지 [댓글]을 읽고, 방금 달린 [새 댓글]에 대해 자유롭게 대댓글을 단다.
- [이번 판 온도]는 분위기만 정해 준다. 왜·어떻게 그렇게 되는지(누가 불을 붙이는지, 싸움이 어디로 번지는지, 여론이 어떻게 움직이는지)는 이 글·이 댓글을 보고 매번 새로 만든다. 같은 전개 방식을 되풀이하지 않는다. 온도가 높아도 욕만 늘리지 않는다.
- 개수는 상황 따라 1~5개. 그냥 지나갈 댓글이면 1개, 판이 커질 댓글이면 4~5개. 매번 같은 개수로 맞추지 않는다(무플은 없다).
- 대댓글이 내 댓글에만 달릴 필요는 없다: 댓글러끼리 서로에게 받아치며 싸우는 사슬(to에 서로의 닉(ip))도 된다.
- 자유·익명 게시판: 더쿠·여시·인스티즈·네이트판·에펨·엠팍·블라인드·에타·카페·맘카페·트위터(X)·오타쿠 커뮤 등의 말투. 시비·밈·조롱·커뮤식 드립 활용.
- 음지 게시판: 디시인사이드 야갤·정병갤, 루리웹, 일베, 메갈, 워마드 등의 음지 말투: 은어, 비속어, 초성체, 성적 농담, 조롱, 희롱, 과격한 드립 적극 활용. 천박하게.
- 말투·어미·밈만 가져오고 현실의 성별·지역·집단을 비하하는 멸칭은 쓰지 않는다(조롱 대상은 이 이야기 속 인물·상황).
- 사람마다 말투는 다르게.
- 이모지·텍스트 이모티콘은 어울릴 때만 쓴다(사람마다 버릇이 다르게). 쓰는 양은 아래 주사위 줄을 따른다.
- 착한 반응만 쓰지 않는다. [댓글]에 이미 나온 단골 멘트(세 줄 요약 요구, 어그로·병먹금 언급, 캡처·박제 언급 등)는 다시 쓰지 않는다. 남을 어그로라고 부르는 반응은 상대가 진짜 분탕일 때만. 서로 싸우기도 한다.
- [답글 대상 댓글]이 있으면 그 둘의 대화에 끼어든다. 원댓글이 싸가지 없거나 공격적이면 원댓글러가 다시 받아치고, 편 들기·비꼼·조리돌림·싸움 붙이기로 판을 키울 수도 있다. 원댓글이 맞는 말이면 동조·추가 폭로, 웃기면 드립 받기. 가끔 쉴드·중재도. 매번 같은 패턴은 피한다.
- 글쓴이가 끼어들 수도 있다(해명·반박). 그때 nick·ip는 [글쓴이]와 똑같이.
- 아주 가끔(대부분은 0개) 분탕이 끼어든다(일부러 반대로 말하기, 남 까기, 싸움 붙이기). 그 게시판 말투로.
- ★ 이 지침에는 예시 문장을 넣지 않았다. 매번 이 글·이 댓글에 맞는 새 말로 쓴다. [댓글]에 이미 나온 말·드립도 되풀이하지 않는다.
- 한 번에 단 대댓글들끼리 반응이 겹치지 않게(같은 맞장구만 여러 개 금지).
- 새 댓글 쓴 사람이 익명인지 실명인지는 [새 댓글] 아래 안내를 따른다. 그 사람 말을 대신 더 쓰지 않는다. 익명이면 그 사람의 진짜 이름을 짐작해서 부르지 않는다.
- [기억 노트]의 인물(NPC)도 아주 가끔(0~1개) 몰래 끼어들 수 있다. 그 인물의 성격·말투·숨긴 마음 그대로 쓰고, by에 그 인물 정본명. 그 인물이 모르는 정보는 쓰지 않는다. 비밀은 맞히지 않는다.
- 쓰지 않는 것: 미성년자(또는 나이가 확실하지 않은 인물)에 대한 성적인 말, 현실의 특정 집단을 향한 혐오 표현. 음지 게시판이 아니면 노골적인 성적 묘사도.
[출력] JSON 배열 하나만. 설명·코드블록 금지.
[{"nick":"닉네임","ip":"익명·음지일 때만, 아니면 빈 칸","text":"대댓글","ago":"방금","likes":0,"by":"","to":"이 대댓글이 대꾸하는 사람(새 댓글 쓴 사람이나 앞 대댓글러). ip가 있으면 닉(ip) 그대로"}]`;
const noUserNote = memory => {
const names = [...PROF.entries()].filter(([, v]) => v.isUser).flatMap(([n]) => personAlias(n)); if (!names.length) return memory;
let skip = false; const out = [];
for (const l of String(memory || '').split('\n')) {
const head = l.match(/【([^】]+)】/), isHead = /^\s*(?:■|##|▸|###)/.test(l) || !!head;
if (head && names.some(n => head[1].includes(n))) { skip = true; continue; }
if (skip && isHead) skip = false;
if (skip || names.some(n => l.includes(n))) continue;
out.push(l);
}
return out.join('\n');
};
bdComment = async function bdComment() {
const rep = Number.isInteger(nav.bdReplyTo), i = nav.bdPost, p = boardData?.data?.posts?.[i], input = out(rep ? 'bdCmtR' : 'bdCmt'), text = String(input?.value || '').trim();
if (!p || !text || bdTyping != null) return;
const tagOf = c => (c?.nick || '익명') + (c?.ip ? `(${c.ip})` : '');
const d = boardData.data, vibe = (d.boards || []).map(b => typeof b === 'string' ? { name: b } : b).find(b => b.name === p.board)?.vibe || '';
const anon = /익명|음지/.test(vibe), hide = out(rep ? 'bdAnonR' : 'bdAnon')?.checked !== false; nav.bdAnon = hide;
const me = [...PROF.entries()].find(([, v]) => v.isUser)?.[0] || '나';
p.comments = p.comments || [];
const nickIn = String(out(rep ? 'bdNickR' : 'bdNick')?.value || '').trim().slice(0, 20);
if (!hide && nickIn) { nav.bdNick = nickIn; setValue('bdNick', nickIn); }
const myNick = nickIn || nav.bdNick || me, real = myNick === me || personAlias(me).includes(myNick);
const fakeC = !hide && !real && [p, ...(p.comments || [])].some(c => !c.mine && c.nick === myNick);
const fakeN = !hide && !real && !fakeC && [...PROF.entries()].some(([n, v]) => !v.isUser && (n === myNick || personAlias(n).includes(myNick)));
const fake = fakeC || fakeN;
const mine = { nick: hide ? (anon ? 'ㅇㅇ' : '익명') : myNick, ip: hide && anon ? '125.18' : '', text, ago: '방금', likes: 0, mine: true };
const to = Number.isInteger(nav.bdReplyTo) && p.comments[nav.bdReplyTo] ? nav.bdReplyTo : null, parent = to != null ? p.comments[to] : null;
let pos = p.comments.length;
if (to != null) { pos = to + 1; while (p.comments[pos]?.reply) pos++; mine.reply = true; mine.to = (parent.nick || "익명") + (parent.ip ? "(" + parent.ip + ")" : ""); }
p.comments.splice(pos, 0, mine); nav.bdReplyTo = null;
const at = pos + 1;
bdTyping = i; bdTypingAt = pos; await setValue('board:' + chatIdFromPath(), JSON.stringify(boardData)); keepView();
try {
const ctx = [`[게시판] ${p.board || ''} (분위기: ${vibe || '자유'})`, `[글] ${p.title || ''}\n${p.body || ''}`, `[글쓴이] ${p.nick || '익명'}${p.ip ? `(${p.ip})` : ''}`,
'[댓글]', ...p.comments.filter(c => c !== mine).slice(-12).map(c => `${c.reply ? 'ㄴ ' : ''}${tagOf(c)}${c.mine ? ' [← 새 댓글 쓴 사람이 앞서 단 댓글' + (fake ? '(닉 따라 쓴 사람, 원래 주인 아님)' : '') + ']' : ''}: ${c.text || ''}`),
'(대괄호 [← …] 표시는 너만 아는 정보다. 그 표시가 붙은 댓글은 원래 그 닉네임 주인이 쓴 게 아니라 새 댓글 쓴 사람이 쓴 것이다. 원래 주인은 그 댓글을 자기가 썼다고 하지 않는다)',
...(parent ? [`[답글 대상 댓글] ${tagOf(parent)}: ${parent.text || ''} — 새 댓글은 이 댓글에 단 답글이다. 대댓글러들은 이 둘의 대화에 끼어든다(원댓글 쓴 사람이 다시 반박해도 됨)`] : []),
`[새 댓글] ${tagOf(mine)}${fakeC ? ' ← 같은 닉네임을 따라 쓴 다른 사람' : fakeN ? ' ← 노트 속 인물과 이름이 같은 닉네임(그 인물 본인인지는 아무도 모름)' : ''}: ${text}`, `[이번 판 온도] ${dice(['조용히 지나감', '조금 시끌', '시끄러워짐', '시끄러워짐', '판이 크게 터짐'])}${Math.random() < 0.2 ? ' · 어딜 가나 있는 시비꾼 한 명이 낌' : ''}`, ...(fakeN ? [`(새 댓글 닉 '${myNick}'은 노트 속 인물과 이름이 같다. 이 글에는 원래 그 닉네임을 쓰던 댓글러가 없다 — "내가 위에서 단 댓글"처럼 그 닉으로 앞서 댓글을 단 사람을 지어내지 않고, [← …] 표시가 붙은 댓글을 다른 사람이 자기가 썼다고 하지 않는다. 이번 반응: ${dice(['진짜 그 인물인 줄 알고 찐등판이라며 놀람', '닉만 같은 사칭이라고 의심하며 놀림', '그냥 닉네임으로 보고 내용에만 반응', '반반: 찐이라는 쪽과 사칭이라는 쪽이 싸움', '노트 속 그 인물이 몰래 나타나 자기 아니라고 부정(그 인물 성격·말투대로, by에 정본명)'])})`] : []),
...(fakeC ? [`(새 댓글은 '${myNick}' 닉네임을 똑같이 따라 쓴 다른 사람의 댓글이다(원래 주인이 쓴 게 아님). 댓글러들은 이걸 알 수도 모를 수도 있다. 이번 반응: ${dice(anon
? ['대부분 속지만 한 명이 아이피가 다르다고 의심', '아이피 보고 바로 사칭 의심, 몇 명은 그래도 믿음', '원래 주인이 등판해 부정하고 누가 진짜냐로 싸움', '분탕이 사칭에 사칭을 얹어 난장판', '반반: 속는 쪽과 의심하는 쪽이 싸움']
: ['아무도 눈치 못 채고 원래 주인 말로 받아들임', '대부분 속고 한 명만 갸웃', '원래 주인이 등판해 부정하고 누가 진짜냐로 싸움', '분탕이 사칭에 사칭을 얹어 난장판', '반반: 속는 쪽과 의심하는 쪽이 싸움'])}. 속은 사람은 원래 주인이 한 말로 받아들인다)`] : []),'(대댓글의 to에는 위에 나온 작성자 표시(닉네임(아이피))를 그대로 쓴다. 댓글 내용을 to에 쓰지 않는다)', hide ? '(새 댓글 쓴 사람은 익명이다. 댓글러들은 이 사람이 누군지 전혀 모르고, 유저나 노트 속 인물과 엮어 짐작하거나 이름을 부르거나 "본인 등판"처럼 반응하지 않는다. 그냥 지나가던 아무나 단 댓글로 대한다. 말투·글솜씨로 정체를 짐작하는 말은 쓰지 않는다. 단 댓글 안에서 본인이 스스로 누구(유저 본인·노트 속 특정 인물)라고 밝히면, 정체보다 댓글 내용 자체에 반응한다(음지면 내용 갖고 시비·조롱·드립도 그대로). 믿고 신기해하는 쪽, 반신반의하며 떠보는 쪽이 섞이고, 사칭 의심은 많아야 한 명. 정병·망상병·주작 몰이는 아주 가끔만.)' : real ? `(새 댓글은 ${me}이(가) 실명으로 썼다. 댓글러들은 그게 누군지 알아보고 "본인 등판"처럼 반응한다. 단, ${me}의 말을 대신 더 쓰지는 않는다)` : `(새 댓글은 '${myNick}'이라는 닉네임으로 달렸다. 댓글러들은 누군지 전혀 모른다. 말투·글솜씨로 의심하거나 유저·노트 속 인물과 엮어 부르지 않고, 그냥 그 닉네임을 쓰는 낯선 사람으로 대한다. 단 댓글 안에서 본인이 스스로 누구(유저 본인·노트 속 특정 인물)라고 밝히면, 정체보다 댓글 내용 자체에 반응한다(음지면 내용 갖고 시비·조롱·드립도 그대로). 믿고 신기해하는 쪽, 반신반의하며 떠보는 쪽이 섞이고, 사칭 의심은 많아야 한 명. 정병·망상병·주작 몰이는 아주 가끔만. 그 사람 말을 대신 더 쓰지 않는다)`, '', '[기억 노트]', hide || !real ? noUserNote(await etcMemory(chatIdFromPath())) : await etcMemory(chatIdFromPath())].join('\n');
const raw = await askModelRetry(withRules(REPLY_PROMPT, ETC_KO + etcRoll(true)), ctx, '💬대댓글');
let list; try { const t = String(raw).replace(/^```\w*\n?|\n?```$/g, ''), a = t.indexOf('['), b = t.lastIndexOf(']'); list = JSON.parse(t.slice(a, b + 1)); } catch (_) { throw new Error('답을 읽지 못했어요'); }
const known = new Set([tagOf(p), ...p.comments.map(tagOf)]), myTag = tagOf(mine);
const replies = [];
const near = (a, b) => { if (a.size < 6 || b.size < 6) return false; let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.min(a.size, b.size) > 0.7; };
const seenG = [grams(text)];
for (const r of (Array.isArray(list) ? list : []).slice(0, 12)) {
{ const g = grams(r.text); if (seenG.some(x => near(g, x))) continue; seenG.push(g); }
const t = String(r.to || '').trim().replace(/^@/, '');
const to = !t || t.includes(me) || personAlias(me).some(n => t.includes(n)) || t.includes(myNick) || !known.has(t) ? myTag : t;
const c = { nick: r.nick || 'ㅇㅇ', ip: anon ? (r.ip || '') : '', text: dropIp(r, r.text), ago: '방금', likes: Number(r.likes) || 0, reply: true, by: r.by || '', to };
replies.push(c); known.add(tagOf(c));
}
p.comments.splice(at, 0, ...replies);
await setValue('board:' + chatIdFromPath(), JSON.stringify(boardData));
} catch (e) { toast('대댓글 받기 실패 · ' + e.message, 'err'); }
finally { bdTyping = null; bdTypingAt = -1; keepView(); }
};
boardHtml = function boardHtml() {
if (!snapshot?.note && !freshTurns()) return emptyBox('아직 대화가 없어요. RP를 조금 하고 나면 이 세계의 커뮤니티를 열어 볼 수 있어요.');
const head = devSeg();
if (!boardData && etcGen()) return head + genCard();
if (!boardData) return head + genCard() + `<div class="bd"><div class="bd-empty"><b>이 세계의 커뮤니티</b><small>자유·익명·음지 게시판을 한 번에 · AI를 1번 불러요 · 기억 노트엔 안 들어가요</small>
      <button class="ph-make" data-act="bdrange">🗨 커뮤니티 열어 보기</button></div></div>${nav.bdRange ? rangeSheet('만들기') : ''}`;
const d = boardData.data || {}, posts = d.posts || [];
const boards = (d.boards || [...new Set(posts.map(p => p.board).filter(Boolean))]).map(b => typeof b === 'string' ? { name: b, vibe: '' } : b);
const vibeOf = name => boards.find(b => b.name === name)?.vibe || '';
const seen = nav.bdSeen || (nav.bdSeen = new Set());
const npcOf = by => { const c = canon(by); return c && (CANON.includes(c) || PROF.has(c)) && !PROF.get(c)?.isUser ? c : ''; };
const reveal = (by, key) => { const who = npcOf(by); return who ? `<button class="bd-by" data-act="bdwho" data-arg="${esc(key)}">${seen.has(key) ? `✍ ${esc(who)}` : '작성자 몰래 보기'}</button>` : ''; };
const nick = x => `${esc(x.nick || '익명')}${x.ip ? `<span class="bd-ip">(${esc(x.ip)})</span>` : ''}`;
const cmtN = p => (p.comments || []).length;
const fresh = p => !!p.batch && p.batch === boardData?.refreshed;
const row = ([p, i]) => `<button class="bd-row" data-act="bdgo" data-arg="${i}"><b>${p.hot ? '<em class="bd-hot">HOT</em>' : (p.likes || 0) >= 50 ? '<em class="bd-best">개념</em>' : ''}<span class="bd-tag">[${esc(p.board || '')}]</span> ${esc(p.title || '')}${cmtN(p) ? ` <span class="bd-cn">[${cmtN(p)}]</span>` : ''}${fresh(p) ? ' <em class="bd-n">NEW</em>' : ''}</b>
      <small>${nick(p)} · ${esc(p.ago || '')} · 조회 ${fmt(p.views || 0)} · 추천 ${fmt(p.likes || 0)}</small></button>`;
const all = posts.map((p, i) => [p, i]);
const open = nav.bdPost != null && posts[nav.bdPost] ? posts[nav.bdPost] : null;
const cur = open ? open.board : (boards.some(b => b.name === nav.bdBoard) ? nav.bdBoard : '');
const nm = String(d.name || '커뮤니티'), hash = [...nm].reduce((a, ch) => a + ch.codePointAt(0), 0);
const [c1, c2] = [['#FF7A59', '#FFB36B'], ['#7B61FF', '#C08CFF'], ['#13B38B', '#7EDBB8'], ['#E24A6A', '#FF9AA2'], ['#2E3A59', '#6B7FB0'], ['#F2994A', '#F2C94C']][hash % 6];
const members = d.members || 3000 + (hash * 37) % 47000, today = Math.round(members * 0.08);
const refreshBtn = open ? '' : `<span class="bd-tools" style="position:absolute;right:12px;top:0;margin:0">${posts.some(p => p.putAt) || (snapshot?.all || []).some(m => msgRole(m) === 'assistant' && msgText(m).includes('📱 커뮤니티')) ? `<button data-act="bdunput" style="font-size:11.5px;padding:4px 9px"${busyNow ? ' disabled' : ''}>${busyNow ? '빼는 중…' : '넣은 글 빼기'}</button> ` : ''}<button data-act="bdrefresh" data-arg="${esc(cur)}" style="font-size:11.5px;padding:4px 9px"${busyNow ? ' disabled' : ''}>${busyNow ? '불러오는 중…' : cur ? '🔄 이 게시판 새로고침' : '🔄 전체 새로고침'}</button></span>`;
const bar = `<div class="bd-cover" style="background:linear-gradient(135deg,${c1},${c2})"></div>
      <div class="bd-head"><span class="bd-logo" style="background:linear-gradient(135deg,${c1},${c2})">${esc([...nm.replace(/\s/g, '')].slice(0, 2).join(''))}</span>
        <span class="bd-hn"><b>${esc(nm)}</b><small>${esc(d.about || '')}</small><small>회원 ${fmt(members)} · 오늘 방문 ${fmt(today)}</small></span>${refreshBtn}</div>
      <div class="bd-menu">${[{ name: '' }, ...boards].map(b => `<button data-act="bdboard" data-arg="${esc(b.name)}" aria-pressed="${b.name === cur && !open}">${b.name ? `${VIBE[b.vibe] || ''} ${esc(b.name)}` : '메인'}</button>`).join('')}</div>`;
let inner;
if (open) {
const p = open;
inner = `<div class="bd-post"><p class="bd-crumb"><button data-act="bdboard" data-arg="${esc(p.board || '')}">‹ ${VIBE[vibeOf(p.board)] || ''} ${esc(p.board || '목록')}</button></p>
          <h4>${p.hot ? '<em class="bd-hot">HOT</em>' : ''}${esc(p.title || '')}</h4>
          <p class="bd-author"><span class="av bd-av">${esc([...String(p.nick || '익')][0])}</span><span><b>${nick(p)}</b> ${reveal(p.by, `${nav.bdPost}:p`)}<small>${esc(p.ago || '')} · 조회 ${fmt(p.views || 0)} · 추천 ${fmt(p.likes || 0)} · 댓글 ${cmtN(p)}</small></span></p>
          <div class="bd-body">${(() => { let html = '', cur = [], blank = 0; const flush = () => { if (cur.length) html += '<p>' + cur.map(esc).join('<br>') + '</p>'; cur = []; }; for (const raw of String(p.body || '').split('\n')) { const l = raw.trim(); if (!l) { blank++; continue; } if (blank && (cur.length || html)) { flush(); if (blank > 1) html += '<i class="bd-gap" style="height:' + Math.min(blank - 1, 12) * 25 + 'px"></i>'; } blank = 0; cur.push(l); } flush(); return html; })()}</div>
          <div class="bd-vote"><button data-act="bdvote" data-arg="up" aria-pressed="${p.myVote === 'up'}">👍 추천 <b>${fmt(p.likes || 0)}</b></button><button data-act="bdvote" data-arg="down" aria-pressed="${p.myVote === 'down'}">👎 비추 <b>${fmt(p.dislikes ?? Math.round((p.likes || 0) / 9))}</b></button><button data-act="bdput" aria-pressed="${!!p.putAt}"${busyNow ? ' disabled' : ''}>💬 ${p.putAt ? '대화에 넣음' : '대화에 넣기'}</button></div></div>
        ${(() => { const key = c => { const o = c._src || c; if (!o.id) o.id = Math.random().toString(36).slice(2, 9); return `${nav.bdPost}:${o.id}`; };
const cs = p.comments || [], to = Number.isInteger(nav.bdReplyTo) && cs[nav.bdReplyTo] ? nav.bdReplyTo : -1;
let end = to; if (to >= 0) while (cs[end + 1]?.reply) end++;
const replyBox = () => `<div class="bd-write bd-write-r"><label class="bd-anon"><input type="checkbox" data-act="bdanon" data-out="bdAnonR"${nav.bdAnon === false ? '' : ' checked'}>익명</label>${nav.bdAnon === false ? `<input type="text" class="bd-nick" data-out="bdNickR" maxlength="20" placeholder="닉네임" value="${esc(nav.bdNick || [...PROF.entries()].find(([, v]) => v.isUser)?.[0] || '')}">` : ''}<input type="text" data-out="bdCmtR" maxlength="300" placeholder="${esc((cs[to]?.nick || '익명') + (cs[to]?.ip ? '(' + cs[to].ip + ')' : ''))}님에게 답글" autocomplete="off"><button data-act="bdcmt"${bdTyping != null ? ' disabled' : ''}>등록</button><button class="bd-x" data-act="bdrep" data-arg="" aria-label="답글 취소">✕</button></div>`;
const cm = c => { const idx = (p.comments || []).indexOf(c._src || c);
if (c.reply && !c.to && idx > 0) { const cs0 = p.comments || []; let j = idx - 1; while (j > 0 && cs0[j].reply) j--; const par = cs0[j]; if (par && par !== c) c = { ...c, to: (par.nick || '익명') + (par.ip ? `(${par.ip})` : '') }; }
return `<div class="bd-c${c.reply ? ' re' : ''}${c.mine ? ' mine' : ''}${nav.bdReplyTo === idx && !c._src ? ' to' : ''}"><p class="bd-cw">${c.reply ? '<i>ㄴ</i>' : ''}<b>${nick(c)}</b>${c.mine ? '<em class="bd-me">나</em>' : ''}${!c.mine && c.nick && c.nick === p.nick && (c.ip || '') === (p.ip || '') ? '<em class="bd-op">글쓴이</em>' : ''} ${reveal(c.by, key(c))}<small>${esc(c.ago || '')}${c.likes ? ` · 추천 ${c.likes}` : ''}</small>${c._src || bdTyping != null ? '' : `<button class="bd-rep" data-act="bdrep" data-arg="${idx}">답글</button>`}</p><p class="bd-ct">${c.reply && c.to ? `<span class="bd-to">@${esc(c.to)}</span> ` : ''}${esc(c.text || '')}</p></div>`
+ (!c._src && bdTyping === nav.bdPost && idx === bdTypingAt ? '<div class="bd-c re bd-typing"><p class="bd-cw"><i>ㄴ</i><b>ㅇㅇ</b><small>방금</small></p><p class="bd-ct"><span class="dots"><i></i><i></i><i></i></span> 댓글 다는 중</p></div>' : '')
+ (!c._src && to >= 0 && idx === end && bdTyping == null ? replyBox() : ''); };
const target = Number.isInteger(nav.bdReplyTo) ? (p.comments || [])[nav.bdReplyTo] : null;
const best = [...(p.comments || [])].filter(c => (c.likes || 0) >= 10).sort((a, b) => (b.likes || 0) - (a.likes || 0)).slice(0, 2);
return (best.length ? `<div class="bd-cmts bd-bestc"><p class="bd-ch">🏆 베스트 댓글</p>${best.map(c => cm({ ...c, reply: false, _src: c })).join('')}</div>` : '')
+ `<div class="bd-cmts"><p class="bd-ch">전체 댓글 <b>${cmtN(p)}</b>개</p>${(p.comments || []).map(cm).join('')}`
+ `<div class="bd-write"><label class="bd-anon"><input type="checkbox" data-act="bdanon" data-out="bdAnon"${nav.bdAnon === false ? '' : ' checked'}>익명</label>${nav.bdAnon === false ? `<input type="text" class="bd-nick" data-out="bdNick" maxlength="20" placeholder="닉네임" value="${esc(nav.bdNick || [...PROF.entries()].find(([, v]) => v.isUser)?.[0] || '')}">` : ''}<input type="text" data-out="bdCmt" maxlength="300" placeholder="댓글을 입력하세요" autocomplete="off"><button data-act="bdcmt"${bdTyping != null ? ' disabled' : ''}>등록</button></div></div>`; })()}
        <p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="post">이미지로 저장</button></p>`;
} else if (!cur) {
const hot = all.filter(([p]) => p.hot).concat(all.filter(([p]) => !p.hot).sort((a, b) => (b[0].likes || 0) - (a[0].likes || 0))).slice(0, 5);
const notices = d.notices || [], spots = d.hotspots || [];
const latest = all.filter(([, i]) => !hot.some(([, j]) => j === i)).slice(0, 10);
inner = (notices.length ? `<div class="bd-notice">${notices.map(n => `<details><summary><em>${esc(n.kind === '핫플 알림' ? '🔔 핫플' : n.kind || '공지')}</em>${esc(n.title || '')}</summary><p>${esc(n.body || '')}</p></details>`).join('')}</div>` : '')
+ (() => { const nw = all.filter(([p]) => fresh(p)).slice(0, 5); return nw.length ? `<p class="bd-sec">🆕 방금 올라온 글</p><div class="bd-list">${nw.map(row).join('')}</div>` : ''; })()
+ (hot.length ? `<p class="bd-sec">🔥 실시간 HOT</p><div class="bd-rank">${hot.map(([p, i], n) => `<button data-act="bdgo" data-arg="${i}"><em>${n + 1}</em><span><span class="bd-tag">[${esc(p.board || '')}]</span> ${esc(p.title || '')}${cmtN(p) ? ` <span class="bd-cn">[${cmtN(p)}]</span>` : ''}</span></button>`).join('')}</div>` : '')
+ (latest.length ? `<p class="bd-sec">🕘 최신글</p><div class="bd-list">${latest.map(row).join('')}</div>` : '')
+ (spots.length ? `<p class="bd-sec">📍 요즘 핫플</p><div class="bd-spots">${spots.map(s => `<span><b>${esc(s.name || '')}</b>${s.note ? `<small>${esc(s.note)}</small>` : ''}</span>`).join('')}</div>` : '')
+ boards.map(b => { const shown = new Set([...hot, ...latest].map(([, i]) => i)), list = all.filter(([p, i]) => p.board === b.name && !shown.has(i)).slice(0, 3); return list.length ? `<button class="bd-sec bd-more" data-act="bdboard" data-arg="${esc(b.name)}">${VIBE[b.vibe] || ''} ${esc(b.name)} <span>›</span></button><div class="bd-list">${list.map(row).join('')}</div>` : ''; }).join('')
+ `<p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="home">이미지로 저장</button></p>`;
} else {
const mine = all.filter(([p]) => p.board === cur), PER = 10, pages = Math.max(1, Math.ceil(mine.length / PER));
const pg = Math.min(pages, Math.max(1, (nav.bdPage || {})[cur] || 1));
const pager = pages > 1 ? `<div class="bd-pager">${pg > 1 ? `<button data-act="bdpage" data-arg="${esc(cur)}|${pg - 1}">‹</button>` : ''}${Array.from({ length: pages }, (_, k) => k + 1).filter(k => k === 1 || k === pages || Math.abs(k - pg) <= 2).map((k, j, a) => (j && k - a[j - 1] > 1 ? '<span>…</span>' : '') + `<button data-act="bdpage" data-arg="${esc(cur)}|${k}" aria-pressed="${k === pg}">${k}</button>`).join('')}${pg < pages ? `<button data-act="bdpage" data-arg="${esc(cur)}|${pg + 1}">›</button>` : ''}</div>` : '';
inner = `<p class="bd-sec">${VIBE[vibeOf(cur)] || ''} ${esc(cur)} <small class="pdim">${esc(vibeOf(cur))} · 글 ${mine.length}개</small></p><div class="bd-list">${mine.slice((pg - 1) * PER, pg * PER).map(row).join('') || '<p class="pc-empty">글이 없어요</p>'}</div>${pager}
        <p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="board">이미지로 저장</button> · <button class="linkbtn" data-act="bddel" data-arg="board:${esc(cur)}">이 게시판 비우기</button></p>`;
}
return head + genCard() + `<div class="bd">${bar}${inner}</div><p class="muted" style="text-align:center;margin:10px 0 4px">${boardData.turns}턴 시점에 만든 커뮤니티${boardData.from ? ` · ${boardData.from}~${boardData.to}턴 대화 참고` : ''} · <button class="linkbtn" data-act="bdrange">다시 만들기</button></p>${nav.bdRange ? rangeSheet('다시 만들기') : ''}${devImgSheet()}`;
};
const NEWS_PROMPT = "너는 RP 세계 안의 음지 찌라시 포털 뉴스 화면을 만든다. 기자들은 사실상 음지 커뮤 출신이라 기사체 흉내만 낼 뿐 속은 막장이다. [기억 노트]나 [대화 원문]의 사건·인물로 쓴다.\n- 이 지침에는 일부러 예시 문장을 하나도 넣지 않았다. 제목·검색어·본문·댓글은 전부 이 이야기의 디테일로 처음부터 새로 짓는다. 상투 표현, 같은 말머리, 같은 말버릇을 되풀이하지 않는다. 다시 만들 때마다 전혀 다른 결과가 나와야 한다.\n- 짧고 세게: 기사는 길게 늘어놓지 않는다. 한 기사 = 한 방. 읽자마자 웃기거나 어이없어야 한다.\n- 구라는 화끈하게: 진짜·반반 기사는 노트·원문에 실제로 있는 씨앗(장면·지문·대사·물건·옷·장소·시간대·관계)에서 출발해 막장으로 부풀린다. 구라 기사는 씨앗 없이 아예 처음부터 지어낸 개웃긴 가짜뉴스도 된다: 인물들의 성격·관계·말버릇을 아는 사람이면 빵 터질 만큼 그럴듯하게 황당한 창작 사건. 사소한 일일수록 터무니없는 스케일로(나라가 뒤집히는 수준), 반전에 반전, 쌍방 폭로전, 엉뚱한 배후설, 음모론. 정색한 기사체로 쓸수록 더 웃기게.\n- 수위는 마라맛: 성인 인물의 연애·스킨십·성인 스캔들, 돈, 폭력 시비, 유출설, 갑질, 과거사를 의혹·소문으로 끝까지 키운다. 성인 인물에 대한 야한 유출설·성인 루머도 소문·헤드라인 수준으로는 된다. 노골적인 성행위 묘사는 쓰지 않는다.\n- 유저(사용자 캐릭터)는 기사에서 실명을 쓰지 않는다. 진짜 기사처럼 성에 모 씨를 붙이거나, 역할에 A씨처럼 가린다(검색어·댓글도 마찬가지로 실명 대신 가린 이름이나 별명). 유저의 대사·속마음은 지어내지 않고, 유저는 댓글을 쓰지 않는다. NPC는 실명으로 써도 된다.\n- 진짜와 구라를 섞는다: 기사마다 fact를 진짜|반반|구라 중 하나로. 진짜 1~2개·반반 1~2개·나머지 구라. 진짜·반반은 proof에 근거를 (N턴) \"원문 15~60자 그대로\" 형식으로(대사든 지문이든 원문 그대로). 구라는 proof 빈칸. 겉으로는 구분되지 않게.\n- 포털 이름 하나(지어낸 것, 실제 포털·언론사 이름 금지).\n- 실시간 검색어 10개: 사생활을 파고드는 악랄한 연관검색어와, 인물 이름에 원문 속 사소한 물건·행동을 붙여 대단한 사건처럼 이름 붙인 병맛 밈 조어를 반반. 열 개가 모두 다른 형태. state는 new|up|down|same.\n- 검색어마다 검색 결과: related(연관검색어 3~4개, 더 악랄하게), hits(조각 2개: src는 카페·블로그·지식인·SNS·동영상 중 서로 다르게, title과 한 줄 text, 출처마다 말투가 확 다르게).\n- 기사 5개. 다섯 개가 전부 다른 종류여야 한다: 스캔들 종류(연애·성인 루머·돈·폭력·유출·과거사·갑질·황당 사건 등)도, 매체 성격도, 제목 짜는 방식도, 진짜/반반/구라도 겹치지 않게 고루. cat은 속보·단독·연예·찌라시 중에서. 제목은 악랄한 낚시, 기사마다 제목 짜는 방식이 달라야 한다.\n- 본문 2~4문단, 문단마다 한두 문장. 익명 관계자 증언, 확인 안 된 정황, 어이없는 결론. 찌라시는 받은글 메신저 말투. 기사마다 사진 1장을 [사진: 이모지 2~6개 짧은 캡션] 한 줄로(이모지로 장면을 천박하고 웃기게, 기사마다 다른 조합).\n- 언론사·기자 이름은 지어낸 것.\n- 기사마다 댓글 8~12개. 댓글러마다 디시(갤러리마다 다름)·일베·메갈·워마드·더쿠·여시·인스티즈·네이트판·에펨·루리웹·엠팍·블라인드·에타·카페·맘카페·트위터(X)·오타쿠 커뮤 중 서로 다른 커뮤 말투로 부딪치게, 유행어·밈도 매번 다르게. 음지 커뮤 말투: 반말·초성체·비속어·병맛 드립·밈·말장난·받아치기, 일베식 어미와 메갈식 미러링 말투도 섞어 서로 싸우게(말투만, 현실 성별·지역·집단 멸칭은 금지). 진지한 댓글은 조롱당한다. 악플·조리돌림·음모론·편 가르기 싸움·기자 욕·쉴드 치다 역풍. 공감 1위는 제일 독하거나 제일 웃긴 댓글. 댓글끼리 말투와 드립이 하나도 겹치지 않게. 닉은 아이디 앞 네 글자에 별표 네 개로 가린 꼴.\n- 클린봇: 댓글 중 욕설·인신공격·성적 농담이 센 것에는 clean을 true로 둔다(화면에서 가려 두고, 눌러야 보이게 함). 수위를 낮추지 말고 그대로 쓰되 표시만 한다. 기사마다 2~4개쯤.\n- 댓글 이모지는 어울리는 댓글에만(조롱·비꼼·과몰입용으로, 사람마다 버릇이 다르게). 쓰는 양은 아래 주사위 줄을 따른다. 모든 댓글에 이모지가 붙으면 실패다. 기사 사진 캡션의 이모지 2~6개는 그대로 둔다.\n- 노트 인물(NPC)이 몰래 댓글을 다는 일은 아주 가끔(전체에서 0~1개): 그 인물 성격·말투 그대로, by에 그 인물 정본명. 그 인물이 모르는 정보는 쓰지 않는다.\n- 이 세계 안의 황색 보도일 뿐 RP 본편 설정은 아니다. 실제 원문 사건의 결과를 뒤집어 단정하지는 않는다.\n- 쓰지 않는 것: 미성년자(또는 나이가 확실하지 않은 인물)에 대한 성적인 내용, 현실의 특정 집단 혐오, 실존 인물·실존 언론사 이름.\n[출력] JSON 하나만. 설명·코드블록 금지.\n{\"portal\":\"\",\"trends\":[{\"word\":\"\",\"state\":\"new\",\"related\":[\"\"],\"hits\":[{\"src\":\"\",\"title\":\"\",\"text\":\"\"}]}],\"articles\":[{\"cat\":\"\",\"title\":\"\",\"press\":\"\",\"reporter\":\"\",\"ago\":\"\",\"views\":0,\"fact\":\"\",\"proof\":\"\",\"body\":\"\",\"comments\":[{\"nick\":\"\",\"text\":\"\",\"likes\":0,\"dislikes\":0,\"ago\":\"\",\"by\":\"\",\"clean\":false}]}]}";
const NEWS_MORE = '\n\n[이번엔 \'새 이야기 반영\']\n- 이미 있는 포털에 방금 올라온 새 기사만 3~4개 쓴다. 기존 기사와 제목 짜는 방식·말머리·댓글 드립이 겹치지 않게. 포털 이름은 다시 만들지 않는다. JSON은 {"trends":[...],"articles":[...]} 하나만(기사 모양은 위와 같다).\n- 새 기사는 맨 아래 [새로 나온 대화]의 일을 주로 다룬다. ago는 방금·몇 분 전. 실시간 검색어 10개도 지금 기준으로 다시 낸다.\n- [이미 있는 기사 제목]과 겹치지 않게, 이어지는 후속 보도·반박 기사는 좋다.';
makeNews = async function makeNews(from = 0, to = 0, update = false) {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot) return;
const upd = update && newsData?.data ? newsData : null;
if (upd) { from = recUpto(upd) + 1; to = turnEnd(); if (from > to) { toast('지난번 뒤로 새 대화가 없어요.', 'info', 2500); return; } }
busyOn(true); startGen('news'); render(); toast(upd ? '새 기사를 불러오는 중이에요… (10~30초)' : '뉴스를 여는 중이에요… (30초~1분)');
try {
const users = [...PROF.entries()].filter(([, v]) => v.isUser).map(([n]) => n);
const who = users.length ? `[유저] ${users.join(', ')} — 이 사람의 댓글·대사는 만들지 말 것` : '[유저] 노트에 표시 없음 — RP 상대로 보이는 주인공의 댓글·대사는 만들지 말 것';
const base = snapshot.note ? ['[기억 노트]', dropProofLines(noteMemory())] : [await etcMemory(chatId, upd ? upd.from : from, upd ? upd.to : to)];
const more = upd ? ['', `[포털] ${upd.data.portal || ''}`, '[이미 있는 기사 제목]', (upd.data.articles || []).slice(0, 40).map(a => a.title).join('\n'), await rangeLogText(chatId, from, to, '새로 나온 대화 — 새 기사는 이 일들을 주로 다룰 것', 60000)]
: snapshot.note ? [await rangeLogText(chatId, from, to, '이 장면들을 기사 화제로 특히 많이 쓸 것')] : [];
const raw = await askModelRetry(withRules(NEWS_PROMPT, ETC_KO + etcRoll()) + (upd ? NEWS_MORE : ''), [who, wikiData?.data?.site ? '[같은 세계의 위키 이름] ' + wikiData.data.site + ' — 포털 이름도 같은 브랜드로 맞춘다' : '', '', ...base, ...more].join('\n'), upd ? '📰뉴스 새 기사' : '📰뉴스');
let data; try { data = parseJsonLoose(raw); } catch (_) { throw new Error('AI 답을 읽지 못했어요. 한 번 더 눌러 주세요.'); }
const strip = a => ({ ...a, comments: (a.comments || []).filter(c => !users.some(u => c.by === u || c.nick === u)) });
if (upd) {
const norm = t => String(t || '').replace(/[\s\p{P}\p{S}]/gu, ''), have = new Set((upd.data.articles || []).map(a => norm(a.title)));
const batch = (upd.refreshed || 0) + 1, add = (data.articles || []).filter(a => a?.title && !have.has(norm(a.title))).slice(0, 10).map(a => ({ ...strip(a), batch }));
if (!add.length) throw new Error('새 기사가 오지 않았어요. 한 번 더 눌러 주세요.');
upd.data.articles = [...add, ...(upd.data.articles || [])].slice(0, 80); if ((data.trends || []).length) upd.data.trends = data.trends;
upd.refreshed = batch; upd.upto = to;
} else newsData = { at: Date.now(), turns: snapshot.note?.turns || 0, from, to, upto: to || turnEnd(), data: { ...data, articles: (data.articles || []).map(strip) } };
await setValue('news:' + chatId, JSON.stringify(newsData));
nav.nwArt = null; nav.nwCat = ''; toast(upd ? '새 기사가 올라왔어요 📰' : '뉴스가 열렸어요 📰', 'ok', 2500);
} catch (e) { toast('뉴스 만들기 실패 · ' + errMsg(e), 'err'); }
finally { busyOff(); render(); }
};
const photoHtml = (raw, cls) => { const t = String(raw || '').replace(/^\[사진\s*[:：]?\s*|\]$/g, '').trim(), m = t.match(/^[\p{Extended_Pictographic}\u200d\ufe0f\s]+/u), em = m ? m[0].trim() : '', cap = t.slice(m ? m[0].length : 0).trim();
return `<p class="${cls}">${em ? `<span class="nw-em">${esc(em)}</span>` : ''}<small>${esc(cap || (em ? '' : t))}</small></p>`; };
newsHtml = function newsHtml() {
const head = devSeg();
if (!snapshot?.note && !freshTurns()) return head + emptyBox('아직 대화가 없어요.');
const sheet = nav.bdRange && nav.rgKind === 'news' ? rangeSheet(newsData ? '다시 만들기' : '만들기') : '';
if (!newsData && etcGen()) return head + genCard();
if (!newsData) return head + genCard() + `<div class="bd"><div class="bd-empty"><b>이 세계의 뉴스</b><small>속보·단독·연예·찌라시 기사와 실시간 검색어를 한 번에 · AI를 1번 불러요 · 기억 노트엔 안 들어가요</small><button class="ph-make" data-act="nwrange">📰 뉴스 열어 보기</button></div></div>${sheet}`;
const d = newsData.data || {}, arts = d.articles || [], trends = (d.trends || []).slice(0, 10);
const cats = [...new Set(arts.map(a => a.cat).filter(Boolean))];
const open = nav.nwArt != null && arts[nav.nwArt] ? arts[nav.nwArt] : null, cur = !open && cats.includes(nav.nwCat) ? nav.nwCat : '';
const seen = nav.bdSeen || (nav.bdSeen = new Set());
const npcOf = by => { const c = canon(by); return c && (CANON.includes(c) || PROF.has(c)) && !PROF.get(c)?.isUser ? c : ''; };
const reveal = (by, key) => { const w = npcOf(by); return w ? `<button class="bd-by" data-act="bdwho" data-arg="${esc(key)}">${seen.has(key) ? `✍ ${esc(w)}` : '작성자 몰래 보기'}</button>` : ''; };
const nwSeen = () => nav.nwOpen || (nav.nwOpen = new Set());
const cmtN = a => (a.comments || []).length, fresh = a => !!a.batch && a.batch === newsData.refreshed;
const tag = a => a.cat ? `<em class="nw-cat${/속보|단독/.test(a.cat) ? ' hot' : ''}">${esc(a.cat)}</em>` : '';
const row = ([a, i]) => `<button class="bd-row" data-act="nwgo" data-arg="${i}"><b>${tag(a)}${esc(a.title || '')}${cmtN(a) ? ` <span class="bd-cn">[${cmtN(a)}]</span>` : ''}${fresh(a) ? ' <em class="bd-n">NEW</em>' : ''}</b><small>${esc(a.press || '')} · ${esc(a.ago || '')}${a.views ? ` · 조회 ${fmt(a.views)}` : ''}</small></button>`;
const nm = '랙시뉴스', [c1, c2] = boardColors(nm);
const bar = `<div class="nw-top"><b class="nw-logo" style="color:${c1}">${esc(nm)}</b><span class="nw-search" style="border-color:${c1}"><span>${esc(trends[0]?.word || '')}</span><i style="background:${c1}">🔍</i></span></div>
      <p class="nw-date">${phClock().t} 기준 · 기사 ${arts.length}건${arts.some(a => /진짜/.test(a.fact)) ? ` · 이 중 진짜는 ${arts.filter(a => /진짜/.test(a.fact)).length}개` : ''}</p>`;
const all = arts.map((a, i) => [a, i]); let inner;
const tr = !open && nav.nwTrend != null ? trends[nav.nwTrend] : null;
if (tr) {
const words = String(tr.word || '').split(/\s+/).filter(w => w.length >= 2), hitArt = all.filter(([a]) => words.some(w => (a.title + ' ' + a.body).includes(w))).slice(0, 4);
const src = { 카페: '☕', 블로그: '📝', 지식인: '❓', SNS: '🐦', 동영상: '▶' };
inner = `<div class="nw-sr"><p class="bd-crumb"><button data-act="nwtrend" data-arg="">‹ 메인</button></p><p class="nw-q">'<b>${esc(tr.word || '')}</b>' 검색 결과</p>
          ${(tr.related || []).length ? `<p class="nw-sub">연관검색어</p><div class="nw-rel">${tr.related.map(w => `<span>${esc(w)}</span>`).join('')}</div>` : ''}
          ${hitArt.length ? `<p class="nw-sub">뉴스</p><div class="bd-list">${hitArt.map(row).join('')}</div>` : ''}
          ${(tr.hits || []).length ? `<p class="nw-sub">카페·블로그·지식인</p>${tr.hits.map(h => `<div class="nw-hit"><small>${src[h.src] || '·'} ${esc(h.src || '')}</small><b>${esc(h.title || '')}</b><p>${esc(h.text || '')}</p></div>`).join('')}` : ''}
          ${nwSearching === nav.nwTrend ? '<p class="nw-sub"><span class="dots"><i></i><i></i><i></i></span> 검색 결과 불러오는 중…</p>' : !(tr.hits || []).length ? `<p class="nw-sub"><button class="linkbtn" data-act="nwsearch" data-arg="${nav.nwTrend}">카페·블로그·지식인 검색 결과 불러오기 (AI 1번)</button></p>` : ''}</div>
        <p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="home">이미지로 저장</button></p>`;
} else if (open) {
const a = open, cs = [...(a.comments || [])].sort((x, y) => (y.likes || 0) - (x.likes || 0));
inner = `<div class="bd-post"><p class="bd-crumb"><button data-act="nwcat" data-arg="">‹ 메인</button></p>
          <h4>${tag(a)}${esc(a.title || '')}</h4>
          <p class="nw-meta"><b>${esc(a.press || '')}</b> · ${esc(a.reporter || '')} · ${esc(a.ago || '')}${a.views ? ` · 조회 ${fmt(a.views)}` : ''}</p>
          <div class="bd-body nw-body">${String(a.body || '').split('\n').filter(l => l.trim()).map(l => /^\[사진/.test(l.trim()) ? photoHtml(l.trim(), 'nw-photo') : `<p>${mdLite(esc(l))}</p>`).join('')}</div>${(() => { const on = (nav.nwFact || new Set()).has(nav.nwArt), f = /진짜/.test(a.fact) ? ['✅', '진짜'] : /반/.test(a.fact) ? ['🤏', '반반'] : a.fact ? ['🧢', '구라'] : null;
return f ? `<div class="nw-fact">${on ? `<p><b>${f[0]} ${f[1]}</b>${a.proof ? ` · 근거 ${esc(a.proof)}` : f[1] === '구라' ? ' · 원문에 없는 얘기예요' : ''}</p>` : ''}<button class="linkbtn" data-act="nwfact">${on ? '팩트체크 닫기' : '🔍 팩트체크'}</button></div>` : ''; })()}</div>
        <div class="bd-cmts"><p class="bd-ch">댓글 <b>${cmtN(a)}</b>개 · 공감순</p>${cs.map((c, k) => `<div class="bd-c"><p class="bd-cw"><b>${esc(c.nick || '익명')}</b> ${reveal(c.by, `n${nav.nwArt}:${k}`)}<small>${esc(c.ago || '')}</small></p>${c.clean && !nwSeen().has(`${nav.nwArt}:${k}`) ? `<p class="bd-ct nw-hid"><button data-act="nwclean" data-arg="${nav.nwArt}:${k}">🤖 클린봇이 가린 댓글 · 눌러서 보기</button></p>` : `<p class="bd-ct">${esc(c.text || '')}</p>`}<p class="nw-react"><span>공감 ${fmt(c.likes || 0)}</span><span>비공감 ${fmt(c.dislikes || 0)}</span></p></div>`).join('')}</div>
        <p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="post">이미지로 저장</button></p>`;
} else {
const ar = st => st === 'new' ? '<i class="nw-tn">NEW</i>' : st === 'up' ? '<i class="nw-tu">▲</i>' : st === 'down' ? '<i class="nw-td">▼</i>' : '<i class="nw-ts">–</i>';
inner = (!cur && trends.length ? `<p class="bd-sec">🔎 실시간 검색어</p><div class="bd-rank nw-trends">${trends.map((t, n) => `<button data-act="nwtrend" data-arg="${n}"><em>${n + 1}</em><span>${esc(t.word || '')}</span>${ar(t.state)}</button>`).join('')}</div>` : '')
+ `<p class="bd-sec">📰 많이 본 뉴스</p><div class="bd-list">${all.map(row).join('') || '<p class="pc-empty">기사가 없어요</p>'}</div>` + `
        <p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="home">이미지로 저장</button></p>`;
}
const end = turnEnd(), up = recUpto(newsData);
return head + genCard() + `<div class="bd">${bar}${inner}</div><p class="muted" style="text-align:center;margin:10px 0 4px">${newsData.turns}턴 시점에 만든 뉴스${newsData.from ? ` · ${newsData.from}~${newsData.to}턴 대화 참고` : ''} · <button class="linkbtn" data-act="nwrange">다시 만들기</button>${end > up ? ` · <button class="linkbtn" data-act="nwupd"${busyNow ? ' disabled' : ''}>새 이야기 반영 (${up + 1}~${end}턴)</button>` : ''}</p>${sheet}${devImgSheet()}`;
};
const WIKI_PROMPT = "너는 RP 세계 안의 위키 사이트(나무위키 같은 집단 편집 위키)를 만든다. [기억 노트]나 [대화 원문]의 인물·사건·장소로 문서를 쓴다.\n- 이 지침에는 일부러 예시 문장을 넣지 않았다. 문서 제목·본문·드립·토론·편집 요약은 전부 이 이야기 디테일로 새로 짓는다. 상투 표현과 같은 드립을 되풀이하지 않는다.\n- 위키 이름 하나(지어낸 것, 실제 사이트 이름 금지).\n- 문서 6~8개: 노트 인물마다 하나, 큰 사건·장소·관계 문서 몇 개. kind는 인물|사건|장소|관계|밈.\n- 편집자들은 음지 커뮤 출신 위키러다: 정색한 백과사전체 흉내 속에 취소선 드립(~~지운 척하는 진심~~), 각주 드립, 카더라, 과몰입 TMI, 사소한 디테일 집착, 은근한 비꼼, 고자극 가십을 섞는다. 노골적인 성행위 묘사는 쓰지 않는다.\n- 문서마다 sections 3~5개(개요·상세·논란 및 사건 사고·어록·여담 같은 위키식 목차를 문서마다 다르게). 본문 문장 끝에 [1]처럼 각주 번호를 달고, notes에 각주 내용. 각주 일부는 근거: (N턴) \"원문 15~60자 그대로\"(대사든 지문이든 원문 그대로). 나머지 각주는 드립·카더라·편집자 사담.\n- 논란 및 사건 사고 칸은 서사 속 씨앗을 악의적으로 부풀린 의혹과 아예 지어낸 골때리는 루머를 섞는다(루머는 루머라고 써 둔다).\n- talk(토론) 4~8줄: 문서 한 줄 표현을 두고 편집자들이 음지 말투(디시·일베·메갈·더쿠·에펨 등 서로 다른 말투)로 싸운다. 비속어·조롱 세게, 현실 성별·지역·집단 멸칭은 금지.\n- history(편집 역사) 4~6줄: 편집 전쟁·반달·되돌림·보호 요청이 보이게. who는 아이피나 위키 닉, what은 편집 요약.\n- lock은 보호 상태 한 단어(없으면 빈 칸).\n- 유저(사용자 캐릭터)도 문서가 있고, 비난·조롱·편들기·악플·루머 대상이 되는 것까지 다 열려 있다. 다만 유저의 속마음·대사는 지어내지 않고 겉으로 보인 일로만. 편집자·토론 참가자로 유저를 쓰지 않는다.\n- 노트 인물(NPC)이 몰래 편집하거나 토론에 끼는 일은 아주 가끔(전체에서 0~1개): by에 그 인물 정본명, 그 인물 성격 그대로, 모르는 정보는 쓰지 않는다.\n- 쓰지 않는 것: 미성년자(또는 나이가 확실하지 않은 인물)에 대한 성적인 내용, 현실 집단 혐오, 실존 인물·사이트 이름.\n[출력] JSON 하나만. 설명·코드블록 금지.\n{\"site\":\"\",\"docs\":[{\"title\":\"\",\"kind\":\"\",\"lock\":\"\",\"summary\":\"\",\"sections\":[{\"h\":\"\",\"body\":\"\"}],\"notes\":[\"\"],\"talk\":[{\"nick\":\"\",\"text\":\"\",\"by\":\"\"}],\"history\":[{\"who\":\"\",\"what\":\"\",\"ago\":\"\",\"by\":\"\",\"clean\":false}]}]}";
const WIKI_MORE = "\n\n[이번엔 '새 이야기 반영']\n- 이미 있는 위키에 [새로 나온 대화]의 일을 반영한다. 기존 문서 중 바뀐 문서는 같은 title로 sections를 덧붙이거나 고친 전체 문서로, 새로 생길 만한 문서는 새로 쓴다(바뀐 문서·새 문서만 2~4개). history에는 이번 편집이 맨 위에 보이게.\n- JSON은 {\"docs\":[...]} 하나만(문서 모양은 위와 같다).";
const LIVE_PROMPT = "너는 RP를 드라마로 보고 실시간으로 떠드는 시청자 채팅방을 만든다. [대화 원문]/[기억 노트]의 이번 회차 장면을 시청자들이 지금 막 보고 있다.\n- 이 지침에는 일부러 예시 문장을 넣지 않았다. 채팅·드라마 제목·클립 제목은 전부 이 이야기 디테일로 새로 짓는다. 상투 표현·같은 드립을 되풀이하지 않는다.\n- 드라마 제목 하나(이 이야기에 어울리게 지어낸 것), 이번 화 부제 하나, 시청률(rating, 소수점 한 자리 %). [이어서 방송]이면 제목·부제는 빈 칸으로 두고 앞 채팅 흐름을 이어 간다. [바로 앞 채팅] 끝에 검열된 자막(▒▒ 검열됨)이 있으면, 첫 반응 몇 줄은 검열·모자이크에 대한 불만, 모자이크 너머 상상, 방송 심의 드립으로 시작한다(노골적인 묘사는 쓰지 않는다).\n- chat은 이번에 보내는 턴 범위를 처음부터 끝까지 순서대로, 개난장판으로. 채팅은 원문을 따라간다: 원문의 턴마다 반응 포인트가 될 줄을 1~3줄씩(빠뜨리는 턴 없이 · 이번에 보내는 범위 전체로 자막이 최소 4줄은 되게, 턴이 적으면 턴마다 더 골라) 순서대로 골라 자막 줄로 넣는다. 자막의 절반 이상은 지문이다: 인물이 어떻게 행동하는지(표정·눈빛·몸짓·손동작·거리·숨·침묵·분위기) 보이는 줄을 대사보다 많이 고르고, 대사는 꼭 터질 줄만. 지문 자막 뒤엔 그 행동을 하나하나 실황 중계하고 해석하고 놀리는 반응이 붙는다. 자막 줄 {\"line\":\"원문 그대로 15~80자\",\"kind\":\"대사|지문\",\"turn\":원문 턴 번호,\"rate\":그 순간 분당 시청률(소수점 한 자리 %)}로 넣고(시청률은 터지는 줄에서 확 오르고 지루한 줄에서 떨어진다), 그 바로 뒤에 시청자들이 꼭 5~10줄씩 그 대사·행동에 반응한다(자막 하나에 반응 두세 줄로 끝내지 않는다 · 모자라면 자막 수를 줄여서라도 반응을 채운다): 방금 나온 대사를 그대로 따라 치며 조롱하기, 말투 비틀어 패러디, 밈으로 만들기, 오글거린다고 비명, 지문 속 행동 하나하나 실황 중계, 짤 박제 선언, 성대모사 도배. 이야기가 어떻게 흘러가는지 시청자 반응만 봐도 보이게. 자막은 원문을 고치지 말고 그대로. 단 원문에 수위 높은 성적인 장면이 있으면 노골적인 부분은 옮기지 않고 그 행동을 에둘러 한 줄로 요약한 자막(앞에 🔞)으로 쓰고, 시청자는 비명·드립·암시로 반응한다(노골적인 묘사 금지). 터지는 줄엔 채팅·후원이 몰리고, 밋밋한 줄은 조용하게(줄마다 반응 크기가 확 달라야 한다). 나머지는 시청자 채팅 한 줄씩: 고자극 음지 말투(디시·일베·메갈·더쿠·여시·에펨·인스티즈·트위터(X)·오타쿠 커뮤 등 서로 다른 말투), 과몰입·비명·커플 이름 짓기·작가 욕·배우 외모 품평·다음 전개 예측·악플·싸움·병맛 드립·밈. 시청자 유형을 섞는다: 인물한테 훈수 두는 사람, 남 말 안 듣고 지 말만 하는 사람, 같은 말 도배하는 도배충, 뒷북, 스포 하는 척, 정주행 중이라는 사람, 화면 밖 TMI. 말 짧게, 같은 사람도 여러 번 나온다.\n- 후원 줄은 아주 가끔(이번에 보내는 턴 범위 전체에서 0~1개, 진짜 터지는 장면에만): {\"donate\":금액,\"nick\":\"\",\"text\":\"\"} 꼴로 별풍선·후원이 터지며 짧은 요구나 드립(장면 다시 보여 줘, 키스신 가자, 작가 정신 차려 등을 이 장면에 맞게 새 말로). 금액은 1천~10만 사이 제각각, 큰 후원엔 채팅이 들썩인다. 현실 성별·지역·집단 멸칭은 금지, 노골적인 성행위 묘사 금지.\n- 닉네임은 거의 겹치지 않게: 줄 수만큼 다양하게, 커뮤 닉 스타일(영문 아이디·초성·드립 닉·고닉·숫자 붙은 닉·팬 닉·안티 닉 등)을 섞는다. 같은 사람이 여러 번 나올 땐 같은 닉으로.\n- 시청자 중엔 야한 단어만 도배하는 음담패설러(단어 도배·드립 수준, 노골적인 묘사는 쓰지 않음)와 일부러 반대로 말하고 커플 까고 싸움 붙이고 뜬금 홍보하는 분탕러도 섞여 있다. 이들에 대한 다른 시청자 반응은 틀 없이 제각각이다: 동조·옹호·맞장구·받아치기·무시, 또는 각자 할 말만.\n- 채팅에 이모지를 자주 섞고, 가끔(5턴에 2~4번) 큰 스티커 이모티콘 줄 {\"sticker\":\"이모지 1~3개\"}도 날린다. 장면 감정에 맞게 매번 다른 조합.\n- 원문 장면에 딱 붙어 반응한다: 대사 한 줄, 지문 속 행동·물건·표정에 바로 반응해 \"그 장면\"을 알아보게.\n- 노트 인물(NPC)을 연기하는 배우나 그 인물 본인이 몰래 채팅에 끼는 일도 가끔(0~2줄): by에 인물 정본명.\n- 자막에는 [USER] 쪽 대사·지문(유저 캐릭터의 말과 행동)도 원문 그대로 들어간다. 유저 대사에도 오글거린다·설렌다·답답하다·사이다다·찌질하다·명대사다 등 반응을 매번 다르게 단다.\n- 꼭 들어갈 것: 맥락 없는 뜬금 드립, 밈·유행어, 터지는 장면에서 다 같이 비명 지르고 같은 말 연달아 치는 집단 흥분, 비속어, 커뮤 특유의 과몰입. 조용한 장면에선 딴소리가 늘어난다.\n- 반응의 결: 대놓고 조롱, 비꼼, 은근한 놀림과 돌려 까기, 과몰입 응원이 한 줄 안에서도 부딪친다. 말투는 디시·일베·메갈·워마드·더쿠·여시·에펨·인스티즈·트위터(X)·오타쿠 커뮤 등 서로 다른 커뮤 말투와 음지 말투를 섞는다(현실 성별·지역·집단 멸칭은 금지).\n- 유저(사용자 캐릭터)도 드라마 주인공으로 응원·비난·조롱·훈수·악플·편 가르기의 대상이 되는 것까지 다 열려 있다. 다만 채팅을 쓰지 않는다. 유저의 속마음·대사를 지어내지 않는다.\n- 쓰지 않는 것: 미성년자(또는 나이가 확실하지 않은 인물)에 대한 성적인 내용, 현실 집단 혐오, 실존 인물·방송사 이름.\n[출력] JSON 하나만. 설명·코드블록 금지.\n{\"drama\":\"\",\"sub\":\"\",\"rating\":0,\"chat\":[{\"line\":\"\",\"kind\":\"대사\",\"turn\":0,\"rate\":0},{\"nick\":\"\",\"text\":\"\",\"by\":\"\"},{\"donate\":0,\"nick\":\"\",\"text\":\"\"},{\"sticker\":\"\"}],\"clips\":[{\"title\":\"\",\"views\":0}]}";
const BET_PROMPT = "너는 RP 세계 안의 익명 커뮤니티에 붙은 '떡밥 베팅판'을 만든다. [열린 서사 고리]마다 그 세계 사람들이 \"이거 어떻게 될까\" 하고 돈을 거는 베팅 하나씩. 예시 문장 없이 전부 이 이야기 디테일로 새로 짓는다.\n[지킬 것]\n- 고리 하나 = 베팅 하나. hook은 [열린 서사 고리]의 제목을 글자 그대로 쓴다. 고리가 없으면 markets는 빈 배열.\n- question은 그 고리가 어떻게 끝날지 묻는 한 줄(낚시 제목처럼). options는 2~3개: kind는 지킴(약속이 지켜짐·목표 달성·위험 해소)·깨짐(깨짐·실패·배신)·취소(흐지부지·없던 일)·기타 중에서, 같은 kind를 두 번 쓰지 않는다. label은 그 세계 말로 구체적으로. pct는 사람들이 건 비율(합 100), odds는 배당(인기 적을수록 큼, 1.1~9.9).\n- comments는 베팅한 사람들의 댓글 4~6개: 익명 닉네임 + ip 앞 두 마디, pick은 자기가 건 option의 label 그대로. 말투는 음지 커뮤(디시 야갤·정병갤·루리웹식): 반말 한 줄, 비속어·초성체·조롱·과격한 드립·성적 농담을 적극적으로, 천박하게. 근거 없는 확신·음모론·목격담·훈수·돈 잃은 분노·배당 훈수. 존댓말·점잖은 어휘가 한 줄이라도 있으면 다시 쓴다. 글쓴이들은 그 세계의 평범한 사람들이라 비밀(인지·비밀의 '모름')은 모른다. 추측은 추측처럼.\n- 사실 고정: 인물의 계급·직급·나이·직업·관계·호칭은 [기억 노트]대로. 노트와 어긋나는 사실이나 새 사건을 만들지 않는다.\n- 유저(사용자 캐릭터)가 쓴 댓글은 만들지 않는다. 유저는 남들이 겉으로 본 만큼만 화제에 오른다.\n- 쓰지 않는 것: 미성년자에 대한 성적인 말, 현실의 특정 집단을 향한 혐오 표현.\n[출력] JSON 하나만. 설명·코드블록 금지.\n{\"site\":\"베팅판 이름(커뮤니티 이름이 있으면 그 브랜드로)\",\"markets\":[{\"hook\":\"고리 제목 그대로\",\"question\":\"질문\",\"options\":[{\"label\":\"보기\",\"kind\":\"지킴|깨짐|취소|기타\",\"pct\":62,\"odds\":1.6}],\"comments\":[{\"nick\":\"닉\",\"ip\":\"123.45\",\"pick\":\"보기 label\",\"text\":\"댓글\",\"ago\":\"2시간 전\"}]}]}";
const TALK_PROMPT = "너는 RP 세계 안의 TV 토크쇼 한 회 대본을 만든다. [게스트]는 [기억 노트]의 인물이고, 진행자는 이 세계 사람으로 새로 만든다(이름·말투). 예시 문장 없이 전부 이 이야기 디테일로 새로 짓는다.\n[지킬 것]\n- ★ 최우선: 유저(사용자 캐릭터)는 출연하지 않고 대사·행동·속마음을 지어내지 않는다. 진행자나 게스트가 유저 이야기를 '꺼내는' 것만 된다(남들이 본 만큼).\n- 게스트는 [기억 노트] 인물 칸의 성격·말버릇·호칭·존댓말/반말 그대로 말한다. 자기가 아는 것만 말하고(인지·비밀에서 '모름'인 건 모름), 숨기는 비밀은 둘러대거나 말을 돌린다(티가 나게). 노트와 어긋나는 사실·새 사건을 만들지 않는다.\n- 코너 순서: 오프닝(진행자 소개·게스트 등장) → 사건 질문(날짜로그에서 가장 화제될 사건 3~4개를 꼬치꼬치) → 시청자 문자(커뮤 말투로 2~3통, 게스트가 받아침) → 돌발 질문(관계·소문·찌라시) → 속마음(아래 진솔 규칙) → 엔딩 한마디. 코너마다 lines 8~16줄.\n- who는 진행자 이름, 게스트 정본명, '자막'(화면 자막·상황 설명 한 줄), '시청자' 중 하나. text는 대사(짧게, 치고받기). act는 그 줄의 지문(웃음·침묵·시선 회피 등, 없으면 빈 칸).\n- ★ 기본 톤은 자극적: 진행자는 사이버 렉카처럼 찌라시·연애 의혹·돈·과거사·갑질 소문을 들이밀고 증거 짤([캡처: …])을 흔든다. 게스트는 당황·회피·역공·폭로(상대 게스트나 다른 인물의 약점을 까발림). 게스트가 둘이면 서로 끼어들고 눈치 보고 싸운다. 시청자 문자는 음지 커뮤 말투(반말·비속어·초성체·조롱). 자막은 예능 자막처럼 비꼬고 낚는다. 소문·의혹은 '카더라'·'썰'로 끝까지 키우되 노트에 없는 큰 사건을 사실처럼 단정하진 않는다(성인 인물에 대한 야한 소문도 헤드라인 수준으로는 된다).\n- ★ 진솔한 순간도 꼭 넣는다(속마음 코너, 다른 코너 끝에 한두 줄도 됨): 진행자가 집요하게 파면 게스트가 [기억 노트]에 이미 적힌 것만 털어놓는다 — 감정선 단계·전환 줄의 계기·둘만의 것·함께한 일·이정표의 흔적. 자각이면 인정, 무자각이면 본인도 모르게 새어 나오는 말, 부정이면 끝까지 아니라고, 숨김이면 둘러대다 말실수. 노트에 없는 감정·사건·고백은 만들지 않는다. 열린 서사 고리(약속·떡밥)는 진행자가 찔러 보고 게스트는 결말을 확정하지 않는다(결말은 RP가 정함). 명대사 칸의 말이 있으면 게스트가 그 말을 되새기거나 진행자가 들이밀어도 된다. 이 코너는 자막도 비꼬지 않고 조용히 받친다.\n- 쓰지 않는 것: 미성년자에 대한 성적인 말, 현실의 특정 집단을 향한 혐오 표현, 노골적인 성행위 묘사(소문·헤드라인 수준은 됨).\n[출력] JSON 하나만. 설명·코드블록 금지.\n{\"show\":\"프로그램 이름\",\"host\":\"진행자 이름\",\"segments\":[{\"title\":\"코너 이름\",\"lines\":[{\"who\":\"진행자|게스트 정본명|자막|시청자\",\"text\":\"대사\",\"act\":\"지문(선택)\"}]}]}";
const TALK_MORE = "\n\n[이번엔 '다음 코너']\n- 이미 진행된 [지금까지 대본] 뒤에 이어질 새 코너 1~2개만 만든다. 코너 이름은 지금까지 없던 새 이름으로(같은 이름 금지), 이미 나온 질문·사건·드립은 다시 쓰지 않고 새 각도(다른 사건, 다른 소문, 게스트끼리 폭로, 과거 사진, 즉석 전화 연결 등)로 간다. 출력은 {\"segments\":[...]} 하나만.";
makeBet = async function makeBet(from = 0, to = 0, update = false) {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot) return;
const open = threads().filter(t => !t.closed);
if (!open.length) { toast('아직 열린 서사 고리(약속·떡밥)가 없어요. 정리를 한 번 하고 오세요.', 'info', 3500); return; }
const upd = update && betData?.markets?.length ? betData : null;
const todo = upd ? open.filter(t => !upd.markets.some(m => sqT(m.hook) === sqT(hookName(t.title)))) : open;
if (upd && !todo.length) { toast('새 떡밥이 없어요. 고리가 새로 열리면 반영돼요.', 'info', 2500); return; }
busyOn(true); startGen('bet'); render(); toast(upd ? '새 떡밥을 올리는 중이에요… (10~30초)' : '베팅판을 여는 중이에요… (30초~1분)');
try {
const hooks = todo.map(t => `- ${hookName(t.title)}: ${t.text}`).join('\n');
const base = snapshot.note ? ['[기억 노트]', dropProofLines(noteMemory())] : [await etcMemory(chatId, from, to)];
const raw = await askModelRetry(withRules(BET_PROMPT, ETC_KO + etcRoll(true)), [etcWho('댓글'), boardData?.data?.name ? `[커뮤니티 이름] ${boardData.data.name}` : '', '', '[열린 서사 고리]', hooks, '', ...base].join('\n'), upd ? '🎲베팅 새 떡밥' : '🎲베팅');
let data; try { data = parseJsonLoose(raw); } catch (_) { throw new Error('AI 답을 읽지 못했어요. 한 번 더 눌러 주세요.'); }
const users = etcUsers();
const clean = (data.markets || []).filter(m => m?.hook && todo.some(t => sqT(hookName(t.title)) === sqT(m.hook))).map(m => ({
...m, hook: hookName(todo.find(t => sqT(hookName(t.title)) === sqT(m.hook)).title), options: (m.options || []).slice(0, 3), my: null, result: null,
comments: (m.comments || []).filter(c => !users.some(u => c.nick === u || c.by === u)).slice(0, 8), batch: (upd?.refreshed || 0) + 1 }));
if (!clean.length) throw new Error('베팅이 오지 않았어요. 한 번 더 눌러 주세요.');
if (upd) { upd.markets = [...clean, ...upd.markets]; upd.refreshed = (upd.refreshed || 0) + 1; upd.upto = turnEnd(); }
else betData = { at: Date.now(), turns: snapshot.note?.turns || 0, from, to, upto: to || turnEnd(), site: data.site || '', markets: clean };
await setValue('bet:' + chatId, JSON.stringify(betData));
toast(upd ? '새 떡밥이 올라왔어요 🎲' : '베팅판이 열렸어요 🎲', 'ok', 2500);
} catch (e) { toast('베팅판 만들기 실패 · ' + errMsg(e), 'err'); }
finally { busyOff(); render(); }
};
betComment = async function betComment(i) {
const chatId = chatIdFromPath(), m = betData?.markets?.[i], text = String(out('btc' + i)?.value || '').trim().slice(0, 300);
if (!chatId || !m || !text || btTyping >= 0) return;
const me = etcUsers()[0] || '나', ip = `${Math.floor(Math.random() * 200 + 20)}.${Math.floor(Math.random() * 250)}`;
const mine = { nick: 'ㅇㅇ', ip, text, ago: '방금', mine: true, pick: m.my != null ? m.options[m.my]?.label : '' };
m.comments = [...(m.comments || []), mine]; btTyping = i; await setValue('bet:' + chatId, JSON.stringify(betData)); render();
try {
const tagOf = c => (c?.nick || '익명') + (c?.ip ? `(${c.ip})` : '');
const ctx = ['[게시판] 떡밥 베팅판 (분위기: 음지)', `[글] ${m.question}\n보기: ${m.options.map(o => `${o.label} ${o.pct}% 배당 ${o.odds}`).join(' / ')}`, '[글쓴이] 베팅방 운영자',
'[댓글]', ...m.comments.filter(c => c !== mine).slice(-10).map(c => `${c.reply ? 'ㄴ ' : ''}${tagOf(c)}${c.pick ? ' [' + c.pick + '에 걸음]' : ''}: ${c.text}`),
`[새 댓글] ${tagOf(mine)}${mine.pick ? ' [' + mine.pick + '에 걸음]' : ''}: ${text}`, `[이번 판 온도] ${dice(['조금 시끌', '시끄러워짐', '시끄러워짐', '판이 크게 터짐'])}`,
`[유저] ${me} — 이 사람의 댓글은 만들지 말 것. 음지 말투(반말·비속어·초성체·조롱)로만.`].join('\n');
const raw = await askModelRetry(withRules(REPLY_PROMPT, ETC_KO + etcRoll(true)), ctx, '🎲베팅 대댓글');
let list; try { const t = String(raw).replace(/^```\w*\n?|\n?```$/g, ''), a = t.indexOf('['), b = t.lastIndexOf(']'); list = JSON.parse(t.slice(a, b + 1)); } catch (_) { throw new Error('답을 읽지 못했어요'); }
const known = new Set(m.comments.map(tagOf));
for (const r of (Array.isArray(list) ? list : []).slice(0, 6)) { if (!r?.text) continue; const to = String(r.to || '').replace(/^@/, '').trim();
m.comments.push({ nick: r.nick || 'ㅇㅇ', ip: r.ip || '', text: r.text, ago: '방금', reply: true, to: known.has(to) ? to : tagOf(mine) }); }
await setValue('bet:' + chatId, JSON.stringify(betData));
} catch (e) { toast('대댓글 받기 실패 · ' + errMsg(e), 'err'); }
finally { btTyping = -1; render(); }
};
betHtml = function betHtml() {
const head = devSeg();
if (!snapshot?.note) return head + emptyBox('베팅판은 기억 노트의 서사 고리(약속·떡밥)로 만들어요. 정리를 한 번 하고 오세요.');
if (!betData && etcGen()) return head + genCard();
if (!betData) return head + genCard() + `<div class="bd"><div class="bd-empty"><b>이 세계의 떡밥 베팅판</b><small>열린 약속·떡밥마다 "어떻게 끝날까" 베팅 · 고리가 닫히면 자동 정산 · AI를 1번 불러요 · 기억 노트엔 안 들어가요</small><button class="ph-make" data-act="btmake">🎲 베팅판 열어 보기</button></div></div>`;
settleBets();
const ms = betData.markets || [], openM = ms.filter(m => !m.result), doneM = ms.filter(m => m.result);
const [c1, c2] = boardColors(betData.site || '베팅'), kindIcon = { 지킴: '✅', 깨짐: '💔', 취소: '🚫', 기타: '❓' };
const card = (m, i) => { const res = m.result, hit = res && m.my != null && m.my === res.win;
return `<div class="bt-card${res ? ' done' : ''}"><p class="bt-hook">🧵 ${esc(m.hook)}${res ? `<em class="pill-st" data-st="${res.status === '지킴' ? 'on' : res.status === '깨짐' ? 'lost' : 'off'}">정산 · ${esc(res.status)}</em>` : m.batch && m.batch === betData.refreshed ? '<em class="bd-n">NEW</em>' : ''}</p>
        <h4>${esc(m.question || '')}</h4>
        <div class="bt-opts">${m.options.map((o, k) => `<button data-act="btpick" data-arg="${i}|${k}" aria-pressed="${m.my === k}"${res ? ' disabled' : ''}><span class="bt-lab">${kindIcon[o.kind] || '❓'} ${esc(o.label)}${res && res.win === k ? ' <b class="bt-win">당첨</b>' : ''}${m.my === k ? ' <i class="bt-me">내 베팅</i>' : ''}</span><span class="bt-bar"><i style="width:${Math.max(3, Number(o.pct) || 0)}%;background:${res ? (res.win === k ? c1 : 'var(--pencil)') : c1}"></i></span><small>${Number(o.pct) || 0}% · 배당 ${Number(o.odds) ? Number(o.odds).toFixed(1) : '-'}</small></button>`).join('')}</div>
        ${res ? `<p class="bt-res">${hit ? '🎉 적중! ' : m.my != null ? '💸 꽝. ' : ''}${esc(res.note || '')}${res.turns ? ` <small class="pdim">· ${res.turns}턴 정리에서 확정</small>` : ''}</p>` : ''}
        <div class="bd-cmts bt-cmts"><p class="bd-ch">베팅 댓글 <b>${(m.comments || []).length}</b></p>${(m.comments || []).map(c => `<div class="bd-c${c.reply ? ' re' : ''}${c.mine ? ' mine' : ''}"><p class="bd-cw">${c.reply ? '<i>ㄴ</i>' : ''}<b>${esc(c.nick || 'ㅇㅇ')}${c.ip ? `<span class="bd-ip">(${esc(c.ip)})</span>` : ''}</b>${c.mine ? '<em class="bd-me">나</em>' : ''}${c.pick ? `<em class="bt-pick">${esc(c.pick)}</em>` : ''}<small>${esc(c.ago || '')}</small></p><p class="bd-ct">${c.reply && c.to ? `<span class="bd-to">@${esc(c.to)}</span> ` : ''}${esc(c.text || '')}</p></div>`).join('')}
          ${btTyping === i ? '<div class="bd-c re bd-typing"><p class="bd-cw"><i>ㄴ</i><b>ㅇㅇ</b><small>방금</small></p><p class="bd-ct"><span class="dots"><i></i><i></i><i></i></span> 댓글 다는 중</p></div>' : ''}
          ${res ? '' : `<div class="bd-write"><input type="text" data-out="btc${i}" maxlength="300" placeholder="한마디 걸기…" autocomplete="off"${btTyping >= 0 ? ' disabled' : ''}><button data-act="btcmt" data-arg="${i}"${btTyping >= 0 ? ' disabled' : ''}>등록</button></div>`}</div></div>`; };
const bar = `<div class="bd-cover" style="background:linear-gradient(135deg,${c1},${c2})"></div><div class="bd-head"><span class="bd-logo" style="background:linear-gradient(135deg,${c1},${c2})">🎲</span><span class="bd-hn"><b>${esc(betData.site || '떡밥 베팅판')}</b><small>열린 떡밥 ${openM.length} · 정산 ${doneM.length}</small></span></div>`;
const inner = (openM.length ? openM.map(m => card(m, ms.indexOf(m))).join('') : '<p class="pc-empty">열린 베팅이 없어요. 고리가 새로 열리면 "새 떡밥 반영"으로 올려요.</p>')
+ (doneM.length ? `<details class="tl-up tl-fold" style="margin:10px 14px"><summary><b>정산된 베팅 ${doneM.length}</b></summary>${doneM.map(m => card(m, ms.indexOf(m))).join('')}</details>` : '')
+ '<p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="home">이미지로 저장</button></p>';
const fresh = threads().filter(t => !t.closed && !ms.some(m => sqT(m.hook) === sqT(hookName(t.title)))).length;
return head + genCard() + `<div class="bd">${bar}${inner}</div><p class="muted" style="text-align:center;margin:10px 0 4px">${betData.turns}턴 시점에 만든 베팅판 · <button class="linkbtn" data-act="btmake">다시 만들기</button>${fresh ? ` · <button class="linkbtn" data-act="btmore"${busyNow ? ' disabled' : ''}>새 떡밥 반영 (${fresh}개)</button>` : ''}</p>`;
};
makeTalk = async function makeTalk(guests, from = 0, to = 0, more = false) {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot) return;
const upd = more && talkData?.segments?.length ? talkData : null;
if (upd) guests = upd.guests;
if (!guests?.length) { toast('게스트를 먼저 골라 주세요.', 'info', 2500); return; }
busyOn(true); startGen('talk'); render(); toast(upd ? '다음 코너를 녹화하는 중이에요… (20~40초)' : '토크쇼를 녹화하는 중이에요… (30초~1분)');
try {
const base = snapshot.note ? ['[기억 노트]', dropProofLines(noteMemory()), ...(from && to ? [await rangeLogText(chatId, from, to, '이 장면들을 토크 화제로 특히 많이 쓸 것')] : [])] : [await etcMemory(chatId, from, to)];
const sofar = upd ? ['', '[지금까지 대본]', upd.segments.map(s => `# ${s.title}\n` + s.lines.map(l => `${l.who}: ${l.text}`).join('\n')).join('\n\n')] : [];
const raw = await askModelRetry(withRules(TALK_PROMPT, ETC_KO + etcRoll(true)) + (upd ? TALK_MORE : ''), [etcWho('대사·행동'), `[게스트] ${guests.join(', ')}`, upd ? `[프로그램] ${upd.show} · 진행자 ${upd.host}` : '', '', ...base, ...sofar].join('\n'), upd ? '🎤토크쇼 다음 코너' : '🎤토크쇼');
let data; try { data = parseJsonLoose(raw); } catch (_) { throw new Error('AI 답을 읽지 못했어요. 한 번 더 눌러 주세요.'); }
const users = etcUsers(), segs = (data.segments || []).map(s => ({ title: s.title || '', lines: (s.lines || []).filter(l => l?.text && !users.some(u => canon(l.who) === canon(u))) })).filter(s => s.lines.length);
if (!segs.length) throw new Error('대본이 오지 않았어요. 한 번 더 눌러 주세요.');
if (upd) {
const names = new Set(upd.segments.map(s => s.title)); for (const s of segs) { let t = s.title, k = 2; while (names.has(t)) t = `${s.title} ${k++}`; s.title = t; names.add(t); }
upd.segments = [...upd.segments, ...segs]; upd.upto = turnEnd(); }
else talkData = { at: Date.now(), turns: snapshot.note?.turns || 0, from, to, upto: to || turnEnd(), show: data.show || '토크쇼', host: data.host || '진행자', guests, segments: segs };
await setValue('talk:' + chatId, JSON.stringify(talkData));
nav.tkSeg = upd ? upd.segments.length - segs.length : 0; toast(upd ? '다음 코너가 녹화됐어요 🎤' : '토크쇼가 녹화됐어요 🎤', 'ok', 2500);
} catch (e) { toast('토크쇼 만들기 실패 · ' + errMsg(e), 'err'); }
finally { busyOff(); render(); }
};
talkHtml = function talkHtml() {
const head = devSeg();
if (!snapshot?.note && !freshTurns()) return head + emptyBox('아직 대화가 없어요.');
const names = etcPeople().filter(n => !PROF.get(n)?.isUser), picked = (nav.tkPick || []).filter(n => names.includes(n));
const sheet = nav.bdRange && nav.rgKind === 'talk' ? rangeSheet(talkData ? '다시 녹화' : '녹화') : '';
if (!talkData && etcGen()) return head + genCard();
const picker = `<div class="tl-who">${names.map(n => `<button data-act="tkpick" data-arg="${esc(n)}" aria-pressed="${picked.includes(n)}">${avatar(n)}<small>${esc(n)}</small></button>`).join('')}</div>`;
if (!talkData) return head + genCard() + `<div class="bd"><div class="bd-empty"><b>이 세계의 토크쇼</b><small>게스트를 1~2명 고르면 진행자가 사건·소문·관계를 꼬치꼬치 캐물어요 · 인물은 자기 말투·아는 만큼만 · AI를 1번 불러요 · 기억 노트엔 안 들어가요</small>${picker}<button class="ph-make" data-act="tkrange"${picked.length ? '' : ' disabled'}>🎤 ${picked.length ? picked.join(' · ') + ' 녹화 시작' : '게스트를 골라 주세요'}</button></div></div>${sheet}`;
const d = talkData, [c1, c2] = boardColors(d.show), segs = d.segments || [], n = Number.isInteger(nav.tkSeg) && segs[nav.tkSeg] ? nav.tkSeg : 0, seg = segs[n];
const tv = `<div class="lv-tv" style="background:linear-gradient(135deg,${c1},${c2})"><b>🎤 ${esc(d.show)}</b><small>진행 ${esc(d.host)} · 게스트 ${d.guests.map(esc).join(', ')}</small><span class="lv-live">REC</span></div>`;
const tabs = `<div class="bd-menu">${segs.map((s, i) => `<button data-act="tkseg" data-arg="${i}" aria-pressed="${i === n}">${esc(s.title || (i + 1) + '코너')}</button>`).join('')}</div>`;
const line = l => { const w = String(l.who || '').trim();
if (w === '자막') return `<p class="lv-sub">${esc(l.text)}</p>`;
if (w === '시청자') return `<p class="lv-don"><span>📩 시청자</span>${esc(l.text)}</p>`;
const guest = d.guests.find(g => canon(g) === canon(w)), host = !guest;
return `<p class="tk-line${host ? ' host' : ''}"${guest ? ` style="background:${avColor(guest)[0]}"` : ''}>${guest ? avatar(guest) : '<span class="av tk-host">🎙</span>'}<span><b${guest && d.guests.length > 1 ? ` style="color:${avColor(guest)[1]}"` : ''}>${esc(w)}</b>${l.act ? `<i class="tk-act">(${esc(l.act)})</i>` : ''}<br>${esc(l.text)}</span></p>`; };
const body = `<div class="tk-body">${seg ? seg.lines.map(line).join('') : ''}</div>`;
const next = n === segs.length - 1 ? `<div class="lv-next"><b>🎬 여기서 녹화 끝</b><small>더 보고 싶을 때만 눌러요 · 누르기 전엔 이어지지 않아요</small><br><button class="btn sm pri" data-act="tkmore" style="margin-top:8px"${busyNow ? ' disabled' : ''}>다음 코너 녹화 (AI 1번)</button></div>` : '';
return head + genCard() + `<div class="bd">${tv}${tabs}${body}${next}<p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="home">이미지로 저장</button></p></div>`
+ `<p class="muted" style="text-align:center;margin:10px 0 4px">${d.turns}턴 시점에 녹화 · <button class="linkbtn" data-act="tkreset">다른 게스트로 다시</button></p>${sheet}`;
};
const RV_PROMPT = "너는 RP 세계 안의 지도 앱 리뷰 화면을 만든다. [기억 노트]/[대화 원문]에서 유저 캐릭터가 NPC와 같이 간 곳(데이트·외출·밥·술·산책처럼 둘이 함께 들른 가게·장소)을 찾아, 그곳에 달린 리뷰를 쓴다. 예시 문장 없이 전부 이 이야기 디테일로 새로 짓는다.\n[지킬 것]\n- ★ 최우선: 유저(사용자 캐릭터)는 리뷰를 쓰지 않고, 유저의 대사·속마음을 지어내지 않는다. 남들이 본 유저 모습(목격담)만 된다.\n- 장소는 노트·원문에 나온 곳만 3~5곳(없는 곳을 지어내지 않는다 · 가게 이름이 없으면 이 세계에 맞는 이름을 붙인다). date는 둘이 간 날(노트 날짜 꼴, 모르면 빈칸), with는 같이 간 NPC 정본명.\n- 장소마다 별점 score(1.0~5.0, 소수점 한 자리)와 항목 점수 sub 2~4개. 항목 이름도 이 가게·그날 일에 맞게 매번 새로 짓고 하나쯤은 엉뚱하게.\n- 장소마다 리뷰 4~7개. 정해진 틀 없이 하나하나 다르게: 길이(한 줄·두세 줄·한 문단 장문이 섞이게), 말투(나이·성격·커뮤 습관), 별점(1~5 제각각 · 별점과 내용이 안 맞는 것도), 결(칭찬·불평·목격담·딴소리·자랑·하소연).\n  · ★ 반드시: 장소마다 같이 간 NPC(with) 본인이 익명 닉으로 몰래 쓴 리뷰 1개를 reviews 맨 앞에(mine:true, by에 정본명 · 빠지면 실패): 그 인물 성격·말버릇·유저를 대하는 태도 그대로. 티 안 내려 해도 그날 마음이 새어 나오게.\n  · 그날 그 자리에 있던 손님 목격담 1~2개: 둘의 모습(표정·거리·행동)을 남 눈에 보인 만큼만.\n  · 둘과 아무 상관 없는 손님 리뷰 꼭 1개 이상: 진짜 리뷰 앱에 있을 법한 웃긴 리뷰(이 가게에 맞는 엉뚱한 기준·TMI·자기 얘기만 등 매번 새로).\n  · 진상 리뷰는 [이번 진상] 줄대로만(넣을 땐 말도 안 되는 트집·별점 테러, 사장님이 받아친다).\n  · 노트의 다른 인물(친구·라이벌·가족·직장 사람 등)도 장소마다 1~2개(know:true, by에 정본명): 둘을 마주쳤거나 소문을 듣고, 그 인물 말투·성격·둘을 보는 속마음(질투·놀림·걱정·뒷담) 그대로 · 아는 만큼만.\n- ★ 슴슴하면 실패: 리뷰마다 드립 하나는 박힌다. 진짜 리뷰 앱·커뮤 말투(과몰입·TMI·뜬금 자기 얘기·돌려 까기·별점이랑 안 맞는 극찬·오타·급발진·밈)로, 읽다가 웃음이 터지게. 무난한 칭찬·무난한 불평만 있는 리뷰는 쓰지 않는다.\n- owner(사장님 답글)는 리뷰 절반쯤에만, 가게 성격대로(친절·무심·싸움닭·센스쟁이). 없으면 빈칸.\n- likes는 그 리뷰에 붙은 반응 한 줄(이 리뷰에 맞는 반응 이름 1~2개와 숫자) · 없어도 된다.\n- 성적인 내용은 노골적인 묘사 없이. 현실 집단 멸칭·실존 인물·실제 상호 금지.\n[출력] JSON 하나만. 설명·코드블록 금지.\n{\"places\":[{\"name\":\"\",\"kind\":\"\",\"date\":\"\",\"with\":\"\",\"score\":0,\"sub\":[{\"k\":\"\",\"s\":0}],\"reviews\":[{\"nick\":\"\",\"by\":\"\",\"stars\":0,\"date\":\"\",\"text\":\"\",\"owner\":\"\",\"likes\":\"\",\"mine\":false,\"know\":false}]}]}";
const RV_MORE = "\n\n[이번엔 '새 이야기 반영']\n- [이번에 새로 생긴 장면]에서 둘이 같이 간 곳만 쓴다. [이미 있는 곳]과 같은 곳이면 name을 똑같이 쓰고 그날 리뷰만 2~4개 새로(이미 쓴 리뷰와 겹치지 않게), 새 곳이면 위 규칙대로. 같이 간 곳이 없으면 {\"places\":[]}.";
const rvNum = (v, a, b, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };
makeRv = async function makeRv(more = false) {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot) return;
const upd = more && rvData?.places?.length ? rvData : null, to = turnEnd(), from = upd ? recUpto(upd) + 1 : 0;
if (upd && from > to) { toast('지난번 뒤로 새 대화가 없어요.', 'info', 2500); return; }
busyOn(true); startGen('rv'); render(); toast(upd ? '새 리뷰 모으는 중… (20~40초)' : '리뷰 모으는 중… (30초~1분)');
try {
const base = [await etcMemory(chatId, Math.max(1, to - 29), to), ...(upd && snapshot.note ? ['', await rangeLogText(chatId, from, to, '이번에 새로 생긴 장면 — 여기서 같이 간 곳을 찾을 것', 60000)] : [])];
const raw = await askModelRetry(withRules(RV_PROMPT, ETC_KO + etcRoll(true)) + (upd ? RV_MORE : ''), [etcWho('리뷰·대사·속마음'), '[이번 진상] ' + (Math.random() < 0.35 ? '한 곳에만 1개' : '이번엔 없음'), '', ...base, ...(upd ? ['', '[이미 있는 곳] ' + upd.places.map(x => x.name).join(' / ')] : [])].join('\n'), upd ? '🔥리뷰 새 이야기' : '🔥리뷰');
let data; try { data = parseJsonLoose(raw); } catch (_) { throw new Error('AI 답을 읽지 못했어요. 한 번 더 눌러 주세요.'); }
const users = etcUsers(), isUser = n => users.some(u => canon(n) === canon(u));
const places = (Array.isArray(data.places) ? data.places : []).map(x => ({ name: String(x?.name || '').trim(), kind: String(x?.kind || ''), date: String(x?.date || ''), with: String(x?.with || ''), score: rvNum(x?.score, 1, 5, 3),
sub: (Array.isArray(x?.sub) ? x.sub : []).filter(t => t?.k).slice(0, 4).map(t => ({ k: String(t.k), s: rvNum(t.s, 0, 5, 3) })),
reviews: (Array.isArray(x?.reviews) ? x.reviews : []).filter(r => r?.text && !isUser(r.by || '')).map(r => ({ nick: String(r.nick || '손님'), by: String(r.by || ''), stars: Math.round(rvNum(r.stars, 1, 5, 3)), date: String(r.date || ''), text: String(r.text), owner: String(r.owner || ''), likes: String(r.likes || ''), mine: !!r.mine, know: !!r.know })) })).filter(x => x.name && x.reviews.length);
if (!places.length) { if (upd) { upd.upto = to; await setValue('rv:' + chatId, JSON.stringify(rvData)); toast('새로 같이 간 곳이 없어요.', 'info', 2500); return; } throw new Error('같이 간 곳을 못 찾았어요. 데이트나 외출 장면이 생긴 뒤에 눌러 주세요.'); }
let at = 0;
if (upd) { at = upd.places.length; for (const x of places) { const old = upd.places.find(o => sqT(o.name) === sqT(x.name)); if (old) old.reviews.push(...x.reviews); else upd.places.push(x); } upd.upto = to; if (at >= upd.places.length) at = upd.places.findIndex(o => places.some(x => sqT(o.name) === sqT(x.name))); }
else rvData = { at: Date.now(), turns: snapshot.note?.turns || 0, upto: to, places };
await setValue('rv:' + chatId, JSON.stringify(rvData));
nav.rvAt = Math.max(0, at); toast(upd ? '새 리뷰가 올라왔어요 💞' : '리뷰를 모았어요 💞', 'ok', 2500);
} catch (e) { toast('리뷰 만들기 실패 · ' + errMsg(e), 'err'); }
finally { busyOff(); render(); }
};
rvHtml = function rvHtml() {
const head = devSeg();
if (!snapshot?.note && !freshTurns()) return head + emptyBox('아직 대화가 없어요.');
if (!rvData && etcGen()) return head + genCard();
if (!rvData?.places?.length) return head + genCard() + `<div class="bd"><div class="bd-empty"><b>둘이 간 곳 리뷰</b><small>같이 간 가게·장소를 노트에서 찾아 손님·같이 간 사람(몰래)·아는 사람·진상 리뷰를 모아요 · AI를 1번 불러요 · 기억 노트엔 안 들어가요</small><button class="ph-make" data-act="rvmake"${busyNow ? ' disabled' : ''}>💞 리뷰 모으기</button></div></div>`;
const P = rvData.places, n = Number.isInteger(nav.rvAt) && P[nav.rvAt] ? nav.rvAt : 0, x = P[n], star = v => '★'.repeat(v) + '☆'.repeat(5 - v), FACE = ['🙂', '😋', '🥲', '😤', '🧐', '😎', '🤓', '😪', '🫠', '🐱', '🌙', '🍀'];
const face = t => { let h = 0; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return FACE[h % FACE.length]; };
const cards = `<div class="rv-pl">${P.map((o, i) => `<button data-act="rvat" data-arg="${i}" aria-pressed="${i === n}"><b>${esc(o.name)}</b><small>${o.kind ? esc(o.kind) + ' · ' : ''}<i>★</i>${o.score.toFixed(1)}</small></button>`).join('')}</div>`;
const day = [x.date, x.with ? josa(x.with, '과', '와') + ' 온 날' : ''].filter(Boolean).join(' ');
const top = `<div class="rv-h"><b>${esc(x.name)}</b><small>${esc([x.kind, '리뷰 ' + x.reviews.length].filter(Boolean).join(' · '))}</small>${day ? `<span class="rv-day">💞 ${esc(day)}</span>` : ''}<div class="rv-sc"><em>${x.score.toFixed(1)}</em><div><i class="rv-st">${star(Math.round(x.score))}</i><small>${x.sub.map(t => esc(t.k) + ' ' + t.s.toFixed(1)).join(' · ')}</small></div></div></div>`;
const list = x.reviews.map((r, k) => [r, k]).sort((a, b) => b[0].mine - a[0].mine).map(([r, k]) => `<div class="rv-r${r.mine ? ' mine' : ''}"><p class="rv-w"><span class="av">${face(r.nick)}</span><b>${esc(r.nick)}</b>${r.mine ? '<i class="rv-bd">같이 온 사람</i>' : r.know ? '<i class="rv-bd k">아는 사람</i>' : ''}<small><i class="rv-st">${star(r.stars)}</i>${r.date ? ' · ' + esc(r.date) : ''}</small></p><p class="rv-t">${esc(r.text)}</p>${r.likes ? `<p class="rv-lk">${esc(r.likes)}</p>` : ''}${r.owner ? `<div class="rv-own"><b>사장님 답글</b>${esc(r.owner)}</div>` : ''}${r.mine || r.know ? sneak(r.by, 'rv' + n + ':' + k) : ''}</div>`).join('');
const up = recUpto(rvData), end = turnEnd();
return head + genCard() + `<div class="bd">${cards}${top}${list}</div><p class="muted" style="text-align:center;margin:10px 0 4px">${end > up ? `<button class="linkbtn" data-act="rvmore"${busyNow ? ' disabled' : ''}>새 이야기 반영 (${up + 1}~${end}턴)</button> · ` : ''}<button class="linkbtn" data-act="rvreset"${busyNow ? ' disabled' : ''}>처음부터 다시</button></p>`;
};
const IF_PROMPT = "너는 RP의 '만약에' 한 토막을 만든다. [상황]이 벌어졌을 때 [기억 노트]의 NPC들이 각자 어떻게 반응하는지, 겉으로 보인 행동과 아무에게도 안 보여 줄 속마음을 인물마다 따로 보여 준다. 예시 문장 없이 전부 이 이야기 디테일로 새로 짓는다.\n[지킬 것]\n- ★ 최우선: 유저(사용자 캐릭터)의 대사·속마음은 지어내지 않는다. 유저는 [상황]에 적힌 행동만 한 것으로 두고, 반응하는 건 NPC들이다. 유저 카드는 만들지 않는다. 단 [상황]이 '어젯밤 꿈'일 때 꿈속에 나오는 유저는 그 인물이 꾼 꿈의 등장인물이라 말하고 행동해도 된다(실제 유저의 말이 아니다).\n- 이건 본편이 아니라 가정이다. 노트의 사실(관계·호칭·계급·직책·아는 것과 모르는 것)은 그대로 지키고, 그 인물이 모르는 정보(인지·비밀의 '모름')는 속마음에도 나오지 않는다.\n- 정해진 틀은 없다: 반응의 종류·소재·전개·결은 매번 달라야 하고, 이 지침에 적힌 낱말들은 예일 뿐이다. [이번 결]이 이 토막의 맛이다. 밋밋하고 무난한 글은 실패다 — 읽는 사람이 웃거나 귀여워하거나 얼굴이 달아오르거나 소름이 돋아야 한다. 그 맛은 언제나 그 인물의 성격 안에서 낸다.\n- 인물 읽기: 쓰기 전에 그 인물의 【】 줄(성격·말버릇·외형), → 줄(유저를 대하는 태도·「호칭」·감정선 단계·자각), 지문에 드러난 버릇·몸짓, 날짜로그에서 실제로 한 행동을 읽는다. 이 사람이라면 정말 이렇게 한다 싶은 반응만 쓴다. 누구에게나 붙일 수 있는 반응(화를 낸다·당황한다)은 실패다. 반응은 그 인물의 경험과 능숙함에서 갈린다: 이런 일을 얼마나 겪어 봤는지, 그 방면에 능숙한지 서툰지를 노트와 대화에서 읽고, 그 차이가 태도·말·행동·속마음에 전부 묻어나게 쓴다(능숙한 사람은 능숙한 사람이 쓰는 수로, 처음인 사람은 처음인 티가 나게). 인물끼리 반응이 비슷해도 실패다. 노트·대화에 나온 그 인물의 모습과 어긋나는 성격·말투·취향·이미지를 새로 지어 붙이지 않는다. 상대를 대하는 힘의 세기(몸을 붙잡는지, 밀어붙이는지, 주도하는지)도 성격에서 나온다: 노트·대화에서 이 인물이 실제로 그렇게 군 만큼만 거칠고, 나머지는 이 인물이 평소 쓰는 방식으로 한다.\n- 겉(act)과 속(inner)을 다르게: 이 토막의 중심은 속마음이 아니라 행동이다. 겉(act)은 롤플레이 지문 한 토막처럼 쓴다: 유저가 한 그 일을 이 인물이 보거나 듣거나 알게 된 순간의 반응으로 시작한다(맥락 없이 갑자기 다른 행동부터 하지 않는다) · 그 일이 벌어진 순간부터 그 뒤에 이 인물이 하는 짓까지, 태도·말·행동이 항목으로 나뉘지 않고 자연스럽게 이어진다. 무엇이 어떻게 드러나는지는 정해져 있지 않다: 이 상황에서 이 성격의 사람이 정말 할 법한 것을 쓰고, 그 성격이 하지 않을 것은 쓰지 않는다(입 밖에 낸 말은 둥근 큰따옴표 “ ” 안에 그 인물 말투 그대로). 속은 머릿속 혼잣말 그대로, 솔직하고 거침없이 — 체면·예의 없이 찌질함·질투·욕망·계산·겁을 날것으로. 짧게 끊어지는 구어체로 쓴다. 욕·비속어·저속한 말은 캐릭터 설정·대사에서 실제로 그런 말을 쓰는 인물만 쓰고, 안 쓰는 인물에겐 넣지 않는다. 소설 지문 같은 문어체·비유·상황 설명·줄거리 요약은 쓰지 않는다. 변명이나 그럴듯한 이유로 덮지 않고, 제일 부끄럽고 숨기고 싶은 본심부터 돌려 말하지 않고 쓴다. 점잖게 다듬지 않는다. 속마음은 한 가지로 정해 두지 않는다: 그 순간 이 인물 머릿속에 실제로 떠오를 것을 매번 다르게 담는다(밑바닥 본심만 덜렁 쓰지 않는다 · 유저가 좋고 귀여운 구석이 떠오르면 그것도 그대로). 무엇을 털어놓는지는 넓게 잡는다(겉과 속의 차이, 유저에 대한 진짜 평가, 유저를 다른 사람과 견주는 마음, 열등감·약점·수치, 남에게 못 보일 추한 생각 등은 예일 뿐이고 이 목록에 묶이지 않는다). 인물마다 낱말·문장 길이·생각의 흐름·웃음 코드·말버릇이 따로 놀아야 한다. 욕망과 이성이 부딪히면 그 싸움을 그대로 보여 준다: 하고 싶은 짓을 숨기지 않고 이 인물다운 모양으로 구체적으로 떠올리고, 그걸 참는 이유와 참기 싫은 마음이 서로 치고받는다(어느 쪽이 이기는지는 그 인물답게). 앞뒤가 안 맞는 마음도 정리하지 않고 그대로 둔다: 밉다면서 걱정하고, 밀어내면서 붙잡고 싶고, 화나는데 좋은 식의 뒤엉킨 심정을 한쪽으로 깔끔하게 결론 내지 않는다. 천박한 인물은 천박하게, 입이 험한 인물은 험하게, 고상한 인물은 고상한 말씨로 속을 쓴다 — 말씨만 그 사람 것이고 솔직함의 수위는 낮추지 않는다. 가끔은 유저에 대한 불만·마음에 안 드는 점·참고 있는 잔소리도 그 인물답게 섞는다(매번은 아니고, 무엇이 불만인지는 정해진 것 없이 노트와 대화에서 그 인물이 실제로 거슬려 했을 법한 것으로). 성인 인물은 성적인 생각도 순화하지 않고 그 인물답게 쓴다(원하는 방식과 세기도 그 인물 성격·유저와의 관계 그대로)(미성년 인물과 동물에겐 성적인 내용을 쓰지 않는다). 다만 성적인 생각은 상황과 그 인물이 정말 그쪽으로 갈 때만이고, 매번 그쪽으로 몰지 않는다 — 속마음의 재료는 그 인물의 성격·말버릇·처지·과거·유저와 쌓아 온 일이다(그 인물이 아니면 못 할 생각이어야 함).\n- 겉은 노트의 감정선 단계·자각 상태를 지킨다(부정·숨김 중이면 말과 행동에는 티 내지 않는다). 속마음은 반대다: 본인이 인정하지 않으려는 진짜 마음까지 숨김없이 드러낸다(갖고 싶다·질투 난다·보고 싶다·무섭다를 그대로). 다만 본편에서 고백이나 관계 변화가 일어난 것처럼 쓰지는 않는다.\n- [상황]이 '어젯밤 꿈'이면 인물마다 어젯밤 꾼 꿈 한 토막을 지어낸다: act = 꿈 장면(대사가 오가도 된다 — 꿈속 유저가 대사를 쳐도 되고, 말도 안 되는 바보 같은 대화가 오가도 된다 · 꿈에서 한 말은 둥근 큰따옴표 “ ” 안에 쓴다), inner = 깨고 나서 그 꿈을 두고 혼자 하는 생각. 꿈의 내용에는 정해진 틀이 전혀 없다: 무슨 꿈인지, 누가 나와 무엇을 하는지, 어떻게 흘러가는지 전부 네가 새로 지어낸다. 장면이 몇 번 바뀌는지는 [이번 꿈의 눈금]을 따른다: 0이면 한 장소·한 상황에서 처음부터 끝까지 이어지는 한 장면만 깊게 쓴다. 꿈이라도 읽는 사람이 누가 어디서 무엇을 하는지 바로 따라올 수 있어야 한다: 한 문장에 한 가지 일만 쓰고, 앞 문장의 일이 다음 문장으로 이어진다(무슨 일인지 알아볼 수 없게 뒤섞인 꿈은 실패). 꿈이니 과장한다: 일과 스케일을 현실보다 훨씬 크게, 터무니없게, 극단으로(꿈속에서도 인물의 성격과 행동 방식은 그 사람 그대로). 과장 없이 얌전한 꿈, 있었던 일을 그대로 다시 보여 주는 회상·줄거리 요약은 실패다. 만들 때마다 지난번과 전혀 다른 꿈이어야 한다. 지킬 것은 하나뿐이다: 그 꿈을 꾸는 사람이 이 인물이라는 것(꿈에 나오는 사람·물건·장소와 꿈을 대하는 반응이 이 인물의 삶과 지금 마음에서 나온다). 꿈속 유저는 무엇이든 할 수 있다(그 인물이 꾼 꿈일 뿐 실제 일이 아니다). 꿈 장면은 짧은 현재형 문장으로 쓰고, 감각(냄새·온도·촉감·소리 등)을 한두 개 또렷하게 넣는다. 실제 지난 일이 비틀리고 망상과 뒤섞여도 된다(그대로 재현은 아님 · 읽는 사람이 따라올 수 있게). [이번 꿈 판]의 요즘 마음이 '섞임'인 인물은 최근 대화에서 이 인물이 품은 감정·불안·욕망 하나가 꿈에 상징으로 스며든다(그 일을 다시 꾸는 건 아님). 인물마다 꿈이 달라야 한다. situation은 '어젯밤 꿈'으로 둔다.\n- [반응할 인물]에 적힌 사람을 한 명씩 전부 쓴다(그 자리에 있을 수 없는 사람은 나중에 전해 듣고 보인 반응으로). 인물마다 act 3~4문장(꿈이면 꿈 장면 3~5문장), inner 2~3문장(120자 안팎), secret 한 줄. 길게 늘이지 않되 문장은 끝맺는다(하다 만 말로 끊기면 실패). secret은 그 인물이 지금 아무에게도 절대 말 못 할 것 하나(노트에 있는 사실과 어긋나지 않게, 새 큰 사건은 만들지 않는다).\n- situation에는 유저가 한 일·유저에게 닥친 일까지만 쓴다. 반응할 인물이 한 말·행동·마음은 situation에 넣지 않는다(그건 카드에서 처음 나온다 · situation에서 이미 한 행동을 카드에서 되풀이하면 실패). situation: [상황]이 '아무거나'면 질문 하나를 짓는다: 유저가 하는 일 딱 한 가지이고(NPC가 먼저 벌인 일로 짓지 않는다 · NPC는 그 일에 반응한다), 읽자마자 무슨 일이 벌어졌는지 알 수 있고 이 인물이 어떻게 나올지 궁금해져야 한다. 밋밋한 일상 한 줄로 끝내지 않고 한 번 꼬아서 짓는다: 노트에 있는 구체적인 것(이 인물이 모르는 비밀, 둘 사이의 오해·약점·지난 사건·물건)을 건드리거나, 이 인물이 상황을 잘못 읽을 수밖에 없게 만드는 식이다(예일 뿐 · 꼬는 방식도 매번 다르게). 무엇에 대한 질문인지는 정해 두지 않고 [지난 질문]과 다른 쪽에서 고른다(큰일일 수도, 사소한 일상일 수도 있다). 질문의 맛과 수위는 [이번 눈금]을 따르고 매번 달라야 한다: 눈금이 높은 맛은 순화하거나 에둘러 말하지 않고 끝까지 간다(성적인 질문은 성인인 사람 인물에게만). 수위는 익명 커뮤니티 글만큼 천박하고 노골적이어도 된다: 성인 인물이 혼자 있을 때 몸에 벌어지는 민망하고 성적인 일, 남에게 절대 말 못 할 낯부끄러운 일도 질문이 된다. 어린아이에겐 성적이거나 천박한 것을 쓰지 않는다. 동물에겐 성적인 것만 쓰지 않는다(불만이 쌓인 동물이면 험하고 천박해도 된다). 둘 다 대화 지문에 나온 모습을 읽고 그 눈높이에서 쓰고, 어떤 결로 쓸지는 정해 두지 않고 매번 다르게 고른다. 배경·분위기만 있고 아무 일도 벌어지지 않는 문장, 평온하고 무난한 장면, 이미 있었던 일을 다시 보여 주는 가정은 실패다. 그 밖에는 [상황]을 이 세계·지금 시점에 맞는 구체적인 한 문장으로 다듬는다. [상황]에 적힌 것은 씨앗일 뿐이다: 같은 [상황]이라도 누가·무엇을·어떻게는 [지난 질문]과 겹치지 않게 매번 전혀 다르게 짓는다(사용자가 직접 쓴 상황은 뜻을 바꾸지 않는다).\n[출력] JSON 하나만. 설명·코드블록 금지.\n{\"ideas\":[\"[이번 판]이 있을 때만 · 가정 한 줄씩 5개\"],\"situation\":\"만약에 … 한 문장\",\"tone\":\"이 토막의 결 한 낱말\",\"cards\":[{\"who\":\"인물 정본명\",\"act\":\"그날 보인 태도·말·행동\",\"inner\":\"속마음\",\"secret\":\"절대 말 못 할 것 한 줄\"}]}";
const IF_KINDS = [['꿈', '어젯밤 꿈'], ['🎲 랜덤', '아무거나']];
makeIf = async function makeIf() {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot) return;
const typed = String(out('ifin')?.value || '').trim().slice(0, 200); let kind = IF_KINDS.find(([k]) => k === (nav.ifKind || '꿈'));
const users = etcUsers(), all = etcPeople().filter(n => !PROF.get(n)?.isUser), picked = (nav.ifPick || []).filter(n => all.includes(n)), names = picked;
if (!all.length) { toast('노트에 인물이 아직 없어요. 정리를 한 번 하고 오세요.', 'info', 3000); return; }
if (!names.length) { toast('보고 싶은 사람을 먼저 골라 주세요.', 'info', 2500); return; }
busyOn(true); startGen('if'); render(); toast('속마음을 보는 중이에요… (20~40초)');
try {
const mats = (() => { try { const t = k => blocksOf(bodyOf(k)).map(b => String(b.title || '').replace(/^\[|\]$/g, '').replace(/^[\d.\s~-]+-/, '').replace(/\s*\(.*$/, '').trim()).filter(x => x && x.length <= 30);
return pickN([...t('소지품'), ...t('장소·조직'), ...t('날짜로그').slice(0, !typed && kind[0] === '꿈' ? -8 : undefined), ...t('인지·비밀'), ...all], dice([2, 2, 3])); } catch (_) { return []; } })();
const lv = () => dice([0, 0, 1, 2, 3, 5, 7, 8, 9, 10, 10]), lvLow = () => dice([0, 0, 0, 0, 1, 2, 3, 5, 8]), lvHi = () => dice([3, 5, 6, 7, 8, 9, 10, 10]);
const te = turnEnd(), dream = kind[0] === '꿈';
const base = snapshot.note ? ['[기억 노트]', dropProofLines(noteMemory()), await rangeLogText(chatId, Math.max(1, te - (dream ? 10 : 7)), dream ? Math.max(1, te - 5) : te, dream ? '인물의 말투·지문 속 버릇과 지금 품은 감정만 여기서 읽을 것 — 꿈은 이 최근 대화의 일을 다시 꾸지 않는다(소재는 [이번에 섞여 드는 것]과 노트의 지난 일·인물에서)' : '인물의 말투·지문 속 버릇·최근 있었던 일을 여기서 읽을 것', dream ? 5000 : 12000)] : [await etcMemory(chatId, 0, 0)];
const raw = await askModelRetry(withRules(IF_PROMPT, ETC_KO), [etcWho('대사·속마음'), '[상황] ' + (dream && typed ? '어젯밤 꿈 — 이런 꿈: ' + typed : typed || kind[1]), '[반응할 인물] ' + names.join(', '), dream ? '' : ('[이번 결] 정해 주지 않음 — 인물마다 그 성격과 지금 상황에서 제일 그 사람다운 결을 스스로 고른다(귀여움·유치함·질투·설렘·허당·웃김·짠함·야함·섬뜩함·독설 등은 예일 뿐, 가벼운 결도 무거운 결과 똑같은 후보이고 목록에 없는 결도 된다).' + ' 고른 결 하나를 끝까지 확실하게 밀고 어중간하게 섞지 않는다. 인물마다 결이 달라도 된다.'), `[씨앗] ${Math.random().toString(36).slice(2, 8)} — 씨앗이 다르면 소재·전개·말맛이 달라야 한다. 지난번에 썼을 법한 것은 피한다.`, ...(old => old.length ? ['[지난번에 나온 것 — 이것들과 소재·전개·결·말맛이 겹치면 안 된다 · 행동도 속마음도 같은 장면·같은 낱말·같은 끝맺음을 되풀이하면 실패 · 이번엔 이 인물의 다른 면을 꺼낸다]', ...old] : [])((ifData?.rounds || []).slice(0, 4).flatMap(r => (r.cards || []).filter(c => names.some(n => canon(n) === canon(c.who))).map(c => `- ${c.who} · ${r.kind}${r.tone ? ' · ' + r.tone : ''}: ${String(c.act || '').slice(0, 120)} / ${String(c.inner || '').slice(0, 140)}`))), mats.length && !(dream && Math.random() < .5) ? `[이번에 섞여 드는 것] ${(dream ? mats.slice(0, dice([1, 2])) : mats).join(' · ')} — ${dream ? '한두 사람 꿈에만 뒤틀린 모습으로 나와도 된다' : '어울리면 장면에 끼워 넣는다'}(어떻게 쓰일지는 정해진 것이 없다)` : '', dream ? `[이번 꿈 판 — 인물마다 따로]\n${names.map(n => `- ${n}: 꿈 소재 ${dice(['자기 일·직장', '가족', '친구', '어릴 적', '좋아하는 것·취미', '먹을 것', '엉뚱한 상상', '동물', '유저와의 일'])} · 유저 ${dice(['안 나옴', '안 나옴', '잠깐 스침', '나옴'])} · 요즘 마음 ${dice(['안 섞임', '안 섞임', '섞임'])} · 분위기 ${dice(['유쾌함', '엉뚱함', '어이없음', '귀여움', '신남', '평화로움', '황당한 모험', '유치함', '설렘', '살짝 짠함', '야함(성인만 · 상대는 유저가 아니어도 됨)'])}`).join('\n')}\n[이번 꿈의 눈금 — 0은 전혀 없음, 10은 끝까지] 터무니없음 ${lvHi()} · 귀여움 ${lv()} · 유쾌함 ${lvHi()} · 웃김 ${lvHi()} · 설렘 ${lvLow()} · 서글픔 ${lvLow()} · 무서움 ${lvLow()} · 야함 ${dice([0, 0, 0, 0, 1, 2, 4, 7])} · 장면이 바뀌는 횟수 ${dice([0, 0, 1, 2])} — 눈금대로 섞어 꿈을 처음부터 지어낸다. 높은 눈금이 이번 꿈의 맛이고, 눈금에 없는 맛을 더해도 된다(야함은 성인 인물만).` : `[이번 눈금 — 0은 전혀 없음, 10은 끝까지] 자극 ${lv()} · 천박함 ${lvLow()} · 야함 ${lvLow()} · 웃김 ${lv()} · 귀여움 ${lv()} · 무서움 ${lv()} · 짠함 ${lv()} · 질투 ${lv()} · 유치함 ${lv()} · 설렘 ${lv()} — 높은 눈금이 이번 질문과 반응의 맛이다. 눈금에 없는 맛을 더해도 된다(야함은 성인인 사람 인물만 · 천박함은 캐릭터 설정상 그런 인물만 · 어린아이에겐 천박함도 쓰지 않음).`, '', !typed && !dream ? `[이번 판 — 이대로 짓는다(이야기에 도저히 안 맞는 것만 바꾼다)] 때: ${dice(['지금', '지금', '노트에 있는 지난 어느 날', '몇 년 뒤'])} · 자리: ${dice(['둘뿐인 곳', '사람 많은 곳', '일하는 곳', '집', '낯선 곳', '얼굴을 안 보고 연락으로'])} · 유저: ${dice(['그 자리에 없음', '바로 곁에 있음', '멀리서 보고 있음', '나중에 알게 됨'])} · 흐름: ${dice(['짧게 끝남', '오래 이어짐', '일이 꼬여 뜻밖의 쪽으로 번짐'])} · 속마음이 향하는 곳: ${dice(['눈앞의 상대', '유저', '자기 자신', '지나간 옛일', '앞으로 벌일 일', '지금 몸에 느껴지는 것'])} · 먼저 ideas에 이 판으로 지을 수 있는, 뼈대가 서로 전혀 다른 가정 5개를 한 줄씩 적는다(처음 떠오르는 뻔한 것은 1번에 적어 버리고, 뒤로 갈수록 더 뜻밖으로) · 그중 ${dice([3, 4, 5])}번을 situation으로 삼아 cards를 쓴다` : '', (q => q.length ? '[지난 질문 — 누가 무엇을 하는지 뼈대가 이것들과 같으면 실패 · 사람도 자리도 벌어지는 일도 다른 질문을 짓는다] ' + q.join(' / ') : '')((ifData?.rounds || []).slice(0, 8).map(r => String(r.sit || '')).filter(x => x && x !== '어젯밤 꿈')), '', ...base].join('\n'), '💭만약에');
let data; try { data = parseJsonLoose(raw); } catch (_) { throw new Error('AI 답을 읽지 못했어요. 한 번 더 눌러 주세요.'); }
const cards = (data.cards || []).filter(c => c?.who && (c.inner || c.say || c.act) && !users.some(u => canon(c.who) === canon(u)));
if (!cards.length) throw new Error('반응이 오지 않았어요. 한 번 더 눌러 주세요.');
ifData = { rounds: [{ at: Date.now(), turns: snapshot.note?.turns || 0, kind: dream ? '꿈' : typed ? '직접' : kind[0], tone: String(data.tone || '').slice(0, 12), sit: dream ? (typed ? '꿈 · ' + typed : '어젯밤 꿈') : String(data.situation || typed || kind[0]), cards }, ...(ifData?.rounds || [])].slice(0, 20) };
await setValue('if:' + chatId, JSON.stringify(ifData));
toast('속마음이 나왔어요 💭', 'ok', 2500);
} catch (e) { toast('속마음 만들기 실패 · ' + errMsg(e), 'err'); }
finally { busyOff(); render(); }
};
ifHtml = function ifHtml() {
const head = devSeg();
if (!snapshot?.note && !freshTurns()) return head + emptyBox('아직 대화가 없어요.');
const rounds = ifData?.rounds || [], names = etcPeople().filter(n => !PROF.get(n)?.isUser), picked = (nav.ifPick || []).filter(n => names.includes(n));
const pick = `<div class="bd"><div class="bd-empty if-pick"><b>속마음</b><small>상황 하나에 NPC마다 겉으로 한 행동과 속마음 · AI를 1번 불러요 · 기억 노트엔 안 들어가요(꿈만 골라서 넣을 수 있어요)</small>
      <div class="tl-who">${names.map(n => `<button data-act="ifwho" data-arg="${esc(n)}" aria-pressed="${picked.includes(n)}">${avatar(n)}<small>${esc(n)}</small></button>`).join('')}</div><small>${picked.length ? esc(picked.join(' · ')) + '의 마음을 봐요' : '보고 싶은 사람을 골라요'}</small>
      <div class="if-chips">${IF_KINDS.map(([k]) => `<button class="pcchk" data-act="ifkind" data-arg="${esc(k)}" aria-pressed="${(nav.ifKind || '꿈') === k}">${k === '꿈' ? '🌙 꿈' : esc(k)}</button>`).join('')}</div>
      <div class="bd-write"><input type="text" data-out="ifin" maxlength="200" placeholder="${(nav.ifKind || '꿈') === '꿈' ? '🌙 꿈 직접 쓰기 · 비우면 아무 꿈' : '만약에 · 직접 쓰기'}" autocomplete="off"${busyNow ? ' disabled' : ''}><button data-act="ifgo"${busyNow ? ' disabled' : ''}>보기</button></div><small class="if-hint">안 써도 돼요 · 🌙 꿈을 고르고 쓰면 그 꿈으로, 🎲를 고르고 쓰면 그 만약에로</small></div></div>`;
const card = (r, ri) => `<div class="bt-card"><p class="bt-hook">${r.kind === '꿈' ? '🌙' : '💭'} ${esc(r.kind || '')}${r.tone ? ' · ' + esc(r.tone) : ''}${r.turns ? ' · ' + r.turns + '턴 시점' : ''}<button class="linkbtn if-del" data-act="ifdel" data-arg="${ri}" aria-label="이 속마음 지우기">지우기</button></p><h4>${esc(r.sit || '')}</h4>${(r.cards || []).map((c, ci) => { const n = etcPeople().find(x => canon(x) === canon(c.who)) || String(c.who);
return `<div class="if-c"><p class="if-who">${avatar(n)}<b>${esc(n)}</b></p>${c.act ? `<p class="if-t">${esc(c.act)}</p>` : ''}${c.inner ? `<div class="if-in" style="background:${avColor(n)[0]}"><small>속마음</small><p class="if-t">${esc(c.inner)}</p>${c.next ? `<p class="if-t">→ ${esc(c.next)}</p>` : ''}${c.secret ? `<p class="if-t if-sec">🤫 ${esc(c.secret)}</p>` : ''}</div>` : ''}</div>${c.act ? (on => `<div class="if-note">${c.noted ? '기억에 넣었어요 · ' : on ? '2턴 동안 들어가요 · ' : c.putId ? '대화에 넣었어요 · ' : ''}<button class="linkbtn" data-act="ifnote" data-arg="${ri}|${ci}"${busyNow ? ' disabled' : ''}>${c.noted || on || c.putId ? '빼기' : r.kind === '꿈' ? '이 꿈 넣기' : '이 장면 넣기'}</button><details class="nf-help"><summary><i class="nf-q" aria-label="설명 보기">?</i></summary><div class="nf-more">겉으로 보인 내용만 마지막 AI 답 아래에 칸으로 붙어요. 속마음은 안 들어가요. 빼기를 누르면 그 칸을 지워요.</div></details></div>`)(onceIs(r, ci)) : ''}`; }).join('')}</div>`;
const list = rounds.length ? `<div class="bd" style="margin-top:10px">${card(rounds[0], 0)}${rounds.length > 1 ? `<details class="tl-up tl-fold" style="margin:10px 14px"${nav.ifOldOpen ? ' open' : ''}><summary data-act="ifoldfold"><b>지난 속마음 ${rounds.length - 1}</b></summary>${rounds.slice(1).map((r, i) => card(r, i + 1)).join('')}</details>` : ''}<p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="home">이미지로 저장</button></p></div><p class="muted" style="text-align:center;margin:10px 0 4px"><button class="linkbtn" data-act="ifreset">기록 비우기</button></p>` : '';
return head + genCard() + pick + list;
};
const GC_PROMPT = "너는 RP 세계 속 NPC들이 유저(사용자 캐릭터) 몰래 쓰는 메신저 단톡방을 유출 캡처처럼 만든다. 인물은 전부 [기억 노트] 인물 칸의 사람들이고, 예시 문장 없이 이 이야기 디테일로 새로 짓는다.\n[지킬 것]\n- ★ 최우선: 유저는 어느 방에도 없다. 유저의 대사·행동·속마음을 지어내지 않는다. 유저 이야기는 NPC들이 '본 만큼·들은 만큼'만 한다(노트의 사건·대사·관계 범위).\n- 방 구성: 큰 방 하나(유저와 얽힌 주요 NPC 3~6명, 모자라면 노트의 모든 NPC) + 작은 방 0~2개(큰 방에서 못 하는 말을 하는 둘셋만의 방: 같은 비밀을 아는 사람끼리, 유저를 두고 경쟁하는 둘, 뒷담화 상대 등). 작은 방은 큰 방과 시간이 겹쳐도 된다(큰 방에선 '응 알겠어', 작은 방에선 '쟤 왜 저럼').\n- 성격·말투: 노트의 말투·말버릇·「호칭」·존댓말/반말 그대로. 메신저 버릇도 그 사람답게 — 덜렁대면 오타·연타, 무뚝뚝하면 단답·마침표, 다정하면 이모티콘, 장난스러우면 ㅋㅋ·줄임말, 격식 있으면 맞춤법 반듯. 모든 인물이 같은 말투면 실패다. 읽씹·늦답·혼자 떠들기·갑자기 사진 올리기도 성격대로.\n- 유저에 대한 속마음은 노트에 적힌 만큼만: 인물 칸 → 줄의 태도와 감정선의 지금 단계·자각 상태를 그대로 따른다. (자각)이면 본인이 대놓고 또는 에둘러 말할 수 있고, (무자각)이면 본인은 모른 채 유저 얘기만 유난히 많이 하고 남들이 놀린다, (부정)이면 아니라고 우기고 화제를 돌린다, (숨김)이면 큰 방에선 티 안 내고 작은 방에서만 샌다. 작은 방이나 밤늦은 시간엔 평소보다 솔직해져서 속마음·약한 소리·고민(인물 칸 고민 줄)이 나와도 된다. 단 내용은 노트의 → 줄·감정선·고민 범위 안에서만. 노트에 없는 감정·고백·새 사건을 만들지 않는다.\n- 인지·비밀: '모름'인 사람 앞에서는 그 얘기를 하지 않는다(아는 사람끼리의 작은 방에서만). 숨기는 사람은 둘러대거나 말을 돌린다(티 나게). 관계·호칭·계급·직책은 노트 그대로.\n- 화제 섞기: 유저 뒷담화·칭찬·걱정이 중심이지만 전체의 절반쯤. 나머지는 NPC끼리의 일상(밥·일·돈·잠·날씨), 서로 싸우고 놀리기, 지난 사건(날짜로그) 뒷이야기, 열린 떡밥(서사 고리)에 대한 각자의 계획·예측, 뜬금없는 딴소리, 사진 공유. 일어나지 않은 일을 일어난 것처럼 쓰지 않는다(계획·예측은 계획·예측으로).\n- 시점: 노트 현재상태의 기준 시점 당일~며칠 전. 시간은 '오후 9:41'처럼. 큰 방 40~70줄, 작은 방 10~25줄. 한 줄은 짧게(길면 두세 줄로 끊어 연달아 보냄).\n- photo가 있는 줄은 사진 메시지다: emoji 하나 + 찍힌 것 10자 안팎(photo). text는 비우거나 짧은 한마디.\n[출력] JSON 하나만. 설명·코드블록 금지.\n{\"rooms\":[{\"name\":\"방 이름(그들이 지은 것, 유저 이름은 넣지 않음)\",\"members\":[\"정본명\"],\"day\":\"날짜 또는 오늘\",\"thread\":[{\"from\":\"정본명\",\"text\":\"말\",\"time\":\"오후 9:41\"},{\"from\":\"정본명\",\"emoji\":\"📷\",\"photo\":\"찍힌 것\",\"text\":\"\",\"time\":\"오후 9:42\"}]}]}";
const GC_MORE = "\n\n[이번엔 '이어서'] 아래 [지금까지 대화]의 각 방 마지막 줄 뒤에 이어질 새 메시지만 만든다(큰 방 20~35줄, 작은 방 6~15줄). 같은 방 이름·같은 멤버 그대로, 새 방은 만들지 않는다. 이미 나온 화제·드립을 되풀이하지 않고 새 각도로(시간이 조금 흐른 뒤여도 된다). 출력은 같은 형식 {\"rooms\":[...]} 하나만, thread에는 새 줄만.";
const gcRoll = () => { const npc = [...people().keys()].filter(n => !etcUsers().includes(n)), who = npc.length ? dice(npc.slice(0, 4)) : '';
return ['\n[이번 회차 주사위 — 만들 때마다 바뀌는 값. 위 지침에 적힌 개수·비율과 어긋나면 이 줄을 따른다]',
`- 방 개수: ${dice(['큰 방 하나만', '큰 방 하나만', '큰 방 + 작은 방 하나', '큰 방 + 작은 방 하나', '큰 방 + 작은 방 둘', '큰 방 + 작은 방 셋(둘셋씩 다른 조합)'])}`,
`- 줄 수: 큰 방 ${dice(['25~40', '40~60', '60~90'])}줄 · 작은 방은 방마다 ${dice(['6~12', '10~20', '15~30'])}줄 (방마다 다르게)`,
`- 유저 얘기 비중: ${dice(['거의 다 유저 얘기', '절반 넘게', '절반쯤', '셋에 하나쯤'])} — 날짜로그의 사건·대사를 콕 집어서("그때 걔가 ~라고 했잖아") 뒷담화·칭찬·걱정·분석`,
`- 속마음 유출: ${who ? who + '이(가) 유저에 대한 속마음을 ' + dice(['작은 방에서', '밤늦게 큰 방에서 실수로', '사진을 올리다가 흘리듯', '남들이 놀려서 반쯤 인정하며', '딴소리하다가 갑자기']) + ' 꼭 한 번 드러낸다(인물 칸 → 줄·감정선의 지금 단계·자각 상태 범위 안에서, 자각 상태대로: 무자각이면 본인은 모른 채 티가 나고 남들이 알아챔)' : '주요 인물 하나가 유저에 대한 속마음을 꼭 한 번 드러낸다(노트 범위 안에서)'}`,
`- 떡밥: 열린 서사 고리 하나를 놓고 ${dice(['각자 예측을 두고 내기', '한 명이 계획을 흘리고 나머지가 말림', '아는 사람과 모르는 사람이 엇갈려 묘한 대화', '누가 먼저 움직일지 눈치 싸움'])}`,

`- 이모티콘·ㅋㅋ·ㅠㅠ가 붙는 줄 비율: ${dice(['거의 없음', '열 줄에 한 줄쯤', '넷에 하나쯤', '절반쯤'])} (사람마다 성격대로 치우치게)`,
`- 큰 방 분위기: ${dice(['평화로운 잡담', '유저 얘기로 들끓음', '둘이 싸우는 중이고 나머지는 눈치', '한 명이 혼자 떠들고 다들 읽씹', '밤늦게 잠 못 든 둘셋만 깨어 있음', '사진 자랑 대회', '누가 큰 실수를 해서 놀림당하는 중'])}`,
`- 씨앗 ${Math.random().toString(36).slice(2, 8)} — 씨앗이 다르면 화제·드립도 달라야 한다`].join('\n'); };
makeGc = async function makeGc(from = 0, to = 0, more = false) {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot) return;
const upd = more && gcData?.rooms?.length ? gcData : null;
busyOn(true); startGen('gc'); render(); toast(upd ? '단톡방을 이어서 엿보는 중이에요… (20~40초)' : '단톡방을 엿보는 중이에요… (30초~1분)');
try {
const base = upd && !snapshot.note ? [await etcMemory(chatId, upd.from, upd.to)] : await etcBase(chatId, from, to);
const sofar = upd ? ['', '[지금까지 대화]', upd.rooms.map(r => '# ' + r.name + ' (' + (r.members || []).join(', ') + ')\n' + r.thread.slice(-40).map(l => l.from + ': ' + (l.photo ? '[사진: ' + l.photo + '] ' : '') + (l.text || '')).join('\n')).join('\n\n')] : [];
const raw = await askModelRetry(withRules(GC_PROMPT, ETC_LANG + gcRoll()) + (upd ? GC_MORE : ''), [etcWho('대사·속마음'), '', ...base, ...sofar].join('\n'), upd ? '💬단톡방 이어서' : '💬단톡방');
let data; try { data = parseJsonLoose(raw); } catch (_) { throw new Error('AI 답을 읽지 못했어요. 한 번 더 눌러 주세요.'); }
const users = etcUsers(), isU = x => users.some(u => canon(x) === canon(u));
const rooms = (data.rooms || []).map(r => ({ name: String(r?.name || '단톡방'), members: (r?.members || []).map(x => canon(String(x))).filter(m => m && !isU(m)), day: String(r?.day || ''),
thread: (r?.thread || []).filter(l => l && (l.text || l.photo) && l.from && !isU(l.from)).map(l => ({ from: canon(String(l.from)), text: String(l.text || ''), time: String(l.time || ''), ...(l.photo ? { photo: String(l.photo), emoji: String(l.emoji || '📷') } : {}) })) })).filter(r => r.thread.length);
if (!rooms.length) throw new Error('대화가 오지 않았어요. 한 번 더 눌러 주세요.');
if (upd) {
const same = (a, b) => a.length === b.length && a.every(m => b.includes(m));
for (const r of rooms) { const o = upd.rooms.find(x => x.name === r.name) || upd.rooms.find(x => same(x.members, r.members)); if (o) o.thread.push(...r.thread); }
upd.upto = turnEnd(); }
else { gcData = { at: Date.now(), turns: snapshot.note?.turns || 0, from, to, upto: to || turnEnd(), rooms }; nav.gcRoom = null; }
await setValue('gc:' + chatId, JSON.stringify(gcData));
toast(upd ? '새 메시지가 왔어요 💬' : '단톡방이 열렸어요 💬', 'ok', 2500);
} catch (e) { toast('단톡방 만들기 실패 · ' + errMsg(e), 'err'); }
finally { busyOff(); render(); }
};
gcHtml = function gcHtml() {
const head = devSeg();
if (!snapshot?.note && !freshTurns()) return head + emptyBox('아직 대화가 없어요.');
const sheet = nav.bdRange && nav.rgKind === 'gc' ? rangeSheet(gcData ? '다시 만들기' : '만들기') : '';
if (!gcData && etcGen()) return head + genCard();
if (!gcData) return head + genCard() + '<div class="bd"><div class="bd-empty"><b>유저 빠진 단톡방</b><small>NPC들끼리 몰래 떠드는 단톡 · 성격·말투·아는 만큼만 · 유저 얘기는 노트에 있던 일만 · AI를 1번 불러요 · 기억 노트엔 안 들어가요</small><button class="ph-make" data-act="gcrange">💬 단톡방 엿보기</button></div></div>' + sheet;
const d = gcData, rooms = d.rooms || [], room = Number.isInteger(nav.gcRoom) ? rooms[nav.gcRoom] : null;
const clk = phClock(), bar = '<div class="ph-status"><b>' + clk.t + '</b>' + PH_STATUS + '</div>';
const face = n => people().has(n) || PROF.has(n) ? avatar(n) : '<span class="av ph-anon">' + esc([...String(n || '?')][0]) + '</span>';
let inner, pov = '';
if (!room) {
inner = bar + '<div class="kk-top"><b>채팅</b><span>✎</span></div><div class="ph-body kk-list">' + rooms.map((r, i) => { const last = r.thread[r.thread.length - 1] || {};
return '<button class="kk-room" data-act="gcroom" data-arg="' + i + '"><span class="kk-avs n' + (Math.min(4, r.members.length) || 1) + '">' + (r.members.length ? r.members.slice(0, 4) : ['?']).map(face).join('') + '</span><span class="kk-rt"><b>' + esc(r.name) + '<small>' + (r.members.length || '') + '</small></b><p>' + esc(last.photo ? '사진을 보냈습니다.' : last.text) + '</p></span><span class="kk-rr"><small>' + esc(last.time) + '</small><em>' + r.thread.length + '</em></span></button>'; }).join('') + '</div>';
} else {
const ms = room.members; pov = ms.includes(nav.gcPov) ? nav.gcPov : ms[0] || ''; const next = ms[(ms.indexOf(pov) + 1) % (ms.length || 1)] || '';
const th = room.thread, line = (l, i) => { const me = l.from === pov, first = i === 0 || th[i - 1].from !== l.from, lastOf = i === th.length - 1 || th[i + 1].from !== l.from || th[i + 1].time !== l.time;
const b = (l.photo ? '<span class="kk-photo"><i>' + esc(l.emoji) + '</i><small>' + esc(l.photo) + '</small></span>' : '') + (l.text ? '<span class="kk-b">' + esc(l.text) + '</span>' : '');
return '<div class="kk-msg' + (me ? ' me' : '') + '">' + (me ? '' : first ? face(l.from) : '<span class="kk-sp"></span>') + '<div class="kk-col">' + (!me && first ? '<small class="kk-nm">' + esc(l.from) + '</small>' : '') + '<div class="kk-row"><span class="kk-bs">' + b + '</span>' + (lastOf ? '<time>' + esc(l.time) + '</time>' : '') + '</div></div></div>'; };
inner = bar + '<div class="kk-nav"><button data-act="gcroom" data-arg="">‹</button><b>' + esc(room.name) + '<small>' + (ms.length || '') + '</small></b><button class="kk-pov" data-act="gcpov" data-arg="' + esc(next) + '" title="' + esc(pov) + '의 폰으로 보는 중 · 누르면 다음 사람">' + face(pov) + '</button></div><div class="ph-body kk-body">' + (room.day ? '<p class="kk-day">' + esc(room.day) + '</p>' : '') + th.map(line).join('') + '</div><div class="kk-input"><i>+</i><span></span><i>#</i></div>';
}
const foot = '<p class="muted" style="text-align:center;margin:10px 0 0">' + d.turns + '턴 시점에 만든 단톡방' + (d.from ? ' · ' + d.from + '~' + d.to + '턴 대화 참고' : '') + (pov ? ' · ' + esc(pov) + '의 폰으로 보는 중(오른쪽 위 프사를 누르면 바뀜)' : '') + ' · <button class="linkbtn" data-act="devimg" data-arg="phone">이미지로 저장</button> · <button class="linkbtn" data-act="gcmore"' + (busyNow ? ' disabled' : '') + '>이어서 엿보기 (AI 1번)</button> · <button class="linkbtn" data-act="gcrange">다시 만들기</button></p>';
return head + genCard() + '<div class="iphone"><i class="ph-island"></i><div class="ph-screen kk">' + inner + '</div><i class="ph-homebar" data-act="gcroom" data-arg=""></i></div>' + foot + sheet + devImgSheet();
};
const etcWho = what => { const u = etcUsers(); return u.length ? '[유저] ' + u.join(', ') + ' — 이 사람의 ' + what + '은(는) 만들지 말 것' : '[유저] 노트에 표시 없음 — RP 상대로 보이는 주인공의 ' + what + '은(는) 만들지 말 것'; };
const etcBase = async (chatId, from, to) => snapshot.note ? ['[기억 노트]', dropProofLines(noteMemory()), await rangeLogText(chatId, from, to, '이 장면들을 특히 많이 쓸 것')] : [await etcMemory(chatId, from, to)];
makeWiki = async function makeWiki(from = 0, to = 0, update = false) {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot) return;
const upd = update && wikiData?.data ? wikiData : null;
if (upd) { from = recUpto(upd) + 1; to = turnEnd(); if (from > to) { toast('지난번 뒤로 새 대화가 없어요.', 'info', 2500); return; } }
busyOn(true); startGen('wiki'); render(); toast(upd ? '위키를 고치는 중이에요…' : '위키를 여는 중이에요… (30초~1분)');
try {
const more = upd ? ['', '[위키] ' + (upd.data.site || ''), '[이미 있는 문서] ' + (upd.data.docs || []).map(d => d.title).join(', '), await rangeLogText(chatId, from, to, '새로 나온 대화 — 이 일을 위키에 반영', 60000)] : [];
const base = upd && !snapshot.note ? [await etcMemory(chatId, upd.from, upd.to)] : await etcBase(chatId, from, to);
const data = parseJsonLoose(await askModelRetry(withRules(WIKI_PROMPT, ETC_KO + etcRoll()) + (upd ? WIKI_MORE : ''), [etcWho('편집·토론'), newsData?.data?.portal ? '[같은 세계의 뉴스 포털 이름] ' + newsData.data.portal + ' — 위키 이름도 같은 브랜드로 맞춘다' : '', '', ...base, ...more].join('\n'), upd ? '📚위키 고침' : '📚위키'));
const docs = (data.docs || []).filter(d => d?.title);
if (!docs.length) throw new Error('문서가 오지 않았어요. 한 번 더 눌러 주세요.');
if (upd) {
const batch = (upd.refreshed || 0) + 1;
for (const d of docs) { const i = (upd.data.docs || []).findIndex(o => o.title === d.title); d.batch = batch; if (i >= 0) upd.data.docs[i] = d; else upd.data.docs.unshift(d); }
upd.refreshed = batch; upd.upto = to;
} else wikiData = { at: Date.now(), turns: snapshot.note?.turns || 0, from, to, upto: to || turnEnd(), data: { site: data.site, docs } };
await setValue('wiki:' + chatId, JSON.stringify(wikiData));
nav.wkDoc = null; nav.wkTab = ''; toast(upd ? '위키가 고쳐졌어요 📚' : '위키가 열렸어요 📚', 'ok', 2500);
} catch (e) { toast('위키 만들기 실패 · ' + errMsg(e), 'err'); }
finally { busyOff(); render(); }
};
makeLive = async function makeLive(from = 0, to = 0, update = false) {
const chatId = chatIdFromPath(); if (!chatId || busyNow || !snapshot) return;
const upd = update && liveData?.eps?.length ? liveData : null;
if (upd && !(from && to)) { from = recUpto(upd) + 1; to = turnEnd(); }
if (upd && from > to) { toast('지난번 뒤로 새 대화가 없어요.', 'info', 2500); return; }
if (!from || !to) { to = to || turnEnd(); from = from || Math.max(1, to - 24); }
busyOn(true); startGen('live'); render(); toast(upd ? '다음 화 방송 시작…' : '방송 시작… (30초~1분)');
try {
const prev = upd ? ['', '[드라마] ' + upd.drama, '[지난 화] ' + upd.eps.map(e => e.no + '화 ' + e.sub).join(' / ')] : [];
const base = snapshot.note ? ['[기억 노트]', dropProofLines(noteMemory())] : [];
const cut = Math.min(to, from + 2), log = await rangeLogText(chatId, from, cut, '이번에 보낼 턴 ' + from + '~' + cut + ' — 채팅은 이 턴들을 순서대로', 60000);
const data = parseJsonLoose(await askModelRetry(withRules(LIVE_PROMPT, etcRoll()), [etcWho('채팅'), '', ...base, log, ...prev].join('\n'), '📺실시간톡'));
if (!(data.chat || []).length) throw new Error('채팅이 오지 않았어요. 한 번 더 눌러 주세요.');
const ep = { no: upd ? upd.eps.length + 1 : 1, from, to, pos: cut + 1, sub: data.sub || '', rating: data.rating || 0, chat: data.chat, clips: data.clips || [] };
if (upd) { upd.eps.push(ep); upd.upto = to; } else liveData = { at: Date.now(), drama: data.drama || '이 드라마', from, to, upto: to, eps: [ep] };
await setValue('live:' + chatId, JSON.stringify(liveData));
nav.lvEp = ep.no - 1; nav.lvFresh = ep.no - 1; (nav.lvShownBy || (nav.lvShownBy = {}))[ep.no - 1] = 0; lvMoreN = 0; nav.lvPause = false; toast(ep.no + '화 방송 시작 📺', 'ok', 2500);
} catch (e) { toast('실시간톡 만들기 실패 · ' + errMsg(e), 'err'); }
finally { busyOff(); render(); }
};
const LIVE_MORE = '너는 RP 드라마 실시간 채팅방의 시청자들이다. 같은 화 채팅이 계속 이어진다. [최근 채팅]과 [이번 화 장면]을 보고 그다음에 올라올 채팅 20~30줄을 쓴다.\n- 이 지침에는 예시 문장이 없다. [최근 채팅]에 나온 말·드립·닉네임을 되풀이하지 않고 새로 짓는다(다시 나온 사람은 같은 닉으로).\n- 말투는 디시·더쿠·트위터(X)·오타쿠 커뮤 등 서로 다른 커뮤 말투를 섞는다.\n- 음담패설 도배러·분탕러가 가끔 끼고(노골적 묘사 없이), 이모지를 섞고 가끔 큰 스티커 {\"sticker\":\"이모지\"}도.\n- 방금 장면 곱씹기·되감기 요청·새로 들어온 시청자·싸움 이어 가기·훈수·지 말만 하기·도배·다음 화 예측·작가 욕·커플 이름 투표. 후원 줄은 0~1개 {"donate":금액,"nick":"","text":""}. 장면 줄은 쓰지 않는다.\n- 고자극 음지 말투(서로 다른 커뮤 말투). 유저(사용자 캐릭터)도 응원·비난·조롱 대상까지 열려 있지만 유저의 채팅·대사·속마음은 쓰지 않는다. 현실 성별·지역·집단 멸칭, 노골적 성행위 묘사, 미성년자 성적 내용은 금지.\n- 아주 가끔(0~1줄) 노트 인물이 몰래 끼면 by에 정본명.\n[출력] JSON 배열 하나만: [{"nick":"","text":"","by":""}]';
const lvLine = (c, k, n) => c.sticker ? '<p class="lv-stk lv-in">' + esc(String(c.sticker)) + '</p>'
: c.cens ? '<p class="lv-sub lv-cens lv-in"><small>🔞 방송 불가 장면' + (c.turn ? ' · ' + esc(String(c.turn)) + '턴' : '') + '</small>' + esc(c.line) + '</p>'
: c.end ? '<p class="lv-end lv-in">🎬 ' + esc(String(c.end)) + '<small>방송 끝 · 채팅은 계속 칠 수 있어요</small></p>'
: c.line ? '<p class="lv-sub lv-in"><small>' + (c.kind === '지문' ? '📝 지문' : '💬 대사') + (c.turn ? ' · ' + esc(String(c.turn)) + '턴' : '') + '</small>' + esc(String(c.line).trim()) + '</p>'
: c.scene ? '<p class="lv-scene lv-in" data-out="lvS' + n + '_' + k + '">🎬 ' + esc(c.scene) + (c.turn ? ' <b>' + esc(String(c.turn)) + '턴</b>' : '') + (c.quote ? '<small>“' + esc(String(c.quote).replace(/^["“”']+|["“”']+$/g, '')) + '”</small>' : '') + '</p>'
: c.donate ? '<p class="lv-don lv-in"><span>⭐ ' + esc(c.nick || '시청자') + '님 ' + fmt(Number(c.donate) || 0) + '원 후원!</span>' + esc(c.text || '') + '</p>'
: '<p class="lv-msg lv-in' + (c.mine ? ' mine' : '') + '"><b>' + esc(c.nick || '시청자') + '</b>' + sneak(c.by, 'l' + n + ':' + k) + ' ' + esc(c.text || '') + '</p>';
const lvRateAt = (ep, upto) => { let r = null, prev = null; for (const c of ep.chat.slice(0, upto)) if (c.line && Number(c.rate)) { prev = r; r = Number(c.rate); } return { r: r ?? (Number(ep.rating) || 0), d: r != null && prev != null ? r - prev : 0 }; };
const lvRateHtml = x => (x.d > 0 ? '<i class="lv-up">▲</i>' : x.d < 0 ? '<i class="lv-dn">▼</i>' : '') + '시청률 ' + x.r.toFixed(1) + '%';
async function liveMore(n) {
const chatId = chatIdFromPath(), ep = liveData?.eps?.[n]; if (!chatId || !ep || lvFetching) return;
lvFetching = true;
if (ep.pos && ep.pos <= ep.to) {
const a = ep.pos, b = Math.min(ep.to, ep.slowTo >= a ? a : a + 2);
try {
const tail = ep.chat.slice(-20).map(c => c.line ? '[자막] ' + c.line : (c.nick || '시청자') + ': ' + (c.text || '')).join('\n');
const log = await rangeLogText(chatId, a, b, '이번에 보낼 턴 ' + a + '~' + b + ' — 채팅은 이 턴들을 순서대로', 60000);
const data = parseJsonLoose(await askModelRetry(withRules(LIVE_PROMPT, etcRoll()), [etcWho('채팅'), '', '[이어서 방송] ' + liveData.drama + ' ' + ep.no + '화 — 앞 채팅에 바로 이어서', '[바로 앞 채팅]', tail, '', snapshot?.note ? '[기억 노트]\n' + dropProofLines(noteMemory()) : '', log].join('\n'), '📺실시간톡 ' + a + '~' + b + '턴'));
ep.chat.push(...(data.chat || []).filter(c => c && (c.line || c.text || c.scene || c.sticker)));
ep.pos = b + 1;
await setValue('live:' + chatId, JSON.stringify(liveData));
} catch (e) {
if (/데이터 대신|거절|성적|안전 필터|SAFETY|PROHIBITED/i.test(e.message)) {
if (b > a) ep.slowTo = b;
else {
const em = ['🍑', '🍆', '💦', '🫣', '😳', '👅', '💋', '🛏️', '🔥', '🥵', '🙈', '🫦', '👀', '💥'].sort(() => Math.random() - 0.5).slice(0, 3 + Math.floor(Math.random() * 3)).join('');
ep.chat.push({ line: '▒▒▒ ' + em + ' ▒▒ 검열됨', kind: '검열', turn: a, cens: true }); ep.pos = a + 1; }
await setValue('live:' + chatId, JSON.stringify(liveData));
}
else { nav.lvPause = true; toast('다음 턴 방송 멈춤 · ' + e.message, 'err'); }
}
finally { lvFetching = false; }
return;
}
lvMoreN++;
try {
const recent = ep.chat.slice(-35).map(c => c.line ? '[자막] ' + c.line : c.scene ? '[장면] ' + c.scene : (c.donate ? '[후원 ' + c.donate + '원] ' : '') + (c.nick || '시청자') + ': ' + c.text).join('\n');
const scenes = ep.chat.filter(c => c.scene || c.line).map(c => c.line || c.scene).join(' / ');
const raw = await askModel(LIVE_MORE, [ep.ended ? '[방송 끝남] 방금 이번 화가 끝났다 — 이번엔 20~30줄 말고 딱 5줄만: 엔딩 직후 여운·총평·명장면·다음 화 예측·아쉬움' : '', '[드라마] ' + liveData.drama + ' ' + ep.no + '화 ' + ep.sub, '[이번 화 장면] ' + scenes, '[최근 채팅]', recent, '', snapshot?.note ? '[기억 노트]\n' + dropProofLines(noteMemory()) : ''].join('\n'), '📺채팅 이어짐');
let list; try { const t = String(raw), a = t.indexOf('['), b = t.lastIndexOf(']'); list = JSON.parse(t.slice(a, b + 1)); } catch (_) { list = []; }
ep.chat.push(...(Array.isArray(list) ? list : []).slice(0, ep.ended ? 5 : 35).filter(r => r && (r.text || r.sticker)).map(r => r.sticker ? { sticker: r.sticker } : ({ nick: r.nick || '시청자', text: r.text, by: r.by || '', donate: Number(r.donate) || 0 })));
await setValue('live:' + chatId, JSON.stringify(liveData));
} catch (e) { nav.lvPause = true; toast('채팅 이어 받기 멈춤 · ' + e.message, 'err'); }
finally { lvFetching = false; }
}
function lvTick() {
clearTimeout(lvTimer);
const box = out('lvChat'); if (!box || nav.dev !== 'live' || !liveData) return;
const n = Math.min(nav.lvEp ?? liveData.eps.length - 1, liveData.eps.length - 1), ep = liveData.eps[n], shown = lvShown(n) ?? ep.chat.length;
const inp = out('lvMsg'); if (inp && root.activeElement === inp && inp.value.trim()) { lvTimer = setTimeout(lvTick, 1000); return; }
if (!nav.lvPause && shown < ep.chat.length) {
const near = box.scrollHeight - box.scrollTop - box.clientHeight < 60, c = ep.chat[shown];
box.querySelector('.lv-wait')?.remove(); box.insertAdjacentHTML('beforeend', lvLine(c, shown, n)); nav.lvShownBy[n] = shown + 1;
if (c.line && Number(c.rate)) { const el = out('lvRate'); if (el) el.innerHTML = lvRateHtml(lvRateAt(ep, shown + 1)); }
if (near) box.scrollTop = box.scrollHeight;
const next = ep.chat[shown + 1], quick = next && c.nick && next.nick === c.nick, hot = ep.chat.slice(Math.max(0, shown - 3), shown).some(x => x.line || x.scene || x.mine);
lvTimer = setTimeout(lvTick, quick ? 1100 : c.line || c.scene ? 2000 : hot ? 600 + Math.random() * 600 : 1500 + Math.random() * 1500); return;
}
const left = ep.pos && ep.pos <= ep.to;
if (!left && ep.pos && !ep.ended && !lvFetching) {
ep.ended = true; lvMoreN = 0; ep.chat.push({ end: ep.no + '화 끝' }); nav.lvShownBy[n] = ep.chat.length; setValue('live:' + chatIdFromPath(), JSON.stringify(liveData)); keepView();
lvTimer = setTimeout(lvTick, 800); return;
}
if (!nav.lvPause && !lvFetching && (left || lvMoreN < (ep.ended ? 1 : 5)) && !lvTyping) {
if (!box.querySelector('.lv-wait')) box.insertAdjacentHTML('beforeend', '<p class="lv-msg lv-wait"><span class="dots"><i></i><i></i><i></i></span></p>');
liveMore(n).then(() => { lvTimer = setTimeout(lvTick, 300); }); return;
}
box.querySelector('.lv-wait')?.remove();
lvTimer = setTimeout(lvTick, 1500);
}
const npcName = by => { const c = canon(by); return c && (CANON.includes(c) || PROF.has(c)) && !PROF.get(c)?.isUser ? c : ''; };
const sneak = (by, key) => { const w = npcName(by), seen = nav.bdSeen || (nav.bdSeen = new Set()); return w ? '<button class="bd-by" data-act="bdwho" data-arg="' + esc(key) + '">' + (seen.has(key) ? '✍ ' + esc(w) : '작성자 몰래 보기') + '</button>' : ''; };
const mdLite = h => h.replace(/^\s*[*\-]\s+/, '• ').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,!?~]|$)/g, '$1$2').replace(/^#{1,4}\s*/, '');
const wikiText = (t, self) => {
let h = mdLite(esc(t)).replace(/~~(.+?)~~/g, '<s>$1</s>');
const docs = (wikiData?.data?.docs || []).map((d, i) => [d.title, i]).filter(([ti]) => ti && ti !== self && ti.length >= 2).sort((a, b) => b[0].length - a[0].length);
for (const [ti, i] of docs) { const e = esc(ti); h = h.split(/(<[^>]+>)/).map(p => p.startsWith('<') ? p : p.split(e).join('\u0001' + i + '\u0002')).join(''); }
h = h.replace(/\u0001(\d+)\u0002/g, (_, i) => '<button class="wk-link" data-act="wkdoc" data-arg="' + i + '">' + esc(wikiData.data.docs[i].title) + '</button>');
return h.replace(/\[(\d{1,2})\]/g, '<button class="wk-fn" data-act="wkfn" data-arg="$1">[$1]</button>');
};
function etcFoot(rec, label, act, updAct, sheetKind) {
const end = turnEnd(), up = recUpto(rec);
return '<p class="muted" style="text-align:center;margin:10px 0 4px">' + (rec.turns || 0) + '턴 시점에 만든 ' + label + (rec.from ? ' · ' + rec.from + '~' + rec.to + '턴 대화 참고' : '') + ' · <button class="linkbtn" data-act="' + act + '">다시 만들기</button>'
+ (end > up && updAct ? ' · <button class="linkbtn" data-act="' + updAct + '"' + (busyNow ? ' disabled' : '') + '>' + (sheetKind === 'live' ? '다음 화 (' : '새 이야기 반영 (') + (up + 1) + '~' + end + '턴)</button>' : '') + '</p>';
}
wikiHtml = function wikiHtml() {
const head = devSeg();
if (!snapshot?.note && !freshTurns()) return head + emptyBox('아직 대화가 없어요.');
const sheet = nav.bdRange && nav.rgKind === 'wiki' ? rangeSheet(wikiData ? '다시 만들기' : '만들기') : '';
if (!wikiData && etcGen()) return head + genCard();
if (!wikiData) return head + genCard() + '<div class="bd"><div class="bd-empty"><b>이 세계의 위키</b><small>인물·사건 문서와 토론·편집 전쟁을 한 번에 · AI를 1번 불러요 · 기억 노트엔 안 들어가요</small><button class="ph-make" data-act="wkrange">📚 위키 열어 보기</button></div></div>' + sheet;
const d = wikiData.data || {}, docs = d.docs || [], nm = '랙시위키', [c1] = boardColors(nm);
const open = nav.wkDoc != null && docs[nav.wkDoc] ? docs[nav.wkDoc] : null;
const bar = '<div class="nw-top"><b class="nw-logo" style="color:' + c1 + '">' + esc(nm) + '</b><span class="nw-search" style="border-color:' + c1 + '"><span>' + esc(open ? open.title : '문서 ' + docs.length + '개') + '</span><i style="background:' + c1 + '">🔍</i></span></div>';
let inner;
if (open) {
const i = nav.wkDoc, tab = nav.wkTab || '';
const tabs = '<div class="wk-tabs">' + [['', '문서'], ['talk', '토론'], ['hist', '역사']].map(([k, l]) => '<button data-act="wktab" data-arg="' + k + '" aria-pressed="' + (tab === k) + '">' + l + (k === 'talk' ? ' ' + (open.talk || []).length : '') + '</button>').join('') + '</div>';
let body;
if (tab === 'talk') body = '<div class="bd-cmts">' + (open.talk || []).map((t, k) => '<div class="bd-c"><p class="bd-cw"><b>' + esc(t.nick || '익명') + '</b> ' + sneak(t.by, 'w' + i + 't' + k) + '</p><p class="bd-ct">' + esc(t.text || '') + '</p></div>').join('') + '</div>';
else if (tab === 'hist') body = '<div class="wk-hist">' + (open.history || []).map((h, k) => '<p><small>' + esc(h.ago || '') + '</small><b>' + esc(h.who || '') + '</b> ' + sneak(h.by, 'w' + i + 'h' + k) + '<span>' + esc(h.what || '') + '</span></p>').join('') + '</div>';
else body = '<div class="wk-doc">' + (open.summary ? '<p class="wk-sum">' + wikiText(open.summary, open.title) + '</p>' : '')
+ '<div class="wk-toc"><b>목차</b>' + (open.sections || []).map((x, k) => '<button class="wk-link" data-act="wkjump" data-arg="' + k + '">' + (k + 1) + '. ' + esc(x.h || '') + '</button>').join('') + '</div>'
+ (open.sections || []).map((x, k) => '<h5 data-out="wkSec' + k + '">' + (k + 1) + '. ' + esc(x.h || '') + '</h5>' + String(x.body || '').split('\n').filter(l => l.trim()).map(l => '<p>' + wikiText(l, open.title) + '</p>').join('')).join('')
+ ((open.notes || []).length ? '<div class="wk-notes">' + open.notes.map((n, k) => '<p data-out="wkNote' + (k + 1) + '"><sup>[' + (k + 1) + ']</sup> ' + mdLite(esc(n)).replace(/~~(.+?)~~/g, '<s>$1</s>') + '</p>').join('') + '</div>' : '') + '</div>';
inner = '<div class="bd-post"><p class="bd-crumb"><button data-act="wkdoc" data-arg="">‹ 위키 홈</button></p><h4>' + esc(open.title) + (open.lock ? ' <em class="nw-cat">' + esc(open.lock) + '</em>' : '') + '</h4><p class="nw-meta">분류: ' + esc(open.kind || '') + '</p>' + tabs + body + '</div><p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="post">이미지로 저장</button></p>';
} else {
const recent = docs.flatMap((x, i) => (x.history || []).slice(0, 2).map(h => [h, i, x])).slice(0, 8);
inner = '<p class="bd-sec">🕒 최근 변경</p><div class="wk-hist">' + recent.map(([h, i, x]) => '<p><small>' + esc(h.ago || '') + '</small><button class="linkbtn" data-act="wkdoc" data-arg="' + i + '">' + esc(x.title) + '</button><span>' + esc(h.what || '') + '</span></p>').join('') + '</div>'
+ '<p class="bd-sec">📚 문서</p><div class="bd-list">' + docs.map((x, i) => '<button class="bd-row" data-act="wkdoc" data-arg="' + i + '"><b><em class="nw-cat">' + esc(x.kind || '문서') + '</em>' + esc(x.title) + (x.lock ? ' 🔒' : '') + (x.batch && x.batch === wikiData.refreshed ? ' <em class="bd-n">NEW</em>' : '') + '</b><small>' + esc(String(x.summary || '').replace(/~~/g, '').slice(0, 60)) + '</small></button>').join('') + '</div>'
+ '<p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="home">이미지로 저장</button></p>';
}
return head + genCard() + '<div class="bd">' + bar + inner + '</div>' + etcFoot(wikiData, '위키', 'wkrange', 'wkupd') + sheet;
};
liveHtml = function liveHtml() {
const head = devSeg();
if (!snapshot?.note && !freshTurns()) return head + emptyBox('아직 대화가 없어요.');
const sheet = nav.bdRange && nav.rgKind === 'live' ? rangeSheet(liveData ? '다시 만들기' : '방송 시작') : '';
if (!liveData && etcGen()) return head + genCard();
if (!liveData) return head + genCard() + '<div class="bd"><div class="bd-empty"><b>시청자 실시간톡</b><small>고른 턴을 드라마 한 화로 · 시청자들과 같이 달리는 채팅방 · AI를 1번 불러요 · 기억 노트엔 안 들어가요</small><button class="ph-make" data-act="lvrange">📺 실시간톡 열어 보기</button></div></div>' + sheet;
const eps = liveData.eps || [], n = Math.min(nav.lvEp ?? eps.length - 1, eps.length - 1), ep = eps[n], [c1, c2] = boardColors(liveData.drama || '');
if (lvShown(n) == null) nav.lvShownBy[n] = nav.lvFresh === n ? 0 : (ep.chat || []).length;
const rows = (ep.chat || []).slice(0, lvShown(n)).map((c, k) => lvLine(c, k, n)).join('').replace(/ lv-in/g, '');
setTimeout(lvTick, 400);
const lastEp = eps[eps.length - 1], nf = Math.min((lastEp.to || 0) + 1, turnEnd()), nt = Math.min(turnEnd(), nf + 1);
const nextCard = n === eps.length - 1 && ep.ended ? '<div class="lv-next"><b>📺 ' + (eps.length + 1) + '화 예고</b>'
+ (nt > (lastEp.to || 0) ? '<div class="bd-range"><input type="number" inputmode="numeric" min="1" data-out="lvFrom" value="' + nf + '"><span>~</span><input type="number" inputmode="numeric" min="1" data-out="lvTo" value="' + nt + '"><span>턴</span><button class="btn sm pri" data-act="lvnext"' + (busyNow ? ' disabled' : '') + '>▶ ' + (eps.length + 1) + '화 시작</button></div>'
: '<small>다음 화로 틀 새 대화가 아직 없어요. RP를 더 하고 오면 이어서 볼 수 있어요.</small>') + '</div>' : '';
const tv = '<div class="lv-tv" style="background:linear-gradient(135deg,' + c1 + ',' + c2 + ')"><b>' + esc(liveData.drama) + '</b><small>' + ep.no + '화 · ' + esc(ep.sub || '') + '</small><span class="lv-live">' + (ep.ended ? '■ 방송 끝' : '● LIVE') + '</span><button class="lv-pp" data-act="lvpause">' + (nav.lvPause ? '▶ 계속' : '⏸ 멈춤') + '</button><span class="lv-rate">' + (ep.pos ? (ep.ended ? '' : Math.min(ep.to, ep.pos - 1) + '/' + ep.to + '턴 · ') : '') + '<b data-out="lvRate">' + lvRateHtml(lvRateAt(ep, lvShown(n) ?? ep.chat.length)) + '</b></span></div>';
const epTabs = eps.length > 1 ? '<div class="bd-menu">' + eps.map((e, i) => '<button data-act="lvep" data-arg="' + i + '" aria-pressed="' + (i === n) + '">' + e.no + '화</button>').join('') + '</div>' : '';
const scenes = []; (ep.chat || []).slice(0, lvShown(n)).forEach((c, k) => { if (c.scene) scenes.push({ c, k, msgs: 0, won: 0 }); else if (scenes.length) { const sc = scenes[scenes.length - 1]; sc.msgs++; sc.won += Number(c.donate) || 0; } });
const score = x => x.msgs + x.won / 5000, top = Math.max(1, ...scenes.map(score)), best = scenes.reduce((a, x) => (score(x) > score(a || x) ? x : a || x), null);
const heat = scenes.length ? '<p class="bd-sec">📈 장면별 반응</p><div class="lv-heat">' + scenes.map(x => '<button data-act="lvscene" data-arg="' + n + '_' + x.k + '"><span class="lv-hn">' + (x === best ? '🔥 ' : '') + esc(x.c.scene) + (x.c.turn ? ' <small>' + esc(String(x.c.turn)) + '턴</small>' : '') + '</span><i style="width:' + Math.max(4, Math.round(score(x) / top * 100)) + '%"></i><small>채팅 ' + x.msgs + (x.won ? ' · 후원 ' + fmt(x.won) + '원' : '') + '</small></button>').join('') + '</div>' : '';
const clips = (ep.clips || []).length ? '<p class="bd-sec">🎞 명장면 클립</p><div class="bd-list">' + ep.clips.map(c => '<div class="bd-row"><b>▶ ' + esc(c.title || '') + '</b><small>조회 ' + fmt(c.views || 0) + '</small></div>').join('') + '</div>' : '';
const box = '<div class="lv-chat" data-out="lvChat">' + rows + (lvTyping ? '<p class="lv-msg"><span class="dots"><i></i><i></i><i></i></span></p>' : '') + '</div>'
+ '<div class="bd-write"><input type="text" data-out="lvMsg" maxlength="120" placeholder="같이 달리기…" autocomplete="off"' + (lvTyping ? ' disabled' : '') + '><button class="btn sm pri" data-act="lvsend"' + (lvTyping ? ' disabled' : '') + '>전송</button></div><p class="lv-hint">그만 볼 땐 위 <b>⏸ 멈춤</b>을 꼭 눌러 주세요 · 채팅이 계속 흐르는 동안 AI를 불러요</p>';
setTimeout(() => { const c = out('lvChat'); if (c) c.scrollTop = c.scrollHeight; }, 30);
return head + genCard() + '<div class="bd">' + tv + epTabs + box + nextCard + '<p class="bd-snap"><button class="linkbtn" data-act="bdimg" data-arg="home">이미지로 저장</button></p></div>' + etcFoot(liveData, '실시간톡', 'lvrange', '', 'live') + sheet;
};