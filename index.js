// 万籁俱响 —— 带着这一对去别的世界看看：番外、AU、if 线
// 作者：香菜大王 & g老师 & 小克。世界卡和小狗的画像出自香菜大王 & g老师。
// 小狗是穿书局的引导员：首页问你想去哪个位面，中间的传送门选位面，书架放写出来的书。
// 这一版是壳子：小狗还没动笔（点「带路」先给看这一趟交给它的是什么）。

const NAME = 'wanlai';
const HERE = new URL('.', import.meta.url).href;
const ctx = () => window.SillyTavern.getContext();

// ---------- 小零件 ----------
function el(tag, props = {}, kids = []) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k === 'svg') n.innerHTML = v; // 只放本文件里写死的图标
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'style') n.style.cssText = v;
    else if (k in n) n[k] = v;
    else n.setAttribute(k, v);
  }
  for (const c of [kids].flat(9)) if (c != null && c !== false) n.append(c);
  return n;
}
const DOG = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.36" d="M5.24 7.65C4.8 9.4 4.05 12.45 2.36 12.45C.35 12.45.55 9.85 1.85 7.66C3.04 5.65 4.53 4 5.83 4.84C7.96 2.89 12.14 2.9 14.1 4.73C15.61 3.7 17.34 6 18.28 7.78C20.35 11.9 18.1 13.53 16.2 11.85C15.38 11.1 14.98 9.02 14.76 7.65M3.74 11.87C3.13 15.43 5.73 16.63 10 16.63C14.27 16.63 16.87 15.43 16.2 11.85"/><path stroke-width="1.65" d="M7 10.36V10.92M13 10.36V10.92"/><path fill="currentColor" stroke="none" d="M8.85 11.49C8.85 10.64 11.15 10.64 11.15 11.49C11.15 12 10.43 12.54 10 12.54S8.85 12 8.85 11.49Z"/><path stroke-width=".93" d="M8.47 13.04Q9.32 13.83 10 12.15Q10.68 13.83 11.53 13.04"/></svg>';
const DOG_BIG = '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><g stroke-width="3.1"><path d="M33 31C29 40 22 55 13 55C3 55 1 45 7 36C13 27 28 14 34 20C46 8 71 7 84 19C90 13 104 23 112 34C122 49 109 61 98 51C92 46 89 38 87 30"/><path d="M22 50C18 65 35 70 59 70C83 70 103 65 98 51"/></g><g stroke="none" fill="currentColor"><ellipse cx="44" cy="46" rx="2.55" ry="3.7"/><ellipse cx="75" cy="46" rx="2.55" ry="3.7"/><path d="M55.7 48C55.7 45.6 63.3 45.6 63.3 48C63.3 49.6 60.8 51.6 59.5 51.6S55.7 49.6 55.7 48Z"/></g><path stroke-width="2.25" d="M59.5 50.5C59.5 55.2 53.5 57 51.5 53M59.5 50.5C59.5 55.2 65.5 57 67.5 53"/><path stroke-width="1.65" d="M32 52L34.5 49.6M36 52.5L38.3 50.3M80.7 52.5L83 50.3M84.5 52L87 49.6"/></svg>';
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const BOOKS = svg('<path d="M4.5 5h3.8v14H4.5zM10 5h3.8v14H10zM15.3 6.1l3.5-.9 3.1 12.9-3.5.9z"/>');
const LOCK = svg('<rect x="5.5" y="11" width="13" height="9" rx="2.2" fill="currentColor"/><path d="M8.4 11V8a3.6 3.6 0 0 1 7.2 0v3"/>');
const UNLOCK = svg('<rect x="5.5" y="11" width="13" height="9" rx="2.2"/><path d="M8.4 11V7.6a3.6 3.6 0 0 1 7-1.2"/>');
const DOWN = svg('<path d="M6 9.5l6 6 6-6"/>');
const dog = () => el('i', { class: 'xg-dog', svg: DOG });
const say = (kind, text) => { try { window.toastr?.[kind]?.(text, '万籁俱响'); } catch { /* 没有提示框就算了 */ } };
const ask = async (title, lines = []) => {
  const P = ctx().Popup;
  if (P?.show?.confirm) return !!(await P.show.confirm(title, lines.map((t) => `<p>${String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</p>`).join('')));
  return window.confirm([title, ...lines].join('\n'));
};
// 跟着字长高。量高度时框会先缩一下，页面靠底的时候会被带着跳，所以量完把位置放回去
const grow = (t) => { const s = t.closest('.xg-scroll'); const y = s?.scrollTop; t.style.height = 'auto'; t.style.height = `${Math.max(42, t.scrollHeight + 2)}px`; if (s && s.scrollTop !== y) s.scrollTop = y; };
function area(value, placeholder, on, cls = '') {
  const t = el('textarea', { class: `xg-ta ${cls}`, rows: 1, placeholder, value: value || '' });
  t.addEventListener('input', () => { grow(t); on(t.value); });
  requestAnimationFrame(() => grow(t));
  return t;
}
// 会滑的胶囊：items = [[值, 字]]
function capsule(items, cur, pick) {
  const i = Math.max(0, items.findIndex(([k]) => k === cur));
  const box = el('div', { class: 'xg-cap', style: `--n:${items.length};--i:${i}` });
  items.forEach(([k, t], j) => box.append(el('span', { class: j === i ? 'on' : '', text: t, onclick: () => { if (k === cur) return; box.style.setProperty('--i', j); [...box.children].forEach((c, x) => c.classList.toggle('on', x === j)); cur = k; setTimeout(() => pick(k), 170); } })));
  return box;
}

// ---------- 存着的东西 ----------
// 小东西（选到一半的题、自己加的题、书架目录）放酒馆设置里；每本书的正文单独存成一个文件，设置文件不会被撑大
const DEF = { v: 1, look: 'paper', picks: {}, mine: {}, rules: {}, line: '', shelf: [], recent: '', since: 0 };
function conf() {
  const s = ctx().extensionSettings;
  if (!s[NAME] || typeof s[NAME] !== 'object') s[NAME] = {};
  for (const [k, v] of Object.entries(DEF)) if (s[NAME][k] === undefined) s[NAME][k] = structuredClone(v);
  return s[NAME];
}
const keep = () => ctx().saveSettingsDebounced();
const b64 = (text) => { const u = new TextEncoder().encode(text); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const Books = {
  async put(book) {
    const r = await fetch('/api/files/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ name: `wanlai-${book.id}.json`, data: b64(JSON.stringify(book)) }) });
    if (!r.ok) throw new Error(`书没存上（${r.status}）`);
    const j = await r.json();
    if (!j?.path) throw new Error('书没存上：酒馆没说存在哪儿');
    return j.path;
  },
  async get(path) { const r = await fetch(path, { cache: 'no-store' }); if (!r.ok) throw new Error(`这本书读不出来（${r.status}）`); return r.json(); },
  async drop(path) { try { await fetch('/api/files/delete', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ path }) }); } catch { /* 文件早没了也当删掉了 */ } },
};

// ---------- 世界卡 ----------
let CARDS = [];
let cardsErr = '';
const okCard = (c) => c && c.格式 === '小狗世界卡 1' && c.编号 && c.名字 && Array.isArray(c.问题);
async function loadCards() {
  try {
    const r = await fetch(`${HERE}cards/set1.json`);
    if (!r.ok) throw new Error(String(r.status));
    CARDS = ((await r.json()).卡 || []).filter(okCard);
    cardsErr = CARDS.length ? '' : '世界卡是空的';
  } catch (e) { cardsErr = `世界卡没读到（${e.message}）`; }
}
const cardOf = (id) => CARDS.find((c) => c.编号 === id);
// 每张卡都一样的两句，动笔时由程序替卡说一次，卡里不用写；穿越单上也不摆
// 留白怎么办（香菜大王 & g老师定的通用原则）
const COMMON_RULE = '读者选择的设定是本篇故事成立的基础。未被指定的部分属于创作留白，你可以根据人物性格、世界观及故事需要自由构思、合理补充，也可以保留其未知性。无需解释世界运行的一切原理，无需将所有设定逐一展示。已经在故事中确立的事实，应在后续创作中保持一致。';
// 几处对不上时听谁的
const ORDER_RULE = '几处说法对不上时，先听读者自己写的，再听读者选的，再看基本准则，最后才是你自己补的。';

// 基本准则：卡里的原版，或者读者自己改过的那份。
// 改的只存在这台设备上，卡文件不动：rules[卡编号] = { text 改过的, base 改的时候卡里的原文, on 现在用的是不是改过的 }。
// 「还原」只是换回原版，改过的还留着，手滑了能拿回来
const tidy = (t) => String(t || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
const rawRule = (card) => tidy((card.规则 || []).join('\n'));
const editOf = (card) => conf().rules[card.编号];
const rulesOf = (card) => { const e = editOf(card); return e?.on ? tidy(e.text) : rawRule(card); };
function setRule(card, text) { // 边写边存；改回跟原版一模一样，就当没改过
  const base = rawRule(card).join('\n');
  if (tidy(text).join('\n') === base) delete conf().rules[card.编号];
  else conf().rules[card.编号] = { text, base, on: true };
  keep();
}

// ---------- 这一对 ----------
function pair() {
  const c = ctx();
  const ch = c.groupId ? null : c.characters?.[c.characterId];
  return { char: ch?.name || '', user: ch ? (c.name1 || '') : '', key: ch?.avatar || '', face: ch?.avatar && c.getThumbnailUrl ? c.getThumbnailUrl('avatar', ch.avatar) : '' };
}
const named = (t, p = pair()) => String(t ?? '').replaceAll('{{char}}', p.char || '他').replaceAll('{{user}}', p.user || '你');

// ---------- 细选：选到一半的那一单 ----------
function pickOf(id) {
  const all = conf().picks;
  if (!all[id]) all[id] = { a: {}, more: '', want: [], wantOwn: [], say: '', no: '', mode: 'one', view: '', len: '' };
  return all[id];
}
const ansOf = (P, q) => (P.a[q.编号] ||= { on: [], dog: false, own: '' });
const filled = (a) => !!(a && (a.dog || a.on?.length || a.own?.trim()));
const questions = (card) => [...card.问题, ...(conf().mine[card.编号] || []).map((q) => ({ ...q, 我加的: true, 要紧: false }))];

// 最后那道开放题。引导问题点一下写进框里，读者接着答；只剩问题没写答案的那一行不带走
const moreOf = (card) => ({ 标题: card.补充设定?.标题 || '还有哪些世界设定想要补充？', 引导问题: (card.补充设定?.引导问题 || []).map((t) => String(t).trim()).filter(Boolean), 输入框提示: card.补充设定?.输入框提示 || '在这里写下你对这个世界的其他设想……' });
const moreText = (card, P, p = pair()) => {
  const bare = new Set(moreOf(card).引导问题.map((t) => named(t, p)));
  const ls = String(P.more || '').split('\n').map((t) => t.trim()).filter(Boolean);
  return ls.filter((t, i) => !bare.has(t) || (ls[i + 1] && !bare.has(ls[i + 1]))).join('\n'); // 另起一行答的也算答了
};

// 这一趟交给小狗的：一段一段，穿越单上给人看的、书里存的都是这几段。角色卡、人设、写作指令动笔时再另外带上，不摆在这儿
function brief(card, P, p = pair()) {
  const fix = [];
  const free = [];
  for (const q of questions(card)) {
    const a = P.a[q.编号];
    if (!filled(a)) continue;
    const ask2 = named(q.问, p).replace(/[？?]\s*$/, '');
    if (a.dog) { free.push(`${ask2}${q.选项.length ? `（可以从这些里挑，也可以另想：${q.选项.map((o) => named(o.字, p)).join('、')}）` : ''}`); continue; }
    const picked = q.选项.filter((o) => a.on.includes(o.字)).map((o) => named(o.给小狗 || o.字, p));
    const own = a.own.trim();
    fix.push(`${ask2}：${[...picked, own ? `${picked.length ? '另外，' : ''}读者自己写的（以这句为准）——${own}` : ''].filter(Boolean).join('；')}`);
  }
  const more = moreText(card, P, p);
  if (more) fix.push(`读者自己补充的（以这几句为准）：\n${more}`);
  const wants = [...(card.想看 || []).filter((w) => P.want.includes(w.名)).map((w) => `${w.名}：${named(w.字, p)}`), ...P.wantOwn];
  const VIEW = { '': '', third: '第三人称', char: `${p.char || '他'}的视角`, user: `${p.user || '你'}的视角` };
  const LEN = { '': '', s: '短一点，八百字上下', m: '一千五百字上下', l: '长一点，三千字上下' };
  return [
    ['基本准则', [`世界：${card.名字}`, ...rulesOf(card).map((r) => named(r, p))].join('\n')],
    ['选定的设定', fix.map((t) => `· ${t}`).join('\n')],
    ['我这次就想看', [...wants.map((t) => `· ${t}`), P.say.trim()].filter(Boolean).join('\n')],
    ['不要写', P.no.trim()],
    ['交给小狗', free.length ? ['这几样读者点名要你来定，定下来就写进故事里：', ...free.map((t) => `· ${t}`)].join('\n') : ''],
    ['写法', [P.mode === 'more' ? '留有后续：这一章有一件事落地，自然留下下一件值得看的事' : '一发完：能独立读完，点的那场戏要真的写到', VIEW[P.view], LEN[P.len]].filter(Boolean).join('\n')],
  ].filter(([, t]) => t);
}

// 小狗随机：只抽空着的题，读者自己选的不动；上锁的留着，没上锁的重新抽。全在本地，不花次数。
// 要紧的几道都抽，剩下的随便挑一到三道，别的还是留白
const pickN = (l, n) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
function roll(card, P) {
  const qs = questions(card).filter((q) => q.选项.length);
  const last = {};
  for (const q of qs) { const a = P.a[q.编号]; if (a?.rnd && !a.lock) { last[q.编号] = a.on.join(); P.a[q.编号] = { on: [], dog: false, own: '' }; } }
  const free = qs.filter((q) => !filled(P.a[q.编号]));
  const kept = qs.filter((q) => !q.要紧 && P.a[q.编号]?.rnd).length;
  const go2 = [...free.filter((q) => q.要紧), ...pickN(free.filter((q) => !q.要紧), Math.max(0, 1 + Math.floor(Math.random() * 3) - kept))];
  for (const q of go2) {
    const all = q.选项.map((o) => o.字);
    const pool = all.length > 1 ? all.filter((t) => t !== last[q.编号]) : all; // 别抽到跟刚才一模一样的
    Object.assign(ansOf(P, q), { on: pickN(pool, q.多选 ? 1 + Math.floor(Math.random() * Math.min(2, pool.length)) : 1), dog: false, own: '', rnd: true, lock: false });
  }
  return go2.map((q) => q.编号);
}

// ---------- 布面书 ----------
// 一类位面一个布色；左上贴一张竖排的题签
const CLOTH = { 奇幻异闻: '#3f4f49', 身份设定: '#7b4a55', 时空异常: '#3f5470', 特殊关系: '#83603a', 现代世界: '#5e6874', 古代世界: '#87382f', 幻想世界: '#54497a', 原作穿越: '#5c6e45', 原世界番外: '#a3803c', 自定义: '#6d655f' };
const clothOf = (cat) => CLOTH[cat] || '#6d655f';
const short = (c) => String(c?.名字 || '').replace(/\s*AU$/, '');
const FS = { s: [12, 9.5, 8], m: [20, 20, 17], xl: [36, 36, 30], desk: [22, 22, 17], b: [17, 17, 13.5] }; // 题签上的字：三个字以内、四个字、更长
function cover({ cat, title, ask: q, note, size = '', tap, label }) {
  const fs = FS[size]?.[title.length <= 3 ? 0 : title.length === 4 ? 1 : 2];
  return el('div', { class: `xg-cv ${size}`, style: `--c:${clothOf(cat)};${fs ? `--fs:${fs}px` : ''}`, ...(tap ? { role: 'button', ariaLabel: label || title, onclick: tap } : {}) }, [el('b', { text: title }), q ? el('p', { text: q }) : null, note ? el('small', { text: note }) : null]);
}

// ---------- 壳 ----------
// 底下三格：小狗（首页）、传送门（选择目标位面）、书架。点进去的页面从右边滑进来；传送门从门里圈开
let root; let head; let body; let dock; let stack = [];
const ui = { tab: 'dog', q: '', cat: '', more: {}, openQ: '', addQ: '', addWant: false, three: null, pane: {}, paneY: {}, flip: null };
const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const TABS = { dog: ['', homePage], gate: ['选择目标位面', gatePage], shelf: ['书架', shelfPage] };
// 传送门：门框是十类位面的十种布色，里面一个漩涡
function portal() {
  const at = (r, a) => `${(36 + r * Math.cos(a)).toFixed(2)} ${(36 + r * Math.sin(a)).toFixed(2)}`;
  const cols = Object.values(CLOTH);
  const step = (Math.PI * 2) / cols.length;
  const rim = cols.map((c, i) => `<path stroke="${c}" d="M${at(33, i * step + 0.05)}A33 33 0 0 1 ${at(33, (i + 1) * step - 0.05)}"/>`).join('');
  const arm = (o) => `<path d="${Array.from({ length: 25 }, (_, k) => `${k ? 'L' : 'M'}${at(3.5 + 19 * (k / 24), o + (k / 24) * 3.7)}`).join('')}"/>`;
  return `<svg viewBox="0 0 72 72" fill="none"><g class="rim" stroke-width="5">${rim}</g><circle cx="36" cy="36" r="27.5" fill="var(--pill)"/><g class="swirl" stroke="var(--pill-ink)" stroke-width="2.1" stroke-linecap="round">${[0, 1, 2].map((i) => arm((i * Math.PI * 2) / 3)).join('')}</g></svg>`;
}
function mount() {
  root = el('div', { id: 'xg-root', hidden: true });
  head = el('div', { class: 'xg-bar' });
  body = el('div', { class: 'xg-body' });
  const item = (k, icon, text) => el('span', { class: 'it', role: 'button', 'data-k': k, onclick: () => tabTo(k) }, [el('i', { svg: icon }), el('small', { text })]);
  dock = el('div', { class: 'xg-dock' }, [el('div', { class: 'xg-minibox' }), el('div', { class: 'xg-nav' }, [
    item('dog', DOG, '小狗'),
    el('span', { class: 'it gate', role: 'button', 'data-k': 'gate', ariaLabel: '选择目标位面', onclick: enterGate }, [el('i', { svg: portal() }), el('small', { text: '选择目标位面' })]),
    item('shelf', BOOKS, '书架'),
  ])]);
  root.append(el('div', { class: 'xg-sheet' }, [head, body, dock]));
  document.body.append(root);
}
function show(kind = '') {
  const top = stack.at(-1);
  const atTab = stack.length === 1;
  if (atTab) [top.title, top.draw] = TABS[ui.tab];
  const p = pair();
  root.dataset.look = conf().look;
  head.replaceChildren(...[
    atTab ? (ui.tab === 'dog' ? el('span', { class: 'xg-who', text: p.char ? `${p.char} × ${p.user}` : '还没打开角色' }) : null) : el('span', { class: 'xg-bk', text: '‹', role: 'button', ariaLabel: '返回', onclick: back }),
    el('b', { text: top.title }),
    ...[top.right].flat(),
    atTab ? el('span', { class: 'xg-gear', text: '⚙', role: 'button', ariaLabel: '设置', onclick: () => go('设置', setPage) }) : null,
    el('span', { class: 'xg-x', text: '✕', role: 'button', ariaLabel: '关上', onclick: close }),
  ].filter(Boolean));
  dock.hidden = !atTab;
  if (atTab) drawDock();
  // 上一次还没滑完就又点了：只留要紧的那一页
  const live = [...body.children].filter((x) => x.of && (x.of === stack.at(-1) || x === body.lastElementChild || x === body.firstElementChild));
  const old = body.now && body.contains(body.now) ? body.now : live.at(-1);
  [...body.children].forEach((x) => { if (x !== old) x.remove(); });
  old?.getAnimations().forEach((x) => x.cancel());
  if (old) (old.of.y ||= {})[old.tab] = old.scrollTop; // 记住看到哪儿了，回来还在那儿
  const same = !kind && old && old.of === top && old.tab === ui.tab;
  const page = el('div', { class: `xg-page ${top.full ? 'full' : 'xg-scroll'}` });
  page.of = top; page.tab = ui.tab;
  body.now = page;
  top.draw(page);
  const y = same || !old || kind === 'pop' || kind === 'fade' ? top.y?.[ui.tab] || 0 : 0;
  if (!kind || !old || calm()) { body.replaceChildren(page); page.ready?.(); page.scrollTop = y; return; }
  if (kind === 'pop') body.prepend(page); else body.append(page);
  page.ready?.();
  page.scrollTop = y;
  const run = (n, from, to, ms, easing = 'cubic-bezier(.25,.8,.3,1)') => n.animate([from, to], { duration: ms, easing, fill: 'both' });
  let a;
  if (kind === 'gate') {
    const g = dock.querySelector('.gate i').getBoundingClientRect();
    const r = body.getBoundingClientRect();
    const at = `${g.left + g.width / 2 - r.left}px ${g.top + g.height / 2 - r.top}px`;
    const far = Math.hypot(r.width, r.height) + 80;
    const cols = Object.values(CLOTH);
    const rim = el('div', { class: 'xg-rim', style: `background:conic-gradient(from 0deg at ${at},${[...cols, ...cols, ...cols].map((c, i) => `${c} ${i * 12}deg ${(i + 1) * 12}deg`).join(',')})` });
    body.insertBefore(rim, page);
    const grow1 = (n, more) => run(n, { clipPath: `circle(${30 + more}px at ${at})` }, { clipPath: `circle(${far + more}px at ${at})` }, 560, 'cubic-bezier(.5,.05,.35,1)');
    grow1(rim, 9);
    a = grow1(page, 0);
  } else if (kind === 'push') {
    run(old, { transform: 'none' }, { transform: 'translateX(-22%)' }, 280);
    a = run(page, { transform: 'translateX(100%)' }, { transform: 'none' }, 280);
  } else if (kind === 'pop') {
    run(page, { transform: 'translateX(-22%)' }, { transform: 'none' }, 260);
    a = run(old, { transform: 'none' }, { transform: 'translateX(100%)' }, 260);
  } else a = run(page, { opacity: 0 }, { opacity: 1 }, 150);
  a.onfinish = () => { [...body.children].forEach((x) => x !== page && x.remove()); page.getAnimations().forEach((x) => x.cancel()); };
}
const redraw = () => show();
function go(title, draw, { right, full } = {}) { stack.push({ title, draw, right, full }); show('push'); }
function back() { if (stack.length > 1) { stack.pop(); show('pop'); } }
function tabTo(k) { const was = ui.tab === k && stack.length === 1; ui.tab = k; stack = stack.slice(0, 1); show(was ? '' : 'fade'); }
function enterGate() {
  if (ui.tab === 'gate' && stack.length === 1) return void (body.lastElementChild.scrollTop = 0);
  const i = dock.querySelector('.gate i');
  if (!calm()) { i.querySelector('.swirl').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-400deg)' }], { duration: 760, easing: 'cubic-bezier(.3,.1,.2,1)' }); i.querySelector('.rim').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(72deg)' }], { duration: 760, easing: 'cubic-bezier(.3,.1,.2,1)' }); }
  ui.tab = 'gate'; stack = stack.slice(0, 1); show('gate');
}
// 底下那一条：正在读的那本，在小狗和传送门这两页一直停着
function drawDock() {
  const s = conf();
  dock.querySelectorAll('.it').forEach((x) => x.classList.toggle('on', x.dataset.k === ui.tab));
  const x = ui.tab === 'shelf' ? null : s.shelf.find((b) => b.id === s.recent);
  dock.querySelector('.xg-minibox').replaceChildren(...(x ? [el('div', { class: 'xg-mini', role: 'button', onclick: () => openBook(x) }, [cover({ cat: catOf(x), title: '', size: 'tiny' }), el('p', {}, [el('b', { text: x.title }), el('small', { text: x.n ? `写到第 ${x.n} 章` : '还没动笔' })]), el('u', { text: x.n ? '接着读' : '翻开' })])] : []));
}
function open() {
  if (!root) mount();
  root.hidden = false;
  if (!conf().since) { conf().since = Date.now(); keep(); } // 小狗的入职时间：第一次打开那天
  // 平时开门是首页；刚才正看着哪一页就关了，十分钟内再开还在那一页
  if (!(stack.length > 1 && Date.now() - shut.at < 600000 && shut.key === pair().key)) { ui.tab = 'dog'; stack = [{}]; }
  body.replaceChildren(); body.now = null;
  show();
  if (!CARDS.length) loadCards().then(redraw);
}
const shut = { at: 0, key: '' };
function close() {
  if (!root || root.hidden) return;
  const p = body.now;
  if (p) (p.of.y ||= {})[p.tab] = p.scrollTop;
  shut.at = Date.now(); shut.key = pair().key;
  root.hidden = true;
}

// ---------- 小狗（首页） ----------
function homePage(b) {
  const s = conf();
  const p = pair();
  const go1 = () => {
    const card = cardOf('custom');
    if (!s.line.trim()) return void box.querySelector('textarea').focus();
    if (!card) return void say('warning', '位面还没装好，稍等一下再点。');
    const P = { a: {}, more: '', want: [], wantOwn: [], say: s.line.trim(), no: '', mode: 'one', view: '', len: '' };
    go('穿越单', (bb) => orderPage(bb, card, P, () => { s.line = ''; }));
  };
  const box = el('div', { class: 'xg-askbox' }, [area(s.line, '写一句就行，剩下的小狗安排', (v) => { s.line = v; keep(); }, 'bare'), el('span', { class: 'xg-btn', role: 'button', onclick: go1 }, [dog(), '带路'])]);
  b.append(el('div', { class: 'xg-hero' }, [el('i', { class: 'xg-dog big', svg: DOG_BIG }), el('h2', { text: '今天想去哪个位面？' }), el('small', { text: p.char ? '穿书局引导员小狗，当班中' : '先在酒馆里点开一个角色的聊天，小狗才好带路' })]), box);
  if (cardsErr) return void b.append(el('p', { class: 'xg-tip', text: `${cardsErr}。关掉重开试试。` }));
  if (!CARDS.length) return void b.append(el('p', { class: 'xg-tip', text: '小狗在核对位面……' }));
  if (!ui.three) { const cats = pickN([...new Set(CARDS.map((c) => c.分类))].filter((c) => c !== '自定义'), 3); ui.three = cats.map((k) => pickN(CARDS.filter((c) => c.分类 === k), 1)[0].编号); }
  b.append(el('div', { class: 'xg-rh' }, [el('b', { text: '没想好？小狗先叼来三个' }), el('u', { text: '换一批', role: 'button', onclick: () => { ui.three = null; redraw(); } })]),
    ...ui.three.map(cardOf).filter(Boolean).map((c) => el('div', { class: 'xg-pk', role: 'button', onclick: () => openWorld(c) }, [cover({ cat: c.分类, title: short(c), size: 's' }), el('p', {}, [el('b', { text: c.名字 }), named(c.设问, p)])])));
}

// ---------- 传送门：选择目标位面 ----------
const hits = () => {
  const q = ui.q.trim().toLowerCase();
  const hit = (c) => !q || [c.名字, c.分类, c.设问, c.简介, ...(c.想看 || []).map((w) => w.名)].join('\n').toLowerCase().includes(q);
  const l = CARDS.filter((c) => (q || !ui.cat || c.分类 === ui.cat) && hit(c));
  if (q || ui.cat) return l;
  const by = new Map();
  for (const c of l) (by.get(c.分类) || by.set(c.分类, []).get(c.分类)).push(c);
  const turn = [];
  for (let i = 0; turn.length < l.length; i++) for (const g of by.values()) if (g[i]) turn.push(g[i]);
  return turn;
};
function gatePage(b) {
  const p = pair();
  if (cardsErr || !CARDS.length) return void b.append(el('p', { class: 'xg-tip', text: cardsErr ? `${cardsErr}。关掉重开试试。` : '小狗在核对位面……' }));
  const find = el('input', { class: 'xg-find', type: 'search', placeholder: '搜位面：穿书、循环、修仙……', value: ui.q, enterKeyHint: 'search' });
  const cats = [...new Set(CARDS.map((c) => c.分类))];
  const catRow = el('div', { class: 'xg-cats' });
  const list = el('div', { class: 'xg-grid' });
  const fill = () => {
    const l = hits();
    catRow.replaceChildren(...[['', `全部 ${CARDS.length}`], ...cats.map((c) => [c, c])].map(([k, t]) => el('span', { class: ui.cat === k ? 'on' : '', role: 'button', text: t, onclick: () => { ui.cat = k; fill(); } })));
    catRow.style.display = ui.q.trim() ? 'none' : '';
    const cv = (c) => cover({ cat: c.分类, title: short(c), ask: named(c.设问, p), size: 'm', tap: () => openWorld(c), label: c.名字 });
    list.replaceChildren(...(l.length ? [0, 1].map((k) => el('div', {}, l.filter((_, i) => i % 2 === k).map(cv))) : [el('p', { class: 'xg-tip', text: `没有搜到「${ui.q.trim()}」。换个词，或者去「自定义」里自己写一个。` })]));
  };
  find.addEventListener('input', () => { ui.q = find.value; fill(); });
  b.append(el('div', { class: 'xg-line top' }, [find, el('span', { class: 'xg-btn line', role: 'button', text: '随便翻一张', onclick: () => { if (!hits().length) return; ui.flip = null; go('随便翻翻', flipPage, { full: true }); } })]), catRow, list);
  fill();
}
// 一张张翻：左右滑，设问放大了看
function flipPage(b) {
  const p = pair();
  const l = hits();
  let at = ui.flip ?? Math.floor(Math.random() * l.length); // 点进去又退回来，还停在刚才那张
  const rail = el('div', { class: 'xg-flip' }, l.map((c) => el('div', {}, cover({ cat: c.分类, title: short(c), ask: named(c.设问, p), size: 'xl' }))));
  const no = el('small', { class: 'xg-no' });
  const now = () => { const w = rail.firstChild.offsetWidth; at = Math.max(0, Math.min(l.length - 1, Math.round(rail.scrollLeft / w))); ui.flip = at; no.textContent = `${at + 1} / ${l.length}`; [...rail.children].forEach((x, i) => x.classList.toggle('mid', i === at)); };
  const jump = (i) => { rail.scrollLeft = rail.firstChild.offsetWidth * i; now(); };
  rail.addEventListener('scroll', now, { passive: true });
  b.append(rail, no, el('div', { class: 'xg-two' }, [el('span', { class: 'xg-btn wide', role: 'button', text: '就去这儿', onclick: () => openWorld(l[at]) }), el('span', { class: 'xg-btn wide line', role: 'button', text: '再翻一张', onclick: () => {
    if (l.length < 2) return;
    let i = at; while (i === at) i = Math.floor(Math.random() * l.length);
    jump(i);
    if (!calm()) rail.children[i].firstChild.animate([{ transform: 'translateY(-16px) rotate(-1.5deg)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
  } })]));
  b.ready = () => jump(at);
}

// ---------- 细选：准则、设定、情节三页，左右滑；底下一条不动 ----------
function openWorld(card) { ui.openQ = ''; ui.addQ = ''; ui.addWant = false; delete ui.paneY[card.编号]; delete ui.pane[card.编号]; go(card.名字, (b) => worldPage(b, card), { full: true }); }
const chip = (text, on, tap, cls = '') => el('span', { class: `xg-chip ${cls} ${on ? 'on' : ''}`, role: 'button', onclick: tap }, text);
function worldPage(b, card) {
  const p = pair();
  const P = pickOf(card.编号);
  const KEYS = ['rule', 'set', 'want'];
  const pane = Object.fromEntries(KEYS.map((k) => [k, el('div', { class: 'xg-pane xg-scroll' })]));
  const rail = el('div', { class: 'xg-rail' }, KEYS.map((k) => pane[k]));
  const cap = el('div', { class: 'xg-cap follow', style: '--n:3;--i:1' }, ['准则', '设定', '情节'].map((t, i) => el('span', { role: 'button', onclick: () => rail.scrollTo({ left: rail.clientWidth * i, behavior: calm() ? 'auto' : 'smooth' }) }, [t, el('i')])));
  const foot = el('div', { class: 'xg-foot' });
  const nSet = () => questions(card).filter((q) => filled(P.a[q.编号])).length + (moreText(card, P, p) ? 1 : 0);
  const nWant = () => P.want.length + P.wantOwn.length + (P.say.trim() ? 1 : 0);
  const order = () => go('穿越单', (bb) => orderPage(bb, card, P, () => { delete conf().picks[card.编号]; }));
  const sync = () => { // 数一数各选了几样，底下那条跟着变
    const n = nSet() + nWant();
    cap.children[1].lastChild.textContent = nSet() || '';
    cap.children[2].lastChild.textContent = nWant() || '';
    foot.replaceChildren(el('p', { role: 'button', onclick: order }, [el('b', { text: n ? `选了 ${n} 样` : '都能空着' }), el('small', { text: '看看穿越单 ›' })]), el('span', { class: 'xg-btn', role: 'button', onclick: order }, [dog(), '小狗，带路']));
  };
  const redo = (k) => () => { keep(); const y = pane[k].scrollTop; pane[k].replaceChildren(); draw[k](pane[k]); pane[k].scrollTop = y; sync(); };
  const draw = { rule: (n) => rulePane(n, card, p, redo('rule')), set: (n) => setPane(n, card, P, p, redo('set'), sync), want: (n) => wantPane(n, card, P, p, redo('want'), sync) };
  KEYS.forEach((k) => draw[k](pane[k]));
  sync();
  b.append(el('p', { class: 'xg-ask', text: named(card.设问, p) }), cap, rail, foot);
  const follow = () => { const i = rail.clientWidth ? rail.scrollLeft / rail.clientWidth : 1; cap.style.setProperty('--i', i); const r = Math.round(i); ui.pane[card.编号] = r; [...cap.children].forEach((x, k) => x.classList.toggle('on', k === r)); };
  rail.addEventListener('scroll', follow, { passive: true });
  const Y = (ui.paneY[card.编号] ||= {});
  KEYS.forEach((k) => pane[k].addEventListener('scroll', () => { if (pane[k].isConnected) Y[k] = pane[k].scrollTop; }, { passive: true }));
  b.ready = () => { rail.scrollLeft = rail.clientWidth * (ui.pane[card.编号] ?? 1); follow(); KEYS.forEach((k) => { pane[k].scrollTop = Y[k] || 0; }); };
}
// 准则那一页：简介、准则，能改、能一键还原、还原了能拿回来
function rulePane(b, card, p, again) {
  const kE = `edit:${card.编号}`;
  const e = editOf(card);
  const act = (text, tap) => el('u', { text, role: 'button', onclick: () => { tap(); again(); } });
  const back0 = () => act('还原', () => { editOf(card).on = false; ui.more[kE] = false; say('success', '换回原版了。你改的那份还留着。'); });
  const mark = el('small', { text: e?.on ? '你改过' : '不管怎么选都成立' });
  b.append(el('p', { class: 'xg-intro', text: named(card.简介, p) }), el('div', { class: 'xg-sec' }, [el('b', { text: '基本准则' }), mark]));
  if (ui.more[kE]) {
    const slot = el('span', { class: 'slot' }, e?.on ? back0() : null);
    b.append(area(e?.on ? e.text : rawRule(card).join('\n\n'), '写这个位面里不管怎么选都成立的事，换一行就是新的一段', (v) => { const had = !!editOf(card)?.on; setRule(card, v); const on = !!editOf(card)?.on; if (on !== had) { slot.replaceChildren(...(on ? [back0()] : [])); mark.textContent = on ? '你改过' : '不管怎么选都成立'; } }, 'rule'),
      el('p', { class: 'xg-tip near', text: '换一行就是新的一段，边改边存。书架上的书不变。' }),
      el('div', { class: 'xg-acts' }, [slot, act('好了', () => { ui.more[kE] = false; })]));
    return;
  }
  const rules = rulesOf(card);
  b.append(el('div', { class: 'xg-part xg-rule' }, [
    ...(rules.length ? rules.map((r) => el('p', { text: named(r, p) })) : [el('p', { class: 'none', text: '准则现在是空的，小狗只看你选的设定。' })]),
    e?.on && e.base !== rawRule(card).join('\n') ? el('small', { class: 'xg-qtip', text: '这张卡的准则后来更新过，你现在用的还是自己改的那份。点「还原」就是新的。' }) : null,
    el('div', { class: 'xg-acts' }, [e?.on ? back0() : e ? act('用回我改的', () => { e.on = true; }) : null, act('改一改', () => { ui.more[kE] = true; })]),
  ]));
}
// 设定那一页：小狗随机，底下一道题两行——问什么、选了什么。点一下才摊开选项，一次只摊开一道
function setPane(b, card, P, p, again, sync) {
  const all = questions(card);
  const qs = [...all.filter((q) => q.要紧), ...all.filter((q) => !q.要紧)];
  const rolled = qs.filter((q) => P.a[q.编号]?.rnd);
  const doRoll = () => {
    const got = roll(card, P);
    if (!got.length) return void say('info', '能抽的题你都选过了。想让小狗抽，先点掉几样。');
    ui.openQ = '';
    again();
    tumble(b, got, (id) => qs.find((q) => q.编号 === id).选项.map((o) => named(o.字, p)));
  };
  b.append(el('div', { class: 'xg-roll' }, [el('span', { class: 'xg-btn line', role: 'button', onclick: doRoll }, [dog(), rolled.length ? '再抽一次' : '小狗随机']), el('small', { text: rolled.length ? `抽了 ${rolled.length} 样，喜欢的点小锁留下` : '空着的题替你抽，不花次数' }), rolled.length ? el('u', { text: '清掉', role: 'button', onclick: () => { rolled.forEach((q) => delete P.a[q.编号]); again(); } }) : null]));
  const flip = (id) => {
    clearTimeout(ui.later);
    const was = ui.openQ;
    ui.openQ = was === id ? '' : id;
    const rows = [...new Set([was, id])].map((k) => b.querySelector(`[data-q="${k}"]`)).filter(Boolean);
    swing(b, b.querySelector(`[data-q="${id}"]`), rows.map((r) => {
      const on = r.dataset.q === ui.openQ;
      r.classList.toggle('open', on);
      r.firstChild.ariaExpanded = String(on);
      return { box: r.lastChild, next: face(r.dataset.q, on) };
    }));
  };
  // 单选的选好了就自己合上；合上之前停一下，看得见选中的是哪个
  const settled = (id) => { clearTimeout(ui.later); ui.later = setTimeout(() => { if (ui.openQ === id && b.isConnected) flip(id); }, 240); };
  // 合着：选了什么
  const said = (q) => {
    const a = ansOf(P, q);
    const words = [...q.选项.filter((o) => a.on.includes(o.字)).map((o) => named(o.字, p)), a.own.trim()].filter(Boolean).join('、');
    return el('p', { class: `xg-av ${filled(a) ? '' : 'none'}` }, a.dog ? [dog(), '小狗决定'] : words || '未指定');
  };
  // 摊开：选项
  const opts = (q) => {
    const a = ansOf(P, q);
    const id = q.编号;
    const multi = !!q.多选;
    const mine = () => { a.rnd = false; a.lock = false; }; // 自己动过手，就算自己选的，小狗不再碰
    const tapOpt = (o) => { mine(); a.dog = false; const off = a.on.includes(o.字); a.on = off ? a.on.filter((x) => x !== o.字) : multi ? [...a.on, o.字] : [o.字]; again(); if (!multi && !off) settled(id); };
    const tapDog = () => { mine(); a.dog = !a.dog; if (a.dog) { a.on = []; a.own = ''; a.open = false; } again(); if (a.dog) settled(id); };
    const ownBox = () => area(a.own, q.选项.length ? '自己写：可以补一句，也可以整个换掉' : '自己写……', (v) => { mine(); a.own = v; if (v.trim() && a.dog) { a.dog = false; again(); } else { keep(); sync(); } });
    const tip = [multi ? '可以选好几样' : '', q.小字 && q.小字 !== '可以选好几样' && !/^填空/.test(q.小字) ? named(q.小字, p) : '', q.我加的 ? '你自己加的题' : ''].filter(Boolean).join('，');
    const del = q.我加的 ? el('u', { text: '删掉', role: 'button', onclick: async () => { if (await ask(`删掉「${q.问}」这道题？`, ['只删你自己加的这一道，卡里原来的题不动。'])) { conf().mine[card.编号] = (conf().mine[card.编号] || []).filter((x) => x.编号 !== id); delete P.a[id]; ui.openQ = ''; again(); } } }) : null;
    const line = tip || del ? el('div', { class: 'xg-qt' }, [el('small', { text: tip }), del]) : null;
    const dogChip = chip([dog(), '小狗决定'], a.dog, tapDog, 'dash');
    if (!q.选项.length) return el('div', { class: 'xg-in' }, [line, a.dog ? null : ownBox(), el('div', { class: 'xg-chips' }, dogChip)]);
    const showOwn = a.open || !!a.own.trim();
    return el('div', { class: 'xg-in' }, [line, el('div', { class: 'xg-chips' }, [
      ...q.选项.map((o) => chip(named(o.字, p), a.on.includes(o.字), () => tapOpt(o), 'opt')),
      dogChip,
      chip('✎ 自己写', showOwn, () => { clearTimeout(ui.later); if (showOwn && !a.own.trim()) a.open = false; else if (showOwn) { a.own = ''; a.open = false; } else { a.open = true; a.dog = false; } again(); }, 'dash'),
    ]), showOwn ? ownBox() : null]);
  };
  // 最后那道开放题：一个框，底下几个引导问题
  const M = moreOf(card);
  const saidMore = () => { const t = moreText(card, P, p); return el('p', { class: `xg-av ${t ? '' : 'none'}` }, t || '想到什么写什么，可以空着'); };
  const optsMore = () => {
    const box = area(P.more, named(M.输入框提示, p), (v) => { P.more = v; keep(); sync(); });
    const left = () => M.引导问题.map((t) => named(t, p)).filter((t) => !String(P.more || '').includes(t));
    const tags = el('div', { class: 'xg-chips' });
    const paint = () => {
      const l = left();
      const few = ui.more[`tips:${card.编号}`] ? l : l.slice(0, 6);
      tags.replaceChildren(...few.map((t) => chip(t, false, () => {
        const was = String(P.more || '').replace(/\s+$/, '');
        P.more = `${was ? `${was}\n` : ''}${t}`;
        box.value = P.more; keep(); sync(); grow(box);
        box.focus({ preventScroll: true }); box.setSelectionRange(box.value.length, box.value.length);
        paint();
      }, 'tip')), ...(l.length > few.length ? [chip(`还有 ${l.length - few.length} 个`, false, () => { ui.more[`tips:${card.编号}`] = true; paint(); }, 'dash')] : []));
    };
    paint();
    return el('div', { class: 'xg-in' }, [box, M.引导问题.length ? el('p', { class: 'xg-tip near', text: '没想好写什么？点一个问题，它会写进框里，你接着答。只有问题没写答案的，不会带给小狗。' }) : null, tags]);
  };
  const face = (id, on) => { if (id === '+') return on ? optsMore() : saidMore(); const q = qs.find((x) => x.编号 === id); return on ? opts(q) : said(q); };
  const row = (id, text, lock) => {
    const on = ui.openQ === id;
    const words = [...text];
    const tail = words.pop(); // 箭头跟着最后一个字走，不会自己掉到下一行
    return el('div', { class: `xg-q fold ${on ? 'open' : ''}`, 'data-q': id, onclick: (e) => { if (!e.composedPath().some((n) => n.classList?.contains('xg-in') || n.classList?.contains('xg-lock'))) flip(id); } }, [
      el('div', { class: 'xg-qh', role: 'button', ariaExpanded: String(on) }, [el('b', {}, [words.join(''), el('span', { class: 'xg-ar' }, [tail, el('i', { svg: DOWN })])]), lock]),
      el('div', { class: 'xg-sw' }, face(id, on)),
    ]);
  };
  for (const q of qs) {
    const a = ansOf(P, q);
    const lock = a.rnd ? el('i', { class: `xg-lock ${a.lock ? 'on' : ''}`, svg: a.lock ? LOCK : UNLOCK, role: 'button', ariaLabel: a.lock ? '锁上了，再抽也不变' : '锁住这一样', onclick: () => { a.lock = !a.lock; again(); } }) : null;
    b.append(row(q.编号, named(q.问, p), lock));
  }
  b.append(row('+', named(M.标题, p)));
  b.append(el('div', { class: 'xg-ends' }, [
    ui.addQ === card.编号 ? addQuestion(card, again) : el('u', { text: '＋ 自己加一道题', role: 'button', onclick: () => { ui.addQ = card.编号; again(); } }),
    Object.values(P.a).some(filled) || String(P.more || '').trim() ? el('u', { text: '清空重选', role: 'button', onclick: async () => { if (await ask('清空这一页选的设定？', ['准则和情节不动，书架上的书也不动。'])) { P.a = {}; P.more = ''; ui.openQ = ''; again(); } } }) : null,
  ]));
}
// 一道合上、一道摊开：两面叠着，一个淡出一个淡进，高度跟着走。摊开的那道要整个露出来，点的那一行要留在眼前
let settle = null;
function swing(pane, row, parts) {
  settle?.(); // 上一次还没走完就又点了：先摆到头
  const s0 = pane.scrollTop;
  parts.forEach((x) => { x.from = x.box.offsetHeight; x.old = x.box.firstChild; x.box.replaceChildren(x.next); });
  parts.forEach((x) => { x.to = x.box.offsetHeight; });
  const top = row.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop;
  const room = pane.clientHeight;
  const s1 = Math.max(0, Math.min(pane.scrollHeight - room, top - 6, Math.max(s0, top + row.offsetHeight + 10 - room)));
  if (calm()) return void (pane.scrollTop = s1);
  const end = () => { settle = null; parts.forEach((x) => { x.old.remove(); x.next.style.opacity = ''; x.box.style.height = ''; }); };
  settle = end;
  parts.forEach((x) => x.box.prepend(x.old));
  let t0;
  const step = (now) => {
    if (settle !== end) return;
    if (!row.isConnected) return void end(); // 半路整页重画过，那边已经是最后的样子
    t0 ??= now;
    const k = Math.min(1, (now - t0) / 200);
    const e = 1 - (1 - k) ** 3;
    parts.forEach((x) => { x.box.style.height = `${x.from + (x.to - x.from) * e}px`; x.old.style.opacity = Math.max(0, 1 - k * 2.4); x.next.style.opacity = k; });
    pane.scrollTop = s0 + (s1 - s0) * e;
    if (k < 1) requestAnimationFrame(step); else end();
  };
  step(performance.now());
}
// 抽的时候，那行字先滚几下再停。只是样子，结果早就定了
function tumble(b, ids, wordsOf) {
  if (calm()) return;
  ids.forEach((id, k) => {
    const line = b.querySelector(`[data-q="${id}"] .xg-av`);
    const pool = wordsOf(id);
    if (!line || pool.length < 2) return;
    const last = line.textContent;
    let n = 5 + Math.min(k, 7);
    line.style.height = `${line.offsetHeight}px`;
    line.classList.add('hop');
    const hop = () => {
      if (n-- <= 0) { line.textContent = last; line.style.height = ''; return void line.classList.remove('hop'); }
      line.textContent = pool[Math.floor(Math.random() * pool.length)];
      setTimeout(hop, 62);
    };
    hop();
  });
}
// 情节那一页：想看的梗、想说的话、不要写、一发完还是留后续
function wantPane(b, card, P, p, again, sync) {
  const wants = card.想看 || [];
  const kW = `want:${card.编号}`;
  const tapWant = (w) => { P.want = P.want.includes(w.名) ? P.want.filter((x) => x !== w.名) : [...P.want, w.名]; again(); };
  b.append(el('div', { class: 'xg-sec first' }, [el('b', { text: '特别想看到的情节' }), el('small', { text: '点一下展开，也算选中' }), wants.length > 3 ? el('u', { text: ui.more[kW] ? '收起来' : '全摊开', role: 'button', onclick: () => { ui.more[kW] = !ui.more[kW]; again(); } }) : null]), el('div', { class: 'xg-chips' }, [
    ...wants.map((w) => { const on = P.want.includes(w.名); return on || ui.more[kW] ? el('span', { class: `xg-chip open ${on ? 'on' : ''}`, role: 'button', onclick: () => tapWant(w) }, [el('b', { text: w.名 }), named(w.字, p)]) : chip(w.名, false, () => tapWant(w)); }),
    ...P.wantOwn.map((t, i) => el('span', { class: 'xg-chip on open', role: 'button', onclick: () => { P.wantOwn.splice(i, 1); again(); } }, [el('b', { text: '我加的' }), t, el('em', { text: '　点一下删掉' })])),
    chip([dog(), '小狗再想几个，下一步做'], false, () => say('info', '等小狗接上笔，这里就能让它照你已经选的再想几个。'), 'dash dim'),
    chip('✎ 自己添加', ui.addWant, () => { ui.addWant = !ui.addWant; again(); }, 'dash'),
  ]), ...(ui.addWant ? [addLine('想看哪场戏？写一句', (t) => { P.wantOwn.push(t); ui.addWant = false; again(); })] : []));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '还有什么想告诉小狗的？' })), area(P.say, named(card.点梗框提示, p) || '这次就想看……', (v) => { P.say = v; keep(); sync(); }), area(P.no, '这次不要写……（可以空着）', (v) => { P.no = v; keep(); }, 'thin')]));
  b.append(el('div', { class: 'xg-sp' }), capsule([['one', '一发完'], ['more', '留有后续']], P.mode, (k) => { P.mode = k; again(); }));
  const openW = !!ui.more.write;
  b.append(el('div', { class: `xg-more ${openW ? 'open' : ''}`, role: 'button', onclick: () => { ui.more.write = !openW; again(); } }, [el('b', { text: '更多' }), el('small', { text: '视角、篇幅、写作预设' }), el('span', { text: '›' })]));
  if (openW) {
    b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '谁的视角' })), capsule([['', '小狗定'], ['third', '第三人称'], ['char', p.char || '他'], ['user', p.user || '你']], P.view, (k) => { P.view = k; again(); })]),
      el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '写多长' })), capsule([['', '小狗定'], ['s', '短'], ['m', '中'], ['l', '长']], P.len, (k) => { P.len = k; again(); })]),
      el('p', { class: 'xg-tip', text: '写作预设：下一步做。到时候可以粘贴自己的，也可以用小狗默认的。' }));
  }
}

// 一行输入：回车或点「好了」
function addLine(placeholder, done) {
  const t = el('input', { class: 'xg-find', type: 'text', placeholder, enterKeyHint: 'done' });
  const ok = () => { const v = t.value.trim(); if (v) done(v); };
  t.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
  setTimeout(() => t.focus(), 60);
  return el('div', { class: 'xg-line' }, [t, chip('好了', true, ok)]);
}
// 读者自己给这个位面加一道题：只存在这台设备上，不动卡
function addQuestion(card, again) {
  const q = el('input', { class: 'xg-find', type: 'text', placeholder: '问什么？' });
  const o = el('input', { class: 'xg-find', type: 'text', placeholder: '选项，用顿号或逗号隔开（空着就是填空题）' });
  const multi = el('input', { type: 'checkbox' });
  const ok = () => {
    const ask2 = q.value.trim();
    if (!ask2) return void say('warning', '先写问什么。');
    const opts = [...new Set(o.value.split(/[、，,;；\n]/).map((x) => x.trim()).filter(Boolean))].slice(0, 12);
    const id = `mine_${Date.now().toString(36)}`;
    (conf().mine[card.编号] ||= []).push({ 编号: id, 问: ask2, 多选: multi.checked, 选项: opts.map((x) => ({ 字: x })) });
    ui.addQ = ''; ui.openQ = id; again();
  };
  return el('div', { class: 'xg-q xg-addq' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '自己加一道题' }), el('small', { text: '存下来，这个位面以后每次都在' })]), q, o, el('label', { class: 'xg-ck' }, [multi, '可以选好几样']), el('div', { class: 'xg-line' }, [chip('加上', true, ok), chip('不加了', false, () => { ui.addQ = ''; again(); })])]);
}

// ---------- 穿越单：这一趟交给小狗的就是这些 ----------
async function copy(text) {
  try { await navigator.clipboard.writeText(text); } catch {
    const t = el('textarea', { value: text, style: 'position:fixed;opacity:0;top:0' }); root.append(t); t.select(); document.execCommand('copy'); t.remove();
  }
  say('success', '复制好了。');
}
function orderPage(b, card, P, after) {
  const p = pair();
  const parts = brief(card, P, p);
  const rolled = questions(card).some((q) => P.a[q.编号]?.rnd);
  b.append(el('p', { class: 'xg-note' }, [dog(), '这一趟交给小狗的就是下面这些，没选的不会带上。']),
    el('div', { class: 'xg-acts left' }, [rolled ? el('u', { text: '再抽一次', role: 'button', onclick: () => { if (roll(card, P).length) { keep(); redraw(); } else say('info', '抽到的都上了锁，先开一把再抽。'); } }) : null, el('u', { text: '复制', role: 'button', onclick: () => copy(parts.map(([t, x]) => `【${t}】\n${x}`).join('\n\n')) })]));
  parts.forEach(([t, text]) => b.append(el('div', { class: 'xg-part' }, [el('small', { text: `【${t}】` }), el('p', { text })])));
  if (!p.char) return void b.append(el('p', { class: 'xg-tip', text: '还没打开角色，这一单先放不上书架。' }));
  let busy = false;
  b.append(el('div', { class: 'xg-go', role: 'button', onclick: async (e) => {
    const btn = e.currentTarget;
    if (busy) return; busy = true; btn.classList.add('busy');
    try {
      const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      const title = (P.say.trim() || P.wantOwn[0] || (card.想看 || []).find((w) => P.want.includes(w.名))?.名 || short(card)).replace(/\s+/g, ' ').slice(0, 14);
      const book = { 格式: '小狗的书 1', id, title, world: card.编号, worldName: card.名字, cat: card.分类, pair: { char: p.char, user: p.user, key: p.key }, setup: { parts, pick: structuredClone(P) }, chapters: [], memo: '', at: Date.now() };
      const path = await Books.put(book);
      const s = conf();
      s.shelf.unshift({ id, path, title, world: card.编号, worldName: card.名字, cat: card.分类, char: p.char, user: p.user, n: 0, at: book.at, line: '' });
      s.recent = id; after?.(); keep();
      ui.tab = 'shelf'; stack = [{}];
      openBook(s.shelf[0]);
    } catch (err) { busy = false; btn.classList.remove('busy'); say('error', err.message || '书没存上'); }
  } }, '先放上书架'), el('p', { class: 'xg-tip', text: '小狗的笔下一步才接上，这会儿先把这一单存成一本书。放上书架以后设定就定下来了，这本书只认自己的经历。' }));
}

// ---------- 书架 ----------
const catOf = (x) => x.cat || cardOf(x.world)?.分类 || '';
function shelfPage(b) {
  const s = conf();
  const board = () => el('div', { class: 'xg-board' });
  if (!s.shelf.length) return void b.append(el('div', { class: 'xg-sit' }, el('i', { class: 'xg-dog big', svg: DOG_BIG })), board(), el('p', { class: 'xg-tip mid', text: '书架还空着。点底下的传送门，去开第一本。' }), el('div', { class: 'xg-bare' }), board(), el('div', { class: 'xg-bare' }), board());
  const now = s.shelf.find((x) => x.id === s.recent) || s.shelf[0];
  const at = (x) => (x.n ? `写到第 ${x.n} 章` : '还没动笔');
  b.append(el('div', { class: 'xg-desk' }, [cover({ cat: catOf(now), title: now.title, size: 'desk', tap: () => openBook(now) }), el('div', {}, [el('b', { text: now.title }), el('p', { text: `${now.worldName}，${at(now)}` }), el('span', { class: 'xg-btn', role: 'button', text: now.n ? '接着读' : '翻开', onclick: () => openBook(now) })])]), board());
  const rest = s.shelf.filter((x) => x !== now);
  for (let i = 0; i < rest.length; i += 3) b.append(el('div', { class: 'xg-row' }, rest.slice(i, i + 3).map((x) => cover({ cat: catOf(x), title: x.title, note: x.n ? `${x.n} 章` : '', size: 'b', tap: () => openBook(x) }))), board());
  for (let i = Math.ceil(rest.length / 3); i < 2; i++) b.append(el('div', { class: 'xg-bare' }), board());
  b.append(el('p', { class: 'xg-tip', text: `一共 ${s.shelf.length} 本。每本只认自己的经历，同一个位面开几本也互相不串。` }));
}
const bookRight = (x) => el('span', { class: 'xg-rt', text: '本书设定', role: 'button', onclick: () => go('本书设定', (b) => setupPage(b, x)) });
function openBook(x) { conf().recent = x.id; keep(); go(`《${x.title}》`, (b) => readPage(b, x), { right: bookRight(x) }); }
const loaded = new Map();
async function bookOf(x) { if (!loaded.has(x.id)) loaded.set(x.id, await Books.get(x.path)); return loaded.get(x.id); }

// ---------- 阅读 ----------
function readPage(b, x) {
  const box = el('div', { class: 'xg-read' }, el('p', { class: 'xg-tip', text: '小狗在翻书……' }));
  b.append(box);
  bookOf(x).then((book) => {
    if (!box.isConnected) return;
    if (book.chapters?.length) return void box.replaceChildren(...book.chapters.flatMap((c) => [el('div', { class: 'chn', text: `第 ${c.no} 章` }), el('h3', { text: c.title || '' }), ...String(c.text || '').split(/\n+/).filter(Boolean).map((t) => el('p', { text: t })), el('div', { class: 'end', text: '— 本章完 —' })]));
    const want = (book.setup?.parts || []).find(([t]) => t === '我这次就想看')?.[1];
    box.replaceChildren(...[el('div', { class: 'xg-empty' }, [el('i', { class: 'xg-dog big', svg: DOG_BIG }), el('p', { text: '这本书还没有正文。小狗的笔下一步接上，接上以后从这里开始写。' })]), want ? el('div', { class: 'xg-part' }, [el('small', { text: '【这本书开头点的】' }), el('p', { text: want })]) : null].filter(Boolean));
  }).catch((e) => { if (box.isConnected) box.replaceChildren(el('p', { class: 'xg-tip', text: `${e.message}。这本书的文件可能被挪走或删掉了。` })); });
}
function setupPage(b, x) {
  const box = el('div', {}, el('p', { class: 'xg-tip', text: '小狗在翻书……' }));
  b.append(box);
  const drop = el('p', { class: 'xg-link' }, el('u', { class: 'warn', text: '删掉这本书', role: 'button', onclick: async () => {
    if (!(await ask(`删掉《${x.title}》？`, ['这本书的设定和正文都会删掉，找不回来。别的书不受影响。']))) return;
    await Books.drop(x.path); loaded.delete(x.id);
    const s = conf(); s.shelf = s.shelf.filter((y) => y.id !== x.id); if (s.recent === x.id) s.recent = s.shelf[0]?.id || ''; keep();
    ui.tab = 'shelf'; stack = [{}]; show('pop'); say('success', '删掉了。');
  } }));
  bookOf(x).then((book) => { if (box.isConnected) box.replaceChildren(el('p', { class: 'xg-tip', text: `${book.worldName}，${book.pair.char} × ${book.pair.user}，${new Date(book.at).toLocaleDateString()} 开的书。下面这些开书时就定了，往后不变。` }), ...(book.setup?.parts || []).filter(([t]) => t !== '交给小狗').map(([t, text]) => el('div', { class: 'xg-part' }, [el('small', { text: `【${t}】` }), el('p', { text })])), drop); })
    .catch((e) => { if (box.isConnected) box.replaceChildren(el('p', { class: 'xg-tip', text: `${e.message}。` }), drop); });
}

// ---------- 设置 ----------
function setPage(b) {
  const s = conf();
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '样子' })), capsule([['paper', '纸'], ['night', '夜'], ['tavern', '跟酒馆主题']], s.look, (k) => { s.look = k; keep(); redraw(); })]));
  b.append(el('div', { class: 'xg-part' }, [el('small', { text: '【现在有的】' }), el('p', { text: `位面 ${CARDS.length} 个，${new Set(CARDS.map((c) => c.分类)).size} 类；书架上 ${s.shelf.length} 本。\n自己加的题 ${Object.values(s.mine).reduce((n, l) => n + l.length, 0)} 道，改过准则的位面 ${Object.values(s.rules).filter((x) => x.on).length} 个，都只存在这台设备上。` })]));
  b.append(el('div', { class: 'xg-part' }, [el('small', { text: '【还没接上的】' }), el('p', { text: '小狗动笔（带路、接着写、换一版）、写作预设、换视角、给点灵感。' })]));
  b.append(el('p', { class: 'xg-tip', text: '世界卡和小狗的画像：香菜大王 & g老师。' }));
}

// ---------- 进门的地方 ----------
function addEntry() {
  const menu = document.getElementById('extensionsMenu');
  if (!menu || document.getElementById('xg-entry')) return !!menu;
  menu.append(el('div', { id: 'xg-entry', class: 'list-group-item flex-container flexGap5 interactable', tabIndex: 0, onclick: open }, [el('div', { class: 'fa-solid fa-dog extensionsMenuExtensionButton' }), el('span', { text: '万籁俱响' })]));
  return true;
}
function start() {
  if (!addEntry()) { const t = setInterval(() => { if (addEntry()) clearInterval(t); }, 800); setTimeout(() => clearInterval(t), 60000); }
  const c = ctx();
  c.eventSource?.on?.(c.eventTypes?.CHAT_CHANGED || 'chat_id_changed', () => { if (root && !root.hidden && stack.length === 1) show(); });
  window.Wanlai = { open, close };
  loadCards();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
