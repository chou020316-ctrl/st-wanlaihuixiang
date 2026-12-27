// 万籁回响 —— 带着这一对去别的世界看看：番外、AU、if 线
// 作者：香菜大王 & g老师 & 小克。世界卡和小狗的画像出自香菜大王 & g老师。
// 「万籁回响」是倾听宇宙种种回响、替小狗和人类找到彼此的机构，小狗是里头的实习观测员：首页问你想去哪个位面，中间的传送门选位面，书架放写出来的书。
// 小狗怎么写字（接口、指令、收稿）在 dog.js，谁一起去在 cast.js，这里只管页面和存东西。

import * as Dog from './dog.js';
import * as Cast from './cast.js';
import { PX } from './px.js';
import * as Spine from './spine.js';
import { FONT } from './pixelfont.js';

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
const NEXT = svg('<path d="M9.5 6l6 6-6 6"/>');
const NIB = svg('<g transform="rotate(42 12 12)"><path d="M8.7 2.6h6.6M9.2 2.6L7.4 11.6C8.6 13.9 10.700 17.500 12 21.400C13.300 17.500 15.400 13.900 16.600 11.600L14.800 2.600M12 21V13.300"/><circle cx="12" cy="11.800" r="1.500"/></g>');
const dog = () => (conf().look === 'pixel' ? el('i', { class: 'xg-dog pxp', svg: PX.paw }) : el('i', { class: 'xg-dog', svg: DOG })); // 像素那一套里，字前头的小狗头换成爪印
const say = (kind, text) => { try { window.toastr?.[kind]?.(text, '万籁回响'); } catch { /* 没有提示框就算了 */ } };
const ask = async (title, lines = []) => {
  const P = ctx().Popup;
  if (P?.show?.confirm) return !!(await P.show.confirm(title, lines.map((t) => `<p>${String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</p>`).join('')));
  return window.confirm([title, ...lines].join('\n'));
};
// 跟着字长高。量高度时框会先缩一下，页面靠底的时候会被带着跳，所以量完把位置放回去
// 字多了不再一直长：最高到看得见的地方的一小半（键盘弹起来会更矮），再多就在框里上下滑
const tallest = () => Math.max(150, Math.round((window.visualViewport?.height || window.innerHeight) * 0.46));
const grow = (t) => { const s = t.closest('.xg-scroll'); const y = s?.scrollTop; const at = t.scrollTop; t.style.height = 'auto'; const need = t.scrollHeight + 2; const cap = tallest(); t.style.height = `${Math.max(42, Math.min(need, cap))}px`; t.style.overflowY = need > cap ? 'auto' : 'hidden'; t.scrollTop = at; if (s && s.scrollTop !== y) s.scrollTop = y; };
window.visualViewport?.addEventListener('resize', () => { const t = document.activeElement; if (t?.classList?.contains('xg-ta')) grow(t); });
function area(value, placeholder, on, cls = '') {
  const t = el('textarea', { class: `xg-ta ${cls}`, rows: 1, placeholder, value: value || '' });
  t.style.setProperty('max-height', 'none', 'important'); // 酒馆主题给输入框定的最高高度会把字截在里头，这里自己管
  t.addEventListener('input', () => { grow(t); on(t.value); });
  t.addEventListener('focus', () => grow(t));
  requestAnimationFrame(() => grow(t));
  return t;
}
// 一章写多长：不少于、不超过，两头加减五百，中间点开能自己填，填 0 就是不限。两个数不会打架：动了一个，另一个跟着让开
const MOST = 30000;
const whole = (n) => Math.max(0, Math.min(MOST, Math.round(Number(n)) || 0));
const minNow = () => whole(conf().min);
const maxNow = () => { const v = whole(conf().max); return v && v < minNow() + 500 ? Math.min(MOST, minNow() + 2000) : v; };
const lenSay = () => [minNow() ? `不少于 ${minNow()} 字` : '', maxNow() ? `不超过 ${maxNow()} 字` : ''].filter(Boolean).join('，');
function minBox() {
  const rows = {};
  const show = () => { for (const [k, now] of [['min', minNow()], ['max', maxNow()]]) { rows[k].i.value = String(now); rows[k].tail.textContent = now ? '字' : '字，不限'; } };
  const put = (k, n) => {
    const s = conf();
    s.max = maxNow();
    s[k] = whole(n);
    if (s.max && s.max < s.min + 500) { if (k === 'min') s.max = Math.min(MOST, s.min + 1000); else s.min = Math.max(0, s.max - 1000); }
    keep(); show();
  };
  const row = (k, name, now) => {
    const i = el('input', { type: 'text', inputMode: 'numeric', value: String(now()), ariaLabel: `${name}多少字` });
    const tail = el('span', { text: now() ? '字' : '字，不限' });
    let typed = false;
    const read = () => Number(i.value.replace(/\D/g, ''));
    i.addEventListener('focus', () => { typed = false; i.select(); });
    i.addEventListener('input', () => { typed = true; });
    i.addEventListener('blur', () => { if (typed) put(k, read()); else show(); });
    i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); });
    const step = (d, t) => el('u', { role: 'button', ariaLabel: t, text: d < 0 ? '−' : '＋', onclick: () => put(k, d < 0 ? Math.ceil(now() / 500 - 1) * 500 : now() ? Math.floor(now() / 500 + 1) * 500 : k === 'max' ? Math.max(1000, Math.ceil(minNow() / 500) * 500 + 1000) : 500) });
    rows[k] = { i, tail };
    return el('div', { class: `xg-min ${k}` }, [el('b', { text: name }), step(-1, '少五百字'), i, step(1, '多五百字'), tail]);
  };
  return el('div', { class: 'xg-len' }, [row('min', '不少于', minNow), row('max', '不超过', maxNow)]);
}
// 一行两截、点开才摊开的小题：谁的视角
function foldRow(key, title, value, face) {
  const on = !!ui.more[key];
  return el('div', { class: `xg-q lone ${on ? 'open' : ''}` }, [
    el('div', { class: 'xg-qh', role: 'button', ariaExpanded: String(on), onclick: () => { ui.more[key] = !on; value.again(); } }, [el('b', {}, [title.slice(0, -1), el('span', { class: 'xg-ar' }, [title.slice(-1), el('i', { svg: DOWN })])])]),
    on ? el('div', { class: 'xg-in' }, face()) : el('p', { class: 'xg-av', text: value.text, onclick: () => { ui.more[key] = true; value.again(); } }),
  ]);
}
const viewsOf = (p) => [['', '小狗定'], ['third', '第三人称'], ...(p.plain === false ? p.all.map((n) => [`@${n}`, n]) : [['char', p.char || '他'], ['user', p.user || '你']])];
function viewRow(key, p, o, again) { // 平常两个人；人多的时候一人一格，一行摆不下就排成一粒粒的
  const l = viewsOf(p);
  const now = l.find(([k]) => k === (o.view || '')) || l[0];
  const pick = (k) => { o.view = k; ui.more[key] = false; keep(); again(); };
  return foldRow(key, '谁的视角？', { text: now[1], again }, () => [el('div', { class: 'xg-gap' }), l.length < 6 ? capsule(l, now[0], pick) : el('div', { class: 'xg-chips' }, l.map(([k, t]) => chip(t, k === now[0], () => pick(k))))]);
}
// 会滑的胶囊：items = [[值, 字]]
function capsule(items, cur, pick) {
  const i = Math.max(0, items.findIndex(([k]) => k === cur));
  const box = el('div', { class: `xg-cap ${items.length > 5 ? 'many' : ''}`, style: `--n:${items.length};--i:${i}` });
  items.forEach(([k, t], j) => box.append(el('span', { class: j === i ? 'on' : '', text: t, onclick: () => { if (k === cur) return; box.style.setProperty('--i', j); [...box.children].forEach((c, x) => c.classList.toggle('on', x === j)); cur = k; setTimeout(() => pick(k), 170); } })));
  return box;
}

// ---------- 存着的东西 ----------
// 小东西（选到一半的题、自己加的题、书架目录）放酒馆设置里；每本书的正文单独存成一个文件，设置文件不会被撑大
const DEF = { v: 2, look: 'pixel', dog: 'west', picks: {}, mine: {}, rules: {}, line: '', casts: {}, by: 'char', shelf: [], recent: '', since: 0, apis: [], api: '', pres: [], pre: '', boot: 'first', tag: 'story-record', lock: { on: true, text: '' }, radio: '', read: { chat: 'auto', lore: true, pick: {} }, fz: 'm', min: 4000, max: 6000, log: { books: 0, chapters: 0, worlds: {}, cats: {} } };
function conf() {
  const s = ctx().extensionSettings;
  if (!s[NAME] || typeof s[NAME] !== 'object') s[NAME] = {};
  if (s[NAME].v === 1) { s[NAME].v = 2; if (s[NAME].look === 'paper') s[NAME].look = 'pixel'; } // 0.6.0 起默认是像素那一套；以前自己挑过夜、跟酒馆主题的不动
  for (const [k, v] of Object.entries(DEF)) if (s[NAME][k] === undefined) s[NAME][k] = structuredClone(v);
  return s[NAME];
}
const keep = () => ctx().saveSettingsDebounced();
const b64 = (text) => { const u = new TextEncoder().encode(text); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const Books = {
  put: (book) => Books.save(`wanlai-${book.id}.json`, book),
  async save(name, data) {
    const r = await fetch('/api/files/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ name, data: b64(JSON.stringify(data)) }) });
    if (!r.ok) throw new Error(`酒馆没存上（${r.status}）`);
    const j = await r.json();
    if (!j?.path) throw new Error('酒馆没说存在哪儿');
    return j.path;
  },
  async get(path) { const r = await fetch(path, { cache: 'no-store' }); if (!r.ok) throw new Error(`读不出来（${r.status}）`); return r.json(); },
  async drop(path) { try { await fetch('/api/files/delete', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ path }) }); } catch { /* 文件早没了也当删掉了 */ } },
};

// ---------- 世界卡 ----------
let CARDS = [];
let cardsErr = '';
// 文风库：所有位面共用一份，世界卡的「适配文风」只写 ID。指令改了，配着它的位面都跟着用新的，书里也只记 ID
let TONES = [];
async function loadTones() { try { const r = await fetch(`${HERE}cards/styles.json`); TONES = r.ok ? Dog.readTones(await r.json()) : []; } catch { TONES = []; } }
const toneOf = (id) => (id ? TONES.find((t) => t.id === id) : null) || null;
const tonesOf = (card) => Dog.fitTones(card?.适配文风, TONES);
const okCard = (c) => c && c.格式 === '小狗世界卡 1' && c.编号 && c.名字 && Array.isArray(c.问题);
const BIG = new Map(); // 有大封面的：像素书封 → 大封面在哪儿（build_paper.py 转的，.paper.webp 是原大小，.small.webp 是小图）
async function loadCards() {
  try {
    const [r] = await Promise.all([fetch(`${HERE}cards/set1.json`), loadTones()]);
    if (!r.ok) throw new Error(String(r.status));
    CARDS = ((await r.json()).卡 || []).filter(okCard);
    BIG.clear();
    CARDS.forEach((c) => { if (c.大封面 && artOf(c)) BIG.set(artOf(c), `${HERE}cards/art/${c.编号}`); });
    cardsErr = CARDS.length ? '' : '世界卡是空的';
  } catch (e) { cardsErr = `世界卡没读到（${e.message}）`; }
}
const cardOf = (id) => CARDS.find((c) => c.编号 === id);
// 「自己描述」是一张空白卡，不算位面：首页写的那一句、传送门底下的「自己写一个」都用它
const BLANK = 'custom';
const worlds = () => CARDS.filter((c) => c.编号 !== BLANK);
// 首页叼来的三个：先一类挑一个，不够三个再从剩下的里补
const three = () => {
  const l = pickN([...new Set(worlds().map((c) => c.分类))], 3).map((k) => pickN(worlds().filter((c) => c.分类 === k), 1)[0]);
  return [...l, ...pickN(worlds().filter((c) => !l.includes(c)), 3 - l.length)].map((c) => c.编号);
};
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
// 这一次谁一起去（见 cast.js）。名单记在这张卡上，没动过的就是平常那样：他和你
function castNow(p = pair()) {
  const c = conf().casts[p.key];
  if (!c) return { list: [p.char], on: [p.char], me: true, rest: 'dog' };
  if (c.name !== p.char) { // 卡改了名字，名单上跟着改
    const swap = (l) => [...new Set((l || []).map((n) => (n === c.name ? p.char : n)))];
    Object.assign(c, { list: swap(c.list), on: swap(c.on), name: p.char });
  }
  return c;
}
const castCopy = (c) => ({ on: [...c.on], me: c.me !== false, rest: c.rest === 'no' ? 'no' : 'dog', off: c.list.filter((n) => !c.on.includes(n)) });
function leadNow() { const p = pair(); return p.char ? Cast.leads(p, castCopy(castNow(p))) : { ...p, plain: true, all: [], sides: {} }; }
const leadOf = (book) => Cast.leads(book.pair, book.cast); // 书里的照书里那份，跟现在勾着谁没关系
const named = (t, p = leadNow()) => String(t ?? '').replaceAll('{{char}}', p.char || '他').replaceAll('{{user}}', p.user || '你');

// ---------- 细选：选到一半的那一单 ----------
function pickOf(id) {
  const all = conf().picks;
  if (!all[id]) all[id] = { a: {}, more: '', want: [], wantOwn: [], say: '', no: '', mode: 'one', view: '', tone: '' };
  return all[id];
}
const ansOf = (P, q) => (P.a[q.编号] ||= { on: [], dog: false, own: '' });
const filled = (a) => !!(a && (a.dog || a.on?.length || a.own?.trim()));
const questions = (card) => [...card.问题, ...(conf().mine[card.编号] || []).map((q) => ({ ...q, 我加的: true, 要紧: false }))];

// 想看的梗：可以分组 [{ 组, 副标题, 梗: [{ 名, 字, 给小狗? }] }]，也可以平铺 [{ 名, 字 }]
const groupsOf = (card) => { const l = card?.想看 || []; const flat = l.filter((x) => !Array.isArray(x.梗)); return [...l.filter((x) => Array.isArray(x.梗) && x.梗.length), ...(flat.length ? [{ 组: '', 梗: flat }] : [])]; };
const wantsOf = (card) => groupsOf(card).flatMap((g) => g.梗);
const wantSay = (w, p) => `${w.名}：${named(w.字, p)}${w.给小狗 ? `（${named(w.给小狗, p)}）` : ''}`; // 递给小狗的
// 最后那道开放题。引导问题点一下写进框里，读者接着答；只剩问题没写答案的那一行不带走
const moreOf = (card) => ({ 标题: card.补充设定?.标题 || '还有哪些世界设定想要补充？', 引导问题: (card.补充设定?.引导问题 || []).map((t) => String(t).trim()).filter(Boolean), 输入框提示: card.补充设定?.输入框提示 || '在这里写下你对这个世界的其他设想……' });
const moreText = (card, P, p = leadNow()) => {
  const bare = new Set(moreOf(card).引导问题.map((t) => named(t, p)));
  const ls = String(P.more || '').split('\n').map((t) => t.trim()).filter(Boolean);
  return ls.filter((t, i) => !bare.has(t) || (ls[i + 1] && !bare.has(ls[i + 1]))).join('\n'); // 另起一行答的也算答了
};

// 这一趟交给小狗的：一段一段，穿越单上给人看的、书里存的都是这几段。角色卡、人设、写作指令动笔时再另外带上，不摆在这儿
function brief(card, P, p = leadNow()) {
  const fix = [];
  const free = [];
  const drawn = []; // 随机抽来、也没上锁的：跟点的情节打架时让一让
  for (const q of questions(card)) {
    const a = P.a[q.编号];
    if (!filled(a)) continue;
    const ask2 = named(q.问, p).replace(/[？?]\s*$/, '');
    const opts = Cast.options(q, p);
    if (a.dog) { free.push(`${ask2}${opts.length ? `（可以从这些里挑，也可以另想：${opts.map((o) => o.show).join('、')}）` : ''}`); continue; }
    if (a.rnd && !a.lock) drawn.push(`「${ask2}」`);
    const picked = opts.filter((o) => a.on.includes(o.key)).map((o) => o.say);
    const own = a.own.trim();
    fix.push(`${ask2}：${[...picked, own ? `${picked.length ? '另外，' : ''}读者自己写的（以这句为准）——${own}` : ''].filter(Boolean).join('；')}`);
  }
  const more = moreText(card, P, p);
  if (more) fix.push(`读者自己补充的（以这几句为准）：\n${more}`);
  const wants = [...wantsOf(card).filter((w) => P.want.includes(w.名)).map((w) => wantSay(w, p)), ...P.wantOwn];
  const VIEW = { '': '', third: '第三人称', ...Object.fromEntries(viewsOf(p).slice(2).map(([k, n]) => [k, `${n}的视角`])) };
  return [
    ['基本准则', [`世界：${card.名字}`, ...rulesOf(card).map((r) => named(r, p))].join('\n')],
    ['出场的人', p.cast ? Cast.tell(p.raw, p.cast) : ''],
    ['选定的设定', [...fix.map((t) => `· ${t}`), drawn.length ? `（${drawn.join('')}是随机抽的。还没写进故事以前，要是跟想看的情节对不上，听情节的。）` : ''].filter(Boolean).join('\n')],
    ['我这次就想看', [...wants.map((t) => `· ${t}`), P.say.trim()].filter(Boolean).join('\n')],
    ['不要写', P.no.trim()],
    ['交给小狗', free.length ? ['这几样读者点名要你来定，定下来就写进故事里：', ...free.map((t) => `· ${t}`)].join('\n') : ''],
    ['写法', [P.mode === 'more' ? '留有后续：这一章有一件事落地，自然留下下一件值得看的事' : '一发完：能独立读完，点的那场戏要真的写到', VIEW[P.view], lenSay()].filter(Boolean).join('\n')],
  ].filter(([, t]) => t);
}

// 小狗随机：空着的题全抽，读者自己选的不动；上锁的留着，没上锁的重新抽。全在本地，不花次数。
// 单选抽一个；多选抽两到四个，照选项原来的先后摆
const pickN = (l, n) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
function roll(card, P, p = leadNow()) {
  const qs = questions(card).filter((q) => q.选项.length);
  const last = {};
  for (const q of qs) { const a = P.a[q.编号]; if (a?.rnd && !a.lock) { last[q.编号] = [...a.on].sort().join(); P.a[q.编号] = { on: [], dog: false, own: '' }; } }
  const go2 = qs.filter((q) => !filled(P.a[q.编号]));
  for (const q of go2) {
    const all = Cast.options(q, p).map((o) => o.key);
    let on = [];
    for (let i = 0; i < 6; i++) { // 别抽到跟刚才一模一样的
      on = pickN(all, q.多选 ? Math.min(all.length, 2 + Math.floor(Math.random() * 3)) : 1);
      if ([...on].sort().join() !== last[q.编号]) break;
    }
    Object.assign(ansOf(P, q), { on: all.filter((k) => on.includes(k)), dog: false, own: '', rnd: true, lock: false });
  }
  return go2.map((q) => q.编号);
}

// ---------- 布面书 ----------
// 一类位面一个布色；左上贴一张竖排的题签
const CLOTH = { 奇幻异闻: '#3f4f49', 身份设定: '#7b4a55', 时空异常: '#3f5470', 特殊关系: '#83603a', 现代世界: '#5e6874', 古代世界: '#87382f', 幻想世界: '#54497a', 原作穿越: '#5c6e45', 原世界番外: '#a3803c', 自定义: '#6d655f' };
const clothOf = (cat) => CLOTH[cat] || '#6d655f';
const short = (c) => String(c?.名字 || '').replace(/\s*AU$/, '');
const FS = { s: [12, 9.5, 8], m: [20, 20, 17], xl: [36, 36, 30], desk: [22, 22, 17] }; // 题签上的字：三个字以内、四个字、更长
// 像素那一套：有插画的卡用 g老师画的书封，没有的用同一个书壳配一颗星，按分类换底色。摆出来的是加了质感的那一份
const px = () => conf().look === 'pixel';
const DOGS = { west: '西高地', cocker: '美卡', long: '腊肠' };
const dogNow = () => (DOGS[conf().dog] ? conf().dog : 'west');
const PASTEL = { 奇幻异闻: '#cdebd8', 身份设定: '#ffcfc7', 时空异常: '#c6dfea', 特殊关系: '#ffdb96', 现代世界: '#d9e3ea', 古代世界: '#f6c9b4', 幻想世界: '#e2d0f2', 原作穿越: '#e7dcbe', 原世界番外: '#fbe7a1', 自定义: '#fffef5' };
const tint = (s, c) => s.replaceAll('#47312d', c);
const pxBook = (cat) => { const i = Object.keys(PASTEL).indexOf(cat); return `${HERE}px/book-${i < 0 ? 9 : i}.png`; }; // 没有插画的：同一个书壳配一颗星
const thick = (art) => art.replace(/\.png$/, '.book.png'); // 书封加了厚度、布纹、书页的那一张，build_books.py 画的
const markOf = (art) => art.replace(/\.png$/, '.mark.png'); // 书封中间那枚图案，build_marks.py 抠的，一格一个点，摆的时候放大整数倍
const artOf = (c) => (c?.插画 && /^[\w-]+\.png$/.test(c.插画) ? `${HERE}cards/art/${c.插画}` : '');
// 书架上的书：位面收回去重做的时候，以前在那儿写的书照样用原来的书封
const OLDART = { abo: 'abo.png', loop: 'loop.png', pact: 'contract.png', academy: 'magic.png', screen: 'screen.png' };
const bookArt = (x) => artOf(cardOf(x.world) || { 插画: OLDART[x.world] });
function cover({ cat, title, ask: q, note, size = '', tap, label, art }) {
  const hit = tap ? { role: 'button', ariaLabel: label || title, onclick: tap } : {};
  const under = () => [q ? el('p', { text: q }) : null, note ? el('small', { text: note }) : null].filter(Boolean);
  if (px()) { // 只摆书封，书名不印在封面上，写在旁边；随便翻翻那一页的大张是一张像素卡片：书封、书名、设问
    const pic = el('img', { src: art ? thick(art) : pxBook(cat), alt: '', onerror: () => { if (art && pic.src !== art) pic.src = art; } });
    if (size !== 'xl') return el('div', { class: `xg-cv px ${size}`, ...hit }, pic);
    return el('div', { class: `xg-cv px ${size}`, ...hit }, [el('span', { class: 'pic' }, pic), title ? el('b', { text: title }) : null, ...under()].filter(Boolean));
  }
  const cloth = () => {
    const fs = FS[size]?.[title.length <= 3 ? 0 : title.length === 4 ? 1 : 2];
    return el('div', { class: `xg-cv ${size}`, style: `--c:${clothOf(cat)};${fs ? `--fs:${fs}px` : ''}`, ...hit }, [el('b', { text: title }), ...under()]);
  };
  // g老师给纸主题画的大封面：整张摆，书名画里就有，设问写在底下，不叠在画上。没有的位面还是布面
  const big = art && BIG.get(art);
  if (!big) return cloth();
  const node = el('div', { class: `xg-cv art ${size}`, ...hit });
  node.append(el('img', { src: `${big}.${size === 'm' || size === 'xl' ? 'paper' : 'small'}.webp`, alt: '', onerror: () => node.replaceWith(cloth()) }), ...under());
  return node;
}
// 这本书、这个位面自己的颜色：像素书皮、箍、布面。卡里带着（build_cards.py 照书封取的），没有的照分类来
function skinOf(x) {
  const own = cardOf(x.world)?.色 || [];
  const cat = catOf(x);
  return { pastel: own[0] || PASTEL[cat] || '#fffef5', band: own[1] || BAND[cat] || '#d7c4a9', cloth: own[2] || clothOf(cat) };
}

// ---------- 壳 ----------
// 底下三格：小狗（首页）、传送门（选择目标位面）、书架。点进去的页面从右边滑进来；传送门从门里圈开
let root; let head; let body; let dock; let stack = [];
const ui = { tab: 'dog', q: '', cat: '', more: {}, openQ: '', openG: '', openN: '', openT: '', toneFull: '', item: '', itemEdit: '', addQ: '', addWant: false, three: null, mull: {}, pane: {}, paneY: {}, flip: null };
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
  closeMark(true); // 换页了，抽出来的书签先放回去
  const top = stack.at(-1);
  const atTab = stack.length === 1;
  if (atTab) [top.title, top.draw] = TABS[ui.tab];
  const p = pair();
  root.dataset.look = conf().look;
  head.replaceChildren(...[
    atTab ? (ui.tab === 'dog' ? (px() && p.char ? el('span', { class: 'xg-who' }, [el('i', { svg: PX.paw }), el('em', { text: p.char }), el('i', { class: 'h', svg: PX.heart }), el('em', { text: p.user })]) : el('span', { class: 'xg-who', text: p.char ? `${p.char} × ${p.user}` : '还没打开角色' })) : null) : el('span', { class: 'xg-bk', text: '‹', role: 'button', ariaLabel: '返回', onclick: back }),
    el('b', { text: top.title }),
    ...[top.right].flat(),
    atTab ? updBtn() : null,
    atTab ? el('span', { class: 'xg-gear', ...(px() ? { svg: PX.gear } : { text: '⚙' }), role: 'button', ariaLabel: '小狗的工位', onclick: () => go('小狗的工位', setPage) }) : null,
    el('span', { class: 'xg-x', ...(px() ? { svg: PX.x } : { text: '✕' }), role: 'button', ariaLabel: '关上', onclick: close }),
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
    const cols = px() ? ['#336859', '#ffda72', '#8dcab5', '#fffffa', '#336859', '#ffda72', '#8dcab5', '#fffffa', '#c6e7d2', '#ffad9a'] : Object.values(CLOTH);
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
  if (!calm() && px()) i.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 640, easing: 'steps(8)' });
  else if (!calm()) { i.querySelector('.swirl').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-400deg)' }], { duration: 760, easing: 'cubic-bezier(.3,.1,.2,1)' }); i.querySelector('.rim').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(72deg)' }], { duration: 760, easing: 'cubic-bezier(.3,.1,.2,1)' }); }
  ui.tab = 'gate'; stack = stack.slice(0, 1); show('gate');
}
// 底下那一条：小狗正在写的，或者正在读的那本，在小狗和传送门这两页一直停着
function drawDock() {
  const s = conf();
  if (dock.look !== px()) { dock.look = px(); const set = (k, v) => { dock.querySelector(`.it[data-k="${k}"] i`).innerHTML = v; }; set('dog', px() ? PX.paw : DOG); set('gate', px() ? `${PX.gate}<b class="s1">${PX.star}</b><b class="s2">${PX.star}</b>` : portal()); set('shelf', px() ? PX.shelf : BOOKS); } // 换了样子，三格的图标跟着换
  dock.querySelectorAll('.it').forEach((x) => x.classList.toggle('on', x.dataset.k === ui.tab));
  if (px() && !root.style.getPropertyValue('--wood')) { root.style.setProperty('--wood', `url(${Spine.wood('board')})`); root.style.setProperty('--wall', `url(${Spine.wood('wall')})`); }
  dock.classList.toggle('wood', px() && ui.tab === 'gate'); // 陈列架那一页：底下那一条浮在架子上
  const x = job?.x || (ui.tab === 'shelf' ? null : s.shelf.find((b) => b.id === s.recent));
  dock.querySelector('.xg-minibox').replaceChildren(...(x ? [el('div', { class: 'xg-mini', role: 'button', onclick: () => { if (job?.x === x) x.read = { c: job.no, y: x.read?.c === job.no ? x.read.y : 0 }; openBook(x); } }, [cover({ cat: catOf(x), title: '', size: 'tiny', art: bookArt(x) }), el('p', {}, [el('b', { text: x.title }), el('small', { text: writingOn(x) ? nowSay(job) : howFar(x) })]), el('u', {}, [writingOn(x) ? '去看看' : x.n ? '接着读' : '翻开', px() ? el('i', { svg: tint(PX.arrow, '#336859') }) : null].filter(Boolean))])] : []));
}
function dockLive() { const t = !root.hidden && stack.length === 1 && dock.querySelector('.xg-mini small'); if (t && job) t.textContent = nowSay(job); }
function open() {
  if (!root) mount();
  root.hidden = false;
  if (!conf().since) { conf().since = Date.now(); keep(); } // 小狗的入职时间：第一次打开那天
  // 平时开门是首页；刚才正看着哪一页就关了，十分钟内再开还在那一页
  if (!(stack.length > 1 && Date.now() - shut.at < 600000 && shut.key === pair().key)) { ui.tab = 'dog'; stack = [{}]; }
  const cold = stack.length === 1; // 从头进门的，不是接着看刚才那一页
  body.replaceChildren(); body.now = null;
  show();
  if (cold && (conf().boot === 'each' || (conf().boot === 'first' && !booted))) boot();
  booted = true;
  if (!CARDS.length) loadCards().then(redraw);
  recover();
  if (Date.now() - Upd.at > 120000) checkUpd(); // 每次打开都看一眼有没有新版本，两分钟里看过的不再看
}
const shut = { at: 0, key: '' };
function close() {
  if (!root || root.hidden) return;
  const p = body.now;
  if (p) (p.of.y ||= {})[p.tab] = p.scrollTop;
  shut.at = Date.now(); shut.key = pair().key;
  root.hidden = true;
}

// ---------- 开场：世界观测系统启动 ----------
// 词是香菜大王 & g老师写的，一个字不动。[哪种, 字, 同时发生的事]：tag 首尾的标签，name 系统的名字，sys 系统在说，say 有人在说话；
// paw 爪印按在确认键上，lit 确认键亮了。改了词要重跑一遍像素字体（只装用得到的字）
const BOOT = [
  ['name', '万籁回响 · 世界观测系统启动'],
  [],
  ['sys', '[01] 接入万千世界的回响 …… 已连接'],
  ['sys', '[02] 捕获来自人类的声音'],
  [],
  ['say', '「如果……」'],
  [],
  ['sys', '[03] 正在比对命定之声 ……'],
  ['sys', '[系统] 检测到一枚爪印。', 'paw'],
  ['sys', '[系统] 观测员，确认键还没亮。'],
  [],
  ['say', '「我知道呀。可我已经听出来是她了。」'],
  [],
  ['sys', '[03] 比对完成 …… 命定搭档已确认', 'lit'],
  ['sys', '[04] 接收本次委托 …… 已接收'],
  ['sys', '[05] 定位目标世界 …… 已就绪'],
  [],
  ['say', '「人类，走吧。我们去看看。」'],
];
let booted = false; // 这次开酒馆放过没有
// 像素字体直接带在程序里（pixelfont.js），不另外去取文件：酒馆怎么装、主题怎么改路径，它都在
let fontJob = null;
function pixelFont() {
  fontJob ||= (async () => { const f = new FontFace('Wanlai Pixel', Uint8Array.from(atob(FONT), (c) => c.charCodeAt(0)).buffer); await f.load(); document.fonts.add(f); })().catch(() => {});
  return fontJob;
}
// 每个字什么时候出来。系统敲得快，省略号一个一个蹦，后面的结果一下子给；说话的慢一点，句号那儿停一停
function bootScore() {
  const PACE = { tag: 13, name: 34, sys: 19, say: 66 };
  const REST = { tag: 120, name: 300, sys: 110, say: 470 };
  const list = [];
  let t = 240;
  BOOT.forEach(([kind, text, cue], i) => {
    if (!kind) return;
    if (cue === 'paw') { list.push({ t, cue }); t += 340; }
    const at = kind === 'sys' ? text.indexOf('…… ') : -1;
    for (let j = 0; j < text.length; j++) {
      list.push({ t, i, n: j + 1 });
      if (at >= 0 && j === at + 2) { t += 80; list.push({ t, i, n: text.length }); break; }
      t += text[j] === '…' ? (kind === 'say' ? 230 : 150) : kind === 'say' && text[j] === '。' && j < text.length - 2 ? 270 : PACE[kind];
    }
    if (cue === 'lit') { t += 60; list.push({ t, cue }); t += 260; }
    t += REST[kind] + (cue === 'paw' || /确认键|人类的声音/.test(text) ? 200 : 0);
  });
  return { list, end: t + 380 };
}
const PAW = ['....##...##....', '...####.####...', '...####.####...', '...####.####...', '##..##...##..##', '###.........###', '###..#####..###', '.##.#######.##.', '...#########...', '..###########..', '..###########..', '..###########..', '...###...###...'];
const dots = (rows) => `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" fill="currentColor">${rows.map((r, y) => [...r.matchAll(/#+/g)].map((m) => `<path d="M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z"/>`).join('')).join('')}</svg>`;
// 一格一格的圆：像素画里的那种
function disc(x, y, r, s) {
  let d = '';
  for (let j = -Math.ceil(r / s); j < Math.ceil(r / s); j++) {
    const m = (j + 0.5) * s;
    const w = Math.abs(m) < r ? Math.round(Math.sqrt(r * r - m * m) / s) * s : 0;
    if (w) d += `M${x - w} ${y + j * s}h${2 * w}v${s}h${-2 * w}z`;
  }
  return d;
}
function boot() {
  const sheet = root.firstChild;
  sheet.querySelector('.xg-boot')?.remove();
  const W = sheet.clientWidth; const H = sheet.clientHeight; const D = window.devicePixelRatio || 1;
  // 字放大整数倍才不糊：先按最长的那行定，再看高度装不装得下。u 是像素画里一格有多大
  const wide = Math.max(...BOOT.map(([, t]) => [...(t || '')].reduce((n, c) => n + (/[\x00-\xff…]/.test(c) ? 8 : 16), 0)));
  const rows = BOOT.reduce((n, [k]) => n + (k ? 26 : 13), 0);
  let k = Math.max(1, Math.floor(((W - 40) * D) / wide));
  while (k > 1 && ((rows + 74) * k) / D > H - 50) k--;
  const u = k / D;
  const lines = BOOT.map(([kind, text]) => {
    if (!kind) return el('div', { class: 'k-gap' });
    const at = kind === 'sys' ? text.indexOf('…… ') : -1;
    const a = el('span'); const z = el('b');
    return Object.assign(el('div', { class: `k-${kind}` }, [a, z]), { put: (n) => { a.textContent = at < 0 ? text.slice(0, n) : text.slice(0, Math.min(n, at + 3)); z.textContent = at < 0 ? '' : text.slice(at + 3, n); } });
  });
  const cur = el('i', { class: 'cur' });
  const paw = el('i', { class: 'paw', svg: dots(PAW) });
  const key = el('div', { class: 'key' }, [el('span', { text: '确认' }), paw]);
  const box = el('div', { class: 'xg-boot', style: `--u:${u}px`, ariaLabel: '开场，点一下跳过' }, [el('small', { text: '跳过' }), el('div', { class: 'scr', style: `width:${wide * u}px` }, lines), key]);
  let over = false;
  const act = (x) => {
    if (x.cue === 'paw') key.classList.add('hit');
    else if (x.cue === 'lit') key.classList.add('lit');
    else { lines[x.i].put(x.n); lines[x.i].append(cur); }
  };
  const gone = () => { box.remove(); rim.remove(); };
  const rim = el('div', { class: 'xg-rim boot' });
  const leave = () => { // 从确认键那儿打开：一圈门框的布色往外走，里面就是首页
    if (over) return;
    over = true;
    if (calm() || !window.CSS?.supports?.('clip-path', 'path("M0 0h1v1z")')) return void gone();
    box.classList.add('off');
    const a = sheet.getBoundingClientRect(); const b = key.getBoundingClientRect();
    const s = Math.max(6, Math.round(6 * u * D) / D);
    const x = Math.round(b.left - a.left + b.width / 2); const y = Math.round(b.top - a.top + b.height / 2);
    const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + s * 4;
    const cols = Object.values(CLOTH);
    rim.style.background = `conic-gradient(from 0deg at ${x}px ${y}px,${cols.map((c, i) => `${c} ${i * 36}deg ${(i + 1) * 36}deg`).join(',')})`;
    box.before(rim);
    let t0;
    const step = (now) => {
      if (!box.isConnected) return;
      t0 ??= now;
      const p = Math.min(1, (now - t0) / 640);
      const r = s * 2 + (far - s * 2) * p ** 2.1;
      box.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0z${disc(x, y, r, s)}")`;
      rim.style.clipPath = `path(evenodd, "${disc(x, y, r, s)}${disc(x, y, Math.max(0, r - s * 2), s)}")`;
      if (p < 1) requestAnimationFrame(step); else gone();
    };
    requestAnimationFrame(step);
  };
  box.addEventListener('click', (e) => { e.stopPropagation(); leave(); });
  sheet.append(box);
  const { list, end } = bootScore();
  if (calm()) { list.forEach(act); setTimeout(leave, 3200); return; } // 不爱看动的：一下子全摆出来
  const begin = () => {
    let t0; let i = 0;
    const step = (now) => {
      if (over || !box.isConnected) return;
      t0 ??= now;
      while (i < list.length && list[i].t <= now - t0) act(list[i++]);
      if (now - t0 >= end) leave(); else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  Promise.race([pixelFont(), new Promise((r) => { setTimeout(r, 800); })]).then(begin, begin); // 像素字体到了再敲，等不到就用别的字
}

// ---------- 小狗（首页） ----------
function homePage(b) {
  const s = conf();
  const p = leadNow();
  const go1 = () => {
    const card = cardOf(BLANK);
    if (!s.line.trim()) return void box.querySelector('textarea').focus();
    if (!card) return void say('warning', '位面还没装好，稍等一下再点。');
    const P = { a: {}, more: '', want: [], wantOwn: [], say: s.line.trim(), no: '', mode: 'one', view: '', tone: '' };
    setOut(card, P, () => { s.line = ''; });
  };
  const P = px();
  const box = el('div', { class: 'xg-askbox' }, [area(s.line, P ? '写一句就行，剩下的小狗安排……' : '写一句就行，剩下的小狗安排', (v) => { s.line = v; keep(); }, 'bare'), P ? el('span', { class: 'xg-hearts', ariaHidden: 'true' }, [0, 1, 2].map(() => el('i', { svg: PX.heart }))) : null, el('span', { class: 'xg-btn', role: 'button', onclick: go1 }, [P ? el('i', { class: 'xg-paw', svg: PX.paw }) : dog(), '带路'])].filter(Boolean));
  // 像素那一套的首页顶上是一小片风景：云、远山、两棵树、几朵花，值班的小狗趴在书上
  const at = (svg, cls, l, t, w) => el('i', { class: cls, svg, style: `left:${l}%;top:${t}%;width:${w}%` });
  const white = (f) => f.replaceAll('#ffad9a', '#fffffa');
  const scene = () => el('div', { class: 'xg-scene', ariaHidden: 'true' }, [
    at(PX.cloud, 'c', 3, 20, 16), at(PX.cloud, 'c', 17.5, 44, 9), at(PX.cloud, 'c', 65.5, 9, 9.5), at(PX.cloud, 'c', 82, 33, 11),
    el('i', { class: 'hill', svg: '<svg viewBox="0 0 100 10" preserveAspectRatio="none" shape-rendering="crispEdges"><path fill="#b1dabe" d="M0 4h6v-1h9v1h7v2h8v-2h5v-2h10v2h6v3h9v-3h6v-3h4v-1h9v1h4v2h6v2h11v5h-100z"/></svg>' }), el('i', { class: 'land' }),
    at(PX.tree, 't', 1.5, 41, 15.5), at(PX.tree, 't', 86.5, 50, 13),
    at(white(PX.flower), 'f', 3.2, 79, 3.4), at(PX.flower, 'f', 17.3, 79, 3.4), at(white(PX.flower), 'f', 76.5, 79, 3.4), at(PX.flower, 'f', 94.2, 79, 3.4),
    at(PX.star, 's', 20.5, 15, 5.2), at(PX.star, 's', 79.8, 6.5, 3.6),
    el('img', { class: `dog ${dogNow()}`, src: `${HERE}px/${dogNow()}.png`, alt: '' }),
  ]);
  const star = () => el('i', { class: 'st', svg: PX.star });
  b.append(el('div', { class: 'xg-hero' }, [P ? scene() : el('img', { class: `xg-toon ${dogNow()}`, src: `${HERE}toon/${dogNow()}.png`, alt: '' }), P ? el('h2', {}, [star(), '今天想去哪个位面？', star()]) : el('h2', { text: '今天想去哪个位面？' }), !p.char ? el('small', { text: '先在酒馆里点开一个角色的聊天，小狗才好带路' }) : apiNow() ? el('small', { text: `${DOGS[dogNow()]}小狗，正在值班` }) : el('small', { class: 'go', role: 'button', text: '小狗还没有笔，点这里给它配一支 ›', onclick: () => go('接口', apisPage) })]), box);
  if (cardsErr) return void b.append(el('p', { class: 'xg-tip', text: `${cardsErr}。关掉重开试试。` }));
  if (!CARDS.length) return void b.append(el('p', { class: 'xg-tip', text: '小狗在核对位面……' }));
  const few = worlds().length <= 3; // 位面还没几个的时候全摆出来，不用抽
  if (few || !ui.three) ui.three = few ? worlds().map((c) => c.编号) : three();
  if (!ui.three.length) return;
  b.append(el('div', { class: 'xg-rh' }, [el('b', { text: few ? '现在能去的位面' : '没想好？小狗先叼来三个' }), few ? null : el('u', { role: 'button', onclick: () => { ui.three = null; redraw(); } }, ['换一批', P ? el('i', { svg: tint(PX.arrow, '#336859') }) : null].filter(Boolean))].filter(Boolean)),
    ...ui.three.map(cardOf).filter(Boolean).map((c) => el('div', { class: 'xg-pk', role: 'button', onclick: () => openWorld(c) }, [cover({ cat: c.分类, title: short(c), size: 's', art: artOf(c) }), el('p', {}, [el('b', { text: c.名字 }), named(c.设问, p)]), P ? el('i', { class: 'go', svg: tint(PX.arrow, '#a89078') }) : null].filter(Boolean))));
}

// ---------- 传送门：选择目标位面 ----------
const hits = () => {
  const q = ui.q.trim().toLowerCase();
  const hit = (c) => !q || [c.名字, c.分类, c.设问, c.简介, ...groupsOf(c).flatMap((g) => [g.组, ...g.梗.map((w) => w.名)])].join('\n').toLowerCase().includes(q);
  const l = worlds().filter((c) => (q || !ui.cat || c.分类 === ui.cat) && hit(c));
  if (q || ui.cat) return l;
  const by = new Map();
  for (const c of l) (by.get(c.分类) || by.set(c.分类, []).get(c.分类)).push(c);
  const turn = [];
  for (let i = 0; turn.length < l.length; i++) for (const g of by.values()) if (g[i]) turn.push(g[i]);
  return turn;
};
// 长按：按住半秒不动就算。手指挪了、抬了都不算。按成了那一下松手，不再当成点了一下。
// 换了页手指还按着的时候，iPhone 会去选手指底下的字：抬手以前拿一层透明的挡住
function press(node, tap, long) {
  let t = 0; let done = false; let from = null;
  const stop = () => { clearTimeout(t); t = 0; };
  node.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    done = false; from = [e.clientX, e.clientY]; stop();
    t = setTimeout(() => {
      done = true;
      const veil = el('div', { class: 'xg-hold' });
      const free = () => setTimeout(() => veil.remove(), 60);
      for (const n of [node, window]) for (const k of ['pointerup', 'pointercancel', 'touchend', 'touchcancel']) n.addEventListener(k, free, { once: true, capture: true }); // 那一格收走了，抬手还是会告诉它
      setTimeout(free, 5000);
      root.append(veil);
      long();
    }, 420);
  });
  node.addEventListener('pointermove', (e) => { if (t && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 9) stop(); });
  for (const k of ['pointerup', 'pointercancel', 'pointerleave']) node.addEventListener(k, stop);
  node.addEventListener('contextmenu', (e) => e.preventDefault());
  node.addEventListener('click', () => { if (done) done = false; else tap(); });
}
// 纸、夜、跟酒馆的位面墙，跟工作台的角色卡一个摆法：两列错开的大封面。点一下，那句设问从底下浮上来；长按进去，浮着的时候再点一下也进去
function wall(l, p) {
  let up = null; // 正浮着的那一格：{ node, fog }
  const fold = () => {
    if (!up) return;
    const { node, fog } = up;
    up = null; node.classList.remove('on');
    if (calm()) return void fog.remove();
    fog.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16%)' }], { duration: 180, easing: 'ease-in', fill: 'both' }).onfinish = () => fog.remove();
  };
  const cell = (c) => {
    const node = el('div', { class: 'xg-cell', role: 'button', ariaLabel: `${c.名字}。${named(c.设问, p)}` }, cover({ cat: c.分类, title: short(c), size: 'm', art: artOf(c) }));
    press(node, () => {
      if (up?.node === node) return void openWorld(c);
      fold();
      const fog = el('div', { class: 'xg-fog' }, [el('p', { text: named(c.设问, p) }), el('i', { text: '进去 ›' })]);
      node.append(fog); node.classList.add('on');
      up = { node, fog };
      if (calm()) return;
      fog.animate([{ opacity: 0, transform: 'translateY(38%)' }, { opacity: 1, offset: 0.45 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.85,.3,1)' });
    }, () => openWorld(c));
    return node;
  };
  const box = el('div', { class: 'xg-wall' }, [el('div', { class: 'num' }, [el('b', { text: l.length }), el('small', { text: '个位面，长按进去' })]), ...l.map(cell)]);
  box.addEventListener('click', (e) => { if (!e.target.closest('.xg-cell')) fold(); });
  return box;
}
// 像素的传送门：小狗的陈列架。书正面朝外站在搁板上，一排三本，宽的屏幕四本。
// 点一本，它升起来，在半空里一上一下地浮着，边上闪几颗星；底下弹出值班的小狗，把那句设问念给你听。再点一下、点「就去这儿」、长按，都是进去
function rack(l, p, own) {
  const n = body.clientWidth >= 500 ? 4 : 3;
  const all = [...l.map((c) => ({ c, name: short(c), who: c.名字, say: named(c.设问, p) })), ...(own ? [{ c: own, name: '自己写', who: '自己写一个', say: '想去的地方这儿没有？你说一句，小狗去找。' }] : [])];
  let up = null; // 正浮着的那一本
  const down = () => { if (!up) return; up.classList.remove('on'); up.querySelector('.xg-magic').replaceChildren(); up = null; drawDock(); };
  const cell = ({ c, who, say: line }) => {
    const node = el('div', { class: 'xg-cell', role: 'button', ariaLabel: `${who}。${line}` }, [el('u', { class: 'sh' }), el('div', { class: 'fly' }, [cover({ cat: c.分类, title: '', size: 'desk', art: artOf(c) }), el('span', { class: 'xg-magic', ariaHidden: 'true' })])]);
    press(node, () => {
      if (up === node) return void openWorld(c);
      if (up) { up.classList.remove('on'); up.querySelector('.xg-magic').replaceChildren(); }
      up = node; node.classList.add('on');
      if (!calm()) node.querySelector('.xg-magic').append(...[0, 1, 2, 3].map((k) => el('i', { class: `s${k}`, svg: PX.star })), ...[0, 1, 2, 3].map((k) => el('b', { class: `d${k}` })));
      speak(who, line, () => openWorld(c));
      node.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
    }, () => openWorld(c));
    return node;
  };
  const row = (k) => { const x = all.slice(k, k + n); return [el('div', { class: 'row' }, x.map(cell)), el('div', { class: 'bd' }, x.map((o) => el('b', { text: o.name })))]; };
  const rows = Math.max(Math.ceil(all.length / n), l.length < 7 && !ui.q.trim() && !ui.cat ? Math.ceil(body.clientHeight / 182) : 1); // 位面还少的时候，空着的搁板也摆出来，摆满一屏
  const box = el('div', { class: 'xg-rack', style: `--n:${n}` }, [...Array.from({ length: rows }, (_, i) => row(i * n)), rows * n - all.length < n ? el('div', { class: 'foot' }) : null]); // 摆满了的，底下多留一截，最后一排才不会一直压在对话框底下
  box.addEventListener('click', (e) => { if (!e.target.closest('.xg-cell')) down(); });
  return box;
}
// 小狗的对话框：底下那一条换成它，字一个一个念出来，点一下框就一下子念完
function speak(who, line, go1) {
  const said = el('span'); const rest = el('span', { class: 'rest', text: line });
  const dogNo = dogNow();
  const box = el('div', { class: 'xg-say', role: 'status', ariaLabel: `${who}。${line}` }, [
    el('b', { class: 'nm', text: who }),
    el('span', { class: 'face' }, el('img', { class: dogNo, src: `${HERE}px/${dogNo}.png`, alt: '' })),
    el('p', {}, [said, el('i', { class: 'cur' }), rest]),
    el('u', { role: 'button', onclick: go1 }, ['就去这儿', el('i', { svg: tint(PX.arrow, '#336859') })]),
  ]);
  dock.querySelector('.xg-minibox').replaceChildren(box);
  const l = [...line];
  let i = 0;
  const put = (k) => { i = k; said.textContent = l.slice(0, i).join(''); rest.textContent = l.slice(i).join(''); if (i >= l.length) box.classList.add('done'); };
  const step = () => { if (!box.isConnected || i >= l.length) return; put(i + 1); setTimeout(step, /[。？！…]/.test(l[i - 1]) ? 230 : /[，、；：]/.test(l[i - 1]) ? 130 : 42); };
  box.addEventListener('click', () => put(l.length));
  if (calm()) return void put(l.length);
  box.animate([{ transform: 'translateY(46%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'steps(5)' });
  setTimeout(step, 160);
}
function gatePage(b) {
  const p = leadNow();
  if (cardsErr || !CARDS.length) return void b.append(el('p', { class: 'xg-tip', text: cardsErr ? `${cardsErr}。关掉重开试试。` : '小狗在核对位面……' }));
  const own = cardOf(BLANK) ? el('div', { class: 'xg-ln own', role: 'button', onclick: () => openWorld(cardOf(BLANK)) }, [el('b', { text: '想去的地方这儿没有？自己写一个' }), el('i', { svg: NEXT })]) : null;
  if (px()) b.classList.add('racked');
  if (worlds().length < 7) { // 位面还少：搜索、分类、随便翻都先收着，多起来自己会出来
    ui.q = ''; ui.cat = '';
    if (px()) return void b.append(rack(worlds(), p, cardOf(BLANK)));
    return void b.append(...[wall(worlds(), p), own].filter(Boolean));
  }
  const find = el('input', { class: 'xg-find', type: 'search', placeholder: '搜位面，搜梗', value: ui.q, enterKeyHint: 'search' });
  const cats = [...new Set(worlds().map((c) => c.分类))];
  const catRow = el('div', { class: 'xg-cats' });
  const list = el('div');
  const fill = () => {
    const l = hits();
    catRow.replaceChildren(...[['', `全部 ${worlds().length}`], ...cats.map((c) => [c, c])].map(([k, t]) => el('span', { class: ui.cat === k ? 'on' : '', role: 'button', text: t, onclick: () => { ui.cat = k; fill(); } })));
    if (px()) { if (ui.q.trim()) catRow.replaceChildren(el('span', { class: 'on', text: `搜到 ${l.length} 个` })); } // 分类的牌子钉在架子顶上那根横梁上；搜的时候换成一块
    else catRow.style.display = ui.q.trim() ? 'none' : '';
    if (px()) drawDock(); // 小狗正念着的那一本可能不在这一批里了
    list.replaceChildren(l.length ? (px() ? rack(l, p, ui.q.trim() ? null : cardOf(BLANK)) : wall(l, p)) : el('p', { class: 'xg-tip', text: `没有搜到「${ui.q.trim()}」。换个词，或者点下面自己写一个。` }));
  };
  find.addEventListener('input', () => { ui.q = find.value; fill(); });
  b.append(el('div', { class: 'xg-line top' }, [find, el('span', { class: 'xg-btn line', role: 'button', text: '随便翻一张', onclick: () => { if (!hits().length) return; ui.flip = null; go('随便翻翻', flipPage, { full: true }); } })]), catRow, list, px() ? '' : own || '');
  fill();
}
// 一张张翻：左右滑，设问放大了看
function flipPage(b) {
  const p = leadNow();
  const l = hits();
  let at = ui.flip ?? Math.floor(Math.random() * l.length); // 点进去又退回来，还停在刚才那张
  const rail = el('div', { class: 'xg-flip' }, l.map((c) => el('div', {}, cover({ cat: c.分类, title: short(c), ask: named(c.设问, p), size: 'xl', art: artOf(c) }))));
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
function openWorld(card) { ui.openQ = ''; ui.castEdit = false; ui.addWho = false; ui.openG = ''; ui.openT = ''; ui.addQ = ''; ui.addWant = false; delete ui.paneY[card.编号]; delete ui.pane[card.编号]; go(card.名字, (b) => worldPage(b, card), { full: true }); }
const chip = (text, on, tap, cls = '') => el('span', { class: `xg-chip ${cls} ${on ? 'on' : ''}`, role: 'button', onclick: tap }, text);
// 卡的内容换过以后，选到一半的那一单里对不上的都拿掉：没了的题、没了的选项、没了的梗。读者自己写的字留着
function fitPick(card, P, p) {
  const Q = new Map(questions(card).map((q) => [q.编号, q]));
  const me = p.raw || p;
  const old = P.lead?.key === p.key && P.lead.names === `${me.char}/${me.user}` ? P.lead : null; // 上回画这一页的时候谁一起去的
  for (const [k, a] of Object.entries(P.a || {})) {
    const q = Q.get(k);
    if (!q) { delete P.a[k]; continue; }
    const on = Cast.refit(a.on, Cast.options(q, p), old && Cast.options(q, old));
    if (Array.isArray(a.on) && on.join('\n') !== a.on.join('\n')) { a.on = on; if (!a.on.length && !a.own?.trim()) { a.rnd = false; a.lock = false; } }
  }
  const names = new Set(wantsOf(card).map((w) => w.名));
  if (Array.isArray(P.want)) P.want = P.want.filter((n) => names.has(n));
  if (P.tone && !tonesOf(card).some((t) => t.id === P.tone)) P.tone = '';
  fitView(P, p);
  P.lead = { key: p.key, names: `${me.char}/${me.user}`, char: p.char, user: p.user, sides: p.sides, alone: !!p.alone };
}
// 选好的视角：人换过以后，还在的跟过去，不在了就让小狗定
function fitView(o, p) {
  const v = o.view || '';
  if (viewsOf(p).some(([k]) => k === v)) return;
  if (v === 'char' || v === 'user') o.view = p.all.includes((p.raw || p)[v]) ? `@${(p.raw || p)[v]}` : '';
  else o.view = v === `@${p.char}` ? 'char' : v === `@${p.user}` ? 'user' : '';
}
function worldPage(b, card) {
  const p = leadNow();
  const P = pickOf(card.编号);
  fitPick(card, P, p);
  const KEYS = ['rule', 'set', 'want'];
  const pane = Object.fromEntries(KEYS.map((k) => [k, el('div', { class: 'xg-pane xg-scroll' })]));
  const rail = el('div', { class: 'xg-rail' }, KEYS.map((k) => pane[k]));
  const cap = el('div', { class: 'xg-cap follow', style: '--n:3;--i:1' }, ['准则', '设定', '情节'].map((t, i) => el('span', { role: 'button', onclick: () => rail.scrollTo({ left: rail.clientWidth * i, behavior: calm() ? 'auto' : 'smooth' }) }, [t, el('i')])));
  const foot = el('div', { class: 'xg-foot' });
  const nSet = () => questions(card).filter((q) => filled(P.a[q.编号])).length + (moreText(card, P, p) ? 1 : 0);
  const nWant = () => P.want.length + P.wantOwn.length + (P.say.trim() ? 1 : 0) + (toneOf(P.tone) ? 1 : 0);
  const order = () => go('穿越单', (bb) => orderPage(bb, card, P, () => { delete conf().picks[card.编号]; }));
  const sync = () => { // 数一数各选了几样，底下那条跟着变
    const n = nSet() + nWant();
    cap.children[1].lastChild.textContent = nSet() || '';
    cap.children[2].lastChild.textContent = nWant() || '';
    foot.replaceChildren(el('p', { role: 'button', onclick: order }, [el('b', { text: n ? `选了 ${n} 样` : '都能空着' }), el('small', { text: '看看穿越单 ›' })]), el('span', { class: 'xg-btn', role: 'button', onclick: () => setOut(card, P, () => { delete conf().picks[card.编号]; }) }, [dog(), '小狗，带路']));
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
// 大封面铺满了看，再点一下收回去
function viewArt(src, alt) {
  const v = el('div', { class: 'xg-veil art', role: 'button', ariaLabel: '收起来', onclick: () => { if (calm()) return void v.remove(); v.style.pointerEvents = 'none'; v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' }).onfinish = () => v.remove(); } }, el('img', { src, alt }));
  root.querySelector('.xg-sheet').append(v);
  if (calm()) return;
  v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
  v.firstChild.animate([{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.85,.3,1)' });
}
// 准则那一页：简介、准则，能改、能一键还原、还原了能拿回来
function rulePane(b, card, p, again) {
  const kE = `edit:${card.编号}`;
  const e = editOf(card);
  const act = (text, tap) => el('u', { text, role: 'button', onclick: () => { tap(); again(); } });
  const back0 = () => act('还原', () => { editOf(card).on = false; ui.more[kE] = false; say('success', '换回原版了。你改的那份还留着。'); });
  const mark = el('small', { text: e?.on ? '你改过' : '不管怎么选都成立' });
  const big = !px() && BIG.get(artOf(card));
  if (big) b.append(el('img', { class: 'xg-show', src: `${big}.paper.webp`, alt: card.名字, role: 'button', onclick: (e) => viewArt(e.target.src, card.名字), onerror: (e) => e.target.remove() }));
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
// 一行行折着的：点一下摊开，一次只摊开一行，合上摊开都是滑的。key 记着哪一行开着；face(id, 开没开) 给出两面
function folder(b, key, face, cls = 'fold') {
  const at = (id) => b.querySelector(`.${cls}[data-q="${id}"]`);
  const flip = (id) => {
    clearTimeout(ui.later);
    const was = ui[key];
    ui[key] = was === id ? '' : id;
    const rows = [...new Set([was, id])].map((k) => (k ? at(k) : null)).filter(Boolean);
    swing(b, at(id), rows.map((r) => {
      const on = r.dataset.q === ui[key];
      r.classList.toggle('open', on);
      r.firstChild.ariaExpanded = String(on);
      return { box: r.lastChild, next: face(r.dataset.q, on) };
    }));
  };
  const row = (id, text, lock, tag) => {
    const on = ui[key] === id;
    const words = [...text];
    const tail = words.pop(); // 箭头跟着最后一个字走，不会自己掉到下一行
    return el('div', { class: `xg-q ${cls} ${on ? 'open' : ''}`, 'data-q': id, onclick: (e) => { if (!e.composedPath().some((n) => n.classList?.contains('xg-in') || n.classList?.contains('xg-lock'))) flip(id); } }, [
      el('div', { class: 'xg-qh', role: 'button', ariaExpanded: String(on) }, [el('b', {}, [words.join(''), el('span', { class: 'xg-ar' }, [tail, el('i', { svg: DOWN })])]), tag ? el('small', { class: 'xg-kind', text: tag }) : null, lock]),
      el('div', { class: 'xg-sw' }, face(id, on)),
    ]);
  };
  return { flip, row };
}
// ---------- 这一次，想和谁一起穿越 ----------
const castSaid = (p) => {
  const c = castNow(p);
  return el('p', { class: 'xg-av', text: `${[...(c.me !== false ? [p.user] : []), ...c.on].join('、')}${c.rest === 'no' ? '。别的人不出场' : ''}` });
};
const nameTips = new Map(); // 卡 → 从卡和世界书里认出来的人名
async function readNames(p) {
  if (nameTips.has(p.key)) return nameTips.get(p.key);
  const books = await loreOf(p.key);
  const d = ctx().characters.find((x) => x.avatar === p.key) || {};
  const get = (k) => Dog.plain(Dog.fill(d.data?.[k] || d[k] || '', p));
  const l = Cast.names(['description', 'personality', 'scenario'].map(get), books.flatMap((k) => k.entries.filter((e) => !e.tool).map((e) => ({ title: Dog.fill(e.title, p), content: Dog.plain(Dog.fill(e.content, p)) }))), [p.char, p.user], 12);
  nameTips.set(p.key, l);
  return l;
}
function castOpen(p) {
  const change = (f) => { // 动过一下才存；改完整页跟着换称呼
    const c = castNow(p);
    const n = { name: p.char, list: [...c.list], on: [...c.on], me: c.me !== false, rest: c.rest };
    if (f(n) === false) return;
    n.on = n.list.filter((x) => n.on.includes(x)); // 照名单的先后
    conf().casts[p.key] = n; keep(); redraw();
  };
  const c = castNow(p);
  const edit = !!ui.castEdit;
  const add = (t) => change((n) => { const l = t.split(/[、，,;；/\n]+/).map((x) => x.trim().slice(0, 16)).filter((x) => x && x !== p.user); n.list = [...new Set([...n.list, ...l])]; n.on = [...n.on, ...l]; ui.addWho = false; return !!l.length; });
  const flip = (name) => change((n) => { if (!n.on.includes(name)) n.on.push(name); else if (n.on.length < 2) { say('info', '至少留一个人一起去。'); return false; } else n.on = n.on.filter((x) => x !== name); });
  const drop = (name) => change((n) => { if (n.list.length < 2) { say('info', '名单上至少留一个人。'); return false; } n.list = n.list.filter((x) => x !== name); n.on = n.on.filter((x) => x !== name); if (!n.on.length) n.on = [n.list[0]]; if (n.list.length < 2) ui.castEdit = false; });
  const who = (name, on, tap, note) => el('span', { class: `xg-man ${on && !edit ? 'on' : ''}`, role: 'checkbox', ariaChecked: String(!!on), onclick: tap }, [el('i'), name, note ? el('small', { text: note }) : null]);
  const tips = el('div', { class: 'xg-mantip', hidden: true });
  readNames(p).then((l) => {
    const left = l.filter((n) => !castNow(p).list.includes(n)).slice(0, 6);
    if (!left.length || edit) return;
    tips.append(el('small', { text: '从卡里认出来的，点一下加进名单' }), el('div', { class: 'xg-chips' }, left.map((n) => chip(`＋ ${n}`, false, () => add(n), 'dash')))); tips.hidden = false;
  }).catch(() => {});
  return el('div', { class: 'xg-in xg-cast' }, [
    el('p', { class: 'xg-sub', text: edit ? '点一下，从名单上拿掉。书架上的书不变' : '勾上的是主角。名单记在这张卡上，下次还在' }),
    el('div', { class: `xg-chips ${edit ? 'edit' : ''}` }, [
      edit ? null : who(p.user, c.me !== false, () => change((n) => { n.me = !n.me; }), '你'),
      ...c.list.map((n) => who(n, c.on.includes(n), () => (edit ? drop(n) : flip(n)))),
      edit ? null : chip('＋ 加一个人', ui.addWho, () => { ui.addWho = !ui.addWho; redraw(); }, 'dash'),
    ]),
    ui.addWho && !edit ? addLine('写名字，好几个就用顿号隔开', add) : null,
    tips,
    el('div', { class: 'xg-qt' }, [el('small', { text: '没勾上的人' }), c.list.length > 1 ? el('u', { role: 'button', text: edit ? '改好了' : '改名单', onclick: () => { ui.castEdit = !edit; ui.addWho = false; redraw(); } }) : null]),
    capsule([['dog', '小狗看着办'], ['no', '这一本不出场']], c.rest === 'no' ? 'no' : 'dog', (k) => change((n) => { n.rest = k; })),
  ]);
}
// 设定那一页：小狗随机，底下一道题两行——问什么、选了什么。点一下才摊开选项，一次只摊开一道
function setPane(b, card, P, p, again, sync) {
  const all = questions(card);
  const qs = [...all.filter((q) => q.要紧), ...all.filter((q) => !q.要紧)];
  const rolled = qs.filter((q) => P.a[q.编号]?.rnd);
  const go2 = pair();
  const doRoll = () => {
    const got = roll(card, P, p);
    if (!got.length) return void say('info', '没有能抽的题了：自己选的和锁上的，小狗不碰。想再抽，开几把锁，或者点掉几样。');
    ui.openQ = '';
    again();
    tumble(b, got, (id) => Cast.options(qs.find((q) => q.编号 === id), p).map((o) => o.show));
  };
  const rollRow = el('div', { class: 'xg-roll' }, [el('span', { class: 'xg-btn line', role: 'button', onclick: doRoll }, [dog(), rolled.length ? '再抽一次' : '小狗随机']), el('small', { text: rolled.length ? `抽了 ${rolled.length} 样，喜欢的点小锁留下` : '空着的题都替你抽，不花次数' }), rolled.length ? el('u', { text: '清掉', role: 'button', onclick: () => { rolled.forEach((q) => delete P.a[q.编号]); again(); } }) : null]);
  const { flip, row } = folder(b, 'openQ', (id, on) => face(id, on));
  // 单选的选好了就自己合上；合上之前停一下，看得见选中的是哪个
  const settled = (id) => { clearTimeout(ui.later); ui.later = setTimeout(() => { if (ui.openQ === id && b.isConnected) flip(id); }, 240); };
  // 合着：选了什么
  const said = (q) => {
    const a = ansOf(P, q);
    const words = [...Cast.options(q, p).filter((o) => a.on.includes(o.key)).map((o) => o.show), a.own.trim()].filter(Boolean).join('、');
    return el('p', { class: `xg-av ${filled(a) ? '' : 'none'}` }, a.dog ? [dog(), '小狗决定'] : words || '未指定');
  };
  // 摊开：选项
  const opts = (q) => {
    const a = ansOf(P, q);
    const id = q.编号;
    const multi = !!q.多选;
    const mine = () => { a.rnd = false; a.lock = false; }; // 自己动过手，就算自己选的，小狗不再碰
    const all = Cast.options(q, p);
    const kin = (o) => (o.split ? all.filter((x) => x.split && x.字 === o.字).map((x) => x.key) : []); // 同一条拆出来的几个人，单选题里也能一起选
    const tapOpt = (o) => { mine(); a.dog = false; const off = a.on.includes(o.key); a.on = off ? a.on.filter((x) => x !== o.key) : [...(multi ? a.on : a.on.filter((x) => kin(o).includes(x))), o.key]; again(); if (!multi && !off && !o.split) settled(id); };
    const tapDog = () => { mine(); a.dog = !a.dog; if (a.dog) { a.on = []; a.own = ''; a.open = false; } again(); if (a.dog) settled(id); };
    const ownBox = () => area(a.own, q.选项.length ? '自己写：可以补一句，也可以整个换掉' : '自己写……', (v) => { mine(); a.own = v; if (v.trim() && a.dog) { a.dog = false; again(); } else { keep(); sync(); } });
    const tip = [multi ? '可以选好几样' : '', q.小字 && q.小字 !== '可以选好几样' && !/^填空/.test(q.小字) ? named(q.小字, p) : '', q.我加的 ? '你自己加的题' : ''].filter(Boolean).join('，');
    const del = q.我加的 ? el('u', { text: '删掉', role: 'button', onclick: async () => { if (await ask(`删掉「${q.问}」这道题？`, ['只删你自己加的这一道，卡里原来的题不动。'])) { conf().mine[card.编号] = (conf().mine[card.编号] || []).filter((x) => x.编号 !== id); delete P.a[id]; ui.openQ = ''; again(); } } }) : null;
    const line = tip || del ? el('div', { class: 'xg-qt' }, [el('small', { text: tip }), del]) : null;
    const dogChip = chip([dog(), '小狗决定'], a.dog, tapDog, 'dash');
    if (!q.选项.length) return el('div', { class: 'xg-in' }, [line, a.dog ? null : ownBox(), el('div', { class: 'xg-chips' }, dogChip)]);
    const showOwn = a.open || !!a.own.trim();
    return el('div', { class: 'xg-in' }, [line, el('div', { class: 'xg-chips' }, [
      ...all.map((o) => chip(o.show, a.on.includes(o.key), () => tapOpt(o), 'opt')),
      dogChip,
      chip('✎ 自己写', showOwn, () => { clearTimeout(ui.later); if (showOwn && !a.own.trim()) a.open = false; else if (showOwn) { a.own = ''; a.open = false; } else { a.open = true; a.dog = false; } again(); }, 'dash'),
    ]), showOwn ? ownBox() : null]);
  };
  // 最后那道开放题：一个框，底下几个引导问题
  const M = moreOf(card);
  const saidMore = () => { const t = moreText(card, P, p); return el('p', { class: `xg-av ${t ? '' : 'none'}` }, t || '想到什么写什么，可以空着'); };
  const optsMore = () => {
    const box = area(P.more, named(M.输入框提示, p), (v) => { P.more = v; keep(); sync(); paint(); });
    const left = () => M.引导问题.map((t) => named(t, p)).filter((t) => !String(P.more || '').includes(t));
    const tags = el('div', { class: 'xg-chips' });
    const paint = () => {
      const l = left();
      const few = ui.more[`tips:${card.编号}`] ? l : l.slice(0, 6);
      if (tags.now === `${few}${l.length}`) return;
      tags.now = `${few}${l.length}`;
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
  const face = (id, on) => { if (id === '@') return on ? castOpen(go2) : castSaid(go2); if (id === '+') return on ? optsMore() : saidMore(); const q = qs.find((x) => x.编号 === id); return on ? opts(q) : said(q); };
  if (go2.char) b.append(row('@', '这一次，想和谁一起穿越？'));
  b.append(rollRow);
  for (const q of qs) {
    const a = ansOf(P, q);
    const lock = a.rnd ? el('i', { class: `xg-lock ${a.lock ? 'on' : ''}`, svg: a.lock ? LOCK : UNLOCK, role: 'button', ariaLabel: a.lock ? '锁上了，再抽也不变' : '锁住这一样', onclick: () => { a.lock = !a.lock; again(); } }) : null;
    b.append(row(q.编号, named(q.问, p), lock, !q.选项.length ? '填空' : q.多选 ? '多选' : '单选'));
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
const wantChip = (w, p, on, tap, open) => (on || open ? el('span', { class: `xg-chip open ${on ? 'on' : ''}`, role: 'button', onclick: tap }, [el('b', { text: w.名 }), named(w.字, p)]) : chip(w.名, false, tap));
// 分了组的梗：一组两行折着，大标题、副标题；点开挑，合上以后选了哪几条写在底下。情节页和章末都用它
function wantRows(pane, key, groups, p, one, has, still) {
  const sub = (g) => (g.副标题 ? el('p', { class: 'xg-sub', text: named(g.副标题, p) }) : null);
  const face = (id, on) => {
    const g = groups[id.slice(1)];
    if (on) return el('div', { class: 'xg-in' }, [sub(g), el('div', { class: 'xg-chips' }, g.梗.map(one))]);
    const got = g.梗.filter(has).map((w) => w.名);
    return el('div', { class: 'xg-gp' }, [sub(g), got.length ? el('p', { class: 'xg-av', text: got.join('、') }) : g.副标题 ? null : el('p', { class: 'xg-av none', text: g.梗.slice(0, 5).map((w) => w.名).join('、') })]);
  };
  const { row } = folder(pane, key, face, 'grp');
  return groups.map((g, i) => (still ? el('div', { class: 'xg-q grp still' }, [el('div', { class: 'xg-qh' }, el('b', { text: named(g.组 || '别的', p) })), sub(g), el('div', { class: 'xg-chips' }, g.梗.map(one))]) : row(`g${i}`, named(g.组 || '别的', p))));
}
// 该AU适配文风：两行折着，点开单选；选中的再点一下就是不要了。选好了自己合上，跟设定那一页一样。
// o.tone 记着选了哪一种（情节页是这一单，章末是这一本）。小狗随机不碰它；这张卡没配文风就整块不摆
function toneRow(pane, card, o, p, again) {
  const l = tonesOf(card);
  if (toneOf(o.tone) && !l.includes(toneOf(o.tone))) l.push(toneOf(o.tone)); // 卡后来不配它了，可这一本还在用：留着，好取消
  if (!l.length) return null;
  const sub = () => el('p', { class: 'xg-sub', text: '想让小狗用怎样的笔触，记录这一次的故事？' });
  const face = (id, on) => {
    const now = toneOf(o.tone);
    // 「看全文」：发给小狗的那段指令，点了才摆出来。选之前能挨个看，选好合上以后也能看
    const more = (t) => el('u', { class: 'xg-tmore', role: 'button', text: ui.toneFull === t.id ? '收起' : '看全文', onclick: (e) => { e.stopPropagation(); ui.toneFull = ui.toneFull === t.id ? '' : t.id; again(); } });
    const full = (t) => (ui.toneFull === t.id ? el('span', { class: 'xg-tfull', onclick: (e) => e.stopPropagation() }, [el('em', { text: '发给小狗的话' }), named(t.text, p)]) : null);
    if (!on) return el('div', {}, [sub(), now ? el('div', { class: 'xg-tnow' }, [el('p', { class: 'xg-av', text: now.name }), more(now)]) : el('p', { class: 'xg-av none', text: '小狗自由发挥' }), now ? full(now) : null].filter(Boolean));
    return el('div', { class: 'xg-in' }, [sub(), el('div', { class: 'xg-tones', role: 'radiogroup' }, l.map((t) => el('div', { class: `xg-tone ${t === now ? 'on' : ''}`, role: 'radio', ariaChecked: String(t === now), onclick: () => tap(t) }, [el('i', { class: 'dot' }), el('p', {}, [el('b', { text: t.name }), t.note ? el('small', { text: named(t.note, p) }) : null, full(t)].filter(Boolean)), more(t)]))), el('p', { class: 'xg-tip near', text: '不选择文风时，由小狗自由发挥。' })]);
  };
  const { flip, row } = folder(pane, 'openT', face, 'tone');
  const tap = (t) => {
    clearTimeout(ui.later);
    const off = o.tone === t.id;
    o.tone = off ? '' : t.id;
    again();
    if (!off) ui.later = setTimeout(() => { if (ui.openT === 'tone' && pane.isConnected) flip('tone'); }, 240);
  };
  const r = row('tone', '该AU适配文风');
  r.querySelector('.xg-qh b').prepend(el('i', { class: 'xg-nib', svg: NIB }));
  return r;
}
function wantPane(b, card, P, p, again, sync) {
  const groups = groupsOf(card);
  const wants = wantsOf(card);
  const kW = `want:${card.编号}`;
  const all = !!ui.more[kW];
  const tapWant = (w) => { P.want = P.want.includes(w.名) ? P.want.filter((x) => x !== w.名) : [...P.want, w.名]; again(); };
  const one = (w) => wantChip(w, p, P.want.includes(w.名), () => tapWant(w), all);
  const grouped = groups.some((g) => g.组);
  b.append(el('div', { class: 'xg-sec first' }, [el('b', { text: '特别想看到的情节' }), el('small', { text: grouped ? '点开一组慢慢挑' : '点一下展开，也算选中' }), wants.length > 3 ? el('u', { text: all ? '收起来' : '全摊开', role: 'button', onclick: () => { ui.more[kW] = !all; ui.openG = ''; again(); } }) : null]));
  if (grouped) b.append(...wantRows(b, 'openG', groups, p, one, (w) => P.want.includes(w.名), all));
  b.append(el('div', { class: `xg-chips ${grouped ? 'gap' : ''}` }, [
    ...(grouped ? [] : wants.map(one)),
    ...P.wantOwn.map((t, i) => el('span', { class: 'xg-chip on open', role: 'button', onclick: () => { P.wantOwn.splice(i, 1); again(); } }, [el('b', { text: '我加的' }), t, el('em', { text: '　点一下删掉' })])),
    chip([dog(), '小狗再想几个，下一步做'], false, () => say('info', '等下一步做好，这里就能让它照你已经选的再想几个。'), 'dash dim'),
    chip('✎ 自己添加', ui.addWant, () => { ui.addWant = !ui.addWant; again(); }, 'dash'),
  ]), ...(ui.addWant ? [addLine('想看哪场戏？写一句', (t) => { P.wantOwn.push(t); ui.addWant = false; again(); })] : []));
  const tone = toneRow(b, card, P, p, again);
  if (tone) b.append(tone);
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '还有什么想告诉小狗的？' })), area(P.say, named(card.点梗框提示, p) || '这次就想看……', (v) => { P.say = v; keep(); sync(); }), area(P.no, '这次不要写……（可以空着）', (v) => { P.no = v; keep(); }, 'thin')]));
  b.append(el('div', { class: 'xg-sp' }), capsule([['one', '一发完'], ['more', '留有后续']], P.mode, (k) => { P.mode = k; again(); }));
  b.append(...[viewRow('view', p, P, again), preRow('pre', again), minBox()].filter(Boolean));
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
  const p = leadNow();
  const tone = toneOf(P.tone);
  const parts = [...brief(card, P, p), ...(tone ? [[`文风：${tone.name}`, Dog.fill(tone.text, p)]] : [])];
  const rolled = questions(card).some((q) => P.a[q.编号]?.rnd);
  b.append(el('p', { class: 'xg-note' }, [dog(), '这一趟交给小狗的就是下面这些，没选的不会带上。']),
    el('div', { class: 'xg-acts left' }, [rolled ? el('u', { text: '再抽一次', role: 'button', onclick: () => { if (roll(card, P).length) { keep(); redraw(); } else say('info', '抽到的都上了锁，先开一把再抽。'); } }) : null, el('u', { text: '复制', role: 'button', onclick: () => copy(parts.map(([t, x]) => `【${t}】\n${x}`).join('\n\n')) })]));
  parts.forEach(([t, text]) => b.append(el('div', { class: 'xg-part' }, [el('small', { text: `【${t}】` }), el('p', { text })])));
  if (!p.char) return void b.append(el('p', { class: 'xg-tip', text: '还没打开角色。先在酒馆里点开一个角色的聊天，小狗才知道带谁去。' }));
  b.append(el('div', { class: 'xg-go', role: 'button', onclick: () => setOut(card, P, after) }, [dog(), '小狗，带路']), el('p', { class: 'xg-link' }, el('u', { text: '先放上书架，晚点再写', role: 'button', onclick: () => setOut(card, P, after, false) })), el('p', { class: 'xg-tip mid', text: '出发以后这些就定下来了，这本书只认自己的经历。' }));
}

// ---------- 书架 ----------
// 书侧着放，露出书脊。同一张角色卡的，或者同一个位面的，放在同一层；点一下书脊，抽出来的是一张书签
const catOf = (x) => x.cat || cardOf(x.world)?.分类 || '';
const BAND = { 奇幻异闻: '#8dcab5', 身份设定: '#f39d92', 时空异常: '#8fb9cf', 特殊关系: '#e8ae4c', 现代世界: '#a3b6c4', 古代世界: '#df9574', 幻想世界: '#b797da', 原作穿越: '#bfae7d', 原世界番外: '#e0bf55', 自定义: '#d7c4a9' }; // 书脊上那两道箍，比书皮深一点
const wordsOf = (book) => (book.chapters || []).reduce((n, c) => n + Dog.count(c.vers?.[c.on]?.text), 0);
// 以前放上架的书，目录里没记是哪张卡、一共多少字：从书里补上，一本只补一回
let filling = false;
async function fillShelf() {
  const l = conf().shelf.filter((x) => x.words === undefined || x.key === undefined);
  if (!l.length || filling) return;
  filling = true;
  for (const x of l) {
    let k = null;
    try { k = loaded.get(x.id) || await Books.get(x.path); } catch { /* 文件没了的，照目录里有的摆 */ }
    x.key ??= k?.pair?.key || ''; x.words ??= k ? wordsOf(k) : 0;
    if (k?.cast?.on) x.who ??= k.cast.on;
  }
  filling = false; keep();
  if (root && !root.hidden && stack.length === 1 && ui.tab === 'shelf' && !mark) redraw();
}
function layers(l, by) { // 一层一层：最近动过的那一层在最上面，一层里新开的在左边
  const chars = ctx().characters || [];
  const m = new Map();
  for (const x of l) {
    const id = by === 'world' ? x.world || x.worldName : x.key || l.find((y) => y.key && y.char === x.char)?.key || `：${x.char}`;
    (m.get(id) || m.set(id, []).get(id)).push(x);
  }
  return [...m].map(([id, books]) => {
    if (by === 'world') return { books, name: id === BLANK ? '自己写的' : cardOf(id)?.名字 || books[0].worldName || '别处', more: '' };
    const name = chars.find((c) => c.avatar === id)?.name || books[0].char || '没记名字';
    const who = [...new Set(books.flatMap((x) => x.who || []))].filter((n) => n !== name);
    return { books, name, more: who.length > 3 ? `${who.slice(0, 3).join('、')}等` : who.join('、') };
  }).sort((a, b) => Math.max(...b.books.map((x) => x.at || 0)) - Math.max(...a.books.map((x) => x.at || 0)));
}
// 书名竖着写，一个字一行。七个字以内一列，再长分两列，从右往左；标点换成竖排的
const UPRIGHT = { '…': '︙', '—': '︱', '-': '︱', '《': '︽', '》': '︾', '「': '﹁', '」': '﹂', '『': '﹃', '』': '﹄', '“': '﹁', '”': '﹂', '（': '︵', '）': '︶', '(': '︵', ')': '︶' };
function columns(title) {
  let l = [...String(title || '').replace(/\s+/g, '').replace(/[，。、！？!?,.]+$/, '')];
  if (l.length > 16) l = [...l.slice(0, 15), '…'];
  l = l.map((c) => UPRIGHT[c] || c);
  const per = l.length <= 7 ? 7 : Math.ceil(l.length / 2);
  return l.length <= 7 ? [l] : [l.slice(0, per), l.slice(per)];
}
const seedOf = (x) => [...String(x.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
function spine(x, by) {
  const n = x.words || 0;
  const cols = columns(x.title);
  const two = cols.length > 1;
  const w = Math.max(n < 6000 ? 32 : n < 14000 ? 36 : n < 28000 ? 42 : 50, two ? 46 : 0); // 越写越厚
  const seed = seedOf(x);
  let h = 166 + ((seed >>> 4) % 6) * 4; // 高高低低的，每本自己不变
  const node = el('div', { class: `xg-spine ${two ? 'two' : cols[0].length > 6 ? 'long' : ''}`, role: 'button', ariaLabel: `${x.title}，${x.worldName}${writingOn(x) ? '，小狗正在写' : ''}`, onclick: () => openMark(x, node) }, el('b', {}, cols.map((c) => el('span', { text: c.join('\n') }))));
  const seal = by === 'world' ? el('i', { class: 'seal', text: [...((x.who || [])[0] || x.char || '他')][0] }) : null;
  const skin = skinOf(x);
  if (!px()) {
    node.style.cssText = `--w:${w}px;--h:${h}px;--c:${skin.cloth}`;
    node.append(seal || el('i', { class: 'word', text: [...short({ 名字: x.world === BLANK ? '自' : x.worldName })][0] || '' }));
    if (writingOn(x)) node.append(el('u', { title: '小狗正在写' }));
    return node;
  }
  // 像素那一套：书脊整根是画出来的（spine.js），书名和底下那枚小图案贴上去。箍往两边各鼓出一格，所以比书身宽两格
  const C = Spine.CELL;
  h = Math.max(h + 8, 2 * Math.ceil((Math.max(...cols.map((l) => l.length)) * (two ? 12.5 : 13) + (Spine.HEAD + Spine.FOOT) * C + 4) / 2)); // 书名长的，书跟着长高
  node.style.cssText = `--w:${w + C * 2}px;--h:${h}px;background-image:url(${Spine.spineArt({ w: w / C, h: h / C, c: skin.pastel, d: skin.band, seed, rib: writingOn(x) })})`;
  const art = bookArt(x);
  const star = () => el('i', { class: 'star', svg: PX.star });
  if (seal || !art) node.append(seal || star());
  else { // 一格两个界面像素，摆在正中间
    const pic = el('img', { src: markOf(art), alt: '', onload: () => { pic.width = pic.naturalWidth * C; pic.style.left = `${Math.round((w + C * 2 - pic.width) / 2)}px`; }, onerror: () => pic.replaceWith(star()) });
    node.append(pic);
  }
  return node;
}
function shelfPage(b) {
  const s = conf();
  const by = s.by === 'world' ? 'world' : 'char';
  const board = (name, more, n) => el('div', { class: 'bd' }, name ? el('div', { class: 'plate' }, [el('b', { text: name }), el('small', { text: `${more ? `${more}，` : ''}${n} 本` })]) : null);
  const rack = (l) => el('div', { class: 'xg-case' }, [...l.map((g) => el('div', { class: 'xg-lay' }, [el('div', { class: 'bk' }, g.books.map((x) => spine(x, by))), board(g.name, g.more, g.books.length)])), ...Array.from({ length: Math.max(0, 3 - l.length) }, () => el('div', { class: 'xg-lay none' }, [el('div', { class: 'bk' }), board()]))]);
  if (!s.shelf.length) return void b.append(el('div', { class: 'xg-sit' }, el('img', { class: `xg-toon ${dogNow()}`, src: `${HERE}toon/${dogNow()}.png`, alt: '' })), el('p', { class: 'xg-tip mid', text: '书架还空着。点底下的传送门，去开第一本。' }), rack([]));
  const now = s.shelf.find((x) => x.id === s.recent) || s.shelf[0];
  b.append(el('div', { class: 'xg-desk' }, [cover({ cat: catOf(now), title: now.title, size: 'desk', tap: () => openBook(now), art: bookArt(now) }), el('div', {}, [el('b', { text: now.title }), el('p', { text: `${now.worldName}，${howFar(now)}` }), el('span', { class: 'xg-btn', role: 'button', text: now.n ? '接着读' : '翻开', onclick: () => openBook(now) })])]),
    el('div', { class: 'xg-by' }, capsule([['char', '按角色'], ['world', '按位面']], by, (k) => { s.by = k; keep(); redraw(); })), rack(layers(s.shelf, by)),
    el('p', { class: 'xg-tip', text: `一共 ${s.shelf.length} 本。每本只认自己的经历，同一个位面开几本也互相不串。` }));
  fillShelf();
}
// ---------- 书签：这一本写的时候定了什么、写到哪儿了 ----------
// 当时选的设定：照当时那一单念；那张卡后来收走了、换过了，就照书里存的那几句念
function chosen(book) {
  const get = (t) => ((book.setup?.parts || []).find(([k]) => k === t)?.[1] || '').split('\n').filter((l) => /^· /.test(l)).map((l) => l.slice(2));
  const p = leadOf(book);
  const card = cardOf(book.world);
  const P = book.setup?.pick;
  const kept = [...get('选定的设定').filter((l) => !/^读者自己补充的/.test(l)).map((l) => { const i = l.indexOf('：'); return i < 0 ? [l, ''] : [l.slice(0, i), l.slice(i + 1).replace(/^读者自己写的（以这句为准）——/, '')]; }), ...get('交给小狗').map((l) => [l.replace(/（可以从这些里挑[\s\S]*$/, ''), '小狗决定'])];
  if (!card || !P?.a) return kept;
  const l = questions(card).filter((q) => filled(P.a[q.编号])).map((q) => { const a = P.a[q.编号]; return [named(q.问, p).replace(/[？?]\s*$/, ''), a.dog ? '小狗决定' : [...Cast.options(q, p).filter((o) => a.on.includes(o.key)).map((o) => o.show), String(a.own || '').trim()].filter(Boolean).join('、')]; }).filter(([, t]) => t);
  return l.length < kept.length ? kept : l;
}
let mark = null; // 抽出来的那张：{ veil, node 是哪本书脊 }
function closeMark(fast) {
  if (!mark) return;
  const { veil, node } = mark;
  mark = null;
  node.classList.remove('out');
  if (fast || calm()) return void veil.remove();
  veil.style.pointerEvents = 'none';
  veil.firstChild.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(26px)', opacity: 0 }], { duration: 150, easing: 'ease-in', fill: 'both' });
  veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, fill: 'both' }).onfinish = () => veil.remove();
}
async function openMark(x, node) {
  if (mark) return;
  const me = mark = { veil: null, node };
  node.classList.add('out');
  let book = null; let err = '';
  try { book = await bookOf(x); } catch (e) { err = e.message; }
  if (mark !== me || !node.isConnected) { node.classList.remove('out'); if (mark === me) mark = null; return; }
  const P = px();
  const art = bookArt(x);
  const pic = P ? (art ? el('img', { src: markOf(art), alt: '', onload: () => { pic.width = pic.naturalWidth * 3; }, onerror: () => pic.remove() }) : el('i', { svg: PX.star })) : null;
  const top = el('div', { class: 'top' }, [pic, el('div', {}, [el('b', { text: x.title }), el('small', { text: x.worldName })])]);
  let inside;
  if (!book) inside = [el('p', { class: 'xg-tip', text: `${err}。这本书的文件可能被挪走或删掉了。` }), dropBtn(x)];
  else {
    const at = new Date(book.at || x.at || Date.now());
    const pick = book.setup?.pick || {};
    const set = chosen(book);
    const card = cardOf(book.world);
    const more = card ? moreText(card, pick, leadOf(book)) : String(pick.more || '').trim();
    const want = [...new Set([...(pick.want || []), ...(pick.wantOwn || []), ...book.chapters.flatMap((c) => c.wn || [])])];
    const line = (t, v) => [el('dt', { text: t }), el('dd', { text: v })];
    inside = [
      el('dl', {}, [line('出场', leadOf(book).all.join('、')), line('文风', toneOf(book.tone)?.name || '小狗自由发挥'), line('开书', `${at.getFullYear() === new Date().getFullYear() ? '' : `${at.getFullYear()} 年 `}${at.getMonth() + 1} 月 ${at.getDate()} 日`)]),
      el('h5', { text: '当时选的设定' }),
      ...(set.length || more ? [...set.map(([q, t]) => el('p', { class: 'qa' }, [el('em', { text: q }), t])), more ? el('p', { class: 'qa' }, [el('em', { text: '自己补充的' }), more]) : null] : [el('p', { class: 'qa', text: '一样都没指定，全交给小狗了' })]),
      want.length || pick.say?.trim() ? el('h5', { text: '点过的梗' }) : null,
      want.length ? el('div', { class: 'g' }, want.map((t) => el('span', { text: t }))) : null,
      pick.say?.trim() ? el('p', { class: 'qa', text: `「${pick.say.trim()}」` }) : null,
    ];
  }
  const n = book ? book.chapters.length : x.n;
  const words = book ? wordsOf(book) : x.words;
  me.veil = el('div', { class: 'xg-veil', onclick: (e) => { if (e.target === me.veil) closeMark(); } }, el('div', { class: 'xg-mark', role: 'dialog', ariaLabel: `《${x.title}》的书签`, style: `--c:${P ? skinOf(x).pastel : skinOf(x).cloth}` }, [
    el('i', { class: 'rib', ...(P ? { svg: PX.ribbon } : {}) }), top, el('div', { class: 'in xg-scroll' }, inside),
    el('div', { class: 'num' }, [el('div', {}, ['总章节', el('b', { text: `${n} 章` })]), book || words ? el('div', {}, ['总字数', el('b', { text: (words || 0).toLocaleString('en-US') })]) : null]),
    el('div', { class: 'acts' }, [book ? el('span', { class: 'xg-btn', role: 'button', text: '翻开', onclick: () => { closeMark(true); openBook(x); } }) : el('span', { class: 'xg-btn', role: 'button', text: '再读一次', onclick: () => { closeMark(true); openMark(x, node); } }), el('span', { class: 'xg-btn line', role: 'button', text: '放回去', onclick: () => closeMark() })]),
  ]));
  root.querySelector('.xg-sheet').append(me.veil);
  if (calm()) return;
  me.veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
  me.veil.firstChild.animate([{ transform: 'translateY(46px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.85,.3,1)' });
}
const howFar = (x) => (writingOn(x) ? '小狗正在写' : x.n ? `写到第 ${x.n} 章` : '还没动笔');
const loaded = new Map();
async function bookOf(x) {
  if (!loaded.has(x.id)) {
    const book = await Books.get(x.path);
    book.chapters = (book.chapters || []).filter((c) => c?.vers?.length);
    loaded.set(x.id, book);
  }
  return loaded.get(x.id);
}
function openBook(x) {
  conf().recent = x.id; keep();
  go(`《${x.title}》`, (b) => readPage(b, x), { full: true, right: el('span', { class: 'xg-rt', text: '目录', role: 'button', onclick: () => go('目录', (b) => tocPage(b, x)) }) });
  stack.at(-1).book = x.id;
}
function retitle(x) { // 书名改了：正开着的那一页，标题跟着换
  for (const p of stack) if (p.book === x.id) p.title = `《${x.title}》`;
  if (stack.at(-1).book === x.id) head.querySelector('b').textContent = `《${x.title}》`;
}
// 一本书一个文件。存的时候排着队来，后一次盖前一次；没写出字的章不存
const queue = new Map();
function saveBook(book, x) {
  x.n = book.chapters.filter((c) => c.vers.length).length;
  x.words = wordsOf(book);
  x.title = book.title;
  keep();
  const next = (queue.get(book.id) || Promise.resolve()).catch(() => {}).then(() => Books.put({ ...book, chapters: book.chapters.filter((c) => c.vers.length) }));
  queue.set(book.id, next);
  next.catch((e) => say('error', `《${book.title}》没存上：${e.message}。先别关酒馆，再翻一次版或者再写一章会重新存。`));
  return next;
}

// ---------- 开一本新书 ----------
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
let opening = false;
// go1：放上书架就动笔；不然只放着
async function setOut(card, P, after, go1 = true) {
  const p = pair();
  const cast = p.char ? castCopy(castNow(p)) : null;
  const lead = leadNow();
  if (!p.char) return void say('warning', '还没打开角色。先在酒馆里点开一个角色的聊天。');
  if (go1 && !apiNow()) return void needPen();
  if (go1 && job) return void busy();
  if (opening) return;
  opening = true;
  try {
    const title = (P.say.trim() || P.wantOwn[0] || wantsOf(card).find((w) => P.want.includes(w.名))?.名 || short(card)).replace(/\s+/g, ' ').slice(0, 14);
    const book = { 格式: '小狗的书 1', id: newId(), title, auto: true, world: card.编号, worldName: card.名字, cat: card.分类, pair: { char: p.char, user: p.user, key: p.key }, ...(lead.plain ? {} : { cast }), setup: { parts: brief(card, P, lead), pick: structuredClone(P) }, tone: toneOf(P.tone)?.id || '', from: P.from || '', chapters: [], at: Date.now() };
    const path = await Books.put(book);
    const s = conf();
    const x = { id: book.id, path, title, world: card.编号, worldName: card.名字, cat: card.分类, char: p.char, user: p.user, key: p.key, ...(lead.plain ? {} : { who: cast.on }), n: 0, words: 0, at: book.at };
    loaded.set(book.id, book);
    s.shelf.unshift(x); after?.(); keep();
    ui.tab = 'shelf'; stack = stack.slice(0, 1);
    openBook(x);
    if (go1) write(x, book, { kind: 'first', view: P.view });
  } catch (e) { say('error', `没放上书架：${e.message || '书没存上'}`); } finally { opening = false; }
}

// ---------- 小狗动笔 ----------
let job = null; // 手上正在写的那一章。只有一支笔，一次一章
const fails = new Map(); // 没写成的：书 → { ch, opt, msg, raw }，翻开书能看见，能再试
const writingOn = (x) => job?.x.id === x?.id;
const apiNow = () => { const s = conf(); const a = s.apis.find((x) => x.id === s.api) || s.apis[0]; return a?.url?.trim() && a?.model?.trim() ? a : null; };
const apiName = (a) => a?.name?.trim() || a?.model?.trim() || '还没填好';
const csrf = () => ctx().getRequestHeaders();
function needPen() { say('info', '小狗还没有笔。先填一个接口，它才写得了字。'); go('接口', apisPage); }
const busy = () => say('info', `小狗手上还有一章没写完（《${job.x.title}》）。等它写完，或者先让它停。`);

// 角色卡绑着的世界书
let worldMod;
async function loreOf(key) {
  const c = ctx();
  const i = c.characters.findIndex((x) => x.avatar === key);
  if (i < 0) return [];
  try { await c.unshallowCharacter?.(i); } catch { /* 读不全就用现有的 */ }
  const ch = c.characters[i];
  worldMod ??= import(new URL('scripts/world-info.js', document.baseURI).href).catch(() => null); // 跟酒馆自己用的是同一份
  const file = key.replace(/\.[^/.]+$/, '');
  const names = [ch.data?.extensions?.world, ...(((await worldMod)?.world_info?.charLore || []).find((e) => e.name === file)?.extraBooks || [])].filter(Boolean);
  const neat = (l) => Object.values(l || {}).map((e, k) => { const title = String(e.comment || e.name || [e.key || e.keys].flat(2)[0] || `第 ${k + 1} 条`).trim(); const content = String(e.content || ''); return { id: String(e.uid ?? e.id ?? k), title, content, on: e.disable !== true && e.enabled !== false, always: !!(e.constant || e.strategy?.type === 'constant'), raw: Dog.isRaw(title, content), tool: Dog.isTool(title, content) }; }).filter((e) => e.content.trim()).sort((a, z) => z.always - a.always);
  const out = [];
  for (const name of new Set(names)) {
    try {
      const r = await fetch('/api/worldinfo/get', { method: 'POST', headers: csrf(), body: JSON.stringify({ name }) });
      const l = neat(r.ok ? (await r.json()).entries : null);
      if (l.length) out.push({ name, entries: l });
    } catch { /* 这本读不到就跳过 */ }
  }
  if (!out.length) { const l = neat(ch.data?.character_book?.entries); if (l.length) out.push({ name: '卡里自带的世界书', entries: l }); }
  return out;
}
// 露骨的内容怎么发：raw 原样发 / tame 用 □ 遮掉（平时）/ cut 整句去掉 / drop 整条不发
const hotWay = () => (Dog.HOT.some(([k]) => k === conf().read.hot) ? conf().read.hot : 'tame');
const heard = (text, who) => Dog.wash(Dog.plain(Dog.fill(text, who)), hotWay()); // 小狗听到的那份 { text, n }
// 念哪几条：自己勾过的照勾的来；没动过的，开着的都念，管格式和变量的不念。选了「整条不发」，写着露骨的才整条不念
const readIt = (key, name, e) => !(e.raw && hotWay() === 'drop') && (conf().read.pick[key]?.[name]?.[e.id] ?? (e.on && !e.tool));
const chatN = (book) => { const n = conf().read.chat; return n === 'auto' ? (book.cat === '原世界番外' ? 30 : 0) : Number(n) || 0; };
// 记忆插件：柏宝书、千千结。只走它们留给别的插件的只读口子，不碰它们自己存的东西。装了才摆出来
const MEM = [
  { id: 'bbs', name: '柏宝书', has: () => ['getHistory', 'getInjectedHistory'].some((k) => typeof window.STBaiBaiBook?.[k] === 'function'),
    read: async (before) => {
      const b = window.STBaiBaiBook;
      let h = null;
      try { h = b.getHistory({ before }); } catch { h = b.getInjectedHistory?.(); } // 只要照原文读的那几楼之前的，不重复
      let now = '';
      try { const s = b.getSnapshot?.(); const t = [s?.state?.time, s?.state?.location].filter(Boolean).join('，'); now = t ? `\n现在：${t}` : ''; } catch { /* 没有就算了 */ }
      const text = String(h?.relativeText || h?.text || '').trim();
      return text ? text + now : '';
    } },
  { id: 'qqj', name: '千千结', has: () => { try { const b = window.qqj_v3_public_bridge_v1; return typeof b?.readMemory === 'function' && b.getStatus?.()?.status !== 'disabled'; } catch { return false; } },
    read: async () => { const r = await window.qqj_v3_public_bridge_v1.readMemory(); return r?.status === 'ready' ? String(r.text || '').trim() : ''; } },
];
const mems = () => MEM.filter((m) => { try { return m.has(); } catch { return false; } });
const memWay = (m) => { const v = conf().read.mem?.[m.id]; return v === 'on' || v === 'off' ? v : 'auto'; };
const memOn = (m, book) => (memWay(m) === 'auto' ? book.cat === '原世界番外' : memWay(m) === 'on');
async function memText(book, who, n) {
  const c = ctx();
  const idx = (c.chat || []).map((m, i) => (m && !m.is_system && m.mes ? i : -1)).filter((i) => i >= 0);
  const before = n ? idx.at(-n) ?? idx[0] ?? 0 : (c.chat || []).length;
  const out = [];
  for (const m of mems()) {
    if (!memOn(m, book)) continue;
    try { const t = heard(await m.read(before), who).text.slice(0, 16000); if (t) out.push({ name: m.name, text: t }); } catch (e) { console.warn('[万籁回响] 读不到' + m.name, e); }
  }
  return out;
}
// 这一对的资料。每次动笔重新念一遍卡和世界书；正文和记忆插件只在开书那次念，往后不跟着原来的聊天变
async function material(book) {
  const c = ctx();
  const { key, char, user } = book.pair;
  const who = { char, user };
  const old = book.mats || {};
  const out = { ...old };
  if (c.characters?.some((x) => x.avatar === key)) {
    const lore = await loreOf(key);
    out.card = Dog.cardText(c.characters.find((x) => x.avatar === key), who, hotWay()) || old.card || '';
    out.lore = conf().read.lore ? Dog.loreText(lore.flatMap((k) => k.entries.filter((e) => readIt(key, k.name, e))), who, hotWay()) : '';
    if (pair().key === key && c.name1 === user) {
      out.persona = heard(c.powerUserSettings?.persona_description, who).text || old.persona || '';
      if (old.chat === undefined) out.chat = chatN(book) ? Dog.chatText(c.chat, chatN(book), who, hotWay()) : '';
      if (old.mem === undefined) out.mem = await memText(book, who, chatN(book));
    }
  }
  return (book.mats = out);
}
// 前面几章点过的情节：开头那一趟点的，加上每章「想看什么」
const wished = (book, no) => (no ? [...String((book.setup.parts || []).find(([t]) => t === '我这次就想看')?.[1] || '').split('\n').map((t) => t.replace(/^· /, '').trim()), ...book.chapters.slice(1, no).flatMap((c) => [...(c.want || []), c.say])].map((t) => String(t || '').trim()).filter(Boolean) : []);
// 前面写过的：最近一份记录管住的，往前只带到一万四千字；记录没管到的一章都不落下
function past(book, no) {
  const l = book.chapters.slice(0, no).map((c, i) => ({ no: i + 1, ...c.vers[c.on] })).filter((v) => v.text);
  let k = l.length - 1;
  while (k >= 0 && !l[k].memo) k--;
  const prev = [];
  let n = 0;
  for (let i = l.length - 1; i >= 0; i--) {
    n += l[i].text.length;
    if (i < l.length - 1 && i <= k && n > 14000) break;
    prev.unshift({ no: l[i].no, title: l[i].title, text: l[i].text });
  }
  return { prev, memo: k >= 0 ? l[k].memo : '' };
}
const DRAFT = 'wanlai-draft'; // 正在写的那一章隔几秒往本机记一笔，酒馆被系统关掉了字也还在
const forget = () => { try { localStorage.removeItem(DRAFT); } catch { /* 没有就算了 */ } };
function jot() {
  if (!job?.text || Date.now() - (job.jotted || 0) < 3000) return;
  job.jotted = Date.now();
  try { localStorage.setItem(DRAFT, JSON.stringify({ id: job.x.id, ch: { ...job.ch, vers: undefined }, finish: job.finish, tone: job.tone, tn: job.tn, title: job.title, text: job.text })); } catch { /* 记不下就算了 */ }
}
const seam = (a, b) => (!a ? b : !b ? a : `${a}${/[。！？!?…」』”’）)~～—]$/.test(a.trim()) ? '\n\n' : ''}${b}`); // 断在句子中间的直接接上，断在句号后面的另起一段
let raf = 0;
function tick() { // 收到字了、过了一秒：界面上动一动
  raf ||= requestAnimationFrame(() => {
    raf = 0;
    if (!job) return;
    if (job.fresh) {
      job.fresh = false;
      const sh = Dog.sheet(job.raw, false, conf().tag);
      job.text = sh.text; job.title = sh.title || job.title; job.mull = sh.mull;
      job.state = sh.shut ? 'memo' : sh.text ? 'write' : 'think';
      jot();
    }
    body.now?.live?.();
    dockLive();
  });
}
const tell = () => { if (!root || root.hidden) return; body.now?.refresh?.(); if (stack.length === 1) drawDock(); };
// 动笔前想的：mull 是照写作预设的思维链写在标签里的，mind 是接口自己另外给的。不算正文字数，也不带给下一章
const mullN = (v) => Dog.count(v?.mull) + Dog.count(v?.mind);
const nowSay = (j) => (j.state === 'memo' ? '正文写好了，小狗在记笔记' : j.state === 'write' ? `小狗在写，已经 ${Dog.count(j.text)} 字` : `小狗在想，${mullN(j) ? `想了 ${mullN(j)} 字，` : ''}${Math.max(1, Math.round((Date.now() - j.t0) / 1000))} 秒`);
const skipTip = () => { // 它没照思维链写：下一步能做什么
  const a = apiNow();
  if (conf().lock.on === false) return '到工位的「写作预设」里把思维链锁打开，再换一版试试。';
  if (a && Dog.canOff(a) && a.effort !== 'off') return '到工位的「接口」里把思考强度换成「关」，再换一版试试。';
  return '换一版再试试；还是不写，就换个模型。';
};
const lockNow = () => { const k = conf().lock; return k.on === false ? '' : String(k.text || '').trim() || Dog.LOCK; };
// 思考强度选了「关」：哪种关法管用记下来，下回直接用。没关成的说一声，同一个接口同一个模型只说一回
function shutSay(api, z) {
  if (!z) return;
  const old = api.shut?.k === z.k ? api.shut : null;
  const bad = (x) => (!x.off ? 1 : x.n > 60 ? 2 : 0);
  api.shut = z; keep();
  if (bad(z) && (!old || bad(old) !== bad(z))) say('info', shutTip(api));
}
function shutTip(api) { // 接口那一页和提示条上说的是同一句
  const z = api.shut?.k === Dog.offKey(api) ? api.shut : null;
  const m = String(api.model || '').trim();
  if (!Dog.canOff(api)) return '这一家的思考关不掉，最低就是 low。';
  if (z && !z.off) return `「${m}」不让关，已经替你换成最低一档。`;
  if (z?.n > 60) return `选了「关」，「${m}」还是自己想了 ${z.n} 字：这个接口没理会这个开关，或者这个模型本来就关不掉。`;
  if (z) return `「${m}」关上了，拿到就直接动笔。`;
  return /think|reason/i.test(m) ? '模型名里带着 thinking 的，多半是专门开着思考的那一个，关不掉；换成不带 thinking 的那个名字更管用。' : '叫模型别自己先想，直接动笔；写作预设里的思考步骤照写。有的模型不让关，会自动换成最低一档，写完告诉你。';
}
// spec：新的一章要写什么；重写、写完断掉的那章，就把那一章递进来，在 opt 里说
async function write(x, book, spec, opt = {}) {
  const api = apiNow();
  if (!api) return void needPen();
  if (job) return void busy();
  const { again = false, note = '', finish = false } = opt;
  // 用哪种文风：平时听这本书现在选的；接着补一章没写完的，照它原来那种，不半路换腔
  const tid = (finish ? spec.vers[spec.on].tone : book.tone) || '';
  if (tid && !toneOf(tid)) { await loadTones(); if (job) return void busy(); }
  const tone = toneOf(tid);
  if (tid && !tone) say('info', '这本书选的文风在文风库里找不到了，这一章由小狗自由发挥。');
  const fresh = !again && !finish;
  const ch = fresh ? { id: newId(), kind: 'next', want: [], wn: [], say: '', view: '', who: '', ...spec, on: 0, vers: [] } : spec;
  if (fresh) book.chapters.push(ch);
  ch.min = minNow(); ch.max = maxNow();
  const no = book.chapters.indexOf(ch);
  const base = finish ? ch.vers[ch.on] : null;
  const was = book.chapters[no - 1];
  const me = job = { x, book, ch, no, finish, tone: tone?.id || '', tn: tone?.name || '', from: base?.text || '', title: base?.title || '', text: '', raw: '', t0: Date.now(), state: 'think', ctrl: new AbortController() };
  fails.delete(x.id);
  if (!finish) x.read = { c: no, y: 0 };
  tell();
  if (!finish && body.now?.book === x.id) body.now.top();
  const beat = setInterval(tick, 1000);
  try {
    book.mats = await material(book);
    const lead = leadOf(book);
    const pen = await style(lead, book.cat === '原世界番外');
    const messages = Dog.compose({
      pen, tone: tone ? { name: tone.name, text: Dog.fill(tone.text, lead), shift: !finish && !!was && (was.vers[was.on]?.tone || '') !== tone.id } : null, book, ch, ...past(book, no), done: wished(book, no),
      tags: conf().tag, redo: again && note.trim() ? { note: note.trim() } : null, half: me.from, more: base && !base.cut ? Math.max(500, ch.min - Dog.count(base.text)) : 0, plan: base?.mull || '', lock: lockNow(),
    });
    const got = await Dog.ask(api, messages, { signal: me.ctrl.signal, headers: csrf, onText: (o) => { me.raw = o.text; me.mind = o.mind; me.fresh = true; tick(); } });
    const sh = Dog.sheet(got.text, true, conf().tag);
    shutSay(api, got.shut);
    if (!sh.text && got.cut === 'stop') { if (fresh) book.chapters.splice(no, 1); say('info', '停下了，一个字都还没写。'); return; }
    if (!sh.text) throw Object.assign(new Error(/filter|safety|prohibited|blocked/i.test(got.finish) ? '接口那头把这次拦下了，一个字没给。换个说法，或者换个模型再试' : '接口回了话，里面却没有正文。再试一次多半就好'), { raw: got.text.slice(0, 300) });
    if (!/正文/.test(got.text) && Dog.count(sh.text) < 160 && /抱歉|对不起|无法|不能|sorry|can(?:no|')t|unable/i.test(sh.text)) throw Object.assign(new Error('这个模型没接这一单'), { raw: sh.text });
    const add = (k, t) => (t ? { [k]: [finish ? base[k] : '', t].filter(Boolean).join('\n\n＊\n\n') } : {});
    const mulls = { ...add('mull', sh.mull), ...add('mind', got.mind?.trim()) };
    if (finish) Object.assign(base, { title: base.title || sh.title, text: seam(me.from, sh.text), memo: sh.memo || base.memo, cut: got.cut, ...mulls });
    else { ch.vers.push({ title: sh.title, text: sh.text, memo: sh.memo, at: Date.now(), cut: got.cut, by: api.model, ...mulls, ...(!sh.mull && Dog.mullTag(pen, conf().tag) ? { skip: 1 } : {}), ...(tone ? { tone: tone.id, tn: tone.name } : {}) }); ch.on = ch.vers.length - 1; }
    if (book.auto && sh.book) { book.title = sh.book; book.auto = false; x.title = sh.book; retitle(x); }
    if (fresh) tally(book);
    x.at = Date.now();
    await saveBook(book, x);
    forget();
    if (root.hidden || body.now?.book !== x.id) say('success', `《${book.title}》第 ${no + 1} 章${got.cut ? '停在半路，写好的都留着。' : '写好了。'}`);
  } catch (e) {
    if (fresh && !ch.vers.length) book.chapters.splice(book.chapters.indexOf(ch), 1);
    fails.set(x.id, { ch, opt, fresh, msg: String(e.message || e).replace(/。$/, ''), raw: e.raw || '' });
    if (root.hidden || body.now?.book !== x.id) say('warning', `《${book.title}》这一章没写成：${e.message}`);
  } finally { clearInterval(beat); if (job === me) job = null; tell(); }
}
function tally(book) { // 小狗的履历，以后做员工档案用：只加不减，重写不重复算
  const g = conf().log;
  g.chapters = (g.chapters || 0) + 1;
  if (book.chapters.length > 1) return;
  g.books = (g.books || 0) + 1;
  g.worlds[book.world] = (g.worlds[book.world] || 0) + 1;
  g.cats[book.cat] = (g.cats[book.cat] || 0) + 1;
}
// 上回写到一半酒馆被关掉了：把记下的那截放回书里
async function recover() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(DRAFT) || 'null'); } catch { /* 坏了就不要了 */ }
  forget();
  const x = d?.text && conf().shelf.find((y) => y.id === d.id);
  if (!x || job) return;
  try {
    const book = await bookOf(x);
    let ch = book.chapters.find((c) => c.id === d.ch.id);
    if (d.finish && ch) { const v = ch.vers[ch.on]; Object.assign(v, { text: seam(v.text, d.text), cut: 'gone' }); } else {
      if (!ch) book.chapters.push(ch = { ...d.ch, vers: [] });
      ch.vers.push({ title: d.title || '', text: d.text, memo: '', at: Date.now(), cut: 'gone', by: '', ...(d.tone ? { tone: d.tone, tn: d.tn } : {}) });
      ch.on = ch.vers.length - 1;
    }
    x.read = { c: book.chapters.indexOf(ch), y: 0 };
    await saveBook(book, x);
    say('info', `上回写到一半的《${x.title}》找回来了，停在断掉的地方。`);
    tell();
  } catch { /* 书都没了，就算了 */ }
}

// ---------- 阅读 ----------
const CUT = { stop: '你让它停在这儿的。', slow: '接口半天没有字过来，停在这儿了。', net: '网断了，停在这儿了。', length: '接口说写到长度上限了，停在这儿了。', gone: '写到一半酒馆被关掉了，停在这儿了。' };
const line = (t) => { // 一段：粗体、斜体认一下，分隔线换成一颗星
  if (/^(?:[-*＊_=~～·•]\s*){3,}$|^＊$/.test(t)) return el('p', { class: 'sep', text: '＊' });
  const bits = t.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/).filter(Boolean);
  return el('p', {}, bits.map((x) => (/^\*\*/.test(x) ? el('b', { text: x.slice(2, -2) }) : /^\*[^*]/.test(x) && /\*$/.test(x) ? el('em', { text: x.slice(1, -1) }) : x)));
};
function pour(box, text) { // 往后接着长：前面没变的段落不重画，选着的字、看着的地方都不动
  const ps = String(text || '').split(/\n+/).map((t) => t.trim()).filter(Boolean);
  ps.forEach((t, i) => {
    const had = box.children[i];
    if (had?.src === t) return;
    const p = line(t);
    p.src = t;
    if (had) had.replaceWith(p); else box.append(p);
  });
  while (box.children.length > ps.length) box.lastChild.remove();
}
// 一路上的广播：小狗还在想的时候，折叠栏上一句一句滚着播。头一句总是出发，后面打乱了轮着来，一圈里不重样。能在工位里改
const RADIO = `正在进行位面迁跃…
时空隧道中，小狗紧紧叼住人类的衣袖…
小狗正在偷吃人类的零食…
小狗在核对坐标，爪子按错了一位…
前方有流星，小狗想追，忍住了…
小狗把耳朵贴在墙上，听那边的回响…
正在给人类办理临时入境…
入境处的小猫说，再等一会儿…
小狗在翻位面手册，口水滴在了第三页…
小狗替人类系好安全带，系成了蝴蝶结…
正在跟那边的{{char}}打招呼…
小狗闻了闻{{char}}的袖口，记住了…
小狗在数{{char}}看了{{user}}几眼…
时差有点大，小狗打了个哈欠…
小狗把人类的鞋叼来了，两只都是左脚…
隧道里好黑，小狗贴紧了人类（不怕）…
小狗在削铅笔，削得只剩一小截…
小狗咬着笔杆，在想第一句话…
第一句话写好了，被小狗坐皱了…
小狗在给这个世界的月亮调亮度…
正在铺路，铺到一半去追蝴蝶了…
小狗把道具搬错了地方，正在搬回来…
小狗在给配角们点名，少了一个…
小狗偷看了结局，赶紧捂住嘴…
小狗说什么也不肯剧透…
小狗在考虑今天要不要下雨…
小狗把门虚掩着，等人类来推…
灯光就位，小狗就位，人类再坐一会儿…
小狗在隧道口等人，尾巴摇成了螺旋桨…
实习观测员写错了日期，正在涂改…
小狗把回响装进瓶子，贴好了标签…
小狗替人类尝了一口那边的点心，没事…
两个{{char}}差点撞上，小狗拉开了一个…
小狗在劝那边的{{char}}早点出场…
小狗把{{user}}的名字写在爪心，怕走散…
信号不太好，小狗举高了爪子…
小狗在跟时间商量，能不能走慢一点…
跃迁途中请勿投喂小狗（人类可以）…
小狗忽然竖起耳朵，它听见了什么…
快到了快到了，小狗已经看见灯了…`;
const radioOf = () => { const l = String(conf().radio || '').split(/\n+/).map((t) => t.trim()).filter(Boolean); return l.length ? l : RADIO.split('\n'); };
const radio = { list: [], at: 0, id: '' };
function radioAt(id, p, turn) { // 这一趟播到哪句；换一趟从头来
  if (radio.id !== id || !radio.list.length) { const l = radioOf(); Object.assign(radio, { id, at: 0, list: [l[0], ...pickN(l.slice(1), l.length)] }); }
  if (turn) { radio.at++; if (radio.at >= radio.list.length) { const last = radio.list.at(-1); radio.at = 0; radio.list = pickN(radio.list, radio.list.length); if (radio.list.length > 1 && radio.list[0] === last) radio.list.push(radio.list.shift()); } }
  return named(radio.list[radio.at], p);
}
// 「小狗动笔前想的」：平时折着，点开看；还在想的时候点开，字一行行往外冒，栏上滚着播一路上的事。写完了没有思考的就不摆
function mullBar(id, p, again) {
  const n = el('small');
  const name = el('b', {}, el('span'));
  const none = el('p', { class: 'xg-tip near', text: '它想的内容，接口没有给出来，等它想完就开始写。' });
  const skip = el('p', { class: 'xg-tip near' });
  const bd = el('div', { class: 'bd' });
  const parts = [['mull', '照写作预设想的'], ['mind', '接口自己给的思考']].map(([k, t]) => { const tx = el('div', { class: 'tx' }); return { k, tx, box: el('div', { hidden: true }, [el('small', { text: t }), tx]) }; });
  const flip = () => { ui.mull[id] = !ui.mull[id]; draw(); again?.(); };
  const node = el('div', { class: 'xg-mull', hidden: true }, [
    el('div', { class: 'hd', role: 'button', onclick: flip }, [px() ? el('i', { class: 'xg-paw', svg: PX.paw }) : dog(), name, n, el('i', { class: 'arr', svg: DOWN })]), bd,
  ]);
  // 换一句：旧的往上走，新的从底下上来
  const roll = (t) => {
    const was = name.lastChild;
    if (was.textContent === t) return;
    const now = el('span', { text: t });
    if (!was.textContent || calm() || !node.isConnected) return void name.replaceChildren(now);
    name.replaceChildren(was, now);
    const o = { duration: 320, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'both' };
    was.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-90%)', opacity: 0 }], o).onfinish = () => was.remove();
    now.animate([{ transform: 'translateY(90%)', opacity: 0 }, { transform: 'none', opacity: 1 }], o);
  };
  let tm = 0;
  const play = (on) => {
    if (!on) { clearInterval(tm); tm = 0; return; }
    tm ||= setInterval(() => { if (!node.isConnected) return void play(false); if (!document.hidden) roll(radioAt(v.t0 || id, p, true)); }, 3800);
  };
  bd.append(none, skip, ...parts.map((p) => p.box), el('u', { role: 'button', text: '收起来', onclick: () => { flip(); const sc = node.closest('.xg-scroll'); const d = sc ? node.getBoundingClientRect().top - sc.getBoundingClientRect().top : 0; if (d < 0) sc.scrollTop += d - 8; } }));
  let v = {};
  const draw = () => {
    const open = !!ui.mull[id];
    const busy = v.state === 'think'; // 正在想：栏一直在，不管接口给不给看
    const lazy = !busy && !!v.skip && !String(v.mull || '').trim(); // 写作预设里叫它先想，它没照写
    node.hidden = !mullN(v) && !busy && !lazy;
    node.classList.toggle('open', open);
    node.classList.toggle('busy', busy);
    play(busy);
    roll(busy ? radioAt(v.t0 || id, p) : lazy ? '这一章没照写作预设先想' : '小狗动笔前想的');
    n.textContent = busy || !mullN(v) ? '' : `${mullN(v)} 字`;
    none.hidden = !!mullN(v) || !busy;
    skip.hidden = !lazy;
    if (lazy) skip.textContent = `写作预设里的思考步骤，它这一章跳过去了。${skipTip()}`;
    bd.hidden = !open;
    if (!open) return;
    const both = parts.every((p) => String(v[p.k] || '').trim());
    for (const p of parts) { const t = String(v[p.k] || '').trim(); p.box.hidden = !t; p.box.firstChild.hidden = !both; if (t) pour(p.tx, t); }
  };
  return { node, put: (x) => { v = x || {}; draw(); } };
}
function readPage(b, x) {
  const box = el('div', { class: 'xg-scroll xg-read', 'data-fz': conf().fz }, el('p', { class: 'xg-tip', text: '小狗在翻书……' }));
  const bar = el('div', { class: 'xg-now', hidden: true });
  b.append(box, bar);
  b.book = x.id;
  let book;
  let text;
  let h;
  let wait;
  let mull;
  const here = () => Math.max(0, Math.min(x.read?.c ?? 0, book.chapters.length - 1));
  const turn = (c) => { x.read = { c, y: 0 }; keep(); paint(); box.scrollTop = 0; };
  const mine = () => (writingOn(x) ? job : null);
  const live = () => {
    const j = mine();
    if (!book || !j) return;
    if (book.chapters[here()] === j.ch && text) {
      pour(text, seam(j.from, j.text));
      if (j.title && h.textContent !== j.title) h.textContent = j.title;
      mull.put(j);
      wait.hidden = !!(j.text || j.from || ui.mull[j.ch.id]);
      text.classList.toggle('done', j.state === 'memo');
    }
    bar.firstChild.lastChild.textContent = nowSay(j);
  };
  const paint = () => {
    const j = mine();
    const i = here();
    const ch = book.chapters[i];
    const f = fails.get(x.id);
    const oops = f && !j ? oopsCard(x, book, f) : null;
    bar.hidden = !j;
    if (j) {
      const same = ch === j.ch;
      bar.replaceChildren(el('b', {}, [dog(), el('span', { text: nowSay(j) })]), el('u', { role: 'button', text: same ? '停' : '去看看', onclick: () => (same ? j.ctrl.abort() : turn(j.no)) }));
    }
    if (!ch) return void box.replaceChildren(...[el('div', { class: 'xg-empty' }, [el('i', { class: 'xg-dog big', svg: DOG_BIG }), el('p', { text: '这本书还没动笔。' })]), oops, f ? null : el('div', { class: 'xg-go', role: 'button', onclick: () => write(x, book, { kind: 'first', view: book.setup.pick?.view }) }, [dog(), '小狗，动笔吧']), j ? null : toneRow(box, cardOf(book.world), book, leadOf(book), () => { saveBook(book, x); refresh(); }), ...(book.setup?.parts || []).filter(([t]) => t === '我这次就想看').map(([, t]) => part('这本书开头点的', t))].filter(Boolean));
    const writing = j?.ch === ch;
    const v = ch.vers[ch.on];
    const last = i === book.chapters.length - 1;
    const vers = last && !writing && ch.vers.length > 1;
    const flipVer = (d) => { ch.on += d; ui.redo = ''; saveBook(book, x); paint(); box.scrollTop = 0; };
    const arrows = () => [el('u', { class: `ar ${ch.on > 0 ? '' : 'off'}`, role: 'button', ariaLabel: '上一版', text: '‹', onclick: () => ch.on > 0 && flipVer(-1) }), el('span', { text: `${ch.on + 1} / ${ch.vers.length} 版` }), el('u', { class: `ar ${ch.on < ch.vers.length - 1 ? '' : 'off'}`, role: 'button', ariaLabel: '下一版', text: '›', onclick: () => ch.on < ch.vers.length - 1 && flipVer(1) })];
    h = el('h3', { text: (writing && !j.finish ? j.title : v?.title) || '' });
    text = el('div', { class: `txt ${writing ? 'live' : ''}` });
    pour(text, writing ? seam(j.from, j.text) : v?.text);
    mull = mullBar(ch.id, { char: book.cast?.on?.[0] || book.pair.char, user: book.pair.user }, () => { if (writing) live(); });
    mull.put(writing ? j : v);
    wait = el('div', { class: 'xg-empty', hidden: !writing || !!(j.text || j.from || ui.mull[ch.id]) }, [el('i', { class: 'xg-dog big nod', svg: DOG_BIG }), el('p', { text: '可以先去逛别的位面，写着的不会断。' })]);
    box.replaceChildren(...[
      el('div', { class: 'chn' }, [el('span', { text: `第 ${i + 1} 章${ch.kind === 'view' ? `，${ch.who}那边` : ''}${(writing ? j.tn : v?.tn) ? `，${writing ? j.tn : v.tn}` : ''}` }), vers ? el('span', { class: 'ver' }, arrows()) : null]),
      h, mull.node, wait, text,
      ...(writing ? [] : [
        v?.cut ? el('div', { class: 'xg-cut' }, [el('p', { text: `${CUT[v.cut] || '停在这儿了。'}已经写了 ${Dog.count(v.text)} 字。` }), last && !j ? chip([dog(), '接着把这一章写完'], false, () => write(x, book, ch, { finish: true }), 'dash') : null])
          : el('div', { class: 'end' }, [el('span', { text: `— 本章完，${Dog.count(v?.text)} 字 —` }), last && !j && ch.min && Dog.count(v?.text) < ch.min * 0.9 ? el('div', {}, [`说好不少于 ${ch.min} 字，没写够。`, el('u', { role: 'button', text: '让小狗接着补', onclick: () => write(x, book, ch, { finish: true }) })]) : last && !j && ch.max && Dog.count(v?.text) > ch.max * 1.15 ? el('div', { text: `说好不超过 ${ch.max} 字，写多了。不合意就换一版。` }) : null]),
        ...(last ? [
          el('div', { class: 'xg-ver' }, [vers ? el('span', { class: 'ver' }, arrows()) : null, j ? null : el('u', { role: 'button', text: ui.redo === ch.id ? '不换了' : '换一版', onclick: () => { ui.redo = ui.redo === ch.id ? '' : ch.id; refresh(); } })]),
          ui.redo === ch.id && !j ? el('div', { class: 'xg-redo' }, [area(ui.note || '', '这一版想要什么？比如：慢一点，别这么早说破。空着就是照原样再写一次', (t) => { ui.note = t; }), el('div', { class: 'xg-rl' }, [toneOf(book.tone) || tonesOf(cardOf(book.world)).length ? el('small', { text: `文风：${toneOf(book.tone)?.name || '小狗自由发挥'}，下面能换` }) : null, el('span', { class: 'xg-btn', role: 'button', onclick: () => { const note = ui.note || ''; ui.redo = ''; ui.note = ''; write(x, book, ch, { again: true, note }); } }, [dog(), '换一版'])])]) : null,
          oops,
          j ? null : nextArea(x, book, ch, box, () => refresh()),
        ] : [el('div', { class: 'xg-go', role: 'button', onclick: () => turn(i + 1) }, `下一章${book.chapters[i + 1].vers[book.chapters[i + 1].on]?.title ? `　${book.chapters[i + 1].vers[book.chapters[i + 1].on].title}` : ''}`)]),
      ].flat()),
    ].filter(Boolean));
  };
  const refresh = () => { if (!book) return; const y = box.scrollTop; paint(); box.scrollTop = y; };
  b.refresh = refresh;
  b.live = live;
  b.top = () => { box.scrollTop = 0; };
  let tm;
  box.addEventListener('scroll', () => {
    if (!book?.chapters.length || !box.isConnected) return;
    const room = box.scrollHeight - box.clientHeight;
    x.read = { c: here(), y: room > 0 ? Math.min(1, box.scrollTop / room) : 0 };
    clearTimeout(tm); tm = setTimeout(keep, 900);
  }, { passive: true });
  bookOf(x).then((k) => {
    if (!box.isConnected) return;
    book = k;
    const y = x.read?.y || 0;
    paint(); live();
    box.scrollTop = y * (box.scrollHeight - box.clientHeight);
  }).catch((e) => { if (box.isConnected) box.replaceChildren(el('p', { class: 'xg-tip', text: `${e.message}。这本书的文件可能被挪走或删掉了。` }), dropBtn(x)); });
}
const part = (t, text) => el('div', { class: 'xg-part' }, [el('small', { text: `【${t}】` }), el('p', { text })]);
function oopsCard(x, book, f) { // 没写成：说人话，能再试，想看接口原话也有
  const raw = el('p', { class: 'raw', hidden: true, text: f.raw });
  return el('div', { class: 'xg-part xg-oops' }, [el('b', { text: '这一章没写成' }), el('p', { text: `${f.msg}。` }), raw, el('div', { class: 'xg-acts left' }, [
    el('u', { text: '再试一次', role: 'button', onclick: () => { const { vers, on, id, ...spec } = f.ch; write(x, book, f.fresh ? spec : f.ch, f.opt); } }),
    el('u', { text: '换个接口', role: 'button', onclick: () => go('接口', apisPage) }),
    f.raw ? el('u', { text: '接口原话', role: 'button', onclick: () => { raw.hidden = !raw.hidden; } }) : null,
    el('u', { text: '算了', role: 'button', onclick: () => { fails.delete(x.id); body.now?.refresh?.(); } }),
  ])]);
}
// 章末：往下写，或者换个视角再看这一章
function nextArea(x, book, ch, pane, again) {
  const p = leadOf(book);
  const card = cardOf(book.world);
  const pick = book.setup.pick || {};
  const N = (x.nx ||= { kind: 'next', want: [], say: '', view: pick.view || '', who: '' });
  fitView(N, p);
  const used = new Set([...(pick.want || []), ...book.chapters.flatMap((c) => c.wn || [])]);
  const left = wantsOf(card).filter((w) => !used.has(w.名));
  const act = (t, tap) => el('div', { class: 'xg-go', role: 'button', onclick: tap }, [dog(), t]);
  const begin = (spec) => { x.nx = { kind: 'next', want: [], say: '', view: N.view, who: '' }; ui.more[`nx:${x.id}`] = false; ui.openN = ''; ui.openT = ''; write(x, book, spec); };
  const tone = () => toneRow(pane, card, book, p, () => { saveBook(book, x); again(); }); // 接着这一本现在的文风，想换想取消都行；写好的章不动
  const out = [el('div', { class: 'xg-sp' }), capsule([['next', '往下写'], ['view', '换个视角']], N.kind, (k) => { N.kind = k; keep(); again(); })];
  if (N.kind === 'view') {
    const all = p.plain ? [p.char, p.user] : p.all;
    const other = N.who && !all.includes(N.who);
    const seen = ch.view === 'char' ? p.char : ch.view === 'user' ? p.user : /^@/.test(ch.view || '') ? ch.view.slice(1) : ''; // 这一章已经是谁的视角
    const who = N.who || (p.plain ? (ch.view === 'user' ? p.char : p.user) : [...all].reverse().find((n) => n !== seen) || all[0]);
    out.push(el('div', { class: 'xg-qh' }, [el('b', { text: '从谁那边，再看一遍这一章？' })]), el('div', { class: 'xg-chips' }, [
      ...all.map((n) => chip(n, who === n, () => { N.who = n; ui.whoOwn = false; keep(); again(); })),
      chip(other ? N.who : '✎ 别人', other || ui.whoOwn, () => { ui.whoOwn = !ui.whoOwn; again(); }, 'dash'),
    ]), ui.whoOwn ? addLine('写名字，比如：隔壁那位常来的茶客', (t) => { N.who = t.slice(0, 20); ui.whoOwn = false; keep(); again(); }) : null,
    area(N.say, '想看那边的什么？可以空着', (t) => { N.say = t; keep(); }),
    tone(), preRow(`nxp:${x.id}`, again), minBox(), act(`看看${who}那边`, () => begin({ kind: 'view', who, want: [], wn: [], say: N.say, view: '' })),
    el('p', { class: 'xg-tip', text: '说的是同一段时间里的事，原来那章不动，新的排在它后面。' }));
    return out.filter(Boolean);
  }
  const k = `nx:${x.id}`;
  const has = (w) => N.want.includes(w.名);
  const one = (w) => wantChip(w, p, has(w), () => { N.want = has(w) ? N.want.filter((t) => t !== w.名) : [...N.want, w.名]; keep(); again(); });
  const groups = groupsOf(card).map((g) => ({ ...g, 梗: g.梗.filter((w) => left.includes(w)) })).filter((g) => g.梗.length);
  const all = ui.more[k] || left.length <= 5;
  // 先摆四个：分了组的一组出一个，轮着来；剩下的收在「还有几个」里，点开跟情节页一样折着
  const turns = groups.flatMap((g, i) => g.梗.map((w, n) => ({ w, n, i }))).sort((a, b) => a.n - b.n || a.i - b.i).slice(0, 4).map((t) => t.w);
  const shown = all ? left : left.filter((w) => turns.includes(w) || has(w));
  const rows = ui.more[k] && left.length > 5 && groups.some((g) => g.组);
  out.push(el('div', { class: 'xg-qh' }, [el('b', { text: '下一章想看什么？' }), el('small', { text: left.length ? '点一个，或者写一句，也可以空着' : '写一句，也可以空着' })]), ...(rows ? wantRows(pane, 'openN', groups, p, one, has) : [el('div', { class: 'xg-chips' }, [
    ...shown.map(one),
    all ? null : chip(`还有 ${left.length - shown.length} 个`, false, () => { ui.more[k] = true; ui.openN = ''; again(); }, 'dash'),
  ])]), area(N.say, '自己写一句……', (t) => { N.say = t; keep(); }));
  out.push(tone(), viewRow(`nxv:${x.id}`, p, N, again), preRow(`nxp:${x.id}`, again), minBox());
  out.push(act('接着写', () => begin({ kind: 'next', wn: N.want, want: wantsOf(card).filter((w) => N.want.includes(w.名)).map((w) => wantSay(w, p)), say: N.say, view: N.view })));
  return out.filter(Boolean);
}

// ---------- 目录：一本书的里里外外 ----------
const lineTo = (t, v, tap, cls = '') => el('div', { class: `xg-ln ${cls}`, role: 'button', onclick: tap }, [el('b', { text: t }), el('span', { text: v || '' }), el('i', { svg: NEXT })]);
function waitBook(b, x, draw) {
  const box = el('div', {}, el('p', { class: 'xg-tip', text: '小狗在翻书……' }));
  b.append(box);
  bookOf(x).then((book) => { if (box.isConnected) { box.replaceChildren(); draw(box, book); } }).catch((e) => { if (box.isConnected) box.replaceChildren(el('p', { class: 'xg-tip', text: `${e.message}。` }), dropBtn(x)); });
}
const dropBtn = (x) => el('p', { class: 'xg-link' }, el('u', { class: 'warn', text: '删掉这本书', role: 'button', onclick: async () => {
  if (writingOn(x)) return void busy();
  if (!(await ask(`删掉《${x.title}》？`, ['这本书的设定和正文都会删掉，找不回来。别的书不受影响。']))) return;
  await Books.drop(x.path); loaded.delete(x.id); fails.delete(x.id);
  const s = conf(); s.shelf = s.shelf.filter((y) => y.id !== x.id); if (s.recent === x.id) s.recent = s.shelf[0]?.id || ''; keep();
  ui.tab = 'shelf'; stack = stack.slice(0, 1); show('pop'); say('success', '删掉了。');
} }));
function tocPage(b, x) {
  waitBook(b, x, (box, book) => {
    const again = () => { box.replaceChildren(); draw(); };
    const draw = () => {
      const l = book.chapters.filter((c) => c.vers.length);
      const words = l.reduce((n, c) => n + Dog.count(c.vers[c.on].text), 0);
      box.append(el('div', { class: 'xg-desk' }, [cover({ cat: catOf(x), title: x.title, size: 'desk', art: bookArt(x) }), el('div', {}, [el('b', { text: x.title }), el('p', { text: `${book.worldName}，${leadOf(book).all.join(leadOf(book).all.length > 2 ? '、' : ' × ')}\n${l.length} 章，${words} 字` }), el('u', { class: 'xg-re', role: 'button', text: '改书名', onclick: () => { ui.rename = !ui.rename; again(); } })])]));
      if (ui.rename) box.append(addLine('新的书名', (t) => { book.title = t.slice(0, 20); book.auto = false; x.title = book.title; ui.rename = false; saveBook(book, x); retitle(x); again(); }));
      box.append(el('div', { class: 'xg-lns' }, l.map((c, i) => lineTo(`第 ${i + 1} 章${c.vers[c.on].title ? `　${c.vers[c.on].title}` : ''}`, `${Dog.count(c.vers[c.on].text)} 字`, () => { x.read = { c: i, y: 0 }; keep(); back(); }, i === (x.read?.c ?? 0) ? 'at' : ''))));
      box.append(el('div', { class: 'xg-lns' }, [
        lineTo('这本书的设定', '', () => go('这本书的设定', (bb) => setupPage(bb, x))),
        lineTo('前情记录', l.some((c) => c.vers[c.on].memo) ? '' : '还没有', () => go('前情记录', (bb) => memoPage(bb, x))),
        lineTo('同一设定，再开一本', '', () => another(book)),
        l.length && !writingOn(x) ? lineTo('撕掉最后一章', '', async () => {
          if (!(await ask(`撕掉第 ${l.length} 章？`, ['这一章的每一版都会撕掉，找不回来。书会回到上一章，可以从那里重新往下写。']))) return;
          book.chapters.splice(book.chapters.indexOf(l.at(-1)), 1); fails.delete(x.id);
          x.read = { c: Math.max(0, l.length - 2), y: 0 }; saveBook(book, x); again(); say('success', '撕掉了。');
        }) : null,
      ]), dropBtn(x));
    };
    draw();
  });
}
function setupPage(b, x) {
  waitBook(b, x, (box, book) => box.append(el('p', { class: 'xg-tip', text: `${new Date(book.at).toLocaleDateString()} 开的书。下面这些开书时就定了，往后每一章都照它来。` }), ...(book.setup?.parts || []).filter(([t]) => t !== '写法').map(([t, text]) => part(t, text)), ...(toneOf(book.tone) ? [el('p', { class: 'xg-tip', text: `现在的文风：${toneOf(book.tone).name}。想换，每一章读完的地方都能换。` })] : [])));
}
// 小狗每写完一章记的笔记，下一章照着它接。能看能改；会剧透的那栏先盖着
function memoPage(b, x) {
  waitBook(b, x, (box, book) => {
    const draw = () => {
      const v = [...book.chapters].reverse().map((c) => c.vers[c.on]).find((t) => t?.memo);
      const act = (t, tap) => el('u', { text: t, role: 'button', onclick: () => { tap(); box.replaceChildren(); draw(); } });
      if (!v) return void box.append(el('p', { class: 'xg-tip', text: '小狗每写完一章会记一份笔记：定下的设定、发生过的事、谁知道什么、停在哪里。下一章照着它接，前后才对得上。写完第一章就有了。' }));
      if (ui.memo) return void box.append(area(v.memo, '', (t) => { v.memo = t; clearTimeout(ui.memoT); ui.memoT = setTimeout(() => saveBook(book, x), 900); }, 'rule'), el('p', { class: 'xg-tip near', text: '改完，下一章就照你改的来。' }), el('div', { class: 'xg-acts' }, act('好了', () => { ui.memo = false; })));
      const secs = v.memo.split(/\n(?=【)/).map((t) => { const m = /^【([^】]+)】\s*([\s\S]*)$/.exec(t.trim()); return m ? [m[1], m[2].trim()] : ['', t.trim()]; }).filter(([, t]) => t);
      box.append(el('p', { class: 'xg-tip', text: '小狗写完上一章记的，下一章照着它接。哪里记错了可以改。' }), ...secs.map(([t, text]) => {
        if (!/没揭晓|未揭晓|秘密/.test(t) || ui.spoil) return part(t || '记录', text);
        return el('div', { class: 'xg-part', role: 'button', onclick: () => { ui.spoil = true; box.replaceChildren(); draw(); } }, [el('small', { text: `【${t}】` }), el('p', { class: 'none', text: '会剧透，点开才看得到' })]);
      }), el('div', { class: 'xg-acts' }, act('改一改', () => { ui.memo = true; })));
    };
    ui.memo = false; ui.spoil = false;
    draw();
  });
}
async function another(book) { // 设定照旧摆好，改一两样再出发；旧书的情节、秘密都不带
  const card = cardOf(book.world);
  if (!card) return void say('info', `「${book.worldName}」先收起来重做了，等新的那张放进来再开。这一本不受影响，照样往下写。`);
  const now = conf().picks[card.编号];
  if (now && (Object.values(now.a || {}).some(filled) || now.want?.length || now.say) && !(await ask(`${card.名字}里有选到一半的设定`, ['换成这本书的设定？选到一半的那份会丢掉。']))) return;
  conf().picks[card.编号] = { ...structuredClone(book.setup.pick), tone: toneOf(book.tone)?.id || '', from: book.id };
  const p = pair();
  if (p.key === book.pair.key && (book.cast || conf().casts[p.key])) { // 还是这张卡：上回谁一起去的，照旧勾好
    const c = castNow(p);
    const k = book.cast || { on: [p.char], me: true, rest: 'dog' };
    conf().casts[p.key] = { name: p.char, list: [...new Set([...c.list, ...k.on, ...(k.off || [])])], on: [...k.on], me: k.me !== false, rest: k.rest };
  }
  keep();
  ui.tab = 'gate'; stack = stack.slice(0, 1);
  openWorld(card);
  say('info', '设定照旧摆好了，改一两样再出发。新书不带旧书的事。');
}

// ---------- 小狗的工位（设置） ----------
const readSay = () => { const r = conf().read; return ['卡、人设', r.lore ? '世界书' : '', r.chat === 'auto' ? '' : Number(r.chat) ? `正文 ${r.chat} 楼` : '', ...mems().filter((m) => memWay(m) === 'on').map((m) => m.name)].filter(Boolean).join('、'); };
function setPage(b) {
  const s = conf();
  b.append(el('div', { class: 'xg-lns first' }, [
    lineTo('接口', apiNow() ? apiName(apiNow()) : '还没填', () => go('接口', apisPage)),
    lineTo('写作预设', preName(), () => go('写作预设', presPage)),
    lineTo('读什么', readSay(), () => go('读什么', readSetPage)),
    lineTo('路上的广播', `${radioOf().length} 句`, () => go('路上的广播', radioPage)),
  ]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '样子' })), capsule([['pixel', '像素'], ['paper', '纸'], ['night', '夜'], ['tavern', '跟酒馆']], s.look, (k) => { s.look = k; keep(); redraw(); })]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '值班小狗' })), capsule(Object.entries(DOGS), dogNow(), (k) => { s.dog = k; keep(); redraw(); })]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '正文的字' })), capsule([['s', '小'], ['m', '中'], ['l', '大'], ['xl', '特大']], s.fz, (k) => { s.fz = k; keep(); redraw(); }), el('div', { class: 'xg-read xg-try', 'data-fz': s.fz }, el('p', { text: '字这么大，看着舒服就留着。' }))]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '开场' }), el('u', { class: 'eye', role: 'button', text: '放一遍', onclick: boot })]), capsule([['first', '开酒馆头一回'], ['each', '每次进门'], ['off', '不放']], s.boot, (k) => { s.boot = k; keep(); })]));
  b.append(el('p', { class: 'xg-tip', text: `万籁回响${Upd.ver ? ` ${Upd.ver}` : ''}。位面 ${worlds().length} 个；书架上 ${s.shelf.length} 本。世界卡、开场的词和小狗的画像：香菜大王 & g老师。` }));
}
// 接口：能存好几个，点一下就换。地址、密钥、模型只在这台设备的酒馆设置里
const blank = (a) => !['url', 'key', 'model', 'name'].some((k) => String(a[k] || '').trim());
const hostOf = (u) => { try { return new URL(Dog.endpoint(u)).host; } catch { return ''; } };
const same = (a, z) => ['url', 'key', 'model'].every((k) => String(a[k] || '').trim() === String(z[k] || '').trim());
function deskApis() { // 工作台里填过的：只看一眼有没有，点了「抄过来」才真的抄
  const a = ctx().extensionSettings?.xf_workbench?.ach || {};
  const out = [];
  for (const x of [...(Array.isArray(a.apis) ? a.apis : []), a.api, a.api2, a.api3, a.api4]) if (x?.url && x?.model && !out.some((y) => same(x, y))) out.push(x);
  return out;
}
function apisPage(b) {
  const s = conf();
  s.apis = s.apis.filter((a) => !blank(a));
  const add = () => { const a = { id: newId(), name: '', url: '', key: '', model: '', temp: '', max: '', wait: '', effort: 'auto' }; s.apis.push(a); go('加一个接口', (bb) => apiPage(bb, a)); };
  const more = deskApis().filter((x) => !s.apis.some((y) => same(x, y)));
  b.append(el('p', { class: 'xg-tip first', text: s.apis.length ? '小狗用选中的那个写字，点一下就换。' : '小狗写字要用一个接口：地址、密钥、模型。填在这里，只存在这台设备的酒馆设置里。' }));
  const now = apiNow();
  b.append(...s.apis.map((a) => el('div', { class: `xg-pick ${a === now ? 'on' : ''}`, role: 'button', onclick: () => { s.api = a.id; keep(); redraw(); } }, [el('i', { class: 'dot' }), el('p', {}, [el('b', { text: apiName(a) }), el('small', { text: [hostOf(a.url), a.name?.trim() ? a.model : ''].filter(Boolean).join('，') || '还没填完' })]), el('u', { text: '改', role: 'button', onclick: (e) => { e.stopPropagation(); go('改接口', (bb) => apiPage(bb, a)); } })])));
  b.append(el('div', { class: 'xg-two-l' }, [
    el('span', { class: 'xg-btn line', role: 'button', text: '＋ 加一个', onclick: add }),
    more.length ? el('span', { class: 'xg-btn line', role: 'button', text: `从工作台抄过来（${more.length} 个）`, onclick: () => { for (const x of more) s.apis.push({ id: newId(), name: String(x.name || ''), url: x.url, key: x.key || '', model: x.model, temp: '', max: x.max || '', wait: x.wait || '', effort: x.effort || 'auto' }); s.api ||= s.apis[0].id; keep(); redraw(); say('success', `抄过来 ${more.length} 个。`); } }) : null,
  ]));
}
function apiPage(b, a) {
  const s = conf();
  const put = (k) => (e) => { a[k] = e.target.value; s.api ||= a.id; keep(); };
  const field = (t, k, placeholder, attr = {}) => { const i = el('input', { class: 'xg-find', type: 'text', placeholder, value: a[k] || '', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, oninput: put(k), ...attr }); return [el('div', { class: 'xg-qh' }, el('b', { text: t })), i]; };
  const [kT, kI] = field('密钥', 'key', 'sk-……', { class: 'xg-find mask' });
  kT.append(el('u', { class: 'eye', role: 'button', text: '看一眼', onclick: (e) => { const hid = kI.classList.toggle('mask'); e.currentTarget.textContent = hid ? '看一眼' : '遮上'; } }));
  const list = el('div', { class: 'xg-chips' });
  const [mT, mI] = field('模型', 'model', '模型名');
  let all = [];
  const show1 = () => { const q = mI.value.trim().toLowerCase(); const l = all.filter((m) => m !== mI.value && (!q || all.includes(mI.value) || m.toLowerCase().includes(q))); list.replaceChildren(...l.slice(0, 40).map((m) => chip(m, false, () => { a.model = mI.value = m; keep(); show1(); offTip(); })), ...(l.length > 40 ? [el('small', { class: 'xg-qtip', text: `还有 ${l.length - 40} 个，在上面打几个字就能筛` })] : [])); };
  mI.addEventListener('input', show1);
  mT.append(el('u', { class: 'eye', role: 'button', text: '读取模型列表', onclick: async (e) => {
    const u = e.currentTarget; if (!a.url.trim()) return void say('info', '先填地址。');
    u.textContent = '在读……';
    try { all = await Dog.models(a, csrf); show1(); u.textContent = all.length ? `${all.length} 个，点一个` : '没有列表，手动填'; } catch (err) { u.textContent = '读取模型列表'; say('warning', err.message); }
  } }));
  const small = (t, k, placeholder, mode) => el('label', {}, [el('small', { text: t }), el('input', { class: 'xg-find', type: 'text', inputMode: mode, placeholder, value: a[k] ?? '', autocomplete: 'off', oninput: (e) => { a[k] = e.target.value.replace(/[^\d.]/g, ''); keep(); } })]);
  const knob = el('div', { class: 'xg-three' }, [small('温度', 'temp', '听接口的', 'decimal'), small('最大 token', 'max', '听接口的', 'numeric'), small('超时（秒）', 'wait', '480', 'numeric')]);
  const out = el('p', { class: 'xg-tip near' });
  // 思考强度：关不掉的那几家不摆「关」，省得选了白选
  const off = el('p', { class: 'xg-tip near' });
  const deep = el('div', {});
  let can = null;
  const offTip = () => {
    const now = Dog.canOff(a);
    if (now !== can) { can = now; deep.replaceChildren(capsule(Dog.EFFORT.filter(([k]) => now || k !== 'off'), !now && a.effort === 'off' ? 'low' : a.effort || 'auto', (k) => { a.effort = k; keep(); offTip(); })); }
    off.hidden = now && a.effort !== 'off'; off.textContent = off.hidden ? '' : shutTip(a);
  };
  offTip();
  mI.addEventListener('input', offTip);
  b.append(...field('地址', 'url', '比如 https://api.deepseek.com/v1', { inputMode: 'url' }), kT, kI, mT, mI, list, ...field('叫什么', 'name', '不起也行，就叫模型名'), knob,
    el('div', { class: 'xg-qh' }, el('b', { text: '思考强度' })), deep, off,
    el('p', { class: 'xg-tip near', text: '空着和 auto 都是听接口自己的。最大 token 连它想的那部分也算在内，要填就填大一点。超时说的是多久没有新字过来，一直在出字就不会断。' }),
    el('div', { class: 'xg-go', role: 'button', onclick: async (e) => {
      const u = e.currentTarget; if (u.classList.contains('busy')) return;
      if (!a.url.trim() || !a.model.trim()) return void (out.textContent = '地址和模型都要填。');
      u.classList.add('busy'); out.textContent = '在敲门……';
      try { const r = await Dog.test(a, csrf); if (r.shut) { a.shut = r.shut; keep(); offTip(); } out.textContent = r.text ? `通了，用了 ${r.sec} 秒。` : `通了，用了 ${r.sec} 秒，不过它一个字没回。换个模型更稳当。`; } catch (err) { out.textContent = `${err.message}${err.raw ? `\n接口原话：${err.raw}` : ''}`; }
      u.classList.remove('busy');
    } }, '试一下通不通'), out,
    el('p', { class: 'xg-link' }, el('u', { class: 'warn', text: '删掉这个接口', role: 'button', onclick: async () => { if (!blank(a) && !(await ask(`删掉「${apiName(a)}」？`, ['只是从这里删掉，那边的账号不受影响。']))) return; s.apis = s.apis.filter((x) => x !== a); if (s.api === a.id) s.api = s.apis[0]?.id || ''; keep(); back(); } })));
}
// 写作预设：读者自己的，可以没有。自己的正文单独存成文件，设置里只留名字
const bodies = new Map();
async function preBody(id) {
  if (!bodies.has(id)) { const r = conf().pres.find((x) => x.id === id); bodies.set(id, await Books.get(r.path)); }
  return bodies.get(id);
}
let preT;
function savePre(id) { // 改着改着就存，不用点保存
  const r = conf().pres.find((x) => x.id === id); const body1 = bodies.get(id);
  r.name = body1.名字; r.n = body1.条目.filter(penOn).length; keep();
  clearTimeout(preT); preT = setTimeout(() => Books.save(`wanlai-pre-${id}.json`, body1).catch((e) => say('error', `预设没存上：${e.message}`)), 500);
}
async function addPre(name, items, extra = {}) {
  const id = newId();
  const names = new Set(conf().pres.map((x) => x.name));
  let n = (name || '我的预设').trim().slice(0, 40); for (let i = 2; names.has(n); i++) n = `${(name || '我的预设').trim().slice(0, 36)} ${i}`;
  const body1 = { 格式: '小狗的写作预设 1', 名字: n, 作者: extra.作者 || '', 条目: items, 任务: extra.任务 || {}, 交稿: extra.交稿 || '' };
  const path = await Books.save(`wanlai-pre-${id}.json`, body1);
  bodies.set(id, body1);
  const s = conf(); s.pres.push({ id, path, name: n, n: items.filter(penOn).length }); s.pre = id; keep();
  return id;
}
// 传进来的：有同名的先问，换成新的（位置和选中都不变），还是两份都留
async function takePre(name, got) {
  const old = conf().pres.find((x) => x.name === String(name || '').trim().slice(0, 40));
  if (!old || !(await ask(`已经有一份叫「${old.name}」的了`, ['换成刚传的这份？原来那份会被盖掉。', '点取消就两份都留着，新的那份名字后面加个数。']))) return addPre(name, got.条目, got);
  bodies.set(old.id, { 格式: '小狗的写作预设 1', 名字: old.name, 作者: got.作者 || '', 条目: got.条目, 任务: got.任务 || {}, 交稿: got.交稿 || '' });
  savePre(old.id); conf().pre = old.id; keep();
  return old.id;
}
const preName = () => conf().pres.find((x) => x.id === conf().pre)?.name || '不用预设';
// 带路之前、每一章末尾都有的一行：现在用哪份预设，点开就换。一份都没传过就不摆
const preRow = (key, again) => (conf().pres.length ? foldRow(key, '用哪份写作预设？', { text: preName(), again }, () => el('div', { class: 'xg-chips' }, [['', '不用预设'], ...conf().pres.map((x) => [x.id, x.name])].map(([id, t]) => chip(t, (conf().pres.some((x) => x.id === conf().pre) ? conf().pre : '') === id, () => { conf().pre = id; ui.more[key] = false; keep(); again(); })))) : null);
async function style(who, own) { // 这一趟用哪份写作预设；没选就什么都不加。own：这本是不是原世界番外，预设里有的条目只在一种书里念
  const s = conf();
  if (!s.pre || !s.pres.some((x) => x.id === s.pre)) return null;
  try {
    const p = await preBody(s.pre);
    const spell = (t) => (String(t || '').trim() ? Dog.press([{ t, on: true }], who) : '');
    return { ...Dog.sortOut(p.条目, who, conf().tag, own), task: Object.fromEntries(Object.entries(p.任务 || {}).map(([k, t]) => [k, spell(t)])), end: spell(p.交稿) };
  } catch (e) { say('warning', `你那份预设没读出来（${e.message}），这一章先不带预设。`); return null; }
}
// 路上的广播：小狗想的时候滚着播的那些话，一行一句
function radioPage(b) {
  const s = conf();
  const n = el('p', { class: 'xg-tip near' });
  const say2 = () => { n.textContent = `一共 ${radioOf().length} 句。头一句总是最先播，后面的打乱了轮着来。{{char}}、{{user}} 会换成名字；一句十八个字以内，栏上放得下。`; };
  const t = area(s.radio.trim() ? s.radio : RADIO, '一行一句，空着就用原来的', (v) => { s.radio = v.trim() && v.trim() !== RADIO ? v.slice(0, 6000) : ''; radio.id = ''; keep(); say2(); }, 'rule');
  b.append(el('p', { class: 'xg-tip first', text: '小狗动笔前要想一会儿，这些话就在折叠栏上一句一句滚着播。想加什么写什么。' }), t, n, el('p', { class: 'xg-link' }, el('u', { text: '用回原来的', role: 'button', onclick: async () => { if (s.radio && !(await ask('用回原来的那些？', ['你改过的、加的都会换掉。']))) return; s.radio = ''; radio.id = ''; keep(); redraw(); } })));
  say2();
}
function presPage(b) {
  const s = conf();
  const pick = (id, name, note, act, tap) => el('div', { class: `xg-pick ${(s.pre || '') === id ? 'on' : ''}`, role: 'button', onclick: () => { s.pre = id; keep(); redraw(); } }, [el('i', { class: 'dot' }), el('p', {}, [el('b', { text: name }), el('small', { text: note })]), el('u', { text: act, role: 'button', onclick: (e) => { e.stopPropagation(); tap(); } })]);
  b.append(...[el('p', { class: 'xg-tip first', text: s.pres.length ? '小狗照选中的那份写。换了预设，从下一章开始算，写好的不动。' : '传一份写作预设，小狗就照它写。传过的都存在这儿，点一下就换。' }),
    pick('', '不用预设', '只告诉小狗要干什么，怎么写由它自己来', '看看', () => go('不用预设', penPage)),
    ...s.pres.map((x) => pick(x.id, x.name, `${x.n} 条开着`, '改', () => go('改预设', (bb) => prePage(bb, x.id))))].filter(Boolean));
  const file = el('input', { type: 'file', multiple: true, accept: '.json,.txt,.md,application/json,text/plain,text/markdown', hidden: true, onchange: async () => {
    const fs = [...(file.files || [])];
    const was = s.pre;
    const ids = [];
    let last = null;
    for (const f of fs) {
      try {
        const name = f.name.replace(/\.[^.]+$/, '');
        const got = Dog.openPreset(await f.text(), name);
        ids.push(await takePre(got.名字 || name, got)); last = got;
      } catch (e) { say('warning', fs.length > 1 ? `${f.name}：${e.message}` : e.message); }
    }
    file.value = '';
    if (ids.length === 1 && fs.length === 1) { arrived(last.条目); return void go('改预设', (bb) => prePage(bb, ids[0])); }
    if (!ids.length) return;
    s.pre = s.pres.some((x) => x.id === was) ? was : ids[0]; keep(); redraw(); // 一次传好几份：原来用着哪份还用哪份
    say('success', `传进来 ${ids.length} 份，点一下就换。`);
  } });
  b.append(el('div', { class: 'xg-two-l' }, [
    el('span', { class: 'xg-btn line', role: 'button', text: '从酒馆里挑', onclick: () => go('从酒馆里挑', tavernPres) }),
    el('span', { class: 'xg-btn line', role: 'button', text: '导入文件', onclick: () => file.click() }),
    el('span', { class: 'xg-btn line', role: 'button', text: '粘贴', onclick: () => go('粘贴一份预设', pastePage) }),
  ]), file);
  // 思考过程：写作预设里让它包在哪个标签里，这里就填哪个
  const told = el('p', { class: 'xg-tip near' });
  const look = async () => { const p = await style(pair()); if (!told.isConnected) return; const t = Dog.mullTag(p, s.tag); told.textContent = t ? `正在用的这份预设里写着 <${t}>：每一章先想再写，想的那段折在章名底下。${p.think ? '讲怎么想的条目自动放在最后念，挨着动笔的地方。' : ''}` : '写作预设里让小狗先想再写的，叫它把思考过程包在这个标签里，就会折在章名底下。正在用的这份还没提到它。'; };
  const inp = el('input', { class: 'xg-find', type: 'text', value: s.tag, placeholder: Dog.TAG, spellcheck: false, autocapitalize: 'off', oninput: () => { s.tag = inp.value.trim(); keep(); look(); } });
  b.append(el('div', { class: 'xg-qh' }, el('b', { text: '思考过程包在哪个标签里' })), inp, told);
  // 思维链锁：预设里提到了标签才放，两头各放一次
  const lockBox = el('div', { class: 'xg-bolt' });
  const k = s.lock;
  const drawLock = () => lockBox.replaceChildren(itemRow('lock', '思维链锁', k.on === false ? '不放' : `开头和动笔前各放一次${String(k.text || '').trim() ? '，改过' : ''}`, drawLock, {
    sw: { on: k.on !== false, tap: () => { k.on = k.on === false; keep(); } },
    body: () => penBody('lock', { name: '思维链锁', text: String(k.text || '').trim() || Dog.LOCK, put: (v) => { k.text = v.trim() === Dog.LOCK ? '' : v; keep(); }, lead: [el('p', { class: 'xg-tip near', text: `叫模型别自己先想，要想的都写进标签里。预设里提到了标签才放；里头的 <story-record> 会换成上面填的那个。` })],
      ...(String(k.text || '').trim() ? { drop: () => { k.text = ''; keep(); }, dropAs: ['换回原来那段', '换回原来那段？', ['你改过的这段就没有了。']] } : {}) }, drawLock),
  }));
  ui.item = ''; ui.itemEdit = '';
  drawLock();
  b.append(lockBox);
  setTimeout(look, 0);
}
const isHole = (x) => x.slot !== undefined; // 占位条目：自己没有内容，只说哪块资料摆在这儿
const penOn = (x) => x.on && !isHole(x);
const arrived = (items) => { const n = items.filter((x) => x.off).length; const holes = items.filter((x) => isHole(x) && x.slot).length; say('success', `进来 ${items.filter((x) => !isHole(x)).length} 条，${items.filter(penOn).length} 条开着。${holes ? `带着 ${holes} 个占位，资料照它排的位置念。` : ''}${n ? `有 ${n} 条是管输出格式、状态栏这些的，会跟交稿的样子打架，先替你关了。` : ''}`); };
function tavernPres(b) { // 酒馆里现成的预设：抄一份过来，酒馆那份不动
  const pm = ctx().getPresetManager?.('openai');
  const names = pm?.getAllPresets?.() || [];
  if (!names.length) return void b.append(el('p', { class: 'xg-tip first', text: '没读到酒馆里的预设。可以回去用「导入文件」。' }));
  const nowP = pm.getSelectedPresetName?.();
  b.append(el('p', { class: 'xg-tip first', text: '点一个就抄一份过来。只拿里面写着的字，温度、模型、正则、脚本都不带；酒馆那份不动。' }), el('div', { class: 'xg-lns' }, names.map((n) => lineTo(n, n === nowP ? '正在用' : '', async () => {
    try { const got = Dog.readPreset(pm.getCompletionPresetByName(n), n); const id = await takePre(n, { 条目: got.items }); arrived(got.items); stack.pop(); go('改预设', (bb) => prePage(bb, id)); } catch (e) { say('warning', e.message); }
  }))));
}
function pastePage(b) {
  let name = ''; let text = '';
  b.append(el('div', { class: 'xg-qh' }, el('b', { text: '叫什么' })), el('input', { class: 'xg-find', type: 'text', placeholder: '我的预设', oninput: (e) => { name = e.target.value; } }), el('div', { class: 'xg-qh' }, el('b', { text: '写法' })), area('', '整段贴进来。普通文字、g老师照模板写的、酒馆预设，都认', (v) => { text = v; }, 'rule'),
    el('div', { class: 'xg-go', role: 'button', onclick: async () => { if (!text.trim()) return void say('info', '框里还是空的。'); try { const got = Dog.openPreset(text); await takePre(name.trim() || got.名字, got); back(); if (got.条目.length > 1) arrived(got.条目); else say('success', '存好了，小狗下一章就照它写。'); } catch (e) { say('warning', e.message); } } }, '存下来'));
}
function penPage(b) {
  b.append(el('p', { class: 'xg-tip first', text: '不管用不用预设，小狗每次都知道这些：这一本的设定、两个人的资料、前情记录、这次想看什么、不少于多少字、稿子怎么交。按了哪个按钮，就多告诉它一句要干什么：' }), ...Object.entries(Dog.TASK).map(([k, t]) => part(k, t)), el('p', { class: 'xg-tip', text: '想让它写成什么味道，就传一份写作预设。' }));
}
// 一条：左边胶囊开关，点名字摊开看内容，跟工作台的条目一样。sw = { on, tap }，没有就是一直带着的；body() 给摊开以后的东西，没有就摊不开
function itemRow(key, name, note, draw, { sw, lead, body: inside }) {
  const on = ui.item === key && !!inside;
  const flip = () => { // 原来开着的那条合起来，点的这条摊开，两边一起滑；点的这一行留在手底下，摊开的要整个露出来
    const box = body.now;
    const row = (k) => box.querySelector(`[data-i="${CSS.escape(k)}"]`);
    const top = () => row(key)?.getBoundingClientRect().top || 0;
    const y0 = top();
    const was = ui.item;
    const ghost = row(was)?.querySelector('.bd')?.cloneNode(true);
    const h0 = row(was)?.querySelector('.bd')?.offsetHeight || 0;
    ui.item = was === key ? '' : key; ui.itemEdit = '';
    draw();
    const now = row(key);
    const bd = now?.querySelector('.bd');
    const t = box.getBoundingClientRect().top;
    const y1 = bd ? Math.min(y0, Math.max(t + 6, t + box.clientHeight - now.offsetHeight - 10)) : y0;
    if (calm() || !now) return void (box.scrollTop += top() - y1);
    const slide = (n, a, z) => n.animate([{ height: `${a}px`, opacity: a ? 1 : 0 }, { height: `${z}px`, opacity: z ? 1 : 0 }], { duration: 200, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'both' });
    if (ghost && row(was)) { row(was).append(ghost); slide(ghost, h0, 0).onfinish = () => ghost.remove(); }
    if (bd) { const a = slide(bd, 0, bd.offsetHeight); a.onfinish = () => a.cancel(); }
    let s0;
    const hold = (at) => { s0 ??= at; const p = Math.min(1, (at - s0) / 215); if (!now.isConnected) return; box.scrollTop += top() - (y0 + (y1 - y0) * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(hold); };
    requestAnimationFrame(hold);
  };
  return el('div', { class: `xg-item ${sw && !sw.on ? 'off' : ''} ${on ? 'open' : ''}`, 'data-i': key }, [
    el('div', { class: 'hd' }, [
      sw ? el('i', { class: `sw ${sw.on ? 'on' : ''}`, role: 'switch', ariaLabel: name, ariaChecked: String(!!sw.on), onclick: () => { sw.tap(); draw(); } }) : lead || null,
      el('p', inside ? { role: 'button', ariaExpanded: String(on), onclick: flip } : {}, [el('b', { text: name }), el('small', { text: note }), inside ? el('i', { class: 'arr', svg: DOWN }) : null]),
    ]),
    on ? el('div', { class: 'bd' }, inside()) : null,
  ]);
}
// 能改的一条：先是看，点「改一改」才变成框。x = { name, text, put, rename?, drop? }
function penBody(key, x, draw) {
  const act = (t, tap) => el('u', { text: t, role: 'button', onclick: () => { tap(); draw(); } });
  if (ui.itemEdit !== key) return [...(x.lead || []), el('p', { class: `xg-full ${x.text.trim() ? '' : 'none'}`, text: x.text.trim() || '还空着' }), el('div', { class: 'xg-acts' }, [...(x.more || []), act('改一改', () => { ui.itemEdit = key; })])];
  return [x.rename ? el('input', { class: 'xg-find', type: 'text', value: x.name, placeholder: '这一条叫什么', oninput: (e) => x.rename(e.target.value) }) : null, area(x.text, x.hint || '这一条写什么', x.put, 'rule'),
    el('div', { class: 'xg-acts' }, [x.drop ? el('u', { text: x.dropAs?.[0] || '删掉这条', role: 'button', onclick: async () => { if (await ask(...(x.dropAs ? x.dropAs.slice(1) : [`删掉「${x.name}」这一条？`, ['只删这份预设里的，找不回来。']]))) { x.drop(); ui.item = ''; ui.itemEdit = ''; draw(); } } }) : null, act('好了', () => { ui.itemEdit = ''; })])];
}
const taskRow = (k) => (k === '交稿' ? '交稿前提醒' : `按了「${k}」时`);
function prePage(b, id) {
  const box = el('div', {}, el('p', { class: 'xg-tip', text: '在翻……' }));
  b.append(box);
  ui.item = ''; ui.itemEdit = ''; ui.addHole = false;
  preBody(id).then((p) => {
    if (!box.isConnected) return;
    const draw = () => {
      const on = p.条目.filter(penOn);
      const where = new Map(Dog.places(p.条目.map((x) => ({ ...x, on: true, src: x })), pair(), conf().tag).map((r) => [r.x.src, r.at])); // 关着的也先算好，开起来就知道放哪儿
      const placed = new Set(p.条目.filter((x) => x.on).map((x) => x.slot || x.of).filter(Boolean)); // 这份预设自己摆了位置的几块资料
      const laid = placed.size > 0;
      const rest = Dog.SLOTS.filter((k) => k !== '文风' && !placed.has(k));
      const from = p.条目.findIndex((x) => x.on && (x.slot || x.of)); // 从这一条起，预设跟资料穿插着念；它前面的还是念在开头
      const put = (x, i) => (x.of ? [el('p', { class: 'xg-tip near', text: `跟着「${x.of}」：紧挨着那一块念；那一块空着的时候，这一条也不念。` })]
        : [capsule([['', '自动'], ['head', '开头念'], ['tail', '最后念']], x.at || '', (k) => { if (k) x.at = k; else delete x.at; savePre(id); draw(); }),
          el('p', { class: 'xg-tip near', text: { think: '讲的是动笔前怎么想，放在最后念，挨着动笔的地方。', tail: '放在最后念，挨着动笔的地方，它记得最牢。', head: laid && i > from ? (x.at ? '提到最前面，在所有资料前头念。' : '照它在预设里的位置念：前后挨着哪块资料，就跟哪块资料一起。') : laid ? '排在头一个占位前面，念在开头，在所有资料前头。' : x.at ? '跟别的条目一起，念在开头。' : '跟别的条目一起，念在开头。想让它特别听这一条，就放最后。' }[where.get(x) || 'head'] })]);
      const only = (x) => (x.only === 'own' ? '只在原世界番外里念。' : x.only === 'away' ? '原世界番外里不念，别的位面都念。' : '');
      const move = (i, d) => { const k = i + d; [p.条目[i], p.条目[k]] = [p.条目[k], p.条目[i]]; ui.item = `${id}:${k}`; savePre(id); };
      const shift = (i) => [i > 0 ? el('u', { text: '上移', role: 'button', onclick: () => { move(i, -1); draw(); } }) : null, i < p.条目.length - 1 ? el('u', { text: '下移', role: 'button', onclick: () => { move(i, 1); draw(); } }) : null];
      const hole = (x, i) => itemRow(`${id}:${i}`, x.slot ? `〔${x.slot}〕` : x.n, x.slot ? '占位' : '占位，小狗不认识', draw, { // 占位条目：能关、能挪、能拿掉，没有内容可改
        sw: { on: x.on, tap: () => { x.on = !x.on; savePre(id); } },
        body: () => [el('p', { class: 'xg-tip near', text: x.slot ? `占位条目，自己没有内容：小狗把「${x.slot}」摆在预设的这个位置，装的是${Dog.SLOT_SAY[x.slot]}。${only(x)}` : `小狗不认识这个占位，会跳过它。认得的有：${Dog.SLOTS.join('、')}。` }),
          el('div', { class: 'xg-acts' }, [...shift(i), el('u', { text: '拿掉', role: 'button', onclick: () => { p.条目.splice(i, 1); ui.item = ''; savePre(id); draw(); } })])],
      });
      const free = Dog.SLOTS.filter((k) => !p.条目.some((x) => x.slot === k));
      box.replaceChildren(
        el('input', { class: 'xg-find', type: 'text', value: p.名字, placeholder: '叫什么', oninput: (e) => { p.名字 = e.target.value || '我的预设'; savePre(id); } }),
        el('p', { class: 'xg-tip near', text: [p.作者 ? `作者：${p.作者}` : '', `开着 ${on.length} / ${p.条目.filter((x) => !isHole(x)).length} 条，${Dog.count(on.map((x) => x.t).join(''))} 字`, laid ? `这份预设自己排了资料的位置：占位摆在哪儿，那块资料就念在哪儿。${rest.length ? `没摆的（${rest.join('、')}）照原来的先后接在后面。` : ''}动笔前的思考和交稿的样子一直在最后。` : ''].filter(Boolean).join('\n') }),
        ...p.条目.map((x, i) => (isHole(x) ? hole(x, i) : itemRow(`${id}:${i}`, x.n || '条目', `${Dog.count(x.t)} 字${x.off && !x.on ? '，会打乱交稿，替你关了' : x.only === 'own' ? '，只在原世界番外' : x.only === 'away' ? '，只在别的位面' : x.of ? `，跟着${x.of}` : ['think', 'tail'].includes(where.get(x)) ? '，最后念' : ''}`, draw, {
          sw: { on: x.on, tap: () => { x.on = !x.on; savePre(id); } },
          body: () => penBody(`${id}:${i}`, { lead: [...put(x, i), only(x) ? el('p', { class: 'xg-tip near', text: only(x) }) : null].filter(Boolean), more: shift(i), name: x.n || '条目', text: x.t, put: (v) => { x.t = v; savePre(id); }, rename: (v) => { x.n = v; savePre(id); }, drop: () => { p.条目.splice(i, 1); savePre(id); } }, draw),
        }))),
        el('p', { class: 'xg-link two' }, [el('u', { text: '＋ 加一条', role: 'button', onclick: () => { p.条目.push({ n: `第 ${p.条目.length + 1} 条`, t: '', on: true }); ui.item = ui.itemEdit = `${id}:${p.条目.length - 1}`; ui.addHole = false; savePre(id); draw(); } }),
          free.length ? el('u', { text: '＋ 加一个占位', role: 'button', onclick: () => { ui.addHole = !ui.addHole; draw(); } }) : null]),
        ...(ui.addHole && free.length ? [el('p', { class: 'xg-tip near', text: '占位是给资料留的位置。点一块，它排到最后一条，再用「上移」挪到想放的地方。' }), el('div', { class: 'xg-chips' }, free.map((k) => chip(k, false, () => { p.条目.push({ n: `〔占位·${k}〕`, t: '', on: true, slot: k }); ui.item = `${id}:${p.条目.length - 1}`; ui.addHole = false; savePre(id); draw(); })))] : []),
        ...[...Object.entries(p.任务 || {}), ...(p.交稿 ? [['交稿', p.交稿]] : [])].map(([k, t]) => itemRow(`${id}:${k}`, taskRow(k), `${Dog.count(t)} 字`, draw, {
          body: () => penBody(`${id}:${k}`, { name: taskRow(k), text: k === '交稿' ? p.交稿 : p.任务[k], hint: '空着就不多说', put: (v) => { if (k === '交稿') p.交稿 = v; else p.任务[k] = v; savePre(id); } }, draw),
        })),
        el('p', { class: 'xg-link' }, el('u', { class: 'warn', text: '删掉这份预设', role: 'button', onclick: async () => { if (!(await ask(`删掉「${p.名字}」？`, ['酒馆里的预设不受影响。']))) return; const s = conf(); const r = s.pres.find((x) => x.id === id); s.pres = s.pres.filter((x) => x.id !== id); if (s.pre === id) s.pre = ''; keep(); bodies.delete(id); Books.drop(r.path); back(); } })));
    };
    draw();
  }).catch((e) => { if (box.isConnected) box.replaceChildren(el('p', { class: 'xg-tip', text: `${e.message}` })); });
}
// 卡和人设念出来各有多少字：一眼看得出他的设定读到了没有
async function sizes() {
  const c = ctx();
  const p = pair();
  if (!p.key) return null;
  const i = c.characters.findIndex((x) => x.avatar === p.key);
  try { await c.unshallowCharacter?.(i); } catch { /* 读不全就用现有的 */ }
  return { char: p.char, card: Dog.count(Dog.cardText(c.characters[i], p, hotWay())), persona: Dog.count(heard(c.powerUserSettings?.persona_description, p).text) };
}
// 读什么：动笔前念给小狗听的
function readSetPage(b) {
  const r = conf().read;
  const way = hotWay();
  const top = el('p', { class: 'xg-tip first', text: '角色卡和你的人设每次都念。' });
  b.append(top);
  sizes().then((z) => { if (z && top.isConnected) top.textContent = `每次都念：${z.char}的卡 ${z.card} 字，你的人设 ${z.persona} 字。${z.card < 80 ? '卡里几乎没写什么，他的人设多半在世界书里，看看下面勾上了没有。' : ''}`; });
  const HOW = { raw: '写着什么就发什么。接口管得严的，可能会拦下来。', tame: '只把露骨的词换成 □，人设一条都不少。', cut: '带露骨字眼的句子、「性癖」这类小标题底下的去掉，同一条里别的设定留着。', drop: '标着「露骨」的世界书条目整条不发，别处夹着的那几句也去掉。人设要是写在一起，会跟着没掉。' };
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '露骨的内容' })]), capsule(Dog.HOT, way, (k) => { r.hot = k; keep(); redraw(); }), el('p', { class: 'xg-tip near', text: HOW[way] })]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '原来的正文' })]), capsule([['auto', '看情况'], ['0', '不读'], ['10', '10 楼'], ['30', '30 楼'], ['60', '60 楼']], String(r.chat), (k) => { r.chat = k; keep(); redraw(); }), el('p', { class: 'xg-tip near', text: r.chat === 'auto' ? '去别的位面不读，开「原世界番外」读最近 30 楼。开书那一刻读一次，往后不跟着正文变。' : Number(r.chat) ? `开书那一刻读最近 ${r.chat} 楼，往后不跟着正文变。` : '小狗不知道你们原来聊到哪儿了。' })]));
  const ms = mems();
  r.mem ||= {};
  if (ms.length) b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '记忆插件' })]), ...ms.flatMap((m) => [el('p', { class: 'xg-sub', text: m.name }), capsule([['auto', '看情况'], ['on', '读'], ['off', '不读']], memWay(m), (k) => { r.mem[m.id] = k; keep(); redraw(); })]),
    el('p', { class: 'xg-tip near', text: '它们替原来的故事记着的前情。「看情况」跟正文一样：去别的位面不读，开「原世界番外」才读。开书那一刻读一次。' })]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '世界书' })]), capsule([[1, '读'], [0, '不读']], r.lore ? 1 : 0, (k) => { r.lore = !!k; keep(); redraw(); })]));
  if (!r.lore) return;
  const p = pair();
  if (!p.key) return void b.append(el('p', { class: 'xg-tip', text: '打开一个角色的聊天，这里会列出他绑着的世界书，可以一条条勾。' }));
  const box = el('div', {}, el('p', { class: 'xg-tip', text: '在翻世界书……' }));
  b.append(box);
  loreOf(p.key).then((books) => {
    if (!box.isConnected) return;
    if (!books.length) return void box.replaceChildren(el('p', { class: 'xg-tip', text: `${p.char}没有绑世界书。` }));
    const draw = () => box.replaceChildren(...books.flatMap((k) => {
      const on = k.entries.filter((e) => readIt(p.key, k.name, e));
      const ear = new Map(k.entries.map((e) => [e, heard(e.content, p)]));
      return [el('div', { class: 'xg-sec' }, [el('b', { text: k.name }), el('small', { text: `念 ${on.length} 条，${Dog.count(on.map((e) => ear.get(e).text).join(''))} 字` })]), ...k.entries.map((e) => {
        const yes = on.includes(e);
        const { n } = ear.get(e);
        const shut = e.raw && way === 'drop';
        const why = shut ? '露骨，整条不发' : [e.raw ? '露骨' : '', n ? (way === 'tame' ? `遮 ${n} 处` : `去掉 ${n} 句`) : '', e.tool ? '格式或分隔' : '', e.on ? '' : '酒馆里关着', e.always ? '常驻' : ''].filter(Boolean).join('，');
        return itemRow(`lore:${k.name}:${e.id}`, e.title, [`${Dog.count(e.content)} 字`, why].filter(Boolean).join('，'), draw, shut ? {} : {
          sw: { on: yes, tap: () => { ((r.pick[p.key] ||= {})[k.name] ||= {})[e.id] = !yes; keep(); } },
          body: () => el('p', { class: 'xg-full', text: ear.get(e).text || '念出来是空的' }), // 摆的就是小狗听到的那份
        });
      })];
    }), el('p', { class: 'xg-tip', text: '没动过的时候：酒馆里开着的都念，管格式、变量的不念。你勾过的照你勾的来，按角色分开记。' }));
    draw();
  }).catch(() => { if (box.isConnected) box.replaceChildren(el('p', { class: 'xg-tip', text: '世界书没读出来。' })); });
}

// ---------- 更新：右上角转圈的箭头，跟工作台一样 ----------
// 用的是酒馆自己「管理扩展」里更新按钮背后的接口。平时悄悄看有没有新版本，有就点个红点；点一下就更新，更新完自己刷新酒馆
const EXT = (() => { try { return decodeURIComponent(new URL(HERE).pathname.split('/').filter(Boolean).pop()); } catch { return 'st-wanlaihuixiang'; } })();
const REDO = svg('<path d="M19.5 10.5A8 8 0 0 0 5.2 7.4L4 8.9M4 4.4v4.5h4.5M4.500 13.500a8 8 0 0 0 14.300 3.100l1.200-1.500M20 19.600v-4.500h-4.500"/>');
const Upd = { state: 'idle', at: 0, ver: '', err: '', busy: null, told: '' };
const UPD_SAY = { idle: '看看有没有新版本', checking: '正在看有没有新版本', latest: '已经是最新的了', available: '有新版本，点一下更新', updating: '正在更新', reload: '更新过了，点一下刷新酒馆', error: '没查到，点一下再查', nogit: '看看有没有新版本' };
const updHot = () => Upd.state === 'available' || Upd.state === 'reload';
const updBtn = () => el('span', { class: `xg-upd ${updHot() ? 'hot' : ''} ${Upd.state === 'checking' || Upd.state === 'updating' ? 'spin' : ''}`, role: 'button', ariaLabel: UPD_SAY[Upd.state], onclick: onUpd }, el('i', { svg: px() ? PX.redo : REDO }));
function drawUpd() {
  head?.querySelector('.xg-upd')?.replaceWith(updBtn());
  document.getElementById('xg-entry')?.classList.toggle('hot', updHot());
}
let extMod;
async function extPost(path) {
  extMod ??= import(new URL('scripts/extensions.js', document.baseURI).href).catch(() => null); // 装的时候选的是「给所有人」还是「只给自己」，更新时要照样说
  const types = (await extMod)?.extensionTypes || {};
  const id = Object.keys(types).find((k) => k.startsWith('third-party') && k.endsWith(`/${EXT}`));
  const r = await fetch(`/api/extensions/${path}`, { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ extensionName: EXT, global: types[id] === 'global' }) });
  if (!r.ok) throw new Error((await r.text().catch(() => '')).slice(0, 160) || `酒馆返回 ${r.status}`);
  return r.json();
}
const diskVer = async () => { try { const r = await fetch(`${HERE}manifest.json`, { cache: 'no-cache' }); return r.ok ? String((await r.json()).version || '') : ''; } catch { return ''; } };
function checkUpd() { // 只看，不更新
  if (Upd.busy) return Upd.busy;
  if (!updHot()) { Upd.state = 'checking'; drawUpd(); } // 红点已经亮着的，重看的时候让它继续亮
  Upd.busy = (async () => {
    let disk = '';
    try {
      const d = await extPost('version');
      disk = await diskVer();
      if (Upd.state === 'updating') return Upd.state; // 看着的时候已经点了更新
      Upd.state = !d.currentCommitHash && !d.remoteUrl ? 'nogit' : !d.isUpToDate ? 'available' : disk && Upd.ver && disk !== Upd.ver ? 'reload' : 'latest'; // 在「管理扩展」里更新过、还没刷新的，也算
    } catch (e) { if (Upd.state !== 'updating') Upd.state = 'error'; Upd.err = String(e.message || e); console.warn('[万籁回响] 没查到更新', e); } finally { Upd.at = Date.now(); Upd.busy = null; }
    drawUpd();
    if (Upd.state === 'reload' && root && !root.hidden && Upd.told !== disk) { Upd.told = disk; say('info', `${disk} 已经装好了，这会儿开着的还是 ${Upd.ver}。点右上角的箭头刷新一下酒馆，就换上了。`); } // 在酒馆自己那页更新的，它不会自动刷新
    return Upd.state;
  })();
  return Upd.busy;
}
const reloadSoon = (t) => { say('success', t); setTimeout(() => window.location.reload(), 1200); };
async function onUpd() {
  if (Upd.state === 'updating' || Upd.state === 'checking') return;
  if (!updHot()) await checkUpd();
  if (Upd.state === 'latest') return void say('success', `已经是最新的了${Upd.ver ? `，${Upd.ver}` : ''}。`);
  if (Upd.state === 'error') return void say('error', `没查到更新：${Upd.err}`);
  if (Upd.state === 'nogit') return void say('warning', '这份不是从链接装的，没法在这儿更新。在「安装扩展」里贴一次链接就好。');
  if (job) return void say('info', '小狗手上还有一章没写完，等它写完再更新。更新要刷新酒馆，会把它打断。');
  if (Upd.state === 'reload') return reloadSoon('马上刷新酒馆……');
  if (Upd.state !== 'available') return;
  Upd.state = 'updating'; drawUpd();
  try { await extPost('update'); reloadSoon('更新好了，马上刷新酒馆……'); } catch (e) { Upd.state = 'error'; Upd.err = String(e.message || e); drawUpd(); say('error', `没更新成：${Upd.err}`); }
}

// ---------- 进门的地方 ----------
function addEntry() {
  const menu = document.getElementById('extensionsMenu');
  if (!menu || document.getElementById('xg-entry')) return !!menu;
  menu.append(el('div', { id: 'xg-entry', class: 'list-group-item flex-container flexGap5 interactable', tabIndex: 0, onclick: open }, [el('div', { class: 'fa-solid fa-dog extensionsMenuExtensionButton' }), el('span', { text: '万籁回响' })]));
  return true;
}
function start() {
  if (!addEntry()) { const t = setInterval(() => { if (addEntry()) clearInterval(t); }, 800); setTimeout(() => clearInterval(t), 60000); }
  const c = ctx();
  c.eventSource?.on?.(c.eventTypes?.CHAT_CHANGED || 'chat_id_changed', () => { if (root && !root.hidden && stack.length === 1) show(); });
  window.Wanlai = { open, close };
  loadCards();
  diskVer().then((v) => { Upd.ver = v; });
  setTimeout(() => { if (!Upd.at) checkUpd(); }, 26000); // 酒馆打开一会儿以后悄悄看一次
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
