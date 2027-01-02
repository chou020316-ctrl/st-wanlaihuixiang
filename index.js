// 万籁回响 —— 带着这一对去别的世界看看：番外、AU、if 线
// 作者：香菜 & GPT & 小克。世界卡和小狗的画像出自香菜 & GPT。
// 「万籁回响」是倾听宇宙种种回响、替小狗和人类找到彼此的机构，小狗是里头的实习观测员：首页问你想去哪个位面，中间的传送门选位面，书架放写出来的书。
// 小狗怎么写字（接口、指令、收稿）在 dog.js，谁一起去在 cast.js，这里只管页面和存东西。

import * as Dog from './dog.js';
import * as Cast from './cast.js';
import { PX } from './px.js';
import * as Spine from './spine.js';
import { FONT } from './pixelfont.js';
import { shelfEgg } from './egg.js';
import * as Codex from './codex.js';
import { zip, unzip, crc32 } from './zip.js';
import * as Dream from './dream.js';
import * as Floor from './floor.js';
import * as Album from './album.js';
import * as Tones from './tones.js';
import * as Mix from './mix.js';
import * as Link from './link.js';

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
const DOG_BIG = '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><g stroke-width="3.1"><path d="M33 31C29 40 22 55 13 55C3 55 1 45 7 36C13 27 28 14 34 20C46 8 71 7 84 19C90 13 104 23 112 34C122 49 109 61 98 51C92 46 89 38 87 30"/><path d="M22 50C18 65 35 70 59 70C83 70 103 65 98 51"/></g><g stroke="none" fill="currentColor"><ellipse cx="44" cy="46" rx="2.55" ry="3.7"/><ellipse cx="75" cy="46" rx="2.55" ry="3.7"/><path d="M55.7 48C55.7 45.6 63.3 45.6 63.3 48C63.3 49.6 60.8 51.6 59.5 51.6S55.7 49.6 55.7 48Z"/></g><path stroke-width="2.25" d="M59.5 50.5C59.5 55.2 53.5 57 51.5 53M59.5 50.5C59.5 55.2 65.5 57 67.5 53"/><path stroke-width="1.65" d="M32 52L34.5 49.6M36 52.5L38.3 50.3M80.7 52.5L83 50.3M84.5 52L87 49.6"/></svg>';
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const LOCK = svg('<rect x="5.5" y="11" width="13" height="9" rx="2.2" fill="currentColor"/><path d="M8.4 11V8a3.6 3.6 0 0 1 7.2 0v3"/>');
const UNLOCK = svg('<rect x="5.5" y="11" width="13" height="9" rx="2.2"/><path d="M8.4 11V7.6a3.6 3.6 0 0 1 7-1.2"/>');
const DOWN = svg('<path d="M6 9.5l6 6 6-6"/>');
const NEXT = svg('<path d="M9.5 6l6 6-6 6"/>');
const DICE = '<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><path fill="#fffef5" d="M2 2h8v8h-8z"/><path fill="#47312d" d="M2 1h8v1h-8zM2 10h8v1h-8zM1 2h1v8h-1zM10 2h1v8h-1zM3 3h2v2h-2zM5 5h2v2h-2zM7 7h2v2h-2z"/></svg>';
const NIB = svg('<g transform="rotate(42 12 12)"><path d="M8.7 2.6h6.6M9.2 2.6L7.4 11.6C8.6 13.9 10.700 17.500 12 21.400C13.300 17.500 15.400 13.900 16.600 11.600L14.800 2.600M12 21V13.300"/><circle cx="12" cy="11.800" r="1.500"/></g>');
const dog = () => el('i', { class: 'xg-dog pxp', svg: PX.paw }); // 像素那一套里，字前头的小狗头换成爪印
const say = (kind, text) => { try { window.toastr?.[kind]?.(text, '万籁回响'); } catch { /* 没有提示框就算了 */ } };
const ask = async (title, lines = []) => {
  const P = ctx().Popup;
  if (P?.show?.confirm) return !!(await P.show.confirm(title, lines.map((t) => `<p>${String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</p>`).join('')));
  return window.confirm([title, ...lines].join('\n'));
};
// 跟着字长高。量高度时框会先缩一下，页面靠底的时候会被带着跳，所以量完把位置放回去
// 框有边的，边也算进高度里，不然最底下一两格字被压住。
// 字多了不再一直长：最高到看得见的地方的一小半（键盘弹起来会更矮），再多就在框里上下滑
const tallest = () => Math.max(150, Math.round((window.visualViewport?.height || window.innerHeight) * 0.46));
const grow = (t) => { const s = t.closest('.xg-scroll'); const y = s?.scrollTop; const at = t.scrollTop; t.style.height = 'auto'; const need = t.scrollHeight + Math.max(2, t.offsetHeight - t.clientHeight); const cap = tallest(); t.style.height = `${Math.max(42, Math.min(need, cap))}px`; t.style.overflowY = need > cap ? 'auto' : 'hidden'; t.scrollTop = at; if (s && s.scrollTop !== y) s.scrollTop = y; };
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
function minBox() { return lenBox(conf); }
// st()：记着 min、max 的那份设置；step：加减一下多少字；gap：两个数至少隔多远
function lenBox(st, step = 500, gap = 500) {
  const mn = () => whole(st().min);
  const mx = () => { const v = whole(st().max); return v && v < mn() + gap ? Math.min(MOST, mn() + gap * 4) : v; };
  const rows = {};
  const show = () => { for (const [k, now] of [['min', mn()], ['max', mx()]]) { rows[k].i.value = String(now); rows[k].tail.textContent = now ? '字' : '字，不限'; } };
  const put = (k, n) => {
    const s = st();
    s.max = mx();
    s[k] = whole(n);
    if (s.max && s.max < s.min + gap) { if (k === 'min') s.max = Math.min(MOST, s.min + gap * 2); else s.min = Math.max(0, s.max - gap * 2); }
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
    const btn = (d, t) => el('u', { role: 'button', ariaLabel: t, text: d < 0 ? '−' : '＋', onclick: () => put(k, d < 0 ? Math.ceil(now() / step - 1) * step : now() ? Math.floor(now() / step + 1) * step : k === 'max' ? Math.max(gap * 2, Math.ceil(mn() / step) * step + gap * 2) : step) });
    rows[k] = { i, tail };
    return el('div', { class: `xg-min ${k}` }, [el('b', { text: name }), btn(-1, step === 500 ? '少五百字' : `少 ${step} 字`), i, btn(1, step === 500 ? '多五百字' : `多 ${step} 字`), tail]);
  };
  return el('div', { class: 'xg-len' }, [row('min', '不少于', mn), row('max', '不超过', mx)]);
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
const DEF = { v: 2, codex: { path: '', n: 0 }, dog: 'west', picks: {}, mine: {}, rules: {}, line: '', casts: {}, by: 'char', shelf: [], recent: '', since: 0, apis: [], api: '', pres: [], pre: '', boot: 'first', tag: 'story-record', lock: { on: true, text: '' }, radio: '', read: { chat: 'auto', lore: true, pick: {} }, fz: 'm', min: 4000, max: 6000, log: { books: 0, chapters: 0, worlds: {}, cats: {} }, eggs: { found: {}, sealed: {} }, tones: { path: '', n: 0 }, fits: {} };
function conf() {
  const s = ctx().extensionSettings;
  if (!s[NAME] || typeof s[NAME] !== 'object') s[NAME] = {};
  if (s[NAME].v === 1) s[NAME].v = 2;
  delete s[NAME].look; // 0.10.0 起只有像素这一套，以前挑的纸、夜、跟酒馆不留了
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
// 文风库：所有位面共用，世界卡的「适配文风」只写 ID，书里也只记 ID。怎么认、怎么分、怎么配在 tones.js。
// 雨时的只有目录跟着扩展走，原文和「自己的」是读者导进来的，存在酒馆的一个文件里；早先自己写的两份标着「旧」，只给旧书认
let TONES = [];
let TDIR = Tones.readDir(null);
let tonesKit = {};
let TOWN = null; // 导进来的那些
let tonesErr = ''; // 那个文件没读出来：这会儿不许再存，免得把原来的盖掉
const readJ = async (f) => { try { const r = await fetch(`${HERE}cards/${f}.json`, { cache: 'no-cache' }); return r.ok ? await r.json() : null; } catch { return null; } };
const setTones = () => { TONES = Tones.gather({ ...tonesKit, store: TOWN, dir: TDIR }); };
async function loadTones() {
  const { path } = conf().tones;
  const [base, more, dir, own] = await Promise.all([...['styles', 'styles-xk', 'styles-ys'].map(readJ), path ? Books.get(path).catch((e) => e) : null]);
  tonesKit = { base: Tones.readTones(base), more: Tones.readTones(more), old: { base: !!base?.旧, more: !!more?.旧 } };
  TDIR = Tones.readDir(dir);
  const lost = own instanceof Error;
  tonesErr = lost && !/404/.test(own.message) ? `导进来的文风${/^读不出来/.test(own.message) ? '' : '读不出来，'}${own.message}` : ''; // 文件整个没了的，当没导过
  TOWN = lost ? null : own;
  setTones();
}
const toneOf = (id) => Tones.pickTone(id, TONES);
const tonesOf = (card) => Tones.fitTones(card?.适配文风, TONES, conf().fits[card?.编号]);
const toneSay = (tone, p) => (tone ? { text: Dog.fill(tone.text, p), chat: Tones.partsOf(tone).some((t) => t.src === 'ys') } : null); // 发给小狗的
const okCard = (c) => c && c.格式 === '小狗世界卡 1' && c.编号 && c.名字 && Array.isArray(c.问题);
async function loadCards() {
  try {
    const [r] = await Promise.all([fetch(`${HERE}cards/set1.json`, { cache: 'no-cache' }), loadTones()]);
    if (!r.ok) throw new Error(String(r.status));
    CARDS = ((await r.json()).卡 || []).filter(okCard).map(Mix.tidy);
    tidyEggs();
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
const freshPick = () => ({ a: {}, more: '', want: [], wantOwn: [], say: '', no: '', mode: 'one', view: '', tone: '' });
let POT = null; // 熬一锅抽好的那一锅：{ host, P, drew: { want, tone } }。只在这一趟里，不进设置
function pickOf(id) {
  if (POT && POT.host === id && ui.pot === id) return POT.P; // 偷看那一锅的时候，翻的是锅里那一份
  const all = conf().picks;
  if (!all[id]) all[id] = { a: {}, more: '', want: [], wantOwn: [], say: '', no: '', mode: 'one', view: '', tone: '' };
  return all[id];
}
const ansOf = (P, q) => (P.a[q.编号] ||= { on: [], dog: false, own: '' });
const filled = (a) => !!(a && (a.dog || a.on?.length || a.own?.trim()));
// ---------- 万物图鉴：整库放一个文件，图片各放各的 ----------
let LIB = Codex.blank();
let BASE = null; // 跟着扩展走的那一包图鉴（cards/codex.json）：不用导就有；读者自己改过的同编号条目，以读者的为准
const hashOf = (t) => crc32(new TextEncoder().encode(t)).toString(16);
async function loadBase() {
  if (BASE) return;
  let j = null;
  try { const r = await fetch(`${HERE}cards/codex.json`, { cache: 'no-cache' }); j = r.ok ? await r.json() : null; } catch { /* 没带就没带 */ }
  const p = j?.条目 ? Codex.readPack(j) : { 分类: [], 条目: [] };
  const here = (t) => (t && !/^(https?:|data:|\/)/.test(t) ? `${HERE}cards/${t}` : t);
  BASE = { 分类: p.分类.map((c) => ({ ...c, 图: here(c.图), 子类: c.子类.map((s) => ({ ...s, 图: here(s.图) })) })), 条目: p.条目.map((e) => ({ ...e, 图: here(e.图) })), 旧版: j?.旧版 && typeof j.旧版 === 'object' ? j.旧版 : {} };
}
let libErr = ''; // 读不出来的时候记着：这时候不许存，免得把原来那一库盖掉
let libJob = null;
let libDone = false; // 读完了没有。没读完、没读出来的时候，题目里选的图鉴条目先原样留着，不当成「没有这个选项」拿掉
const TJ = '图鉴:'; // 题目里，图鉴候选的记号：图鉴:snake
function loadLib() {
  return (libJob ||= (async () => {
    await loadBase();
    const path = conf().codex?.path;
    if (!path) libDone = true;
    else try { const j = await Books.get(path); libDone = true; LIB = { 格式: Codex.FORMAT, 分类: Array.isArray(j.分类) ? j.分类 : [], 条目: (j.条目 || []).map(Codex.cleanEntry).filter(Boolean), 改名: j.改名 || {} }; libErr = ''; } catch (e) { libErr = `图鉴没读出来（${e.message}）`; }
    LIB = Codex.settle(LIB, BASE, hashOf);
    if (root && !root.hidden) redraw();
  })());
}
async function saveLib() {
  if (libErr) throw new Error('图鉴刚才没读出来，这会儿改了怕把原来的盖掉。关掉重开再试');
  conf().codex = { path: await Books.save('wanlai-codex.json', { ...LIB, 条目: Codex.own(LIB, BASE) }), n: LIB.条目.length };
  keep();
}
const whoSay = (w, p) => ({ '{{user}}': p.user || '你', '{{char}}': p.char || '他', 双方: `${p.char || '他'}和${p.user || '你'}`, 世界: '这个世界' }[w] || '这个世界');
// 卡里写的选项，后面接上图鉴里的候选：合成一串，再照单选、多选、随机来
function optsOf(q, p) {
  const base = Cast.options(q, p);
  if (!q?.图鉴) return base;
  return [...base, ...Codex.candidates(LIB, q.图鉴).map((e) => ({ 字: e.名字, key: TJ + e.编号, show: e.名字, say: `${e.名字}（资料在图鉴那一段）`, codex: e.编号, sub: e.子类, side: '', split: false, p }))];
}
// 这一单用到的图鉴：固定带入的、题目里选中的、临时加的。world 进「基本准则」那一块，picked 跟着「选定的设定」
function codexOf(card, P, p) {
  const picks = {}; const notes = {};
  for (const q of card.问题 || []) { const a = P.a?.[q.编号]; if (q.图鉴 && a && !a.dog) { picks[q.编号] = (a.on || []).filter((k) => k.startsWith(TJ)).map((k) => k.slice(TJ.length)); notes[q.编号] = a.note || {}; } }
  const blocks = Codex.gather(LIB, Codex.usesOf(LIB, card, picks, card.图鉴追加 === false ? [] : P.codex || [], notes));
  const world = blocks.filter((b) => b.来路.includes('fix')); const picked = blocks.filter((b) => !b.来路.includes('fix'));
  const tell = (l, open, tail) => (l.length ? `${named(Codex.tell(l, (w) => whoSay(w, p), open), p)}\n\n${tail}` : '');
  // 末尾那一句跟着资料一起发：世界里有这回事，不等于出场的人已经沾上了（固定带入血契当法律，不代表两个人签过）
  return { blocks, world: (open) => tell(world, open, '（这几条是这个世界里有的。出场的人有没有沾上，以选定的设定为准；那里没提，就是没沾上。）'), picked: (open) => tell(picked, open, '（每一条开头写着它说的是谁，只对那个人算数。）') };
}
// ---- 选项联动（link.js）：卡里写了条件的题、选项、分组，照前面几道题现在的答案算出不出现 ----
const optTags = (o) => [o.编号, o.字, o.codex].filter(Boolean);
// over：假设某道题选的是这几个选项（随机的时候往前看一步用）
const lookOf = (card, P, p, over = null) => (id) => {
  if (over && id in over) return over[id] === 'free' ? { st: 'free', tags: [] } : over[id]?.length ? { st: 'on', tags: over[id].flatMap(optTags) } : { st: 'none', tags: [] };
  const q = questions(card).find((x) => x.编号 === id); const a = P.a?.[id];
  if (!q || !filled(a)) return { st: 'none', tags: [] };
  if (a.dog || !a.on?.length) return { st: 'free', tags: [] };
  return { st: 'on', tags: optsOf(q, p).filter((o) => a.on.includes(o.key)).flatMap(optTags) };
};
const qSt = (card, q, look) => Link.test(q.条件, look);
const oSt = (q, o, look) => Link.test(Link.optCond(q, o), look);
// 这道题现在摆不摆出来：条件成立的；条件不成立、可读者锁着一样在里头的，也摆着（好让人开锁）
const qOn = (card, P, p, q, look = lookOf(card, P, p)) => Link.showQ(qSt(card, q, look)) || !!(P.a?.[q.编号]?.lock && filled(P.a[q.编号]));
// 这道题现在能选的选项
const optsLive = (card, P, p, q, look = lookOf(card, P, p)) => optsOf(q, p).filter((o) => Link.showO(oSt(q, o, look)));
// 前头的题变了以后收拾一遍：出不来的题、出不来的选项，读者没锁的拿掉，锁着的留着记下来。回 { gone: [题], stuck: [题] }
function relink(card, P, p) {
  const qs = questions(card); const out = { gone: [], stuck: [] };
  if (!Link.uses(qs)) return out;
  for (const q of Link.order(qs)) {
    const a = P.a?.[q.编号];
    if (!filled(a)) continue;
    const look = lookOf(card, P, p);
    if (!Link.showQ(qSt(card, q, look))) { if (a.lock) out.stuck.push(q); else { delete P.a[q.编号]; out.gone.push(q); } continue; }
    const O = optsOf(q, p); const off = (a.on || []).filter((k) => { const o = O.find((x) => x.key === k); return o && !Link.showO(oSt(q, o, look)); });
    if (!off.length) continue;
    if (a.lock) { out.stuck.push(q); continue; }
    a.on = a.on.filter((k) => !off.includes(k)); out.gone.push(q);
    if (!filled(a)) delete P.a[q.编号];
  }
  return out;
}
const qName = (q, p) => named(q.问, p).replace(/[？?]\s*$/, '');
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

// 暗抽：选项写了「暗抽」的（随机，不剧透），出发那一下在同一道题别的选项里掷一个，记在 P.hid；只进给小狗的那一面，给人看的还是这个选项自己的字
function hideRoll(card, P, p = leadNow()) {
  delete P.hid;
  for (const q of questions(card)) {
    const a = P.a[q.编号]; if (!filled(a) || a.dog) continue;
    const O = optsOf(q, p); if (!O.some((o) => o.暗抽 && a.on.includes(o.key))) continue;
    const look = lookOf(card, P, p); const pool = O.filter((o) => !o.暗抽 && !o.独占 && Link.showO(oSt(q, o, look))); if (pool.length) (P.hid ||= {})[q.编号] = pickN(pool, 1)[0].key;
  }
}
// 一次只点一则的卡（怪谈手册）：一则都没点，也没自己写，出发那一下悄悄抽一则，记在 P.hid.梗。抽过、点过、梦过的先绕开，全轮过一遍再从头来
const LUCK = '随机一则，不剧透';
const lucky = (card, P) => !!card.梗单选 && !P.egg && !P.want.length && !P.wantOwn.length && !String(P.say || '').trim() && wantsOf(card).length > 0;
function luckyWant(card, P) {
  const no = String(P.no || '');
  const l = wantsOf(card).filter((w) => !no.includes(w.名)); // 写在「不要写」里的那几则不抽
  const t = Dream.pickTrope(l.length ? l : wantsOf(card), [...drewOf(card), ...(dnow?.data.hist.used[card.编号] || [])], Math.random, drewOf(card).slice(-Dream.BACK.length)); // 书这一边：照这张卡悄悄抽过的先后算
  return t.w.名;
}
const drewOf = (card) => (card.梗单选 && conf().drew?.[card.编号]) || [];
const drewAdd = (card, name) => { if (card.梗单选 && name) (conf().drew ||= {})[card.编号] = [...drewOf(card).filter((n) => n !== name), name]; };
// 这一趟用哪几条准则：读者自己改过的最优先；点了的梗，那一组自带准则的用它的；都没有就用卡上的。悄悄抽来的那一则，准则只在给小狗的那一面换，不然看准则就猜得出是哪一卷
const rulesFor = (card, P, open = true) => { const on = P.want.length || !open ? P.want : [P.hid?.梗]; return (editOf(card)?.on ? null : groupsOf(card).find((g) => Array.isArray(g.准则) && g.准则.length && g.梗.some((w) => on.includes(w.名)))?.准则) || rulesOf(card); };
// 这一趟交给小狗的：一段一段，穿越单上给人看的、书里存的都是这几段。角色卡、人设、写作指令动笔时再另外带上，不摆在这儿
// ---- 大混池：一本书当背景，从另一本书借一条规则（mix.js）。借的是哪条记在这一单上（P.borrow），出发以后就拿掉，不留在这张卡的设定里 ----
const lendOpts = (from, p) => (qid) => { const q = (from.问题 || []).find((x) => x.编号 === qid); return q ? Cast.options(q, p) : []; };
const mixLook = (host, P, p) => (qid) => { const q = questions(host).find((x) => x.编号 === qid); if (!q) return null; const a = P.a[q.编号]; const O = optsOf(q, p); return { on: (a?.on || []).map((k) => O.find((o) => o.key === k)).filter(Boolean), free: !filled(a) || !!(a.rnd && !a.lock) }; };
function borrowText(P, p, open) {
  const b = Mix.find(CARDS, P.borrow);
  return b ? Mix.text(b.from, b.rule, { opts: lendOpts(b.from, p), ask: (qid) => named((b.from.问题 || []).find((q) => q.编号 === qid)?.问, p), fill: (t) => named(t, p), open, opener: P.borrow.open || '' }) : '';
}
const mixFits = (host, P, p) => Mix.lendable(CARDS, host.编号).filter((x) => Mix.sound(x.rule, lendOpts(x.from, p))).map((x) => ({ ...x, fit: Mix.fits(x.rule, host.编号, mixLook(host, P, p)) }));
// 随机抽到的给规则让路：要求的那一项定下来、上锁；不能共存的那一项重抽一个别的。读者自己定的不动
function mixMend(host, P, p, fit) {
  const Q = (id) => questions(host).find((q) => q.编号 === id);
  for (const k of fit.set) { const q = Q(k.题); const o = q && optsOf(q, p).find((x) => Mix.optIs(x, k.选)); if (o) P.a[q.编号] = { on: [o.key], dog: false, own: '', rnd: true, lock: true, lent: true }; }
  for (const k of fit.avoid) {
    const q = Q(k.题); const a = q && P.a[q.编号]; if (!a?.on?.length) continue;
    const O = optsOf(q, p); const bad = (key) => Mix.optIs(O.find((o) => o.key === key), k.选);
    if (!a.on.some(bad)) continue;
    a.on = q.多选 ? a.on.filter((key) => !bad(key)) : [];
    const ok = O.filter((o) => !Mix.optIs(o, k.选) && !o.独占);
    if (!a.on.length && ok.length) a.on = [pickN(ok, 1)[0].key];
  }
}
// 给这本书挑一条能借的，记在这一单上。not：换一条的时候别又抽回这一条。挑不到回 null
const mixFree = (P) => { for (const a of Object.values(P.a)) if (a?.lent) { a.lock = false; delete a.lent; } }; // 上一条规则替它锁住的，松开
function mixRule(host, P, p, not = '') {
  mixFree(P);
  const l = mixFits(host, P, p).filter((x) => x.fit.ok);
  const pool = l.filter((x) => `${x.from.编号}/${x.rule.编号}` !== not);
  const x = pickN(pool.length ? pool : l, 1)[0];
  if (!x) return null;
  mixMend(host, P, p, x.fit);
  P.borrow = { from: x.from.编号, id: x.rule.编号, open: Mix.openerOf(x.rule) };
  return x;
}
// 借着的这一条跟现在的设定还合不合：合就顺手让路，回 ''；不合回一句说明，哪一样改由读者定
function mixOdd(host, P, p) {
  const b = Mix.find(CARDS, P.borrow);
  if (!b) return '';
  const fit = Mix.fits(b.rule, host.编号, mixLook(host, P, p));
  if (fit.ok) { mixMend(host, P, p, fit); return ''; }
  const k = fit.clash; const q = k?.题 && questions(host).find((x) => x.编号 === k.题);
  return q ? `借来的「${b.rule.名}」跟「${named(q.问, p).replace(/[？?]\s*$/, '')}」现在选的对不上。改哪一样你定。` : `借来的「${b.rule.名}」在这本书里用不上。可以换一条，或者不借。`;
}
// 书堆那儿答了「全部都要」：抽一本能自己开的书当背景，再借一条规则，停在穿越单上
async function mixGo() {
  ui.pot = ''; // 尝尝味道用的是这本书平常那一单，不是锅里那份
  if (!CARDS.length) await loadCards();
  const p = leadNow();
  const blank = freshPick();
  const hosts = dreamWorlds(p).filter((h) => mixFits(h, conf().picks[h.编号] || blank, p).some((x) => x.fit.ok));
  if (!hosts.length) return void say('info', '还没有哪本书写了能借出去的规则。');
  const pool = hosts.filter((h) => h.编号 !== ui.mixLast);
  const host = pickN(pool.length ? pool : hosts, 1)[0];
  const P = pickOf(host.编号);
  fitPick(host, P, p);
  delete P.borrow; delete P.egg;
  roll(host, P, p);
  mixRule(host, P, p);
  keep();
  ui.mixLast = host.编号; ui.mix = host.编号;
  Egg?.stop(); stack = stack.slice(0, 1); ui.tab = 'gate';
  openWorld(host, true);
  go('穿越单', (bb) => orderPage(bb, host, P, () => { delete conf().picks[host.编号]; }));
}
// ---- 宇宙第一混乱：书堆那儿答了「全部都要」，先问怎么玩。尝尝味道是上面那一套；熬一锅是全交给小狗抽，抽好先不给看 ----
const POT_LIB = 70; // 熬一锅：七成抽这本书的梗，三成让小狗自由发挥
const potOver = () => { POT = null; ui.pot = ''; };
const sameWant = (a, b) => [...(a || [])].sort().join('\n') === [...(b || [])].sort().join('\n');
// 锅里有没有读者自己动过、锁住的东西：有的话再熬一锅就不换书，只重抽别的
function potHeld(pot) {
  const host = cardOf(pot.host); const P = pot.P;
  if (!host) return false;
  return questions(host).some((q) => { const a = P.a[q.编号]; return filled(a) && !a.lent && (!a.rnd || a.lock); }) || !!P.borrow?.lock
    || !sameWant(P.want, pot.drew.want) || P.tone !== pot.drew.tone || P.wantOwn.length > 0 || [P.say, P.more, P.no].some((t) => String(t || '').trim());
}
// 熬：背景、设定（带图鉴的照常抽）、借一条规则、梗或者自由发挥、配好的文风。全在本机，不发请求
async function potBrew(anew = false) {
  if (!libDone) await loadLib();
  if (!CARDS.length) await loadCards();
  if (!TONES.length) await loadTones();
  const p = leadNow();
  const held = !anew && POT && potHeld(POT);
  let host = held ? cardOf(POT.host) : null; let P = held ? POT.P : null;
  if (!host) {
    const all = dreamWorlds(p);
    const can = all.filter((h) => mixFits(h, freshPick(), p).some((x) => x.fit.ok));
    const l = can.length ? can : all; // 一条能借的都没有：照样熬，只是不借
    const pool = l.filter((h) => h.编号 !== POT?.host && h.编号 !== ui.mixLast);
    host = pickN(pool.length ? pool : l, 1)[0];
    if (!host) return false;
    P = freshPick(); fitPick(host, P, p);
  }
  const keepRule = held && P.borrow?.lock && !!Mix.find(CARDS, P.borrow);
  if (!keepRule) mixFree(P);
  roll(host, P, p);
  if (keepRule) mixOdd(host, P, p);
  else { const was = P.borrow ? `${P.borrow.from}/${P.borrow.id}` : ''; delete P.borrow; mixRule(host, P, p, was); }
  if (!held || (sameWant(P.want, POT.drew.want) && !P.wantOwn.length && !String(P.say || '').trim())) { // 梗：读者自己点过的不动
    const no = String(P.no || ''); const l = wantsOf(host).filter((w) => !no.includes(w.名));
    const t = !host.梗单选 && l.length && Math.random() * 100 < POT_LIB ? Dream.pickTrope(l, [...drewOf(host), ...(dnow?.data.hist.used[host.编号] || [])], Math.random, dnow?.data.hist.log?.[host.编号] || []) : null; // 怪谈手册那种留着不点，出发才抽
    P.want = t ? [t.w.名] : [];
  }
  if (!held || P.tone === POT.drew.tone) { const fit = Tones.shown(tonesOf(host)); P.tone = fit.length ? pickN(fit, 1)[0].id : ''; }
  POT = { host: host.编号, P, drew: { want: [...P.want], tone: P.tone } };
  ui.mixLast = host.编号;
  return held ? 'held' : true;
}
function potSay(line) { return el('div', { class: 'xg-pot' }, [el('p', { class: 'xg-potsay', text: line }), el('img', { class: dogNow(), src: `${HERE}px/${dogNow()}.png`, alt: '' })]); }
function potMenu(b) {
  b.append(potSay('每一本书都可以独立成篇，也可以撕下一页，偷偷夹进另一本书里。'), el('div', { class: 'xg-pot2' }, [
    el('span', { class: 'xg-btn', role: 'button', text: '尝尝味道', onclick: () => mixGo().catch((e) => say('error', `大混池没开成：${e?.message || e}`)) }),
    el('span', { class: 'xg-btn', role: 'button', text: '熬一锅', onclick: async () => { if (await potBrew(true)) go('熬一锅', potPage); else say('info', '架上还没有能自己开的书。'); } })]));
}
function potPage(b) {
  const host = POT && cardOf(POT.host);
  if (!host) return void b.append(potSay('这一锅已经盛走了。'), el('div', { class: 'xg-pot2' }, el('span', { class: 'xg-btn', role: 'button', text: '再熬一锅', onclick: async () => { if (await potBrew(true)) redraw(); } })));
  const P = POT.P;
  const gulp = () => { ui.mix = host.编号; tjUi.real = false; setOut(host, P, potOver); }; // 不看，直接照这一锅写
  const peek = () => { openWorld(host, 'pot'); go('穿越单', (bb) => orderPage(bb, host, P, potOver)); };
  const again = async () => { const r = await potBrew(); if (r) { say('info', r === 'held' ? '你留下的都还在，别的重新熬了。' : '小狗又熬了一锅。'); redraw(); } };
  b.append(potSay('小狗熬好了一锅奇怪的东西……要尝尝吗？'),
    el('div', { class: 'xg-go', role: 'button', onclick: gulp }, [dog(), '一口闷！']),
    el('div', { class: 'xg-pot2' }, [el('span', { class: 'xg-btn line', role: 'button', text: '偷偷看一眼', onclick: peek }), el('span', { class: 'xg-btn line', role: 'button', text: '再熬一锅', onclick: again })]));
}
async function potOpen() {
  if (!CARDS.length) await loadCards();
  Egg?.stop(); stack = stack.slice(0, 1); ui.tab = 'gate';
  go('宇宙第一混乱', potMenu);
}
function brief(card, P, p = leadNow(), open = true) {
  const fix = [];
  const tj = codexOf(card, P, p);
  const free = [];
  const drawn = []; // 随机抽来、也没上锁的：跟点的情节打架时让一让
  const look = lookOf(card, P, p);
  for (const q of questions(card)) {
    const a = P.a[q.编号];
    if (!filled(a) || !qOn(card, P, p, q, look)) continue; // 条件不成立的题不带
    const ask2 = named(q.问, p).replace(/[？?]\s*$/, '');
    const opts = optsOf(q, p);
    if (a.dog) { const can = opts.filter((o) => Link.showO(oSt(q, o, look))); free.push(`${ask2}${can.length ? `（可以从这些里挑，也可以另想：${can.map((o) => o.show).join('、')}）` : ''}`); continue; }
    if (a.rnd && !a.lock) drawn.push(`「${ask2}」`);
    const who = (o) => { const r = roleOf(a, o); return r ? (open ? (r.tag ? `这一本里${p.user || '你'}是${r.k}（${r.mine}），${p.char || '他'}是${r.k === '甲' ? '乙' : '甲'}（${r.theirs}）。` : `${/[。！？」』）…]\s*$/.test(o.say || '') ? '' : '。'}这一本里${p.user || '你'}是${r.mine}，${p.char || '他'}是${r.theirs}。`) : `（${p.user || '你'}是${r.mine}）`) : ''; }; // 读者点过「我是哪一个」的才写；没点过的，卡里的准则管着
    const picked = opts.filter((o) => a.on.includes(o.key)).map((o) => (open ? (o.暗抽 ? opts.find((x) => !x.暗抽 && x.key === P.hid?.[q.编号])?.say || o.show : o.say) : o.show) + who(o));
    const own = a.own.trim();
    fix.push(`${ask2}：${[...picked, own ? `${picked.length ? '另外，' : ''}读者自己写的（以这句为准）——${own}` : ''].filter(Boolean).join('；')}`);
  }
  const more = moreText(card, P, p);
  if (more) fix.push(`读者自己补充的（以这几句为准）：\n${more}`);
  const wants = [...wantsOf(card).filter((w) => P.want.includes(w.名)).map((w) => (open ? wantSay(w, p) : `${w.名}：${named(w.字, p)}`)), ...P.wantOwn];
  if (P.hid?.梗 !== undefined && !wants.length) { const w = open && wantsOf(card).find((x) => x.名 === P.hid.梗); wants.push(w ? wantSay(w, p) : LUCK); }
  const VIEW = { '': '', third: '第三人称', ...Object.fromEntries(viewsOf(p).slice(2).map(([k, n]) => [k, `${n}的视角`])) };
  return [
    ['基本准则', [`世界：${card.名字}`, ...rulesFor(card, P, open).map((r) => named(r, p))].join('\n')],
    ['图鉴：这个世界', tj.world(open)],
    ['出场的人', p.cast ? Cast.tell(p.raw, p.cast) : ''],
    ['选定的设定', [...fix.map((t) => `· ${t}`), drawn.length ? `（${drawn.join('')}是随机抽的。还没写进故事以前，要是跟想看的情节对不上，听情节的。）` : ''].filter(Boolean).join('\n')],
    ['图鉴：这一趟选的', tj.picked(open)],
    ['借来的规则', borrowText(P, p, open)],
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
  const qs = Link.order(questions(card).filter((q) => optsOf(q, p).length)); // 联动：被别的题看着的先抽（年月定了才知道哪些身份能选）
  const linked = Link.uses(questions(card));
  const last = {};
  for (const q of qs) { const a = P.a[q.编号]; if (a?.rnd && !a.lock) { last[q.编号] = [...a.on].sort().join(); P.a[q.编号] = { on: [], dog: false, own: '' }; } }
  const go2 = qs.filter((q) => !filled(P.a[q.编号]));
  const mix = card.随机搭配;
  const tags = (o) => [o.字, o.编号, o.codex].filter(Boolean); // 卡里点名的时候，写选项的字、选项的编号、图鉴条目的编号都认
  const drawable = (q, look = lookOf(card, P, p)) => optsOf(q, p).filter((o) => !(mix?.不抽?.[q.编号] || []).some((n) => tags(o).includes(n)) && Link.showO(oSt(q, o, look))); // 不抽的手选看得见，只是随机不抽；条件不成立的选项不进候选
  const none = []; // 要紧的题、这一回一个合适的选项都没有：空着，回头说一声
  for (const q of go2) {
    const look = lookOf(card, P, p);
    const st = linked ? qSt(card, q, look) : true;
    if (st === false || st === 'wait') continue; // 这道题这一回不出现
    const toDog = () => Object.assign(ansOf(P, q), { on: [], dog: true, own: '', rnd: true, lock: false }); // 前面那道题交给小狗定、或者只自己写了字：照编号认不出来，这道也一并交给小狗，让它照着前面的设定来配
    if (st === 'free') { toDog(); continue; }
    let O = drawable(q, look);
    if (linked && O.some((o) => oSt(q, o, look) === 'free')) { toDog(); continue; }
    if (linked && O.length) {
      // 往后看一步：后头读者定死的（锁着的、自己选的）得还成立；后头要紧又要抽的题，得还有得选。做不到就不强求
      const after = Link.watchers(qs, q.编号);
      const keepsUp = (o) => { const lk = lookOf(card, P, p, { [q.编号]: [o] }); return after.every((d) => {
        const a = P.a[d.编号]; const D = optsOf(d, p);
        if (filled(a) && !go2.includes(d)) return a.dog || !a.on?.length || (Link.showQ(qSt(card, d, lk)) && a.on.every((k) => { const x = D.find((y) => y.key === k); return !x || Link.showO(oSt(d, x, lk)); }));
        if (d.要紧 && go2.includes(d)) return qSt(card, d, lk) !== true || D.some((x) => Link.showO(oSt(d, x, lk)));
        return true;
      }); };
      const good = after.length ? O.filter(keepsUp) : O;
      if (good.length) O = good;
    }
    if (!O.length) { if (q.要紧) none.push(q); continue; }
    const all = O.map((o) => o.key);
    const lone = new Set(O.filter((o) => o.独占).map((o) => o.key)); // 「选了我就不能选别的」：先抽一个，抽到它就只它一个，没抽到就在别的里头凑
    let on = [];
    for (let i = 0; i < 6; i++) { // 别抽到跟刚才一模一样的
      const first = pickN(all, 1);
      const rest = all.filter((k) => !lone.has(k) && k !== first[0]);
      on = !q.多选 || lone.has(first[0]) ? first : [...first, ...pickN(rest, Math.min(rest.length, 1 + Math.floor(Math.random() * 3)))];
      if ([...on].sort().join() !== last[q.编号]) break;
    }
    Object.assign(ansOf(P, q), { on: all.filter((k) => on.includes(k)), dog: false, own: '', rnd: true, lock: false });
  }
  roll.none = none;
  // 卡里说了哪两样不能凑一起（第一题选了甲，第二题就不能是乙）：自己选的、上了锁的不动，只把这一回抽出来的那一样重抽
  // 「随机搭配」里还能带 还有: [{ 题目, 排除 }]：另外几对题的（年月跟身份、身份跟情味各算一对）。重抽的时候，新抽的那一样跟哪一对都不打架才算数
  const said = (q) => { const O = optsOf(q, p); return (P.a[q.编号]?.on || []).map((k) => O.find((o) => o.key === k)).filter(Boolean); };
  const rules = [mix, ...(mix?.还有 || [])].map((r) => ({ r, qa: qs.find((q) => q.编号 === r?.题目?.[0]), qb: qs.find((q) => q.编号 === r?.题目?.[1]) })).filter((x) => x.qa && x.qb && x.r.排除);
  const hit = (r, a, b) => a.some((x) => tags(x).some((n) => (r.排除[n] || []).some((m) => b.some((y) => tags(y).includes(m)))));
  const fresh = (q) => go2.includes(q);
  const bad = (x, q, o) => (q === x.qb ? hit(x.r, said(x.qa), [o]) : hit(x.r, [o], said(x.qb))); // 这一样换成 o，这一对还打不打架
  for (let pass = 0; pass < 3; pass++) for (const rule of rules) {
    if (!hit(rule.r, said(rule.qa), said(rule.qb))) continue;
    const q = fresh(rule.qb) ? rule.qb : fresh(rule.qa) ? rule.qa : null; // 乙题是这一回抽的就重抽乙题，不然重抽甲题；两样都是读者自己定的，原样留着
    if (!q) continue;
    // 在不打架的选项里重抽一个：跟这一对不打架，跟别的几对里读者定死的那一样也不打架；别的几对里也是这一回抽的，留给下一轮去重抽它。一个都不剩就留着原样
    const l = drawable(q).filter((o) => !o.独占 && !bad(rule, q, o) && !rules.some((x) => x !== rule && (x.qa === q || x.qb === q) && !fresh(x.qa === q ? x.qb : x.qa) && bad(x, q, o)));
    if (l.length) P.a[q.编号].on = [pickN(l, 1)[0].key];
  }
  roll.fix = linked ? relink(card, P, p) : { gone: [], stuck: [] }; // 抽完收拾一遍：跟新抽的对不上、读者又没锁的，拿掉
  return go2.filter((q) => filled(P.a[q.编号])).map((q) => q.编号);
}

// ---------- 布面书 ----------
// 一类位面一个布色；左上贴一张竖排的题签
const CLOTH = { 奇幻异闻: '#3f4f49', 身份设定: '#7b4a55', 时空异常: '#3f5470', 特殊关系: '#83603a', 现代世界: '#5e6874', 古代世界: '#87382f', 幻想世界: '#54497a', 原作穿越: '#5c6e45', 原世界番外: '#a3803c', 自定义: '#6d655f' };
const short = (c) => String(c?.名字 || '').replace(/\s*AU$/, '');
// 有插画的卡用 GPT 画的书封，没有的用同一个书壳配一颗星，按分类换底色。摆出来的是加了质感的那一份
const DOGS = { west: '西高地', cocker: '美卡' }; // 腊肠 0.10.0 起不值班了，以前挑它的换回西高地
const dogNow = () => (DOGS[conf().dog] ? conf().dog : 'west');
const PASTEL = { 奇幻异闻: '#cdebd8', 身份设定: '#ffcfc7', 时空异常: '#c6dfea', 特殊关系: '#ffdb96', 现代世界: '#d9e3ea', 古代世界: '#f6c9b4', 幻想世界: '#e2d0f2', 原作穿越: '#e7dcbe', 原世界番外: '#fbe7a1', 自定义: '#fffef5', 时光洪流: '#f2d5ae' };
const tint = (s, c) => s.replaceAll('#47312d', c);
const pxBook = (cat) => { const i = Object.keys(PASTEL).indexOf(cat); return `${HERE}px/book-${i < 0 ? 9 : i}.png`; }; // 没有插画的：同一个书壳配一颗星
const thick = (art) => art.replace(/\.png$/, '.book.webp'); // 书封加了厚度、布纹、书页的那一张：书壳是 build_books.py 画的，放大四倍，中间放 GPT 的原稿（build_covers.py）
const markOf = (art) => art.replace(/\.png$/, '.mark.webp'); // 书封中间那枚图案缩小的一张，一格八个点，摆的时候照格子数算大小
const MARK = 8;
const artOf = (c) => (c?.插画 && /^[\w-]+\.png$/.test(c.插画) ? `${HERE}cards/art/${c.插画}` : '');
// 书架上的书：位面收回去重做的时候，以前在那儿写的书照样用原来的书封
const OLDART = { abo: 'abo.png', loop: 'loop.png', pact: 'contract.png', academy: 'magic.png', screen: 'screen.png' };
const bookArt = (x) => artOf(cardOf(x.world) || { 插画: OLDART[x.world] });
function cover({ cat, title, ask: q, note, size = '', tap, label, art }) {
  const hit = tap ? { role: 'button', ariaLabel: label || title, onclick: tap } : {};
  const under = () => [q ? el('p', { text: q }) : null, note ? el('small', { text: note }) : null].filter(Boolean);
  // 只摆书封，书名不印在封面上，写在旁边；随便翻翻那一页的大张是一张像素卡片：书封、书名、设问
  const pic = el('img', { src: art ? thick(art) : pxBook(cat), alt: '', onerror: () => { if (art && pic.src !== art) pic.src = art; } });
  if (size !== 'xl') return el('div', { class: `xg-cv px ${size}`, ...hit }, pic);
  return el('div', { class: `xg-cv px ${size}`, ...hit }, [el('span', { class: 'pic' }, pic), title ? el('b', { text: title }) : null, ...under()].filter(Boolean));
}
// 这本书、这个位面自己的颜色：像素书皮、箍、布面。卡里带着（build_cards.py 照书封取的），没有的照分类来
function skinOf(x) {
  const own = cardOf(x.world)?.色 || [];
  const cat = catOf(x);
  return { pastel: own[0] || PASTEL[cat] || '#fffef5', band: own[1] || BAND[cat] || '#d7c4a9' };
}

// ---------- 壳 ----------
// 底下三格：小狗（首页）、传送门（选择目标位面）、书架。点进去的页面从右边滑进来；传送门从门里圈开
let root; let head; let body; let dock; let stack = [];
let Egg = null; // 陈列架上的彩蛋：传送门连按五下（egg.js）
const ui = { tab: 'dog', q: '', cat: '', more: {}, openQ: '', openG: '', openN: '', openT: '', toneFull: '', item: '', itemEdit: '', addQ: '', addWant: false, three: null, mull: {}, pane: {}, paneY: {}, flip: null };
const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const TABS = { dog: ['', homePage], gate: ['选择目标位面', gatePage], shelf: ['书架', shelfPage] };
function mount() {
  root = el('div', { id: 'xg-root', hidden: true });
  head = el('div', { class: 'xg-bar' });
  body = el('div', { class: 'xg-body' });
  const item = (k, icon, text) => el('span', { class: 'it', role: 'button', 'data-k': k, onclick: () => tabTo(k) }, [el('i', { svg: icon }), el('small', { text })]);
  dock = el('div', { class: 'xg-dock' }, [el('div', { class: 'xg-minibox' }), el('div', { class: 'xg-nav' }, [
    item('dog', PX.paw, '小狗'),
    el('span', { class: 'it gate', role: 'button', 'data-k': 'gate', ariaLabel: '选择目标位面', onclick: enterGate }, [el('i', { svg: `${PX.gate}<b class="s1">${PX.star}</b><b class="s2">${PX.star}</b>` }), el('small', { text: '选择目标位面' })]),
    item('shelf', PX.shelf, '书架'),
  ])]);
  root.append(el('div', { class: 'xg-sheet' }, [head, body, dock]));
  Egg = shelfEgg({ here: HERE, body, dock, dog: dogNow, calm, yes: () => potOpen().catch((e) => { console.warn('[万籁回响] 大混池', e); say('error', `大混池没开成：${e?.message || e}`); }), title: (t) => { const b = head.querySelector('b'); if (b && ui.tab === 'gate' && stack.length === 1) b.textContent = t; } });
  window.addEventListener('resize', () => Egg.stop());
  document.addEventListener('visibilitychange', () => { if (document.hidden) Egg.flat(); });
  document.body.append(root);
}
function show(kind = '') {
  closeMark(true); // 换页了，抽出来的书签先放回去
  Egg?.stop(); // 彩蛋演到一半换页：书、名牌、滚动都放回原样
  const top = stack.at(-1);
  const atTab = stack.length === 1;
  if (atTab) [top.title, top.draw] = TABS[ui.tab];
  const p = pair();
  root.dataset.look = 'pixel';
  head.replaceChildren(...[
    atTab ? (ui.tab === 'dog' ? (p.char ? el('span', { class: 'xg-who' }, [el('i', { svg: PX.paw }), el('em', { text: p.char }), el('i', { class: 'h', svg: PX.heart }), el('em', { text: p.user })]) : el('span', { class: 'xg-who', text: p.char ? `${p.char} × ${p.user}` : '还没打开角色' })) : null) : el('span', { class: 'xg-bk', text: '‹', role: 'button', ariaLabel: '返回', onclick: back }),
    el('b', { text: top.title }),
    ...[top.right].flat(),
    atTab ? updBtn() : null,
    atTab ? el('span', { class: 'xg-gear', svg: PX.gear, role: 'button', ariaLabel: '小狗的工位', onclick: () => go('小狗的工位', setPage) }) : null,
    el('span', { class: 'xg-x', svg: PX.x, role: 'button', ariaLabel: '关上', onclick: close }),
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
    const cols = ['#336859', '#ffda72', '#8dcab5', '#fffffa', '#336859', '#ffda72', '#8dcab5', '#fffffa', '#c6e7d2', '#ffad9a'];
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
  const i = dock.querySelector('.gate i');
  const spin = () => { if (!calm()) i.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 640, easing: 'steps(8)' }); };
  if (ui.tab === 'gate' && stack.length === 1) { // 已经在这一页：慢慢按一下是回到最上头；一下接一下地按，第五下书会掉下来
    if (Egg.tap(true)) spin();
    return;
  }
  spin();
  ui.tab = 'gate'; stack = stack.slice(0, 1); show('gate');
  Egg.tap(); // 进来的这一下也算一下
}
// 底下那一条：只在小狗正在写的时候出现，写完就收。读过的那本不在这儿一直停着（「接着读」在书架顶上）
function drawDock() {
  const s = conf();
  dock.querySelectorAll('.it').forEach((x) => x.classList.toggle('on', x.dataset.k === ui.tab));
  if (!root.style.getPropertyValue('--wood')) { root.style.setProperty('--wood', `url(${Spine.wood('board')})`); root.style.setProperty('--wall', `url(${Spine.wood('wall')})`); }
  dock.classList.toggle('wood', ui.tab === 'gate'); // 陈列架那一页：底下那一条浮在架子上
  const x = job?.x || null;
  dock.querySelector('.xg-minibox').replaceChildren(...(x ? [el('div', { class: 'xg-mini', role: 'button', onclick: () => { if (job?.x === x) x.read = { c: job.no, y: x.read?.c === job.no ? x.read.y : 0 }; openBook(x); } }, [cover({ cat: catOf(x), title: '', size: 'tiny', art: bookArt(x) }), el('p', {}, [el('b', { text: x.title }), el('small', { text: writingOn(x) ? nowSay(job) : howFar(x) })]), el('u', {}, [writingOn(x) ? '去看看' : x.n ? '接着读' : '翻开', el('i', { svg: tint(PX.arrow, '#336859') })])])] : []));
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
  Egg?.stop();
  if (!root || root.hidden) return;
  const p = body.now;
  if (p) (p.of.y ||= {})[p.tab] = p.scrollTop;
  shut.at = Date.now(); shut.key = pair().key;
  root.hidden = true;
}

// ---------- 开场：世界观测系统启动 ----------
// 词是香菜 & GPT 写的，一个字不动。[哪种, 字, 同时发生的事]：tag 首尾的标签，name 系统的名字，sys 系统在说，say 有人在说话；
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
  const box = el('div', { class: 'xg-askbox' }, [area(s.line, '写一句就行，剩下的小狗安排……', (v) => { s.line = v; keep(); }, 'bare'), el('span', { class: 'xg-hearts', ariaHidden: 'true' }, [0, 1, 2].map(() => el('i', { svg: PX.heart }))), el('span', { class: 'xg-btn', role: 'button', onclick: go1 }, [el('i', { class: 'xg-paw', svg: PX.paw }), '带路'])]);
  // 首页顶上是一小片风景：云、远山、两棵树、几朵花，值班的小狗趴在书上
  const at = (svg, cls, l, t, w) => el('i', { class: cls, svg, style: `left:${l}%;top:${t}%;width:${w}%` });
  const white = (f) => f.replaceAll('#ffad9a', '#fffffa');
  const scene = () => el('div', { class: 'xg-scene' }, [
    at(PX.cloud, 'c', 3, 20, 16), at(PX.cloud, 'c', 17.5, 44, 9), at(PX.cloud, 'c', 65.5, 9, 9.5), at(PX.cloud, 'c', 82, 33, 11),
    el('i', { class: 'hill', svg: '<svg viewBox="0 0 100 10" preserveAspectRatio="none" shape-rendering="crispEdges"><path fill="#b1dabe" d="M0 4h6v-1h9v1h7v2h8v-2h5v-2h10v2h6v3h9v-3h6v-3h4v-1h9v1h4v2h6v2h11v5h-100z"/></svg>' }), el('i', { class: 'land' }),
    at(PX.tree, 't', 1.5, 41, 15.5), at(PX.tree, 't', 86.5, 50, 13),
    at(white(PX.flower), 'f', 3.2, 79, 3.4), at(PX.flower, 'f', 17.3, 79, 3.4), at(white(PX.flower), 'f', 76.5, 79, 3.4), at(PX.flower, 'f', 94.2, 79, 3.4),
    at(PX.star, 's', 20.5, 15, 5.2), at(PX.star, 's', 71.5, 6.5, 3.6),
    el('img', { class: `dog ${dogNow()}`, src: `${HERE}px/${dogNow()}.png`, alt: '' }),
    el('span', { class: `xg-tjbook ${dogNow()}`, role: 'button', ariaLabel: '万物图鉴', onclick: openCodex }),
    el('span', { class: `xg-eggin ${dogNow()}`, role: 'button', tabIndex: 0, ariaLabel: '翻开彩蛋收藏册', onclick: openAlbum }, el('img', { src: `${HERE}egg/entry.png`, alt: '' })),
  ]);
  const star = () => el('i', { class: 'st', svg: PX.star });
  b.append(el('div', { class: 'xg-hero' }, [el('div', { class: 'xg-scenebox' }, [scene(), el('span', { class: `xg-tjtag ${dogNow()}`, role: 'button', ariaLabel: '万物图鉴', onclick: openCodex }, el('b', { text: '图鉴' })), el('span', { class: 'xg-tjtag tone', role: 'button', ariaLabel: '文风库', onclick: () => openTones() }, el('b', { text: '文风' }))]), el('h2', {}, [star(), '今天想去哪个位面？', star()]), !p.char ? el('small', { text: '先在酒馆里点开一个角色的聊天，小狗才好带路' }) : apiNow() ? el('small', { text: `${DOGS[dogNow()]}小狗，正在值班` }) : el('small', { class: 'go', role: 'button', text: '小狗还没有笔，点这里给它配一支 ›', onclick: () => go('接口', apisPage) })]), box);
  if (cardsErr) return void b.append(el('p', { class: 'xg-tip', text: `${cardsErr}。关掉重开试试。` }));
  if (!CARDS.length) return void b.append(el('p', { class: 'xg-tip', text: '小狗在核对位面……' }));
  const few = worlds().length <= 3; // 位面还没几个的时候全摆出来，不用抽
  if (few || !ui.three) ui.three = few ? worlds().map((c) => c.编号) : three();
  if (!ui.three.length) return;
  b.append(el('div', { class: 'xg-rh' }, [el('b', { text: few ? '现在能去的位面' : '没想好？小狗先叼来三个' }), few ? null : el('u', { role: 'button', onclick: () => { ui.three = null; redraw(); } }, ['换一批', el('i', { svg: tint(PX.arrow, '#336859') })])].filter(Boolean)),
    ...ui.three.map(cardOf).filter(Boolean).map((c) => el('div', { class: 'xg-pk', role: 'button', onclick: () => openWorld(c) }, [cover({ cat: c.分类, title: short(c), size: 's', art: artOf(c) }), el('p', {}, [el('b', { text: c.名字 }), named(c.设问, p)]), el('i', { class: 'go', svg: tint(PX.arrow, '#a89078') })])));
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
// 传送门：小狗的陈列架。书正面朝外站在搁板上，一排三本，宽的屏幕四本。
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
  b.classList.add('racked');
  if (worlds().length < 7) { // 位面还少：搜索、分类、随便翻都先收着，多起来自己会出来
    ui.q = ''; ui.cat = '';
    return void b.append(rack(worlds(), p, cardOf(BLANK)));
  }
  const find = el('input', { class: 'xg-find', type: 'search', placeholder: '搜位面，搜梗', value: ui.q, enterKeyHint: 'search' });
  const cats = [...new Set(worlds().map((c) => c.分类))];
  const catRow = el('div', { class: 'xg-cats' });
  const list = el('div');
  const fill = () => {
    const l = hits();
    catRow.replaceChildren(...[['', `全部 ${worlds().length}`], ...cats.map((c) => [c, c])].map(([k, t]) => el('span', { class: ui.cat === k ? 'on' : '', role: 'button', text: t, onclick: () => { ui.cat = k; fill(); } })));
    if (ui.q.trim()) catRow.replaceChildren(el('span', { class: 'on', text: `搜到 ${l.length} 个` })); // 分类的牌子钉在架子顶上那根横梁上；搜的时候换成一块
    drawDock(); // 小狗正念着的那一本可能不在这一批里了
    list.replaceChildren(l.length ? rack(l, p, ui.q.trim() ? null : cardOf(BLANK)) : el('p', { class: 'xg-tip', text: `没有搜到「${ui.q.trim()}」。` }));
  };
  find.addEventListener('input', () => { ui.q = find.value; fill(); });
  b.append(el('div', { class: 'xg-line top' }, [find, el('span', { class: 'xg-btn line', role: 'button', text: '随便翻一张', onclick: () => { if (!hits().length) return; ui.flip = null; go('随便翻翻', flipPage, { full: true }); } })]), catRow, list);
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
const foldTone = () => { ui.openT = ''; ui.toneFull = ''; };
function openWorld(card, mixed = false) { if (!mixed) delete conf().picks[card.编号]?.borrow; ui.mix = mixed ? card.编号 : ''; ui.pot = mixed === 'pot' ? card.编号 : ''; tjUi.real = false; ui.openQ = ''; ui.castEdit = false; ui.addWho = false; ui.openG = ''; foldTone(); ui.addQ = ''; ui.addWant = false; delete ui.paneY[card.编号]; delete ui.pane[card.编号]; go(card.名字, (b) => worldPage(b, card), { full: true }); }
const TJ_GRID = 12; // 一道题的选项超过这么多、又分了组（图鉴来的看子类，卡里自己的看「组」）：改成页签
// 选项的「给小狗」里写着「甲为……，乙为……。」的（一对身份）：回两个人各自的身份名 [甲, 乙]；没这么写的回 null
const rolesIn = (t) => { const m = /甲为([^，。]{1,24})，乙为([^，。]{1,24})。/.exec(String(t || '')); return m ? [m[1], m[2]] : null; };
const roleKey = (o) => o.编号 || o.key; // 读者点的「我是哪一个」记在这道题的答案上，照选项的编号认
// 一对身份里两方各叫什么：选项上写了 甲乙: [甲方, 乙方] 的照它（身份的正文一个字不用动）；没写的，看「给小狗」里有没有「甲为……，乙为……。」。
// tag：正文里自己说了甲、乙的，发出去的那一句才带着甲乙两个字
const rolesOf = (o) => { const l = Array.isArray(o?.甲乙) ? o.甲乙.map((x) => String(x ?? '').trim()) : []; const t = rolesIn(o?.给小狗); return l.length === 2 && l[0] && l[1] ? { names: l, tag: !!t } : t ? { names: t, tag: true } : null; };
const roleOf = (a, o) => { const k = a?.role?.[roleKey(o)]; const r = k ? rolesOf(o) : null; return r ? { k, mine: r.names[k === '甲' ? 0 : 1], theirs: r.names[k === '甲' ? 1 : 0], tag: r.tag } : null; };
const optIcon = (o, cls = '') => (o.图 ? el('img', { class: `xg-tjico ${cls}`, src: `${HERE}cards/${o.图}`, alt: '', loading: 'lazy', onerror: (ev) => { ev.target.remove(); } }) : null); // 卡里自己的选项带的图（cards/opt/ 底下）
const subCut = (subs) => { const h = subs.map((n) => n.slice(0, n.indexOf('·') + 1)); return h[0] && h.every((x) => x === h[0]) ? h[0].length : 0; }; // 几个子类开头都是「古代·」：页签上不重复写
// 组名个个是「第几卷　名字」的：页签上只写名字，先后就是卷序（七个页签不用占三行）
const VOL = /^第[一二三四五六七八九十百零〇两\d]+[卷册辑部篇章][\s\u3000·：:、]*/;
const volCut = (subs) => { const m = subs.map((n) => VOL.exec(n)); return subs.length > 1 && m.every((x, i) => x && subs[i].length > x[0].length) ? m.map((x) => x[0].length) : null; };
const tileName = (n) => { const [head, rest] = n.split(' · '); if (rest) return head; const [x, y] = n.split(' × '); return y ? `${x}\n× ${y}` : n; }; // 格子底下的名字：「替嫁 · 甲 × 乙」只写替嫁；「甲 × 乙」折成两行
const chip = (text, on, tap, cls = '') => el('span', { class: `xg-chip ${cls} ${on ? 'on' : ''}`, role: 'button', onclick: tap }, text);
// 卡的内容换过以后，选到一半的那一单里对不上的都拿掉：没了的题、没了的选项、没了的梗。读者自己写的字留着
function fitPick(card, P, p) {
  const Q = new Map(questions(card).map((q) => [q.编号, q]));
  const me = p.raw || p;
  const old = P.lead?.key === p.key && P.lead.names === `${me.char}/${me.user}` ? P.lead : null; // 上回画这一页的时候谁一起去的
  for (const [k, a] of Object.entries(P.a || {})) {
    const q = Q.get(k);
    if (!q) { delete P.a[k]; continue; }
    const wait = !libDone || !!libErr ? (a.on || []).filter((key) => String(key).startsWith(TJ)) : []; // 图鉴还没读好：选着的那几条先不动
    const on = Codex.solo([...Cast.refit(a.on, optsOf(q, p), old && optsOf(q, old)), ...wait.filter((key) => !optsOf(q, p).some((o) => o.key === key))], optsOf(q, p));
    if (Array.isArray(a.on) && on.join('\n') !== a.on.join('\n')) { a.on = on; if (!a.on.length && !a.own?.trim()) { a.rnd = false; a.lock = false; } }
  }
  const names = new Set(wantsOf(card).map((w) => w.名));
  if (Array.isArray(P.want)) P.want = P.want.filter((n) => names.has(n));
  if (P.tone && TONES.length && !tonesErr && !toneOf(P.tone)) P.tone = '';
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
  const order = () => go('穿越单', (bb) => orderPage(bb, card, P, ui.pot === card.编号 ? potOver : () => { delete conf().picks[card.编号]; }));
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
    edit ? el('p', { class: 'xg-sub', text: '点一下，从名单上拿掉' }) : null,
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
  // 联动：前头的题一变，后头出不来的题、出不来的选项先收拾掉（读者锁着的不动，标出来）；条件不成立的题不摆
  const fix = relink(card, P, p);
  if (fix.gone.length) { keep(); say('info', `${fix.gone.map((q) => `「${qName(q, p)}」`).join('')}里选的跟前面对不上了，已经拿掉。`); }
  const stuck = new Set(fix.stuck.map((q) => q.编号));
  const look = lookOf(card, P, p);
  const all = questions(card).filter((q) => qOn(card, P, p, q, look));
  const qs = [...all.filter((q) => q.要紧), ...all.filter((q) => !q.要紧)];
  const rolled = qs.filter((q) => P.a[q.编号]?.rnd);
  const go2 = pair();
  const doRoll = () => {
    const got = roll(card, P, p);
    if (roll.none.length) say('info', `${roll.none.map((q) => `「${qName(q, p)}」`).join('')}这一回没有合适的选项，先空着。`);
    if (!got.length) return void (roll.none.length ? again() : say('info', '没有能抽的题了：自己选的和锁上的，小狗不碰。想再抽，开几把锁，或者点掉几样。'));
    ui.openQ = '';
    again();
    tumble(b, got, (id) => { const q = questions(card).find((x) => x.编号 === id); return q ? optsLive(card, P, p, q).map((o) => o.show) : []; });
  };
  const rollRow = el('div', { class: 'xg-roll' }, [el('span', { class: 'xg-btn line', role: 'button', onclick: doRoll }, [dog(), rolled.length ? '再抽一次' : '小狗随机']), el('small', { text: rolled.length ? `抽了 ${rolled.length} 样，喜欢的点小锁留下` : '空着的题都替你抽，不花次数' }), rolled.length ? el('u', { text: '清掉', role: 'button', onclick: () => { rolled.forEach((q) => delete P.a[q.编号]); again(); } }) : null]);
  const { flip, row } = folder(b, 'openQ', (id, on) => face(id, on));
  // 单选的选好了就自己合上；合上之前停一下，看得见选中的是哪个
  const settled = (id) => { clearTimeout(ui.later); ui.later = setTimeout(() => { if (ui.openQ === id && b.isConnected) flip(id); }, 240); };
  // 合着：选了什么
  const said = (q) => {
    const a = ansOf(P, q);
    const words = [...optsOf(q, p).filter((o) => a.on.includes(o.key)).map((o) => { const r = roleOf(a, o); return r ? `${o.show} · ${p.user || '你'}是${r.mine}` : o.show; }), a.own.trim()].filter(Boolean).join('、');
    return el('p', { class: `xg-av ${filled(a) ? '' : 'none'}` }, a.dog ? [dog(), '小狗决定'] : words || '未指定');
  };
  // 摊开：选项
  const opts = (q) => {
    const a = ansOf(P, q);
    const id = q.编号;
    const multi = !!q.多选;
    const mine = () => { a.rnd = false; a.lock = false; }; // 自己动过手，就算自己选的，小狗不再碰
    const every = optsOf(q, p);
    const all = every.filter((o) => Link.showO(oSt(q, o, look)) || a.on.includes(o.key)); // 条件不成立的选项不摆；读者锁着的那一样还摆着
    const loose = qSt(card, q, look) === 'free' || every.some((o) => oSt(q, o, look) === 'free'); // 前面有一道题交给小狗定了、或者只自己写了字：没法替读者筛
    const kin = (o) => (o.split ? all.filter((x) => x.split && x.字 === o.字).map((x) => x.key) : []); // 同一条拆出来的几个人，单选题里也能一起选
    const tapOpt = (o) => { mine(); a.dog = false; const off = a.on.includes(o.key); a.on = Codex.solo(off ? a.on.filter((x) => x !== o.key) : [...(multi ? a.on : a.on.filter((x) => kin(o).includes(x))), o.key], all, off ? '' : o.key); again(); if (!multi && !off && !o.split && !o.codex && !o.简介 && !rolesOf(o)) settled(id); }; // 选了图鉴里的、带简介或者要定「我是哪一个」的，先不合上：底下还有一张小卡
    const tapDog = () => { mine(); a.dog = !a.dog; if (a.dog) { a.on = []; a.own = ''; a.open = false; } again(); if (a.dog) settled(id); };
    const ownBox = () => area(a.own, all.length ? '自己写：可以补一句，也可以整个换掉' : '自己写……', (v) => { mine(); a.own = v; if (v.trim() && a.dog) { a.dog = false; again(); } else { keep(); sync(); } });
    const tip = [multi ? '可以选好几样' : '', q.小字 && q.小字 !== '可以选好几样' && !/^填空/.test(q.小字) ? named(q.小字, p) : '', q.我加的 ? '你自己加的题' : '', loose ? '前面有一道题没定死，这里没替你筛' : ''].filter(Boolean).join('，');
    const del = q.我加的 ? el('u', { text: '删掉', role: 'button', onclick: async () => { if (await ask(`删掉「${q.问}」这道题？`, ['只删你自己加的这一道，卡里原来的题不动。'])) { conf().mine[card.编号] = (conf().mine[card.编号] || []).filter((x) => x.编号 !== id); delete P.a[id]; ui.openQ = ''; again(); } } }) : null;
    const line = tip || del ? el('div', { class: 'xg-qt' }, [el('small', { text: tip }), del]) : null;
    const dogChip = chip([dog(), '小狗决定'], a.dog, tapDog, 'dash');
    if (!all.length) return el('div', { class: 'xg-in' }, [line, a.dog ? null : ownBox(), el('div', { class: 'xg-chips' }, dogChip)]);
    // 图鉴里来的候选：不止一个子类的时候，一个子类起一行小字；带着自己的小图标
    const tj = all.filter((o) => o.codex);
    const subs = [...new Set(tj.map((o) => o.sub || ''))];
    const face = (o) => { const e = Codex.entryOf(LIB, o.codex); const src = e ? Codex.picOf(LIB, e) : ''; return chip([src ? el('img', { class: 'xg-tjmini', src, alt: '' }) : null, o.show], a.on.includes(o.key), () => tapOpt(o), 'opt tj'); };
    const tjChips = subs.length > 1 ? subs.flatMap((n) => [el('small', { class: 'xg-tjsub', text: n || '别的' }), ...tj.filter((o) => (o.sub || '') === n).map(face)]) : tj.map(face);
    const face0 = (o) => chip(o.show, a.on.includes(o.key), () => tapOpt(o), 'opt');
    const plain = all.filter((o) => !o.codex).map(face0);
    // 选项多、又分了组的（卡里自己的选项写了「组」，图鉴来的分了子类）：一组一个页签，一次只摊开一卷。这一卷带图就一格一张图，不带图还是小牌子
    const groupOf = (o) => (o.codex ? o.sub || '' : o.组 || '');
    const groups = [...new Set(all.map(groupOf))];
    const grid = every.length > TJ_GRID && new Set(every.map(groupOf)).size > 1; // 照这道题全部的选项算，筛剩几个都不换摆法
    let tabs = null; let shelf = null;
    if (grid) {
      { const order = tj.length === all.length ? Codex.catsOf(LIB).flatMap((c) => c.子类.map((x) => x.名)) : (q.分组 || []).map((g) => String(g?.名 || '')); const at0 = (n) => (order.indexOf(n) < 0 ? 1e9 : order.indexOf(n)); if (order.length) groups.sort((x, y) => at0(x) - at0(y)); } // 图鉴来的：页签照图鉴里写明的子类先后排；卡里自己的：写了「分组」照它排，没写照选项的先后
      const cutN = subCut(groups); const vol = volCut(groups);
      const sel = all.find((o) => a.on.includes(o.key));
      const at = (ui.tjAt ||= {})[id] || {};
      let cur = groups.includes(at.tab) ? at.tab : groups[0];
      if (sel && at.sel !== sel.key) cur = groupOf(sel); // 选中的换了（小狗随机、照彩蛋填的）：页签跟过去
      ui.tjAt[id] = { tab: cur, sel: sel?.key || '' };
      // 点中一格：底下那张小卡（简介、你是哪一个）要是还在屏幕外头，轻轻带上来
      const show = () => requestAnimationFrame(() => b.querySelector(`.xg-q[data-q="${id}"] .xg-tjnote`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
      const pic = (o, cls = '') => (o.codex ? (Codex.entryOf(LIB, o.codex) ? tjIcon(Codex.entryOf(LIB, o.codex), cls) : null) : optIcon(o, cls));
      const tile = (o) => { const on = a.on.includes(o.key); return el('div', { class: `xg-tjcell ${on ? 'on' : ''}`, role: 'button', ariaLabel: o.show, ariaPressed: String(on), onclick: () => { tapOpt(o); if (!on) show(); } }, [pic(o), el('small', { text: tileName(o.show) })]); };
      const here = all.filter((o) => groupOf(o) === cur);
      tabs = el('div', { class: 'xg-cats wrap' }, groups.map((g, i) => el('span', { class: g === cur ? 'on' : '', role: 'button', text: (vol ? g.slice(vol[i]) : g.slice(cutN)) || '别的', title: g, onclick: () => { ui.tjAt[id] = { tab: g, sel: sel?.key || '' }; again(); } })));
      shelf = here.some((o) => o.codex || o.图) ? el('div', { class: 'xg-tjgrid pick' }, here.map(tile)) : el('div', { class: 'xg-chips' }, here.map((o) => chip(o.show, a.on.includes(o.key), () => { const on = a.on.includes(o.key); tapOpt(o); if (!on) show(); }, 'opt')));
    }
    // 选中的图鉴条目：能看一眼资料，能补一句只对这一本算数的话（两个人选了同一条，各补各的）
    const ref = Codex.cleanRef(q.图鉴);
    const both = ref?.归属 === '双方';
    const notes = tj.filter((o) => a.on.includes(o.key)).map((o) => {
      const e = Codex.entryOf(LIB, o.codex);
      return el('div', { class: `xg-tjnote ${grid ? 'rich' : ''}` }, [
        el('div', {}, [grid && e ? tjIcon(e, 'sm') : null, el('b', { text: o.show }), both ? null : el('small', { text: `算在${whoSay(ref.归属, p)}名下` }), el('u', { text: '看资料', role: 'button', onclick: () => go(o.show, (b2) => entryPage(b2, o.codex)) })]),
        grid && e?.简介 ? el('p', { text: e.简介 }) : null,
        area(a.note?.[o.codex] || '', `给「${o.show}」补一句，只对这一本算数。可以不写`, (v) => { (a.note ||= {})[o.codex] = v; keep(); sync(); }),
      ]);
    });
    // 选中的是卡里自己的选项、又带着简介或者「甲为……，乙为……」的（一对身份）：底下一张小卡——图、名字、简介，两格「我是哪一个」。
    // 点一下定下你是甲还是乙，都不点就是小狗看着人来定。要补一句，用「自己写」
    for (const o of all.filter((x) => !x.codex && a.on.includes(x.key))) {
      const r = rolesOf(o)?.names;
      if (!o.简介 && !r) continue;
      const now = a.role?.[roleKey(o)] || '';
      const setRole = (k) => { mine(); (a.role ||= {})[roleKey(o)] = now === k ? '' : k; again(); };
      notes.push(el('div', { class: 'xg-tjnote rich' }, [
        el('div', {}, [optIcon(o, 'sm'), el('b', { text: o.show })]),
        o.简介 ? el('p', { text: o.简介 }) : null,
        r ? el('div', { class: 'xg-chips' }, [['甲', r[0]], ['乙', r[1]]].map(([k, n]) => chip(`${p.user || '你'}是${n}`, now === k, () => setRole(k), 'opt'))) : null,
      ]));
    }
    const showOwn = a.open || !!a.own.trim();
    const ownChip = chip('✎ 自己写', showOwn, () => { clearTimeout(ui.later); if (showOwn && !a.own.trim()) a.open = false; else if (showOwn) { a.own = ''; a.open = false; } else { a.open = true; a.dog = false; } again(); }, 'dash');
    if (grid) return el('div', { class: 'xg-in' }, [line, tabs, shelf, el('div', { class: 'xg-chips' }, [dogChip, ownChip]), ...notes, showOwn ? ownBox() : null]);
    return el('div', { class: 'xg-in' }, [line, el('div', { class: 'xg-chips' }, [...plain, ...tjChips, dogChip, ownChip]), ...notes, showOwn ? ownBox() : null]);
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
    return el('div', { class: 'xg-in' }, [box, null, tags]);
  };
  // 临时追加：只进这一回开的书，卡不动
  const adds = () => (P.codex || []).map((x, i) => ({ x, i, e: Codex.entryOf(LIB, x.编号?.[0]) })).filter((x) => x.e);
  const saidAdd = () => { const l = adds(); return el('p', { class: `xg-av ${l.length ? '' : 'none'}` }, l.length ? l.map(({ x, e }) => `${e.名字}（${whoSay(x.归属, p)}）`).join('、') : '可以不加'); };
  const optsAdd = () => el('div', { class: 'xg-in' }, [
    ...adds().map(({ x, i, e }) => el('div', { class: 'xg-tjnote' }, [el('div', {}, [el('b', { text: e.名字 }), el('small', { text: `算在${whoSay(x.归属, p)}名下${x.小节 ? `，只带：${x.小节.join('、')}` : ''}` }), el('u', { class: 'warn', text: '拿掉', role: 'button', onclick: () => { P.codex.splice(i, 1); again(); } })]), x.说明 ? el('p', { text: `补的一句：${x.说明}` }) : null])),
    el('div', { class: 'xg-chips' }, chip('＋ 去图鉴里挑一条', false, () => { tjUi.add = null; go('从图鉴里再加一条', (b2) => addPage(b2, card, P)); }, 'dash')),
  ]);
  const face = (id, on) => { if (id === '@') return on ? castOpen(go2) : castSaid(go2); if (id === '+') return on ? optsMore() : saidMore(); if (id === '#') return on ? optsAdd() : saidAdd(); const q = qs.find((x) => x.编号 === id); return on ? opts(q) : said(q); };
  if (go2.char) b.append(row('@', '这一次，想和谁一起穿越？'));
  b.append(rollRow);
  for (const q of qs) {
    const a = ansOf(P, q);
    const lock = a.rnd ? el('i', { class: `xg-lock ${a.lock ? 'on' : ''}`, svg: a.lock ? LOCK : UNLOCK, role: 'button', ariaLabel: a.lock ? '锁上了，再抽也不变' : '锁住这一样', onclick: () => { a.lock = !a.lock; again(); } }) : null;
    b.append(row(q.编号, named(q.问, p), lock, !optsOf(q, p).length ? '填空' : q.多选 ? '多选' : '单选'));
    if (stuck.has(q.编号)) b.append(el('p', { class: 'xg-tip warn xg-stuck', text: '锁着的这一样跟前面对不上了。开锁，或者改前面那道题。' }));
  }
  if (card.图鉴追加 !== false && LIB.条目.length) b.append(row('#', '从图鉴里再加一条？'));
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
const wantChip = (w, p, on, tap, open) => (on || open ? el('span', { class: `xg-chip open ${on ? 'on' : ''}`, role: 'button', onclick: tap }, w.原型 ? [el('b', { text: w.名 }), w.地点 ? el('em', { text: w.地点 }) : null, el('small', { class: 'xg-lore', text: named(w.原型, p) }), el('span', { class: 'xg-pre', text: named(w.字, p) })] : [el('b', { text: w.名 }), named(w.字, p)]) : chip(w.名, false, tap));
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
// 一行文风：点一下就是要它。有几版的把版名摆出来，直接点哪一版就是哪一版。「看全文」是发给小狗的那段指令，选之前能挨个看
function toneLine(t, { cur, p, tap, again }) {
  const on = !!cur && t.id === (cur.of || cur.id);
  const now = on ? cur : t;
  const open = ui.toneFull === t.id;
  return el('div', { class: `xg-tone ${on ? 'on' : ''}`, role: 'radio', ariaChecked: String(on), onclick: () => tap(now) }, [el('i', { class: 'dot' }), el('p', {}, [el('b', { text: t.name }), t.note ? el('small', { text: named(t.note, p) }) : null,
    t.vers ? el('span', { class: 'xg-tvers' }, t.vers.map((v) => el('span', { class: on && now.vid === v.id ? 'on' : '', role: 'button', text: v.t, onclick: (e) => { e.stopPropagation(); tap(v.id === t.vid ? t : toneOf(v.id)); } }))) : null,
    open ? el('span', { class: 'xg-tfull', onclick: (e) => e.stopPropagation() }, [el('em', { text: '发给小狗的话' }), named(now.text, p)]) : null]),
  el('u', { class: 'xg-tmore', role: 'button', text: open ? '收起' : '看全文', onclick: (e) => { e.stopPropagation(); ui.toneFull = open ? '' : t.id; again(); } })]);
}
// 该AU适配文风：两行折着，点开单选；选中的再点一下就是不要了。选好了自己合上，跟设定那一页一样。
// o.tone 记着选了哪一种（情节页是这一单，章末是这一本），叠了一层的是「主的+次的」。小狗随机不碰它；这张卡没配文风就整块不摆。
// 标题右边一颗骰子：在这个位面配好的里头随手抽一种，再点重抽，不花次数；叠着的那一层留着。
// 这张卡没配的，去文风库里挑；雨时的还没导进来，这儿摆一个「导入」。save：不重画，只把选好的存下来（从文风库里挑回来的时候用）
function toneRow(pane, card, o, p, again, save = keep) {
  const fit = Tones.shown(tonesOf(card));
  const wait = !TONES.some((t) => t.src === 'ys') && (card?.适配文风 || []).some((k) => /^ys\d/.test(String(k))); // 配了雨时的，原文还没导
  if (!fit.length && !toneOf(o.tone) && !wait) return null;
  const sub = () => el('p', { class: 'xg-sub', text: '想让小狗用怎样的笔触，记录这一次的故事？' });
  const face = (id, on) => {
    const cur = toneOf(o.tone); // 每次画都现看：选好自己合上的时候，用的还是选之前搭的这一套
    const main = Tones.mainOf(cur); const over = Tones.subOf(cur);
    if (!on) {
      const open = cur && ui.toneFull === (main || over).id;
      return el('div', {}, [sub(), cur ? el('div', { class: 'xg-tnow' }, [el('p', { class: 'xg-av', text: Tones.toneName(cur) }), el('u', { class: 'xg-tmore', role: 'button', text: open ? '收起' : '看全文', onclick: (e) => { e.stopPropagation(); ui.toneFull = open ? '' : (main || over).id; again(); } })]) : el('p', { class: 'xg-av none', text: '小狗自由发挥' }), open ? el('span', { class: 'xg-tfull', onclick: (e) => e.stopPropagation() }, [el('em', { text: '发给小狗的话' }), named(cur.text, p)]) : null].filter(Boolean));
    }
    const list = [...fit];
    if (main && !list.some((x) => x.id === (main.of || main.id))) list.push(toneOf(main.of || main.id)); // 选着的不在这张卡配的里头（或者是旧稿）：也摆出来，好取消
    const subs = TONES.filter((t) => t.sub && !t.of);
    return el('div', { class: 'xg-in' }, [sub(),
      list.length ? el('div', { class: 'xg-tones', role: 'radiogroup' }, list.map((t) => toneLine(t, { cur: main, p, tap, again }))) : null,
      ...(subs.length ? [el('p', { class: 'xg-tnew', text: '再叠一层' }), el('div', { class: 'xg-chips' }, subs.map((t) => { const has = over?.id === t.id; return el('span', { class: `xg-chip ${has ? 'on open' : ''}`, role: 'button', onclick: () => { o.tone = Tones.joinId(main, has ? null : t); again(); } }, has ? [el('b', { text: t.name }), named(t.note, p)] : t.name); }))] : []),
      wait ? el('div', { class: 'xg-acts mid' }, el('span', { class: 'xg-btn', role: 'button', text: '导入', onclick: bringTones }))
        : TONES.some((t) => !t.old && !t.of && !fit.includes(t)) ? el('p', { class: 'xg-link xg-tall' }, el('u', { role: 'button', text: '全部文风', onclick: () => openTones({ cur: () => toneOf(o.tone), take: (tid) => { o.tone = tid; save(); } }) })) : null].filter(Boolean));
  };
  const { flip, row } = folder(pane, 'openT', face, 'tone');
  const tap = (t) => {
    clearTimeout(ui.later);
    const cur = toneOf(o.tone);
    const off = Tones.mainOf(cur)?.id === t.id;
    o.tone = Tones.joinId(off ? null : t, Tones.subOf(cur));
    again();
    if (!off) ui.later = setTimeout(() => { if (ui.openT === 'tone' && pane.isConnected) flip('tone'); }, 240);
  };
  const r = row('tone', '该AU适配文风');
  r.querySelector('.xg-qh b').prepend(el('i', { class: 'xg-nib', svg: NIB }));
  if (fit.length) r.querySelector('.xg-qh').append(el('span', { class: `xg-dice ${Date.now() - (ui.diced || 0) < 400 ? 'roll' : ''}`, role: 'button', ariaLabel: '掷骰子', svg: DICE, onclick: (e) => {
    e.stopPropagation(); clearTimeout(ui.later);
    const cur = toneOf(o.tone); const now = Tones.mainOf(cur);
    const rest = fit.filter((t) => t.id !== (now?.of || now?.id)); // 跟现在选着的不重样
    o.tone = Tones.joinId(pickN(rest.length ? rest : fit, 1)[0], Tones.subOf(cur));
    ui.toneFull = ''; ui.diced = Date.now();
    again();
  } }));
  return r;
}
function wantPane(b, card, P, p, again, sync) {
  const groups = groupsOf(card);
  const wants = wantsOf(card);
  const kW = `want:${card.编号}`;
  const all = !!ui.more[kW];
  const tapWant = (w) => { P.want = P.want.includes(w.名) ? P.want.filter((x) => x !== w.名) : card.梗单选 ? [w.名] : [...P.want, w.名]; again(); };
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

// 卡里说过不凑一起的两样（随机的时候会避开），读者自己两边都选了：不拦，开书前说一声。回那个字，没有就是 ''
function oddPair(card, P, p) {
  const mix = card.随机搭配;
  const [qa, qb] = (mix?.题目 || []).map((id) => questions(card).find((q) => q.编号 === id));
  if (!qa || !qb) return '';
  const said = (q) => { const O = optsOf(q, p); return (P.a[q.编号]?.on || []).map((k) => O.find((o) => o.key === k)?.字).filter(Boolean); };
  const b = said(qb);
  return said(qa).find((x) => (mix.排除[x] || []).some((y) => b.includes(y)) && b.includes(x)) || '';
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
  const fix = relink(card, P, p); // 联动：跟前面对不上的先收拾掉；读者锁着的不动，底下说一声
  if (fix.gone.length) keep();
  const tone = toneOf(P.tone);
  const said = toneSay(tone, p);
  const tail = tone ? [[`文风：${Tones.toneName(tone)}`, said.text + (said.chat ? `\n${Dog.fill(Dog.TONE_CHAT, p)}` : '')]] : [];
  const Q = lucky(card, P) ? { ...P, hid: { ...P.hid, 梗: '' } } : P; // 一则都没点：出发才抽，这会儿两面都只写「随机一则」
  const real = [...brief(card, Q, p), ...tail];
  const pub = [...brief(card, Q, p, false), ...tail];
  const hidden = JSON.stringify(real) !== JSON.stringify(pub); // 有没有只给小狗看的东西
  const parts = tjUi.real && hidden ? real : pub;
  const rolled = questions(card).some((q) => P.a[q.编号]?.rnd);
  const lost = Codex.gaps(LIB, card);
  const odd = oddPair(card, P, p);
  const lent = Mix.find(CARDS, P.borrow);
  if (P.borrow && !lent) delete P.borrow; // 借出规则的那张卡收走了
  const mixOff = lent ? mixOdd(card, P, p) : '';
  b.append(el('p', { class: 'xg-note' }, [dog(), '这一趟交给小狗的就是下面这些，没选的不会带上。']),
    el('div', { class: 'xg-acts left' }, [rolled ? el('u', { text: '再抽一次', role: 'button', onclick: () => { if (roll(card, P).length) { keep(); redraw(); } else say('info', '抽到的都上了锁，先开一把再抽。'); } }) : null, el('u', { text: '复制', role: 'button', onclick: () => copy(parts.map(([t, x]) => `【${t}】\n${x}`).join('\n\n')) })]));
  if (lent) b.append(el('p', { class: 'xg-tip', text: `借来的规则：《${short(lent.from)}》${lent.rule.名}` })); // 那一段排在很下面，顶上先说一声借的是哪条
  if (lent || ui.mix === card.编号) b.append(el('div', { class: 'xg-acts left' }, [
    el('u', { text: lent ? '换一条规则' : '借一条规则', role: 'button', onclick: () => { if (mixRule(card, P, p, lent ? `${P.borrow.from}/${P.borrow.id}` : '')) { ui.mix = card.编号; keep(); redraw(); } else say('info', '照现在的设定，没有能借的规则。'); } }),
    lent ? el('u', { text: '不借了', role: 'button', onclick: () => { delete P.borrow; mixFree(P); ui.mix = card.编号; keep(); redraw(); } }) : null,
    lent && ui.pot === card.编号 ? el('u', { class: 'xg-potlock', text: P.borrow.lock ? '已锁住' : '锁住这条', role: 'button', ariaPressed: String(!!P.borrow.lock), onclick: () => { P.borrow.lock = !P.borrow.lock; redraw(); } }) : null]));
  if (mixOff) b.append(el('p', { class: 'xg-tip warn', text: mixOff }));
  if (odd) b.append(el('p', { class: 'xg-tip warn', text: `两边都选了「${odd}」。小狗照你选的写。` }));
  if (fix.stuck.length) b.append(el('p', { class: 'xg-tip warn', text: `${fix.stuck.map((q) => `「${qName(q, p)}」`).join('')}锁着的那一样跟前面对不上。小狗照你锁的写。` }));
  if (lost.length) b.append(el('p', { class: 'xg-tip warn', text: named(`「${card.名字}」引用的图鉴有对不上的：${lost.map((x) => `${x.在哪儿}缺${x.缺什么}`).join('；')}。缺的那部分这一趟不会带上。去图鉴里补导，或者在题目里重选。`, p) }));
  parts.forEach(([t, text]) => b.append(part(t, text)));
  if (hidden) b.append(el('p', { class: 'xg-link' }, el('u', { class: 'xg-tjreal', text: tjUi.real ? '收起隐藏设定' : '查看实际发送内容（含隐藏设定）', role: 'button', onclick: () => { tjUi.real = !tjUi.real; redraw(); } })));
  if (!p.char) return void b.append(el('p', { class: 'xg-tip', text: '还没打开角色。' }));
  b.append(el('div', { class: 'xg-go', role: 'button', onclick: () => setOut(card, P, after) }, [dog(), '小狗，带路']), el('p', { class: 'xg-link' }, el('u', { text: '先放上书架，晚点再写', role: 'button', onclick: () => setOut(card, P, after, false) })));
}

// ---------- 书架 ----------
// 书侧着放，露出书脊。同一张角色卡的，或者同一个位面的，放在同一层；点一下书脊，抽出来的是一张书签
const catOf = (x) => x.cat || cardOf(x.world)?.分类 || '';
const BAND = { 奇幻异闻: '#8dcab5', 身份设定: '#f39d92', 时空异常: '#8fb9cf', 特殊关系: '#e8ae4c', 现代世界: '#a3b6c4', 古代世界: '#df9574', 幻想世界: '#b797da', 原作穿越: '#bfae7d', 原世界番外: '#e0bf55', 自定义: '#d7c4a9', 时光洪流: '#ba7652' }; // 书脊上那两道箍，比书皮深一点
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
  // 书脊整根是画出来的（spine.js），书名和底下那枚小图案贴上去。箍往两边各鼓出一格，所以比书身宽两格
  const C = Spine.CELL;
  h = Math.max(h + 8, 2 * Math.ceil((Math.max(...cols.map((l) => l.length)) * (two ? 12.5 : 13) + (Spine.HEAD + Spine.FOOT) * C + 4) / 2)); // 书名长的，书跟着长高
  node.style.cssText = `--w:${w + C * 2}px;--h:${h}px;background-image:url(${Spine.spineArt({ w: w / C, h: h / C, c: skin.pastel, d: skin.band, seed, rib: writingOn(x) })})`;
  const art = bookArt(x);
  const star = () => el('i', { class: 'star', svg: PX.star });
  if (seal || !art) node.append(seal || star());
  else { // 一格两个界面像素，摆在正中间
    const pic = el('img', { src: markOf(art), alt: '', onload: () => { pic.width = Math.round(pic.naturalWidth / MARK * C); pic.style.left = `${Math.round((w + C * 2 - pic.width) / 2)}px`; }, onerror: () => pic.replaceWith(star()) });
    node.append(pic);
  }
  return node;
}
function shelfPage(b) {
  const s = conf();
  const by = s.by === 'world' ? 'world' : 'char';
  const board = (name, more, n) => el('div', { class: 'bd' }, name ? el('div', { class: 'plate' }, [el('b', { text: name }), el('small', { text: `${more ? `${more}，` : ''}${n} 本` })]) : null);
  const rack = (l) => el('div', { class: 'xg-case' }, [...l.map((g) => el('div', { class: 'xg-lay' }, [el('div', { class: 'bk' }, g.books.map((x) => spine(x, by))), board(g.name, g.more, g.books.length)])), ...Array.from({ length: Math.max(0, 3 - l.length) }, () => el('div', { class: 'xg-lay none' }, [el('div', { class: 'bk' }), board()]))]);
  if (!s.shelf.length) return void b.append(el('div', { class: 'xg-sit' }, el('img', { class: `xg-toon ${dogNow()}`, src: `${HERE}px/${dogNow()}.png`, alt: '' })), el('p', { class: 'xg-tip mid', text: '书架还空着。点底下的传送门，去开第一本。' }), rack([]));
  const now = s.shelf.find((x) => x.id === s.recent) || s.shelf[0];
  b.append(el('div', { class: 'xg-desk' }, [cover({ cat: catOf(now), title: now.title, size: 'desk', tap: () => openBook(now), art: bookArt(now) }), el('div', {}, [el('b', { text: now.title }), el('p', { text: `${now.worldName}，${howFar(now)}` }), el('span', { class: 'xg-btn', role: 'button', text: now.n ? '接着读' : '翻开', onclick: () => openBook(now) })])]),
    el('div', { class: 'xg-by' }, capsule([['char', '按角色'], ['world', '按位面']], by, (k) => { s.by = k; keep(); redraw(); })), rack(layers(s.shelf, by)),
    el('p', { class: 'xg-tip', text: `一共 ${s.shelf.length} 本` }));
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
  const l = questions(card).filter((q) => filled(P.a[q.编号])).map((q) => { const a = P.a[q.编号]; return [named(q.问, p).replace(/[？?]\s*$/, ''), a.dog ? '小狗决定' : [...optsOf(q, p).filter((o) => a.on.includes(o.key)).map((o) => o.show), String(a.own || '').trim()].filter(Boolean).join('、')]; }).filter(([, t]) => t);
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
  const art = bookArt(x);
  const pic = art ? el('img', { src: markOf(art), alt: '', onload: () => { pic.width = Math.round(pic.naturalWidth / MARK * 3); }, onerror: () => pic.remove() }) : el('i', { svg: PX.star });
  const top = el('div', { class: 'top' }, [pic, el('div', {}, [el('b', { text: x.title }), el('small', { text: x.worldName })])]);
  let inside;
  if (!book) inside = [el('p', { class: 'xg-tip', text: `${err}。这本书的文件可能被挪走或删掉了。` }), dropBtn(x)];
  else {
    const at = new Date(book.at || x.at || Date.now());
    const pick = book.setup?.pick || {};
    const set = chosen(book);
    const card = cardOf(book.world);
    const more = card ? moreText(card, pick, leadOf(book)) : String(pick.more || '').trim();
    const want = [...new Set([...(pick.hid?.梗 !== undefined ? [LUCK] : []), ...(pick.want || []), ...(pick.wantOwn || []), ...book.chapters.flatMap((c) => c.wn || [])])];
    const line = (t, v) => [el('dt', { text: t }), el('dd', { text: v })];
    inside = [
      el('dl', {}, [line('出场', leadOf(book).all.join('、')), line('文风', Tones.toneName(toneOf(book.tone)) || '小狗自由发挥'), line('开书', `${at.getFullYear() === new Date().getFullYear() ? '' : `${at.getFullYear()} 年 `}${at.getMonth() + 1} 月 ${at.getDate()} 日`)]),
      el('h5', { text: '当时选的设定' }),
      ...(set.length || more ? [...set.map(([q, t]) => el('p', { class: 'qa' }, [el('em', { text: q }), t])), more ? el('p', { class: 'qa' }, [el('em', { text: '自己补充的' }), more]) : null] : [el('p', { class: 'qa', text: '一样都没指定，全交给小狗了' })]),
      want.length || pick.say?.trim() ? el('h5', { text: '点过的梗' }) : null,
      want.length ? el('div', { class: 'g' }, want.map((t) => el('span', { text: t }))) : null,
      pick.say?.trim() ? el('p', { class: 'qa', text: `「${pick.say.trim()}」` }) : null,
    ];
  }
  const n = book ? book.chapters.length : x.n;
  const words = book ? wordsOf(book) : x.words;
  me.veil = el('div', { class: 'xg-veil', onclick: (e) => { if (e.target === me.veil) closeMark(); } }, el('div', { class: 'xg-mark', role: 'dialog', ariaLabel: `《${x.title}》的书签`, style: `--c:${skinOf(x).pastel}` }, [
    el('i', { class: 'rib', svg: PX.ribbon }), top, el('div', { class: 'in xg-scroll' }, inside),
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
    const tag = chatTag(true);
    relink(card, P, lead); // 联动：出发前再收拾一遍
    hideRoll(card, P, lead);
    const lent = Mix.find(CARDS, P.borrow);
    const egg = lent || ui.mix === card.编号 ? null : eggDraw(card, P, tag, P.egg || ''); // 大混池里的书先不触发彩蛋
    if (P.egg && !egg) say('info', '设定对不上那枚蛋了，这一本照普通的写。');
    if (egg && tag) busyIn(tag).add(egg.编号);
    if (lucky(card, P)) (P.hid ||= {}).梗 = egg ? '' : luckyWant(card, P); // 遇上彩蛋就写彩蛋
    drewAdd(card, P.want[0] || P.hid?.梗);
    const book = { 格式: '小狗的书 1', id: newId(), title, auto: true, world: card.编号, worldName: card.名字, cat: card.分类, pair: { char: p.char, user: p.user, key: p.key }, ...(lead.plain ? {} : { cast }), setup: { parts: egg ? eggParts(brief(card, P, lead), egg, lead) : brief(card, P, lead), pub: brief(card, P, lead, false), codex: codexOf(card, P, lead).blocks, pick: structuredClone(P), ...(lent ? { borrow: { from: lent.from.编号, fromName: lent.from.名字, id: lent.rule.编号, name: lent.rule.名 } } : {}), ...(egg ? { egg: { id: egg.编号, tag, asked: !!P.egg } } : {}) }, tone: toneOf(P.tone)?.id || '', from: P.from || '', chapters: [], at: Date.now() };
    delete P.egg; delete P.borrow; ui.mix = '';
    const path = await Books.put(book);
    const s = conf();
    const x = { id: book.id, path, title, world: card.编号, worldName: card.名字, cat: card.分类, char: p.char, user: p.user, key: p.key, ...(lead.plain ? {} : { who: cast.on }), n: 0, words: 0, at: book.at };
    loaded.set(book.id, book);
    delete P.codex; tjUi.real = false; // 临时加的那几条只进这一本
    s.shelf.unshift(x); after?.(); keep();
    ui.tab = 'shelf'; stack = stack.slice(0, 1);
    openBook(x);
    if (go1) write(x, book, { kind: 'first', view: P.view });
  } catch (e) { delete P.hid; say('error', `没放上书架：${e.message || '书没存上'}`); } finally { opening = false; }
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
// 存在书里的是原稿；真发出去的是 matsNow 照现在的设置再筛过的一份，关掉的、收拾掉的不会从旧的里头补回来
async function material(book) {
  const c = ctx();
  const { key, char, user } = book.pair;
  const who = { char, user };
  const old = book.mats || {};
  const out = { ...old };
  if (c.characters?.some((x) => x.avatar === key)) {
    const lore = await loreOf(key);
    const me = c.characters.find((x) => x.avatar === key);
    out.card = Dog.cardText(me, who, 'raw') ? Dog.cardText(me, who, hotWay()) : old.card || ''; // 卡没读出来才用上回的；读出来了、照设置收拾得一个字不剩，那就是空的
    const l = conf().read.lore ? Dog.loreRows(lore.flatMap((k) => k.entries.filter((e) => readIt(key, k.name, e))), who, hotWay()) : [];
    out.lore = l.join('\n\n'); out.loreN = l.length;
    if (pair().key === key && c.name1 === user) {
      const said = c.powerUserSettings?.persona_description;
      out.persona = typeof said === 'string' ? heard(said, who).text : old.persona || '';
      if (old.chat === undefined) { const l = chatN(book) ? Dog.chatRows(c.chat, chatN(book), who, hotWay()) : []; out.chat = l.join('\n\n'); out.floors = l.length; }
      if (old.mem === undefined) out.mem = await memText(book, who, chatN(book));
    }
  }
  return (book.mats = out);
}
function matsNow(book) {
  const m = book.mats || {};
  const w = (t) => Dog.wash(t, hotWay()).text;
  return { ...m, card: w(m.card), persona: w(m.persona), lore: conf().read.lore ? w(m.lore) : '', chat: chatN(book) ? w(m.chat) : '',
    mem: (Array.isArray(m.mem) ? m.mem : []).filter((x) => { const s = MEM.find((y) => y.name === x?.name); return !s || memOn(s, book); }).map((x) => ({ ...x, text: w(x.text) })) };
}
// 这次小狗带了什么：书架、枕边梦各记最近一轮。只记几样、几条、多少字，不记里头写了什么。照真正发出去的那几条消息数，没放进去的不算
function bring(kind, messages, list, more) {
  const all = messages.map((x) => x.content).join('\n');
  const rows = []; const none = [];
  for (const [name, bits, unit, n] of list) {
    const l = [bits].flat().map((t) => String(t || '').trim()).filter((t) => t && all.includes(t));
    const k = n ?? (Array.isArray(bits) ? l.length : 0);
    if (l.length) rows.push([name, unit && k ? `${k} ${unit}` : '', Dog.count(l.join(''))]); else none.push(name);
  }
  return ((conf().brought ||= {})[kind] = { at: Date.now(), rows, none, all: Dog.count(all), calls: 0, end: '', ...more });
}
const codexBits = (parts) => parts.filter(([k]) => k.startsWith('图鉴')).map(([, t]) => t);
const penBits = (pen) => (pen ? [pen.text, pen.tail, pen.think, pen.end, ...Object.values(pen.task || {}), ...(pen.lay || []).map((x) => x.t)] : []);
const bagTime = (at) => { const d = new Date(at); return `${d.getMonth() + 1} 月 ${d.getDate()} 日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const bagView = (z, told) => el('div', { class: 'xg-bag' }, [...z.rows.map(([n, u, c]) => [n, [u, `${c} 字`].filter(Boolean).join('，')]), z.none.length ? ['没带', z.none.join('、')] : null, z.solo ? ['本楼', '这一场没参考'] : null, z.all ? ['一共', `${z.all} 字`] : null, ['发出', z.calls ? `${z.calls} 次请求` : '没发出去'], told ? null : ['结果', z.end || '还没有回音']].filter(Boolean).map(([a, b]) => el('p', {}, [el('b', { text: a }), el('span', { text: b })])));
function bagPage(b, kind) {
  const z = conf().brought?.[kind];
  if (kind === 'dream' && dskip && dskip.at > (z?.at || 0)) b.append(el('div', { class: 'xg-sec' }, [el('b', { text: bagTime(dskip.at) }), el('small', { text: '先没做梦' })]), el('p', { class: 'xg-tip near', text: `${Floor.WHY[dskip.why].say}没有抽书，也没有发请求。` }));
  if (!z) return void b.append(el('p', { class: 'xg-tip', text: kind === 'dream' ? '还没做过梦。' : '还没写过书。' }));
  b.append(el('div', { class: 'xg-sec' }, [el('b', { text: bagTime(z.at) }), el('small', { text: z.what || '' })]), bagView(z));
}
const bagLine = (kind) => lineTo('上次带了什么', conf().brought?.[kind] ? bagTime(conf().brought[kind].at) : '还没有', () => go('上次带了什么', (b) => bagPage(b, kind)));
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
  const me = job = { x, book, ch, no, finish, tone: tone?.id || '', tn: Tones.toneName(tone), from: base?.text || '', title: base?.title || '', text: '', raw: '', t0: Date.now(), state: 'think', ctrl: new AbortController() };
  fails.delete(x.id);
  if (!finish) x.read = { c: no, y: 0 };
  tell();
  if (!finish && body.now?.book === x.id) body.now.top();
  const beat = setInterval(tick, 1000);
  let bag = null;
  try {
    book.mats = await material(book);
    const lead = leadOf(book);
    const pen = await style(lead, book.cat === '原世界番外');
    const mats = matsNow(book);
    const gone = past(book, no);
    const said = tone ? toneSay(tone, lead) : null;
    const messages = Dog.compose({
      pen, tone: tone ? { ...said, shift: !finish && !!was && (was.vers[was.on]?.tone || '') !== tone.id } : null, book: { ...book, mats }, ch, ...gone, done: wished(book, no),
      tags: conf().tag, redo: again && note.trim() ? { note: note.trim() } : null, half: me.from, more: base && !base.cut ? Math.max(500, ch.min - Dog.count(base.text)) : 0, plan: base?.mull || '', lock: lockNow(),
    });
    bag = bring('book', messages, [['角色卡', mats.card], ['你的人设', mats.persona], ['世界书', mats.lore, '条', mats.loreN], ...mems().map((m) => [m.name, mats.mem.find((y) => y.name === m.name)?.text]), ['原来的正文', mats.chat, '楼', mats.floors], ['前面的章', gone.prev.map((v) => v.text), '章'], ['前情记录', gone.memo], ['图鉴', codexBits(book.setup.parts)], ['文风', said?.text], ['写作预设', penBits(pen)]], { id: x.id, what: `第 ${no + 1} 章` });
    const got = await Dog.ask(api, messages, { signal: me.ctrl.signal, headers: csrf, onCall: () => { bag.calls++; }, onText: (o) => { me.raw = o.text; me.mind = o.mind; me.fresh = true; tick(); } });
    const parsed = Dog.sheet(got.text, true, conf().tag);
    shutSay(api, got.shut);
    if (!parsed.text && got.cut === 'stop') { bag.end = '你让它停下的，一个字都还没写'; if (fresh) book.chapters.splice(no, 1); say('info', '停下了，一个字都还没写。'); return; }
    const sh = Dog.receive(got, parsed);
    const add = (k, t) => (t ? { [k]: [finish ? base[k] : '', t].filter(Boolean).join('\n\n＊\n\n') } : {});
    const mulls = { ...add('mull', sh.mull), ...add('mind', got.mind?.trim()) };
    const cut = sh.cut;
    if (sh.aside) mulls.aside = [finish && base.aside, sh.aside].filter(Boolean).join('\n');
    if (finish) Object.assign(base, { title: base.title || sh.title, text: seam(me.from, sh.text), memo: sh.memo || base.memo, cut, ...mulls });
    else { ch.vers.push({ title: sh.title, text: sh.text, memo: sh.memo, at: Date.now(), cut, by: api.model, ...mulls, ...(!sh.mull && Dog.mullTag(pen, conf().tag) ? { skip: 1 } : {}), ...(tone ? { tone: tone.id, tn: Tones.toneName(tone) } : {}) }); ch.on = ch.vers.length - 1; }
    bag.end = `${cut ? (CUT[cut] || '停在半路。').replace(/。$/, '') : '写好了'}，${Dog.count(sh.text)} 字`;
    if (book.auto && sh.book) { book.title = sh.book; book.auto = false; x.title = sh.book; retitle(x); }
    if (fresh) tally(book);
    { const g = book.setup.egg; if (g && !g.done && ch.kind === 'first' && !cut) { g.done = true; eggSettle(g.id, g.tag, g.asked); } }
    x.at = Date.now();
    await saveBook(book, x);
    forget();
    if (root.hidden || body.now?.book !== x.id) say('success', `《${book.title}》第 ${no + 1} 章${cut ? '停在半路，写好的都留着。' : '写好了。'}`);
  } catch (e) {
    if (e?.noStory && me.jotted) forget();
    if (fresh && !ch.vers.length) book.chapters.splice(book.chapters.indexOf(ch), 1);
    (bag ||= bring('book', [], [], { id: x.id, what: `第 ${no + 1} 章` })).end = String(e.message || e).replace(/。$/, ''); keep();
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
const asideNote = (v) => { // 模型在故事外头说的那一句：另放着，不拼进下一章
  if (!v?.aside) return null;
  const p = el('div', { class: 'xg-aside-t', hidden: true }, String(v.aside).split('\n').filter((t) => t.trim()).map((t) => el('p', { text: t.trim() })));
  const h = el('div', { class: 'xg-aside-h', role: 'button', 'aria-expanded': 'false', onclick: (e) => { e.stopPropagation(); p.hidden = !p.hidden; h.setAttribute('aria-expanded', String(!p.hidden)); } }, [el('span', { text: '小狗另外收起的话' }), di('down')]);
  return el('div', { class: 'xg-aside' }, [h, p]);
};
const CUT = { refusal: '模型在这里停止了写作。', aside: '最后一句像是写作回复，小狗另收着了。', held: '接口那头把后面的拦下了，停在这儿了。', half: '接口话说到一半就停了，没说为什么。', stop: '你让它停在这儿的。', slow: '接口半天没有字过来，停在这儿了。', net: '网断了，停在这儿了。', length: '接口说写到长度上限了，停在这儿了。', gone: '写到一半酒馆被关掉了，停在这儿了。' };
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
    el('div', { class: 'hd', role: 'button', onclick: flip }, [el('i', { class: 'xg-paw', svg: PX.paw }), name, n, el('i', { class: 'arr', svg: DOWN })]), bd,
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
  foldTone(); // 开书那页选文风的一栏没合上就带路了：翻开书的时候收好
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
    if (!ch) return void box.replaceChildren(...[el('div', { class: 'xg-empty' }, [el('i', { class: 'xg-dog big', svg: DOG_BIG }), el('p', { text: '这本书还没动笔。' })]), oops, f ? null : el('div', { class: 'xg-go', role: 'button', onclick: () => write(x, book, { kind: 'first', view: book.setup.pick?.view }) }, [dog(), '小狗，动笔吧']), j ? null : toneRow(box, cardOf(book.world), book, leadOf(book), () => { saveBook(book, x); refresh(); }, () => saveBook(book, x)), ...(book.setup?.pub || book.setup?.parts || []).filter(([t]) => t === '我这次就想看').map(([, t]) => part('这本书开头点的', t))].filter(Boolean));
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
      h, mull.node, wait, text, !writing && asideNote(v),
      !writing && i === 0 && book.setup.egg?.done && eggOf(book.setup.egg.id) ? (() => { const g = book.setup.egg; const e = eggOf(g.id); if (g.seen) return eggKept(e); g.seen = true; saveBook(book, x); return eggHint(e); })() : null,
      ...(writing ? [] : [
        v?.cut ? el('div', { class: 'xg-cut' }, [el('p', { text: `${CUT[v.cut] || '停在这儿了。'}已经写了 ${Dog.count(v.text)} 字。` }), last && !j ? chip([dog(), '接着把这一章写完'], false, () => write(x, book, ch, { finish: true }), 'dash') : null])
          : el('div', { class: 'end' }, [el('span', { text: `— 本章完，${Dog.count(v?.text)} 字 —` }), last && !j && ch.min && Dog.count(v?.text) < ch.min * 0.9 ? el('div', {}, [`说好不少于 ${ch.min} 字，没写够。`, el('u', { role: 'button', text: '让小狗接着补', onclick: () => write(x, book, ch, { finish: true }) })]) : last && !j && ch.max && Dog.count(v?.text) > ch.max * 1.15 ? el('div', { text: `说好不超过 ${ch.max} 字，写多了。不合意就换一版。` }) : null]),
        ...(last ? [
          el('div', { class: 'xg-ver' }, [vers ? el('span', { class: 'ver' }, arrows()) : null, j ? null : el('u', { role: 'button', text: ui.redo === ch.id ? '不换了' : '换一版', onclick: () => { ui.redo = ui.redo === ch.id ? '' : ch.id; refresh(); } })]),
          ui.redo === ch.id && !j ? el('div', { class: 'xg-redo' }, [area(ui.note || '', '这一版想要什么？比如：慢一点，别这么早说破。空着就是照原样再写一次', (t) => { ui.note = t; }), el('div', { class: 'xg-rl' }, [toneOf(book.tone) || tonesOf(cardOf(book.world)).length ? el('small', { text: `文风：${Tones.toneName(toneOf(book.tone)) || '小狗自由发挥'}，下面能换` }) : null, el('span', { class: 'xg-btn', role: 'button', onclick: () => { const note = ui.note || ''; ui.redo = ''; ui.note = ''; write(x, book, ch, { again: true, note }); } }, [dog(), '换一版'])])]) : null,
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
  const z = conf().brought?.book?.id === x.id ? conf().brought.book : null;
  const bag = z ? bagView(z, true) : null; // 没写成的原因就在上头，底下不重复
  if (bag) bag.hidden = true;
  return el('div', { class: 'xg-part xg-oops' }, [el('b', { text: '这一章没写成' }), el('p', { text: `${f.msg}。` }), raw, bag, el('div', { class: 'xg-acts left' }, [
    el('u', { text: '再试一次', role: 'button', onclick: () => { const { vers, on, id, ...spec } = f.ch; write(x, book, f.fresh ? spec : f.ch, f.opt); } }),
    el('u', { text: '换个接口', role: 'button', onclick: () => go('接口', apisPage) }),
    f.raw ? el('u', { text: '接口原话', role: 'button', onclick: () => { raw.hidden = !raw.hidden; } }) : null,
    bag ? el('u', { text: '小狗带了什么', role: 'button', onclick: () => { bag.hidden = !bag.hidden; } }) : null,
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
  const used = new Set([...(pick.want || []), ...(pick.hid?.梗 ? [pick.hid.梗] : []), ...book.chapters.flatMap((c) => c.wn || [])]);
  const left = wantsOf(card).filter((w) => !used.has(w.名));
  const act = (t, tap) => el('div', { class: 'xg-go', role: 'button', onclick: tap }, [dog(), t]);
  const begin = (spec) => { x.nx = { kind: 'next', want: [], say: '', view: N.view, who: '' }; ui.more[`nx:${x.id}`] = false; ui.openN = ''; ui.openT = ''; write(x, book, spec); };
  const tone = () => toneRow(pane, card, book, p, () => { saveBook(book, x); again(); }, () => saveBook(book, x)); // 接着这一本现在的文风，想换想取消都行；写好的章不动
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
    tone(), preRow(`nxp:${x.id}`, again), minBox(), act(`看看${who}那边`, () => begin({ kind: 'view', who, want: [], wn: [], say: N.say, view: '' })));
    return out.filter(Boolean);
  }
  const k = `nx:${x.id}`;
  const has = (w) => N.want.includes(w.名);
  const one = (w) => wantChip(w, p, has(w), () => { N.want = has(w) ? N.want.filter((t) => t !== w.名) : card.梗单选 ? [w.名] : [...N.want, w.名]; keep(); again(); });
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
  ui.tab = 'shelf'; stack = stack.slice(0, 1); show('pop'); say('success', '删掉了。'); dreamSync();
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
  waitBook(b, x, (box, book) => {
    const real = (book.setup?.parts || []).filter(([t]) => t !== '写法');
    const pub = (book.setup?.pub || []).filter(([t]) => t !== '写法');
    const hidden = pub.length && JSON.stringify(real) !== JSON.stringify(pub); // 旧书没存公开的那一面：照原来的样子摆
    const draw = () => {
      const show1 = hidden && !box.real ? pub : real;
      box.replaceChildren(el('p', { class: 'xg-tip', text: `${new Date(book.at).toLocaleDateString()} 开的书`  }), ...show1.map(([t, text]) => part(t, text)),
        ...(hidden ? [el('p', { class: 'xg-link' }, el('u', { class: 'xg-tjreal', text: box.real ? '收起隐藏设定' : '查看实际发送内容（含隐藏设定）', role: 'button', onclick: () => { box.real = !box.real; draw(); } }))] : []),
        ...(toneOf(book.tone) ? [el('p', { class: 'xg-tip', text: `现在的文风：${Tones.toneName(toneOf(book.tone))}` })] : []));
    };
    draw();
  });
}
// 小狗每写完一章记的笔记，下一章照着它接。能看能改；会剧透的那栏先盖着
function memoPage(b, x) {
  waitBook(b, x, (box, book) => {
    const draw = () => {
      const v = [...book.chapters].reverse().map((c) => c.vers[c.on]).find((t) => t?.memo);
      const act = (t, tap) => el('u', { text: t, role: 'button', onclick: () => { tap(); box.replaceChildren(); draw(); } });
      if (!v) return void box.append(el('p', { class: 'xg-tip', text: '还没有笔记。' }));
      if (ui.memo) return void box.append(area(v.memo, '', (t) => { v.memo = t; clearTimeout(ui.memoT); ui.memoT = setTimeout(() => saveBook(book, x), 900); }, 'rule'), el('div', { class: 'xg-acts' }, act('好了', () => { ui.memo = false; })));
      const secs = v.memo.split(/\n(?=【)/).map((t) => { const m = /^【([^】]+)】\s*([\s\S]*)$/.exec(t.trim()); return m ? [m[1], m[2].trim()] : ['', t.trim()]; }).filter(([, t]) => t);
      box.append(...secs.map(([t, text]) => {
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
  conf().picks[card.编号] = { ...structuredClone(book.setup.pick), tone: toneOf(book.tone)?.id || '', from: book.id }; delete conf().picks[card.编号].hid; // 上回暗抽到谁不带过来，这回重新掷
  const p = pair();
  if (p.key === book.pair.key && (book.cast || conf().casts[p.key])) { // 还是这张卡：上回谁一起去的，照旧勾好
    const c = castNow(p);
    const k = book.cast || { on: [p.char], me: true, rest: 'dog' };
    conf().casts[p.key] = { name: p.char, list: [...new Set([...c.list, ...k.on, ...(k.off || [])])], on: [...k.on], me: k.me !== false, rest: k.rest };
  }
  keep();
  ui.tab = 'gate'; stack = stack.slice(0, 1);
  openWorld(card, !!Mix.find(CARDS, conf().picks[card.编号].borrow)); // 大混池里开的书：借的那条规则也照旧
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
    lineTo('枕边梦', dconf().on ? (dreamApi() ? '开着' : '开着，还没挑接口') : '关着', () => go('枕边梦', dreamPage)),
  ]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '值班小狗' })), capsule(Object.entries(DOGS), dogNow(), (k) => { s.dog = k; keep(); redraw(); })]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '正文的字' })), capsule([['s', '小'], ['m', '中'], ['l', '大'], ['xl', '特大']], s.fz, (k) => { s.fz = k; keep(); redraw(); }), el('div', { class: 'xg-read xg-try', 'data-fz': s.fz }, el('p', { text: '字这么大，看着舒服就留着。' }))]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '开场' }), el('u', { class: 'eye', role: 'button', text: '放一遍', onclick: boot })]), capsule([['first', '开酒馆头一回'], ['each', '每次进门'], ['off', '不放']], s.boot, (k) => { s.boot = k; keep(); })]));
  b.append(el('p', { class: 'xg-tip', text: `万籁回响${Upd.ver ? ` ${Upd.ver}` : ''}。位面 ${worlds().length} 个；书架上 ${s.shelf.length} 本。世界卡、开场的词和小狗的画像：香菜 & GPT。` }));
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
  b.append(el('p', { class: 'xg-tip first', text: s.apis.length ? '' : '还没有接口。', hidden: !!s.apis.length }));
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
  const say2 = () => { n.textContent = `一共 ${radioOf().length} 句`; };
  const t = area(s.radio.trim() ? s.radio : RADIO, '一行一句，空着就用原来的', (v) => { s.radio = v.trim() && v.trim() !== RADIO ? v.slice(0, 6000) : ''; radio.id = ''; keep(); say2(); }, 'rule');
  t.classList.add('first');
  b.append(t, n, el('p', { class: 'xg-link' }, el('u', { text: '用回原来的', role: 'button', onclick: async () => { if (s.radio && !(await ask('用回原来的那些？', ['你改过的、加的都会换掉。']))) return; s.radio = ''; radio.id = ''; keep(); redraw(); } })));
  say2();
}
function presPage(b) {
  const s = conf();
  const pick = (id, name, note, act, tap) => el('div', { class: `xg-pick ${(s.pre || '') === id ? 'on' : ''}`, role: 'button', onclick: () => { s.pre = id; keep(); redraw(); } }, [el('i', { class: 'dot' }), el('p', {}, [el('b', { text: name }), note ? el('small', { text: note }) : null]), el('u', { text: act, role: 'button', onclick: (e) => { e.stopPropagation(); tap(); } })]);
  b.append(...[
    pick('', '不用预设', '', '看看', () => go('不用预设', penPage)),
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
  const look = async () => { const p = await style(pair()); if (!told.isConnected) return; const t = Dog.mullTag(p, s.tag); told.textContent = t ? '' : '正在用的预设里没提到这个标签'; told.hidden = !!t; };
  const inp = el('input', { class: 'xg-find', type: 'text', value: s.tag, placeholder: Dog.TAG, spellcheck: false, autocapitalize: 'off', oninput: () => { s.tag = inp.value.trim(); keep(); look(); } });
  b.append(el('div', { class: 'xg-qh' }, el('b', { text: '思考过程包在哪个标签里' })), inp, told);
  // 思维链锁：预设里提到了标签才放，两头各放一次
  const lockBox = el('div', { class: 'xg-bolt' });
  const k = s.lock;
  const drawLock = () => lockBox.replaceChildren(itemRow('lock', '思维链锁', k.on === false ? '不放' : `开着${String(k.text || '').trim() ? '，改过' : ''}`, drawLock, {
    sw: { on: k.on !== false, tap: () => { k.on = k.on === false; keep(); } },
    body: () => penBody('lock', { name: '思维链锁', text: String(k.text || '').trim() || Dog.LOCK, put: (v) => { k.text = v.trim() === Dog.LOCK ? '' : v; keep(); }, lead: [],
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
  if (!names.length) return void b.append(el('p', { class: 'xg-tip first', text: '没读到酒馆里的预设。' }));
  const nowP = pm.getSelectedPresetName?.();
  b.append(el('div', { class: 'xg-lns first' }, names.map((n) => lineTo(n, n === nowP ? '正在用' : '', async () => {
    try { const got = Dog.readPreset(pm.getCompletionPresetByName(n), n); const id = await takePre(n, { 条目: got.items }); arrived(got.items); stack.pop(); go('改预设', (bb) => prePage(bb, id)); } catch (e) { say('warning', e.message); }
  }))));
}
function pastePage(b) {
  let name = ''; let text = '';
  b.append(el('div', { class: 'xg-qh' }, el('b', { text: '叫什么' })), el('input', { class: 'xg-find', type: 'text', placeholder: '我的预设', oninput: (e) => { name = e.target.value; } }), el('div', { class: 'xg-qh' }, el('b', { text: '写法' })), area('', '整段贴进来。普通文字、GPT照模板写的、酒馆预设，都认', (v) => { text = v; }, 'rule'),
    el('div', { class: 'xg-go', role: 'button', onclick: async () => { if (!text.trim()) return void say('info', '框里还是空的。'); try { const got = Dog.openPreset(text); await takePre(name.trim() || got.名字, got); back(); if (got.条目.length > 1) arrived(got.条目); else say('success', '存好了，小狗下一章就照它写。'); } catch (e) { say('warning', e.message); } } }, '存下来'));
}
function penPage(b) {
  b.append(...Object.entries(Dog.TASK).map(([k, t]) => part(k, t)));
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
    el('div', { class: 'xg-acts' }, [...(x.moreEdit || []), x.drop ? el('u', { text: x.dropAs?.[0] || '删掉这条', role: 'button', onclick: async () => { if (await ask(...(x.dropAs ? x.dropAs.slice(1) : [`删掉「${x.name}」这一条？`, ['只删这份预设里的，找不回来。']]))) { x.drop(); ui.item = ''; ui.itemEdit = ''; draw(); } } }) : null, act('好了', () => { ui.itemEdit = ''; })])];
}
const taskRow = (k) => (k === '交稿' ? '交稿前提醒' : `按了「${k}」时`);
function prePage(b, id) {
  const box = el('div', {}, el('p', { class: 'xg-tip', text: '在翻……' }));
  b.append(box);
  ui.item = ''; ui.itemEdit = ''; ui.addHole = false; ui.sort = false; ui.hold = -1;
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
      const move = (i, d) => { const k = i + d; const edit = ui.itemEdit === `${id}:${i}`; [p.条目[i], p.条目[k]] = [p.条目[k], p.条目[i]]; ui.item = `${id}:${k}`; if (edit) ui.itemEdit = ui.item; savePre(id); };
      // 调位置：先点要挪的那一条（拿起来），再点它要去的地方——它就顶到那一条的位置上，中间的顺着挪一格。再点一下自己是放下
      const jump = (i) => { const h = ui.hold; if (h == null || h < 0) ui.hold = i; else if (h === i) ui.hold = -1; else { const [x] = p.条目.splice(h, 1); p.条目.splice(i, 0, x); ui.hold = -1; savePre(id); } draw(); };
      const sortRow = (x, i) => el('div', { class: `xg-item sort ${ui.hold === i ? 'hold' : ''}`, 'data-i': `${id}:${i}`, role: 'button', ariaPressed: String(ui.hold === i), onclick: () => jump(i) }, el('div', { class: 'hd' }, el('p', {}, [el('b', { text: isHole(x) ? (x.slot ? `〔${x.slot}〕` : x.n) : x.n || '条目' }), el('small', { text: ui.hold === i ? '拿起来了' : isHole(x) ? '占位' : x.on ? '' : '关着' })])));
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
        ...(p.条目.length > 1 ? [el('p', { class: 'xg-link two xg-sortbar' }, [el('u', { text: ui.sort ? '排好了' : '调位置', role: 'button', onclick: () => { ui.sort = !ui.sort; ui.hold = -1; ui.item = ''; ui.itemEdit = ''; ui.addHole = false; draw(); } })])] : []),
        ...(ui.sort ? p.条目.map(sortRow) : []),
        ...(ui.sort ? [] : p.条目).map((x, i) => (isHole(x) ? hole(x, i) : itemRow(`${id}:${i}`, x.n || '条目', `${Dog.count(x.t)} 字${x.off && !x.on ? '，会打乱交稿，替你关了' : x.only === 'own' ? '，只在原世界番外' : x.only === 'away' ? '，只在别的位面' : x.of ? `，跟着${x.of}` : ['think', 'tail'].includes(where.get(x)) ? '，最后念' : ''}`, draw, {
          sw: { on: x.on, tap: () => { x.on = !x.on; savePre(id); } },
          body: () => penBody(`${id}:${i}`, { lead: [...put(x, i), only(x) ? el('p', { class: 'xg-tip near', text: only(x) }) : null].filter(Boolean), more: shift(i), moreEdit: shift(i), name: x.n || '条目', text: x.t, put: (v) => { x.t = v; savePre(id); }, rename: (v) => { x.n = v; savePre(id); }, drop: () => { p.条目.splice(i, 1); savePre(id); } }, draw),
        }))),
        ...(ui.sort ? [] : [el('p', { class: 'xg-link two' }, [el('u', { text: '＋ 加一条', role: 'button', onclick: () => { p.条目.push({ n: `第 ${p.条目.length + 1} 条`, t: '', on: true }); ui.item = ui.itemEdit = `${id}:${p.条目.length - 1}`; ui.addHole = false; savePre(id); draw(); } }),
          free.length ? el('u', { text: '＋ 加一个占位', role: 'button', onclick: () => { ui.addHole = !ui.addHole; draw(); } }) : null])]),
        ...(!ui.sort && ui.addHole && free.length ? [el('div', { class: 'xg-chips' }, free.map((k) => chip(k, false, () => { p.条目.push({ n: `〔占位·${k}〕`, t: '', on: true, slot: k }); ui.item = `${id}:${p.条目.length - 1}`; ui.addHole = false; savePre(id); draw(); })))] : []),
        ...(ui.sort ? [] : [...Object.entries(p.任务 || {}), ...(p.交稿 ? [['交稿', p.交稿]] : [])]).map(([k, t]) => itemRow(`${id}:${k}`, taskRow(k), `${Dog.count(t)} 字`, draw, {
          body: () => penBody(`${id}:${k}`, { name: taskRow(k), text: k === '交稿' ? p.交稿 : p.任务[k], hint: '空着就不多说', put: (v) => { if (k === '交稿') p.交稿 = v; else p.任务[k] = v; savePre(id); } }, draw),
        })),
        ...(ui.sort ? [] : [el('p', { class: 'xg-link' }, el('u', { class: 'warn', text: '删掉这份预设', role: 'button', onclick: async () => { if (!(await ask(`删掉「${p.名字}」？`, ['酒馆里的预设不受影响。']))) return; const s = conf(); const r = s.pres.find((x) => x.id === id); s.pres = s.pres.filter((x) => x.id !== id); if (s.pre === id) s.pre = ''; keep(); bodies.delete(id); Books.drop(r.path); back(); } }))]));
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
  const top = el('p', { class: 'xg-tip first', text: '' });
  b.append(top, el('div', { class: 'xg-lns' }, bagLine('book')));
  sizes().then((z) => { if (z && top.isConnected) top.textContent = `每次都念：${z.char}的卡 ${z.card} 字，你的人设 ${z.persona} 字。${z.card < 80 ? '卡里几乎没写什么，他的人设多半在世界书里，看看下面勾上了没有。' : ''}`; });
  const HOW = { raw: '写着什么就发什么。接口管得严的，可能会拦下来。', tame: '只把露骨的词换成 □，人设一条都不少。', cut: '带露骨字眼的句子、「性癖」这类小标题底下的去掉，同一条里别的设定留着。', drop: '标着「露骨」的世界书条目整条不发，别处夹着的那几句也去掉。人设要是写在一起，会跟着没掉。' };
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '露骨的内容' })]), capsule(Dog.HOT, way, (k) => { r.hot = k; keep(); redraw(); })]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '原来的正文' })]), capsule([['auto', '看情况'], ['0', '不读'], ['10', '10 楼'], ['30', '30 楼'], ['60', '60 楼']], String(r.chat), (k) => { r.chat = k; keep(); redraw(); }), el('p', { class: 'xg-tip near', text: '', hidden: true })]));
  const ms = mems();
  r.mem ||= {};
  if (ms.length) b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '记忆插件' })]), ...ms.flatMap((m) => [el('p', { class: 'xg-sub', text: m.name }), capsule([['auto', '看情况'], ['on', '读'], ['off', '不读']], memWay(m), (k) => { r.mem[m.id] = k; keep(); redraw(); })])]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '世界书' })]), capsule([[1, '读'], [0, '不读']], r.lore ? 1 : 0, (k) => { r.lore = !!k; keep(); redraw(); })]));
  if (!r.lore) return;
  const p = pair();
  if (!p.key) return void b.append(el('p', { class: 'xg-tip', text: '还没打开角色的聊天。' }));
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
    }));
    draw();
  }).catch(() => { if (box.isConnected) box.replaceChildren(el('p', { class: 'xg-tip', text: '世界书没读出来。' })); });
}

// ---------- 更新：右上角转圈的箭头，跟工作台一样 ----------
// 用的是酒馆自己「管理扩展」里更新按钮背后的接口。平时悄悄看有没有新版本，有就点个红点；点一下就更新，更新完自己刷新酒馆
const EXT = (() => { try { return decodeURIComponent(new URL(HERE).pathname.split('/').filter(Boolean).pop()); } catch { return 'st-wanlaihuixiang'; } })();
const Upd = { state: 'idle', at: 0, ver: '', err: '', busy: null, told: '' };
const UPD_SAY = { idle: '看看有没有新版本', checking: '正在看有没有新版本', latest: '已经是最新的了', available: '有新版本，点一下更新', updating: '正在更新', reload: '更新过了，点一下刷新酒馆', error: '没查到，点一下再查', nogit: '看看有没有新版本' };
const updHot = () => Upd.state === 'available' || Upd.state === 'reload';
const updBtn = () => el('span', { class: `xg-upd ${updHot() ? 'hot' : ''} ${Upd.state === 'checking' || Upd.state === 'updating' ? 'spin' : ''}`, role: 'button', ariaLabel: UPD_SAY[Upd.state], onclick: onUpd }, el('i', { svg: PX.redo }));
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

// ---------- 文风库 ----------
// 首页另一条书签，开书页和章末的「全部文风」也通到这儿。pick：来挑的，点一种就带回去；不给就是翻翻看，点开是那一种的详情
const tu = { cat: '', q: '' };
function openTones(pick) {
  Object.assign(tu, { q: '', cat: '' });
  ui.toneFull = '';
  const draw = (b) => tonesPage(b, pick);
  go('文风库', draw, { right: el('span', { class: 'xg-rt', role: 'button', text: '导入', onclick: bringTones }) });
  if (!TONES.length) loadTones().then(() => { if (stack.at(-1)?.draw === draw) redraw(); });
}
function tonesPage(b, pick) {
  const p = leadNow();
  const all = TONES.filter((t) => !t.of && !t.old);
  if (!all.length) return void put(b, el('div', { class: 'xg-empty' }, [el('i', { class: 'xg-tnib', svg: NIB }), el('p', { text: tonesErr ? `${tonesErr}。\n关掉重开试试。` : '雨时的文风还没放进来' })]), tonesErr ? null : el('div', { class: 'xg-acts mid' }, el('span', { class: 'xg-btn', role: 'button', text: '导入', onclick: bringTones })));
  const lost = '没归类';
  const mine = '自己的';
  const catOfT = (t) => t.cat || (t.src === 'me' ? mine : lost);
  const cats = [...TDIR.cats, mine, lost].filter((c) => all.some((t) => catOfT(t) === c));
  if (!cats.includes(tu.cat)) tu.cat = '';
  const find = el('input', { class: 'xg-find', type: 'search', placeholder: '搜文风', value: tu.q, enterKeyHint: 'search' });
  const catRow = el('div', { class: 'xg-cats' });
  const list = el('div', pick ? { class: 'xg-tones', role: 'radiogroup' } : { class: 'xg-tones' });
  const tap = (t) => {
    const cur = toneOf(pick.cur()?.id); const main = Tones.mainOf(cur); const over = Tones.subOf(cur);
    const off = (t.sub ? over : main)?.id === t.id;
    pick.take(t.sub ? Tones.joinId(main, off ? null : t) : Tones.joinId(off ? null : t, over));
    if (off) return void fill();
    foldTone();
    back();
  };
  const fill = () => {
    const q = tu.q.trim().toLowerCase();
    const l = all.filter((t) => (!tu.cat || catOfT(t) === tu.cat) && (!q || [t.name, t.note, catOfT(t), ...(t.vers || []).map((v) => v.t)].some((x) => x.toLowerCase().includes(q))));
    catRow.replaceChildren(...(cats.length > 1 ? [['', `全部 ${all.length}`], ...cats.map((c) => [c, c])] : [['', `全部 ${all.length}`]]).map(([k, t]) => el('span', { class: tu.cat === k ? 'on' : '', role: 'button', text: t, onclick: () => { tu.cat = k; fill(); } })));
    if (!l.length) return void list.replaceChildren(el('p', { class: 'xg-tip' }, [`没有搜到「${tu.q.trim()}」。`, el('u', { role: 'button', text: '清掉筛选', onclick: () => { tu.q = ''; tu.cat = ''; find.value = ''; fill(); } })]));
    const cur = pick && toneOf(pick.cur()?.id);
    list.replaceChildren(...l.map((t) => (pick ? toneLine(t, { cur: t.sub ? Tones.subOf(cur) : Tones.mainOf(cur), p, tap, again: fill })
      : el('div', { class: 'xg-tone go', role: 'button', onclick: () => openTone(t) }, [el('p', {}, [el('b', { text: t.name }), t.note ? el('small', { text: named(t.note, p) }) : null]), el('i', { svg: NEXT })]))));
  };
  find.addEventListener('input', () => { tu.q = find.value; fill(); });
  put(b, find, catRow, list);
  fill();
}
// 一种文风的详情：换一边、换一版看，配给哪些位面，全文
function openTone(t) { let id = t.id; go(t.name, (b) => tonePage(b, id, (x) => { id = x; redraw(); })); }
function tonePage(b, id, turn) {
  const t = toneOf(id);
  if (!t) return void put(b, el('p', { class: 'xg-tip', text: '这一种已经不在文风库里了。' }));
  const p = leadNow();
  const has = (c) => tonesOf(c).some((x) => Tones.fitId(x) === Tones.fitId(t));
  put(b, el('p', { class: 'xg-tnote' }, [named(t.note, p), t.cat ? el('small', { text: t.cat }) : null]),
    t.vers ? el('div', { class: 'xg-chips' }, t.vers.map((v) => chip(v.t, t.vid === v.id, () => turn(v.id)))) : null,
    t.tip ? [el('div', { class: 'xg-sec' }, el('b', { text: '雨时说' })), el('p', { class: 'xg-ttip', text: named(t.tip, p) })] : null,
    t.sub || !worlds().length ? null : [el('div', { class: 'xg-sec' }, el('b', { text: '配给哪些位面' })), el('div', { class: 'xg-chips' }, worlds().map((c) => chip(c.名字, has(c), () => { fitTo(c, t, !has(c)); redraw(); })))],
    el('div', { class: 'xg-sec' }, el('b', { text: '发给小狗的话' })), el('div', { class: 'xg-tfull', text: named(t.text, p) }),
    t.src !== 'me' ? null : el('p', { class: 'xg-link' }, el('u', { class: 'warn', role: 'button', text: '删掉这一种', onclick: async () => {
      if (!(await ask(`删掉「${t.name}」？`, ['用着它的书，接下来由小狗自由发挥，写好的章不动。']))) return;
      if (await saveTones({ ...TOWN, me: TOWN.me.filter((x) => x.id !== t.id) })) back();
    } })));
}
// 读者自己加的、拿掉的：只记在这台设备上，世界卡不动
function fitTo(card, t, on) {
  const id = Tones.fitId(t);
  const f = conf().fits[card.编号] || { on: [], off: [] };
  const own = Tones.fitTones(card.适配文风, TONES).some((x) => Tones.fitId(x) === id);
  const less = (l) => l.filter((x) => x !== id);
  f.on = [...less(f.on), ...(on && !own ? [id] : [])];
  f.off = [...less(f.off), ...(!on && own ? [id] : [])];
  if (f.on.length || f.off.length) conf().fits[card.编号] = f; else delete conf().fits[card.编号];
  keep();
}
async function saveTones(store) {
  try {
    const path = await Books.save('wanlai-styles.json', { 格式: '小狗文风存档 1', ...store });
    conf().tones = { path, n: Object.keys(store.ys || {}).length + (store.me || []).length };
    TOWN = store; setTones(); keep();
    return true;
  } catch (e) { say('error', `文风没存上：${e.message}`); return false; }
}
// 导入：作者发的世界书 JSON，或者我们自己格式的文风库，能一回选好几个
function bringTones() {
  const file = el('input', { type: 'file', multiple: true, accept: '.json,application/json', hidden: true, onchange: () => { const l = [...file.files]; file.remove(); if (l.length) takeTones(l); } });
  document.body.append(file); file.click();
}
async function takeTones(files) {
  if (!TDIR.list.length) await loadTones();
  if (tonesErr) return void say('error', `${tonesErr}。这会儿先不收，免得把原来的盖掉。关掉重开再导。`);
  if (!TDIR.list.length) return void say('error', '文风的目录没读到，关掉重开再导。');
  let store = TOWN; let last = '';
  const sum = { ys: [0, 0], me: [0, 0] }; const bad = [];
  for (const f of files) {
    let r = null;
    try { r = Tones.take(store, JSON.parse((await f.text()).replace(/^\uFEFF/, '')), TDIR); } catch { /* 念不出来的算没认出来 */ }
    if (!r?.n) { bad.push(f.name); continue; }
    store = r.store; last = r.kind; sum[r.kind][0] += r.fresh; sum[r.kind][1] += r.up;
  }
  if (bad.length) say('warning', `没认出文风：${bad.join('、')}`);
  if (!last) return;
  const words = [['ys', '雨时'], ['me', '自己的']].filter(([k]) => sum[k][0] + sum[k][1]).map(([k, n]) => `${n}${[sum[k][0] ? `新收 ${sum[k][0]} 种` : '', sum[k][1] ? `换新 ${sum[k][1]} 种` : ''].filter(Boolean).join('，')}`);
  if (!words.length) return void say('info', '这些都收过了。');
  if (!(await saveTones(store))) return;
  tu.cat = ''; tu.q = '';
  say('success', `${words.join('；')}。汪。`);
  redraw();
}

// ---------- 万物图鉴：房间、条目、管理 ----------
// 首页小狗面前那本书挂着书签，点进来是资料室：永远亮着小夜灯，值班的那只在被窝里。壳子在这儿，内容是导进来的
const TJ_MARK = '<svg viewBox="0 0 12 14" shape-rendering="crispEdges"><path fill="#c6e7d2" d="M3 1h6v11l-3-2-3 2z"/><path fill="#47312d" d="M2 0h8v1h-8zM2 1h1v12h-1zM9 1h1v12h-1zM3 12h1v1h-1zM8 12h1v1h-1zM4 11h1v1h-1zM7 11h1v1h-1zM5 10h2v1h-2z"/></svg>';
const TJ_SAY = { cocker: '“人类，等一下，还差三分钟。”', west: '“小狗正在……梦中检索资料。”' }; // 点一下值班的小狗，它说的悄悄话（香菜 & GPT 写的）
const put = (b, ...kids) => b.append(...kids.flat(9).filter((x) => x != null && x !== false)); // 空的不摆（直接 append 会摆出一个 null）
const tjUi = { q: '', cat: '', sub: '', open: false, edit: null, sel: null, add: null, imp: null, ren: '', real: false };
const b64u = (u) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const extOf = (name, d = 'png') => (/\.(png|webp|jpe?g|gif)$/i.exec(String(name || ''))?.[1] || d).toLowerCase().replace('jpeg', 'jpg');
async function putPic(bytes, name) { // 图片各存各的文件，名字照内容起：同一张图传两回还是那一个
  const r = await fetch('/api/files/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ name: `wanlai-tj-${crc32(bytes).toString(16).padStart(8, '0')}-${bytes.length.toString(36)}.${extOf(name)}`, data: b64u(bytes) }) });
  if (!r.ok) throw new Error(`图片没存上（${r.status}）`);
  const j = await r.json();
  if (!j?.path) throw new Error('酒馆没说图片存在哪儿');
  return j.path;
}
const picsOf = (lib) => new Set([...lib.条目.map((e) => e.图), ...(lib.分类 || []).flatMap((c) => [c.图, ...(c.子类 || []).map((x) => x.图)])].filter((t) => /^\/user\/files\/wanlai-tj-/.test(t || '')));
async function keepLib(before) { // 存一回；没人用了的图片文件顺手收走。内置的那几条：删了自己改的那份就换回内置的，导进来一字不差的不另存
  LIB = Codex.settle(LIB, BASE, hashOf);
  await saveLib();
  if (before) { const now = picsOf(LIB); for (const t of before) if (!now.has(t)) Books.drop(t); }
}
const tjIcon = (e, cls = '') => { const src = Codex.picOf(LIB, e); return src ? el('img', { class: `xg-tjico ${cls}`, src, alt: '', loading: 'lazy', onerror: (ev) => { ev.target.replaceWith(el('i', { class: `xg-tjico none ${cls}`, svg: TJ_MARK })); } }) : el('i', { class: `xg-tjico none ${cls}`, svg: TJ_MARK }); };
const tjHits = () => {
  const q = tjUi.q.trim().toLowerCase();
  return LIB.条目.filter((e) => (!tjUi.cat || e.分类 === tjUi.cat) && (!tjUi.sub || e.子类 === tjUi.sub) && (!q || [e.名字, e.编号, e.简介, e.分类, e.子类, ...e.小节.flatMap((x) => [x.名, x.文])].some((t) => String(t || '').toLowerCase().includes(q))));
};
function openCodex() { loadLib(); go('万物图鉴', (b) => codexPage(b), { right: el('span', { class: 'xg-gear', svg: PX.gear, role: 'button', ariaLabel: '管理图鉴', onclick: () => go('管理图鉴', managePage) }) }); }
// tap：点一条干什么。不给就是翻开看；开书页「再加一条」的时候是挑中它
function codexPage(b, tap) {
  const k = dogNow();
  const n = LIB.条目.length;
  if (!tap) {
    const state = el('small', { text: `${DOGS[k]}值班中` });
    let t = 0;
    put(b, el('div', { class: 'xg-tjroom', role: 'button', ariaLabel: `${DOGS[k]}在值班`, onclick: () => { clearTimeout(t); state.textContent = TJ_SAY[k]; t = setTimeout(() => { state.textContent = `${DOGS[k]}值班中`; }, 2600); } }, el('img', { src: `${HERE}tj/${k}.webp`, alt: '' })),
      el('p', { class: 'xg-tjstat' }, [el('b', { text: `收录 ${n} 条` }), state]));
  }
  if (libErr) return void put(b, el('p', { class: 'xg-tip', text: `${libErr}。关掉重开试试；这会儿先不让改，免得把原来的盖掉。` }));
  if (!n) return void put(b, el('div', { class: 'xg-empty' }, [el('i', { class: 'xg-tjico none big', svg: TJ_MARK }), el('p', { text: tap ? '图鉴还是空的，没有能加的。' : '图鉴还是空的。\n导入一包写好的，或者自己新写一条。' })]),
    tap ? null : el('div', { class: 'xg-acts' }, [el('span', { class: 'xg-btn', role: 'button', text: '导入一包', onclick: () => pickPack() }), el('span', { class: 'xg-btn line', role: 'button', text: '新写一条', onclick: () => editEntry('') })]));
  const cats = Codex.catsOf(LIB);
  if (tjUi.cat && !cats.some((c) => c.名 === tjUi.cat)) { tjUi.cat = ''; tjUi.sub = ''; }
  const find = el('input', { class: 'xg-find', type: 'search', placeholder: '搜名字、简介、小节里的字', value: tjUi.q, enterKeyHint: 'search' });
  const catRow = el('div', { class: 'xg-cats' });
  const subRow = el('div', { class: 'xg-chips xg-tjsubs' });
  const grid = el('div', { class: 'xg-tjgrid' });
  const fill = () => {
    const l = tjHits();
    catRow.replaceChildren(...[['', `全部 ${n}`], ...cats.map((c) => [c.名, c.名])].map(([key, t2]) => el('span', { class: tjUi.cat === key ? 'on' : '', role: 'button', text: t2, onclick: () => { tjUi.cat = key; tjUi.sub = ''; fill(); } })));
    const subs = cats.find((c) => c.名 === tjUi.cat)?.子类 || [];
    subRow.hidden = !subs.length;
    subRow.replaceChildren(...(subs.length ? [chip('全部', !tjUi.sub, () => { tjUi.sub = ''; fill(); }), ...subs.map((x) => chip(x.名, tjUi.sub === x.名, () => { tjUi.sub = tjUi.sub === x.名 ? '' : x.名; fill(); }))] : []));
    if (l.length) return void grid.replaceChildren(...l.map((e) => el('div', { class: `xg-tjcell ${tileName(e.名字) === e.名字 ? '' : 'wrap'}`, role: 'button', ariaLabel: e.名字, onclick: () => (tap ? tap(e) : go(e.名字, (b2) => entryPage(b2, e.编号))) }, [tjIcon(e), el('small', { text: tileName(e.名字) })])));
    grid.replaceChildren(el('p', { class: 'xg-tip wide' }, [tjUi.q.trim() ? `没有搜到「${tjUi.q.trim()}」。` : '这一类里还没有东西。', tjUi.q.trim() || tjUi.cat || tjUi.sub ? el('u', { role: 'button', text: '清掉筛选', onclick: () => { tjUi.q = ''; tjUi.cat = ''; tjUi.sub = ''; find.value = ''; fill(); } }) : null]));
  };
  find.addEventListener('input', () => { tjUi.q = find.value; fill(); });
  put(b, find, catRow, subRow, grid);
  fill();
}
// 一条的档案：简介、分节，只给小狗看的折着
function entryPage(b, id) {
  const e = Codex.entryOf(LIB, id);
  if (!e) return void put(b, el('p', { class: 'xg-tip', text: '这一条已经不在图鉴里了。' }));
  const used = Codex.usedBy(LIB, CARDS, { 编号: id });
  const secret = [...e.小节.filter((x) => x.给小狗).map((x) => [x.名, x.给小狗]), ...(e.给小狗 ? [['各节共用', e.给小狗]] : [])];
  put(b, el('div', { class: 'xg-tjhead' }, [tjIcon(e, 'big'), el('div', {}, [el('b', { text: e.名字 }), el('small', { text: [e.分类, e.子类].filter(Boolean).join(' · ') }), el('small', { class: 'id', text: e.编号 })])]),
    e.简介 ? el('p', { class: 'xg-tjintro', text: e.简介 }) : null,
    ...e.小节.filter((x) => x.文).map((x) => part(x.名, x.文)),
    !e.简介 && !e.小节.some((x) => x.文) ? el('p', { class: 'xg-tip', text: '这一条还没写内容。' }) : null);
  if (secret.length) put(b, el('div', { class: `xg-q lone ${tjUi.open ? 'open' : ''}` }, [
    el('div', { class: 'xg-qh', role: 'button', ariaExpanded: String(tjUi.open), onclick: () => { tjUi.open = !tjUi.open; redraw(); } }, el('b', {}, ['只给小狗看的，会剧透', el('span', { class: 'xg-ar' }, ['　', el('i', { svg: DOWN })])])),
    tjUi.open ? el('div', { class: 'xg-in' }, secret.map(([t, x]) => part(t, x))) : el('p', { class: 'xg-av none', text: `${secret.length} 段，点开才看得见` }),
  ]));
  put(b, el('p', { class: 'xg-tip', text: used.length ? `在用它的世界卡：${[...new Set(used.map((u) => `${u.卡}（${u.在哪儿}）`))].join('、')}。` : '还没有世界卡用到它。' }),
    el('div', { class: 'xg-acts left' }, [el('u', { text: '改一改', role: 'button', onclick: () => editEntry(id) }), el('u', { text: '导出这一条', role: 'button', onclick: () => exportPack([e], e.编号, true) }), Codex.stock(LIB, BASE, e) ? null : el('u', { class: 'warn', text: '删掉', role: 'button', onclick: async () => {
      if (!(await ask(`删掉「${e.名字}」？`, [used.length ? `这些世界卡在用它：${[...new Set(used.map((u) => u.卡))].join('、')}。删了以后，那几张卡的开书页会提示缺这一条。` : '没有世界卡在用它。', '已经开了的书不受影响，它们用的是开书时抄下来的那一份。']))) return;
      const before = picsOf(LIB);
      LIB.条目 = LIB.条目.filter((x) => x.编号 !== id);
      try { await keepLib(before); say('success', '删掉了。'); back(); } catch (err) { say('error', `没删成：${err.message}`); }
    } })]));
}
// 新写、改：一个表单。编号定了就不改；改了被引用的小节名，先说哪些卡在用
function editEntry(id) {
  const e = id ? Codex.entryOf(LIB, id) : null;
  tjUi.edit = { id, e: e ? structuredClone(e) : { 编号: '', 名字: '', 分类: tjUi.cat || '', 子类: tjUi.sub || '', 简介: '', 图: '', 小节: [], 给小狗: '' }, was: e ? e.小节.map((x) => x.名) : [], pic: null };
  go(id ? `改「${e.名字}」` : '新写一条', editPage);
}
function editPage(b) {
  const E = tjUi.edit;
  if (!E) return void back();
  const d = E.e;
  const field = (label, value, on, ph = '') => el('label', { class: 'xg-tjf' }, [el('small', { text: label }), el('input', { class: 'xg-find', type: 'text', value, placeholder: ph, oninput: (ev) => on(ev.target.value) })]);
  const long = (label, value, on, ph = '') => el('div', { class: 'xg-tjf' }, [el('small', { text: label }), area(value, ph, on)]);
  const cats = Codex.catsOf(LIB);
  const subs = cats.find((c) => c.名 === d.分类.trim())?.子类 || [];
  const file = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async () => { const f = file.files?.[0]; if (!f) return; E.pic = { name: f.name, data: new Uint8Array(await f.arrayBuffer()), url: URL.createObjectURL(f) }; redraw(); } });
  const src = E.pic === 'drop' ? '' : E.pic?.url || d.图;
  const sec = (x, i) => el('div', { class: 'xg-tjsec' }, [
    el('div', { class: 'xg-acts left' }, [el('b', { text: `第 ${i + 1} 节` }), i ? el('u', { text: '上移', role: 'button', onclick: () => { [d.小节[i - 1], d.小节[i]] = [d.小节[i], d.小节[i - 1]]; [E.was[i - 1], E.was[i]] = [E.was[i], E.was[i - 1]]; redraw(); } }) : null, el('u', { class: 'warn', text: '删掉这一节', role: 'button', onclick: () => { d.小节.splice(i, 1); E.was.splice(i, 1); redraw(); } })]),
    field('小标题', x.名, (v) => { x.名 = v; }, '比如：感知方式'),
    long('内容', x.文, (v) => { x.文 = v; }, '这一节写什么'),
    long('只给小狗看的（可以不写）', x.给小狗, (v) => { x.给小狗 = v; }, '只跟着这一节走：带了这一节，它才发'),
  ]);
  put(b, 
    field('名字', d.名字, (v) => { d.名字 = v; }, '给人看的名字'),
    E.id ? el('p', { class: 'xg-tip', text: `编号：${d.编号}` }) : field('编号', d.编号, (v) => { d.编号 = v; }, '只用英文字母、数字、短横线，比如 snake'),
    field('分类', d.分类, (v) => { d.分类 = v; }, '大类，写一个以前没有的就多一类'),
    cats.length ? el('div', { class: 'xg-chips' }, cats.map((c) => chip(c.名, d.分类.trim() === c.名, () => { d.分类 = c.名; redraw(); }, 'tip'))) : null,
    field('子类', d.子类, (v) => { d.子类 = v; }, '可以空着'),
    subs.length ? el('div', { class: 'xg-chips' }, subs.map((x) => chip(x.名, d.子类.trim() === x.名, () => { d.子类 = x.名; redraw(); }, 'tip'))) : null,
    long('简介', d.简介, (v) => { d.简介 = v; }, '一到三句，点开先看到的'),
    el('div', { class: 'xg-tjf pic' }, [el('small', { text: '图' }), el('div', { class: 'xg-acts left' }, [src ? el('img', { class: 'xg-tjico', src, alt: '' }) : el('i', { class: 'xg-tjico none', svg: TJ_MARK }), el('u', { text: src ? '换一张' : '选一张', role: 'button', onclick: () => file.click() }), src ? el('u', { class: 'warn', text: '去掉图', role: 'button', onclick: () => { E.pic = 'drop'; redraw(); } }) : null, file])]),
    ...d.小节.map(sec),
    el('p', { class: 'xg-link' }, el('u', { text: '＋ 加一节', role: 'button', onclick: () => { d.小节.push({ 名: '', 文: '', 给小狗: '' }); E.was.push(''); redraw(); } })),
    long('只给小狗看的，各节共用（可以不写）', d.给小狗, (v) => { d.给小狗 = v; }, '只要这一条被用到，不管带了哪几节，它都发'),
    el('div', { class: 'xg-go', role: 'button', onclick: saveEdit }, [dog(), '存起来']),
  );
}
let tjBusy = false;
async function saveEdit() {
  const E = tjUi.edit;
  if (!E || tjBusy) return;
  const c = Codex.cleanEntry({ ...E.e, 小节: E.e.小节.filter((x) => String(x.名 || '').trim()) });
  if (!String(E.e.名字 || '').trim()) return void say('warning', '名字还空着。');
  if (!c) return void say('warning', '编号只能用英文字母、数字、短横线，比如 snake、blood-pact。');
  if (!E.id && Codex.entryOf(LIB, c.编号)) return void say('warning', `编号「${c.编号}」已经有一条了，换一个。`);
  if (E.e.小节.some((x) => !String(x.名 || '').trim() && String(x.文 || x.给小狗 || '').trim())) return void say('warning', '有一节写了内容，还没起小标题。');
  if (new Set(c.小节.map((x) => x.名)).size !== c.小节.length) return void say('warning', '有两节的小标题一样，改一个。');
  // 改了名的小节：有卡在用的，先说一声；确认了，卡里照旧名字写的照样认得
  const kept = E.e.小节.filter((x) => String(x.名 || '').trim());
  const was = E.was.filter((_, i) => String(E.e.小节[i]?.名 || '').trim());
  const moved = kept.map((x, i) => [was[i], x.名.trim()]).filter(([a, z]) => a && a !== z);
  const hit = moved.flatMap(([a]) => Codex.usedBy(LIB, CARDS, { 编号: c.编号, 小节: a }).map((u) => `${u.卡}（「${a}」）`));
  if (hit.length && !(await ask('改了被世界卡用着的小节名', [`在用的：${[...new Set(hit)].join('、')}。`, '改了以后，这几张卡里照旧名字写的还认得，不用去改卡。'])) ) return;
  tjBusy = true;
  try {
    const before = picsOf(LIB);
    if (E.pic === 'drop') c.图 = ''; else if (E.pic) c.图 = await putPic(E.pic.data, E.pic.name);
    if (E.id) { for (const [a, z] of moved) Codex.renameSec(LIB, c.编号, a, z); LIB.条目[LIB.条目.findIndex((x) => x.编号 === E.id)] = c; } else LIB.条目.push(c);
    await keepLib(before);
    tjUi.edit = null; say('success', E.id ? '改好了。' : '已收录。汪。');
    stack.pop(); if (!E.id) { stack.push({ title: c.名字, draw: (b2) => entryPage(b2, c.编号) }); } show('pop');
  } catch (err) { say('error', `没存上：${err.message}`); } finally { tjBusy = false; }
}
// ---- 导入、导出、备份 ----
const saveAs = (name, data, type) => { const a = el('a', { href: URL.createObjectURL(new Blob([data], { type })), download: name, style: 'display:none' }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); };
// 一包：文字照写，图写成包里的相对路径。withPics：把图片也装进去，打成 ZIP
async function exportPack(entries, name, withPics, whole = false) {
  try {
    const files = []; const rel = new Map(); let lost = 0;
    const put = async (src, to) => {
      if (!src) return '';
      if (!withPics) return /^\/user\/files\//.test(src) ? to + '.' + extOf(src) : src;
      if (rel.has(src)) return rel.get(src);
      try { const r = await fetch(src, { cache: 'no-store' }); if (!r.ok) throw new Error(String(r.status)); const path = `${to}.${extOf(src)}`; files.push({ name: path, data: new Uint8Array(await r.arrayBuffer()) }); rel.set(src, path); return path; } catch { lost++; return ''; }
    };
    const ids = new Set(entries.map((e) => e.编号));
    const cats = [];
    for (const [i, c] of Codex.catsOf(LIB).entries()) {
      if (!whole && !entries.some((e) => e.分类 === c.名)) continue;
      const subs = [];
      for (const [j, x] of c.子类.entries()) if (whole || entries.some((e) => e.分类 === c.名 && e.子类 === x.名)) subs.push({ 名: x.名, 图: await put(x.图, `icons/cat-${i + 1}-${j + 1}`) });
      cats.push({ 名: c.名, 图: await put(c.图, `icons/cat-${i + 1}`), 子类: subs });
    }
    const 条目 = [];
    for (const e of LIB.条目) if (ids.has(e.编号)) 条目.push({ ...e, 图: await put(e.图, `icons/${e.编号}`) });
    const json = JSON.stringify({ 格式: Codex.FORMAT, 名字: name, 分类: cats, 条目, ...(whole ? { 改名: LIB.改名 || {} } : {}) }, null, 1);
    if (withPics && files.length) saveAs(`${name}.zip`, zip([{ name: '图鉴.json', data: json }, ...files]), 'application/zip');
    else saveAs(`${name}.json`, json, 'application/json');
    say(lost ? 'warning' : 'success', `导出了 ${条目.length} 条${withPics && files.length ? `，带 ${files.length} 张图` : ''}。${lost ? `有 ${lost} 张图没读出来，那几条先不带图。` : ''}`);
  } catch (err) { say('error', `没导出来：${err.message}`); }
}
// 读一个文件：JSON 直接念；ZIP 找最外层那个 JSON，图片照路径留着
async function readPackFile(f) {
  const buf = new Uint8Array(await f.arrayBuffer());
  const files = new Map();
  let text = '';
  if (buf[0] === 0x50 && buf[1] === 0x4b) {
    const all = await unzip(buf);
    for (const x of all) files.set(x.name.replace(/^\.\//, ''), x.data);
    const j = all.filter((x) => /\.json$/i.test(x.name)).sort((a, z) => a.name.split('/').length - z.name.split('/').length)[0];
    if (!j) throw new Error('这个 ZIP 里没有 JSON');
    text = new TextDecoder().decode(j.data);
  } else text = new TextDecoder().decode(buf);
  let j;
  try { j = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { throw new Error('里面的 JSON 念不出来，多半是少了逗号或者引号'); }
  return { pack: Codex.readPack(j), files, name: f.name };
}
function pickPack(restore) {
  const file = el('input', { type: 'file', accept: '.json,.zip,application/json,application/zip', hidden: true, onchange: async () => {
    const f = file.files?.[0]; file.remove();
    if (!f) return;
    try {
      const got = await readPackFile(f);
      if (!got.pack.条目.length) return void say('warning', `${got.pack.坏的[0] || '这一包里没有条目'}。`);
      tjUi.imp = { ...got, how: {}, restore: !!restore };
      go(restore ? '从备份恢复' : '导入图鉴', importPage);
    } catch (err) { say('error', `没读出来：${err.message}`); }
  } });
  document.body.append(file); file.click();
}
function importPage(b) {
  const I = tjUi.imp;
  if (!I) return void back();
  const { pack } = I;
  const same = Codex.clash(LIB, pack);
  const pics = pack.条目.filter((e) => e.图 && I.files.has(e.图)).length;
  const noPic = pack.条目.filter((e) => e.图 && !I.files.has(e.图) && !/^(https?:|data:|\/)/.test(e.图)).length;
  put(b, el('p', { class: 'xg-note' }, [dog(), I.restore ? `备份里有 ${pack.条目.length} 条。恢复以后，现在图鉴里的 ${LIB.条目.length} 条整个换成备份里的。` : `「${pack.名字 || I.name}」里有 ${pack.条目.length} 条：新的 ${pack.条目.length - same.length} 条${same.length ? `，编号跟图鉴里一样的 ${same.length} 条` : ''}。`]),
    el('p', { class: 'xg-tip', text: [pics ? `带着 ${pics} 张图。` : '这一包没带图。', noPic ? `有 ${noPic} 条写了图的路径，包里没有那张图：${I.restore ? '先空着' : '新的先空着，更新的留着原来的图'}。` : '', pack.坏的.length ? `没收的：${pack.坏的.join('；')}。` : ''].filter(Boolean).join('') }));
  if (!I.restore && same.length) {
    const setAll = (w) => { for (const id of same) I.how[id] = w; redraw(); };
    put(b, el('div', { class: 'xg-rh' }, [el('b', { text: '编号一样的，怎么办' }), el('span', { class: 'xg-acts' }, [el('u', { role: 'button', text: '全部更新', onclick: () => setAll('update') }), el('u', { role: 'button', text: '全部跳过', onclick: () => setAll('skip') })])]),
      ...same.map((id) => { const e = pack.条目.find((x) => x.编号 === id); const old = Codex.entryOf(LIB, id); return el('div', { class: 'xg-tjsame' }, [el('p', {}, [el('b', { text: e.名字 }), el('small', { text: `${id}${old.名字 !== e.名字 ? `，图鉴里叫「${old.名字}」` : ''}` })]), capsule([['update', '更新'], ['skip', '跳过'], ['copy', '另存']], I.how[id] || 'skip', (w) => { I.how[id] = w; })]); }),
      el('p', { class: 'xg-tip near', text: '更新：用包里的换掉图鉴里的，包里没带图就留着原来的图。跳过：图鉴里的不动。另存：两条都留，新的那条自动换一个编号。' }));
  }
  put(b, el('div', { class: 'xg-go', role: 'button', onclick: doImport }, [dog(), I.restore ? '换成备份里的' : '收进图鉴']));
}
async function doImport() {
  const I = tjUi.imp;
  if (!I || tjBusy) return;
  if (I.restore && !(await ask('整个换成备份里的？', [`现在图鉴里的 ${LIB.条目.length} 条会被备份里的 ${I.pack.条目.length} 条换掉。`, '已经开了的书不受影响。']))) return;
  tjBusy = true;
  try {
    const before = picsOf(LIB);
    const up = new Map();
    const take = async (t) => { // 包里的相对路径 → 存下来的文件；包里没有那张图的，空着（更新的时候就是「没带图」）
      if (!t) return '';
      if (/^(https?:|\/)/.test(t)) return t;
      const data = I.files.get(t) || (/^data:image\//.test(t) ? Uint8Array.from(atob(t.split(',')[1] || ''), (ch) => ch.charCodeAt(0)) : null);
      if (!data) return '';
      if (!up.has(t)) { const m = /^data:image\/(\w+)/.exec(t); up.set(t, await putPic(data, m ? `x.${m[1]}` : t)); }
      return up.get(t);
    };
    const pack = structuredClone(I.pack);
    const skip = new Set(I.restore ? [] : Codex.clash(LIB, pack).filter((id) => (I.how[id] || 'skip') === 'skip'));
    for (const e of pack.条目) if (!skip.has(e.编号)) e.图 = await take(e.图); else e.图 = '';
    for (const c of pack.分类) { c.图 = await take(c.图); for (const x of c.子类) x.图 = await take(x.图); }
    const r = Codex.merge(I.restore ? { ...Codex.blank(), 改名: pack.改名 || {} } : LIB, pack, I.how);
    LIB = r.lib;
    await keepLib(before);
    { const now = picsOf(LIB); for (const t of up.values()) if (!now.has(t)) Books.drop(t); } // 刚传上去的图，条目没留下的（跟内置的一字不差）就不占地方
    tjUi.imp = null;
    say('success', I.restore ? `已恢复，现在是 ${LIB.条目.length} 条。汪。` : `已收录。汪。${[r.加了.length ? `新加 ${r.加了.length} 条` : '', r.更新了.length ? `更新 ${r.更新了.length} 条` : '', r.另存了.length ? `另存 ${r.另存了.length} 条（${r.另存了.map(([a, z]) => `${a} → ${z}`).join('、')}）` : '', r.跳过了.length ? `跳过 ${r.跳过了.length} 条` : ''].filter(Boolean).join('，')}。`);
    stack = stack.filter((x) => x.draw !== importPage && x.draw !== managePage); show('pop');
  } catch (err) { say('error', `没收进来：${err.message}`); } finally { tjBusy = false; }
}
function managePage(b) {
  const n = LIB.条目.length;
  put(b, el('div', { class: 'xg-lns first' }, [
    lineTo('新写一条', '', () => editEntry('')),
    lineTo('导入', 'JSON，或者带图的 ZIP', () => pickPack()),
    n ? lineTo('挑几条导出', '', () => { tjUi.sel = new Set(); go('挑几条导出', selectPage); }) : null,
    n ? lineTo('导出全部文字', `${n} 条，JSON`, () => exportPack(LIB.条目, '万物图鉴', false, true)) : null,
    n ? lineTo('备份', '整库带图，ZIP', () => exportPack(LIB.条目, '万物图鉴-备份', true, true)) : null,
    lineTo('从备份恢复', '整库换成备份里的', () => pickPack(true)),
    n ? lineTo('分类、子类改名', '', () => go('分类、子类改名', catsPage)) : null,
  ].filter(Boolean)));
}
function selectPage(b) {
  const S = tjUi.sel || (tjUi.sel = new Set());
  const grid = el('div', { class: 'xg-tjgrid' });
  const foot = el('div', { class: 'xg-acts' });
  const paint = () => {
    grid.replaceChildren(...LIB.条目.map((e) => el('div', { class: `xg-tjcell ${S.has(e.编号) ? 'on' : ''}`, role: 'button', ariaLabel: e.名字, onclick: () => { if (S.has(e.编号)) S.delete(e.编号); else S.add(e.编号); paint(); } }, [tjIcon(e), el('small', { text: e.名字 })])));
    const l = LIB.条目.filter((e) => S.has(e.编号));
    foot.replaceChildren(...(l.length ? [el('span', { class: 'xg-btn', role: 'button', text: `导出 ${l.length} 条（带图）`, onclick: () => exportPack(l, l.length === 1 ? l[0].编号 : '图鉴', true) }), el('span', { class: 'xg-btn line', role: 'button', text: '只要文字', onclick: () => exportPack(l, l.length === 1 ? l[0].编号 : '图鉴', false) })] : [el('small', { text: '点一下选中，再点一下放回去' })]));
  };
  put(b, el('p', { class: 'xg-acts left' }, [el('u', { role: 'button', text: '全选', onclick: () => { for (const e of LIB.条目) S.add(e.编号); paint(); } }), el('u', { role: 'button', text: '都不选', onclick: () => { S.clear(); paint(); } })]), grid, foot);
  paint();
}
// 分类、子类改名：有卡在用的先说；改了以后，卡里照旧名字写的照样认得
function catsPage(b) {
  const apply = async (label, old, to, used, run) => {
    if (to === old) { tjUi.ren = ''; return void redraw(); }
    if (used.length && !(await ask(`${label}「${old}」有世界卡在用`, [`在用的：${[...new Set(used.map((u) => `${u.卡}（${u.在哪儿}）`))].join('、')}。`, '改了以后，这几张卡里照旧名字写的还认得，不用去改卡。']))) return;
    if (!run(to)) return void say('warning', `「${to}」已经有了，换一个名字。`);
    try { await keepLib(); if (tjUi.cat === old) tjUi.cat = to; if (tjUi.sub === old) tjUi.sub = to; tjUi.ren = ''; say('success', '改好了。'); redraw(); } catch (err) { say('error', `没存上：${err.message}`); }
  };
  // 点一行，原地出来一个框：填新名字，点「好了」
  const line = (key, show, tail, label, old, used, run, cls = '') => (tjUi.ren === key
    ? (() => { const row = addLine(`${label}「${old}」改成什么`, (to) => apply(label, old, to, used(), run)); row.querySelector('input').value = old; row.classList.add('xg-tjren'); return row; })()
    : lineTo(show, tail, () => { tjUi.ren = key; redraw(); }, cls));
  for (const c of Codex.catsOf(LIB)) {
    const n = LIB.条目.filter((e) => e.分类 === c.名).length;
    put(b, el('div', { class: 'xg-lns' }, [
      line(`c:${c.名}`, c.名, `${n} 条，改名`, '分类', c.名, () => Codex.usedBy(LIB, CARDS, { 分类: c.名 }), (to) => Codex.renameCat(LIB, c.名, to), 'head'),
      ...c.子类.map((x) => line(`s:${c.名}/${x.名}`, `　${x.名}`, `${LIB.条目.filter((e) => e.分类 === c.名 && e.子类 === x.名).length} 条，改名`, '子类', x.名, () => Codex.usedBy(LIB, CARDS, { 分类: c.名, 子类: x.名 }), (to) => Codex.renameSub(LIB, c.名, x.名, to))),
    ]));
  }
  
}
// 开书页「从图鉴里再加一条」：挑一条，明说算在谁名下，可以只带几节，可以补一句只对这一本算数的话
function addPage(b, card, P) {
  const A = tjUi.add;
  const p = leadNow();
  if (!A?.id) return void codexPage(b, (e) => { tjUi.add = { id: e.编号, who: '', secs: null, note: '' }; redraw(); });
  const e = Codex.entryOf(LIB, A.id);
  if (!e) { tjUi.add = null; return void redraw(); }
  const on = (n) => !A.secs || A.secs.includes(n);
  put(b, el('div', { class: 'xg-tjhead' }, [tjIcon(e, 'big'), el('div', {}, [el('b', { text: e.名字 }), el('small', { text: [e.分类, e.子类].filter(Boolean).join(' · ') }), el('u', { text: '换一条', role: 'button', onclick: () => { tjUi.add = null; redraw(); } })])]),
    e.简介 ? el('p', { class: 'xg-tjintro', text: e.简介 }) : null,
    el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '这条资料说的是谁？' })), el('div', { class: 'xg-chips' }, Codex.WHO.map((w) => chip(whoSay(w, p), A.who === w, () => { A.who = w; redraw(); }, 'opt')))]),
    e.小节.length ? el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '带哪几节？' }), el('small', { class: 'xg-kind', text: A.secs ? `${A.secs.length} 节` : '整条' })]), el('div', { class: 'xg-chips' }, e.小节.map((x) => chip(x.名, on(x.名), () => { const l = e.小节.map((y) => y.名).filter((n) => (n === x.名 ? !on(n) : on(n))); A.secs = l.length === e.小节.length ? null : l; redraw(); }, 'opt')))]) : null,
    el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '补一句（可以不写）' })), area(A.note, '只对这一本算数的话', (v) => { A.note = v; })]),
    el('div', { class: 'xg-go', role: 'button', onclick: () => {
      if (!A.who) return void say('info', '先点一下，这条资料说的是谁。');
      if (A.secs && !A.secs.length) return void say('info', '一节都没带。至少留一节，或者全带上。');
      (P.codex ||= []).push({ 编号: [A.id], 归属: A.who, 小节: A.secs, 说明: A.note.trim() });
      tjUi.add = null; keep(); back();
    } }, [dog(), '加进这一本']));
}

// ---------- 彩蛋收藏册 ----------
// 首页小狗身旁那枚爪印蛋点进来。蛋藏在故事里：开书、做梦的时候，这一趟最后定下的设定对得上哪枚，小狗就悄悄照它写。
// 两本账：收藏是全局的（在哪个聊天遇见过一次，从此到处都认得）；封存按聊天记（在这个聊天遇见过，这个聊天就不再自动抽到它，能手动解封）。
// 抽中先拿着，故事写成了才记；写坏了、停了都不记
let EGGS = { 蛋: [], 试排: [] };
let OPENERS = null; // 即兴的梦换开头用的清单（cards/dream-open.json）
async function loadOpeners() { try { const r = await fetch(`${HERE}cards/dream-open.json`, { cache: 'no-cache' }); OPENERS = r.ok ? await r.json() : {}; } catch { OPENERS = {}; } }
const tidyEggs = () => { for (const e of EGGS.蛋) { const c = CARDS.find((x) => Album.forCard(e, x)); if (c) Mix.tidyEgg(e, c); } }; // 彩蛋条件里写了选项编号的，换成字
async function loadEggs() { try { const r = await fetch(`${HERE}cards/eggs.json`, { cache: 'no-store' }); EGGS = r.ok ? Album.read(await r.json()) : EGGS; tidyEggs(); } catch { /* 读不出来就当没有蛋 */ } }
const eggOf = (id) => EGGS.蛋.find((e) => e.编号 === id);
const eggBook = () => { const e = conf().eggs; e.found ||= {}; e.sealed ||= {}; return e; };
// 认聊天：给这份聊天发一个小牌子，跟着聊天文件走，改名也不丢
function chatTag(make = false) {
  const meta = ctx().chatMetadata;
  if (!meta || !pair().key) return '';
  if (!meta.wanlai_chat && make) { meta.wanlai_chat = newId(); try { const c = ctx(); (c.saveMetadata || c.saveMetadataDebounced)?.(); } catch { /* 下回再认 */ } }
  return meta.wanlai_chat || '';
}
const sealedIn = (tag) => (tag ? eggBook().sealed[tag] || {} : {});
const eggBusy = new Map(); // 正拿在手里还没写成的：聊天牌子 → 蛋的编号
const busyIn = (tag) => { if (!eggBusy.has(tag)) eggBusy.set(tag, new Set()); return eggBusy.get(tag); };
// 这一趟两边各是什么：看「说的是谁」那种图鉴题里勾了什么。从图鉴挑的、卡里现成的选项（比如「人类」）都算数；
// 自己填的、交给小狗定的，小狗不知道是什么，不算
function sidesOf(card, P) {
  const p = leadNow();
  const out = { user: [], char: [], picked: {}, unknown: [] };
  for (const q of questions(card)) { // 每道题勾了什么字；交给小狗定的、只自己填了字的，算不知道
    const a = P.a?.[q.编号];
    if (!a) continue;
    if (a.dog || (!a.on?.length && a.own?.trim())) out.unknown.push(q.编号);
    else if (a.on?.length) out.picked[q.编号] = optsOf(q, p).filter((x) => a.on.includes(x.key)).map((x) => x.字);
  }
  for (const q of card.问题 || []) {
    const r = Codex.cleanRef(q.图鉴);
    const a = P.a?.[q.编号];
    if (!r || !a || a.dog || !a.on?.length) continue;
    const to = r.归属 === '{{user}}' ? ['user'] : r.归属 === '{{char}}' ? ['char'] : r.归属 === '双方' ? ['user', 'char'] : [];
    if (!to.length) continue;
    const cands = Codex.candidates(LIB, r);
    const cat = cands[0]?.分类 || '';
    for (const o of optsOf(q, p).filter((x) => a.on.includes(x.key))) { const e = o.codex ? cands.find((c) => c.编号 === o.codex) : null; const it = e ? { 编号: e.编号, 名字: e.名字, 分类: e.分类 } : { 编号: '', 名字: o.字, 分类: cat }; for (const k of to) out[k].push(it); }
  }
  return out;
}
// 抽蛋。want：读者点名要的那一枚（照模板写）；没点名、读者自己也没点情节的时候，才轮到小狗悄悄挑
// 蛋上写了「避自填」的：它会替读者补一条没指定的设定，读者这一趟只要自己写过字（补充、题里自填、想看、不要写、给图鉴条目补的那一句），就让路，点名也一样
const wrote = (P) => [P.more, P.say, P.no, ...(P.wantOwn || []), ...Object.values(P.a || {}).flatMap((a) => [a?.own, ...Object.values(a?.note || {})])].some((x) => String(x || '').trim());
function eggDraw(card, P, tag, want = '') {
  const sides = sidesOf(card, P);
  const allow = (e) => !(e.避自填 && wrote(P));
  if (want) { const e = eggOf(want); return e && allow(e) && Album.forCard(e, card) && Album.match(e, sides) ? e : null; }
  if (!tag || P.want?.length || P.wantOwn?.length || String(P.say || '').trim()) return null;
  return Album.pick(EGGS.蛋.filter(allow), card, sides, sealedIn(tag), busyIn(tag));
}
const eggLine = (egg, p) => `隐藏剧情《${egg.名}》：${named(egg.给小狗, p)}`;
// 把蛋写进发给小狗的那份设定里（给读者看的那份不动）
const eggParts = (parts, egg, p) => { const l = parts.map(([k, t]) => [k, t]); const at = l.find(([k]) => k === '我这次就想看'); if (at) at[1] = [`· ${eggLine(egg, p)}`, at[1] === `· ${LUCK}` ? '' : at[1]].filter(Boolean).join('\n'); else { const i = l.findIndex(([k]) => ['不要写', '交给小狗', '写法'].includes(k)); l.splice(i < 0 ? l.length : i, 0, ['我这次就想看', `· ${eggLine(egg, p)}`]); } return l; };
// 故事写成了：收进收藏册，在这个聊天里封存。同一场只算一回
function eggSettle(id, tag, asked = false) { // asked：读者照模板点名要的，不算「遇见」，打破的蛋还是打破的样子
  const b = eggBook();
  if (!b.found[id] || (b.found[id].how === 'broken' && !asked)) b.found[id] = { how: asked ? 'broken' : 'met', at: Date.now() };
  if (tag) { (b.sealed[tag] ||= {})[id] = Date.now(); busyIn(tag).delete(id); }
  keep();
}
const eggHint = (egg) => el('div', { class: 'xg-egghit', text: egg.提示 || `🐾 小狗从书页里抖出了一枚彩蛋。你遇见了隐藏剧情《${egg.名}》。` });
const eggKept = (egg) => el('div', { class: 'xg-eggkept' }, [el('i', { class: 'xg-di egg' }), `彩蛋《${egg.名}》`]); // 提示过了，原地留一行小的
const openAlbum = () => { loadLib(); go('彩蛋收藏册', albumPage, { full: true }); };
// 一枚蛋要什么设定，说给人看的。条件里写图鉴编号的换成条目的名字；
// 出在「算在两个人名下」的题里的（一对身份、一种情味）：不说一方另一方，跟别的设定一样写成「题目：选哪个」
function eggNeed(egg, card) {
  const ask2 = (id) => { const q = card && questions(card).find((x) => x.编号 === id); return q ? named(q.问).replace(/[？?]\s*$/, '') : id; };
  const ent = (n) => LIB.条目.find((e) => e.编号 === n || e.名字 === n);
  const name = (n) => ent(n)?.名字 || n;
  const side = (s) => ({ 是: s.是.map(name), 都是: s.都是.map(name), 不是: s.不是.map(name) });
  const qOf = (s) => { const ids = [...s.是, ...s.都是].map((n) => ent(n)?.编号); return ids.length ? (card?.问题 || []).find((q) => Codex.cleanRef(q.图鉴)?.归属 === '双方' && ids.every((id) => id && Codex.candidates(LIB, q.图鉴).some((e) => e.编号 === id))) : null; };
  const c = egg.条件; const l = [c.一方, c.另一方]; const qs = l.map(qOf);
  const none = { 是: [], 都是: [], 不是: [] };
  if (qs.some(Boolean) && l.every((s, i) => qs[i] || !(s.是.length + s.都是.length + s.不是.length))) {
    return [...Album.need({ ...egg, 条件: { 一方: none, 另一方: none, 设定: c.设定 } }, ask2), ...l.flatMap((s, i) => (qs[i] ? [['设定', `${ask2(qs[i].编号)}：${[...s.都是.map(name), s.是.map(name).join('或')].filter(Boolean).join('＋')}`]] : []))];
  }
  return Album.need({ ...egg, 条件: { ...c, 一方: side(c.一方), 另一方: side(c.另一方) } }, ask2);
}
function albumPage(b) {
  if (!libDone) loadLib().then(() => { if (b.isConnected) b.dispatchEvent(new Event('xg-lib')); }); // 条件里的图鉴名字要等库读进来
  const top = el('div', { class: 'xg-eggtop' });
  const list = el('div', { class: 'xg-scroll xg-egglist' });
  b.append(top, list);
  const hue = (k) => `filter:hue-rotate(${Album.HUES[k % Album.HUES.length]}deg)`;
  const paint = () => {
    const gs = Album.groups(EGGS, (k) => CARDS.find((c) => [c.编号, c.名字].includes(k))?.名字);
    const flat = gs.flatMap((g) => g.蛋);
    if (!flat.length) return void top.replaceChildren(el('p', { class: 'xg-tip', text: '收藏册还是空的。' }));
    const y = list.scrollTop;
    const now = flat[ui.eggAt] ? ui.eggAt : 0;
    const egg = flat[now];
    const book = eggBook();
    const tag = chatTag();
    const at = Album.look(egg, book.found, sealedIn(tag));
    const known = at.st === 'met' || at.st === 'broken';
    const card = egg.试排 ? null : CARDS.find((c) => Album.forCard(egg, c));
    const btn = (text, tap, cls = 'line') => el('span', { class: `xg-btn sm ${cls}`, role: 'button', onclick: tap }, text);
    const acts = egg.试排 ? [] : !known ? [btn('打破', async () => { if (!(await ask('打破这枚蛋？', ['会直接看到它的名字和触发条件，以后在哪个聊天里都是打开的。']))) return; book.found[egg.编号] = { how: 'broken', at: Date.now() }; keep(); paint(); })]
      : [card ? btn([el('i', { class: 'xg-paw', svg: PX.paw }), '照这枚写一篇'], () => eggTemplate(egg, card), '') : null, at.sealed ? btn('解封', () => { delete book.sealed[tag][egg.编号]; keep(); paint(); }) : null];
    top.replaceChildren(el('div', { class: 'xg-egghint' }, [
      el('div', { class: 'xg-eggrow' }, [known && egg.图 ? el('img', { src: `${HERE}${egg.图}`, alt: '' }) : el('img', { src: `${HERE}egg/riddle.png`, alt: '', style: hue(now) }), el('div', {}, [
        el('div', { class: 'xg-egghd' }, [el('small', { text: egg.试排 ? '占位谜面 · 仅供试排' : known ? `《${egg.名}》` : '蛋壳上的小提示' }), el('span', { class: 'acts' }, acts)]),
        el('p', { ariaLive: 'polite', text: egg.谜面.join('\n') }),
        el('em', { class: 'st', text: { demo: '试排用蛋', lock: '未发现', broken: at.sealed ? '打破的 · 本聊天封存中' : '打破的', met: at.sealed ? '已收藏 · 本聊天封存中' : '已收藏' }[at.st] }),
      ])]),
      known ? el('div', { class: 'xg-eggtpl' }, [
        el('p', {}, [el('b', { text: 'AU' }), card?.名字 || `${egg.卡}（这张世界卡还没上架）`]),
        ...eggNeed(egg, card).map(([n, t]) => el('p', {}, [el('b', { text: n }), named(t)])),
        el('p', { class: 'xg-link' }, el('u', { role: 'button', text: ui.eggSee ? '收起隐藏说明' : '查看给小狗的隐藏说明', onclick: () => { ui.eggSee = !ui.eggSee; paint(); } })),
        ui.eggSee ? el('p', { class: 'say', text: named(egg.给小狗) }) : null,
      ]) : null,
    ]));
    let i = 0;
    list.replaceChildren(...gs.flatMap((g) => [el('div', { class: 'xg-eggsec' }, el('b', { text: g.AU })), el('div', { class: 'xg-egggrid' }, g.蛋.map((e) => {
      const k = i++;
      const a = Album.look(e, book.found, sealedIn(tag));
      const open = a.st === 'met' || a.st === 'broken';
      return el('span', { class: `xg-eggtile ${a.st} ${a.sealed ? 'sealed' : ''}`, role: 'button', tabIndex: 0, ariaPressed: String(k === now), ariaLabel: `第 ${k + 1} 枚，${open ? e.名 : '未发现'}`, onclick: () => { ui.eggAt = k; ui.eggSee = false; paint(); } },
        [open && e.图 ? el('img', { src: `${HERE}${e.图}`, alt: '' }) : el('img', { src: `${HERE}egg/riddle.png`, alt: '', style: hue(k) }), open ? (a.st === 'broken' ? el('i', { class: 'crack', svg: Album.CRACK }) : el('i', { class: 'star', svg: PX.star })) : el('i', { svg: Album.LOCK }), el('b', { text: open ? e.名 : '？？？' })]);
    }))]));
    list.scrollTop = y;
  };
  b.addEventListener('xg-lib', paint);
  paint();
}
// 照模板写：把这枚蛋要的设定先替读者勾好，别的题照小狗随机，然后停在出发前那一页，想改还能回去改
async function eggTemplate(egg, card) {
  const p = leadNow();
  if (!p.char) return void say('warning', '还没打开角色。先在酒馆里点开一个角色的聊天。');
  if (!libDone) await loadLib();
  const old = conf().picks[card.编号];
  if (old && (Object.values(old.a || {}).some(filled) || old.want?.length || old.say) && !(await ask(`${card.名字}里有选到一半的设定`, ['换成这枚蛋要的设定？选到一半的那份会丢掉。']))) return;
  const P = conf().picks[card.编号] = { a: {}, more: '', want: [], wantOwn: [], say: '', no: '', mode: 'one', view: '', tone: '', egg: egg.编号 };
  // 一方给 char，另一方给 user；条件里写着「是谁」的就勾谁，写着「不是谁」的在同一道题里随手勾一个别的
  const qs = questions(card).filter((q) => q.图鉴);
  const sideQ = (who) => qs.filter((q) => [who, '双方'].includes(Codex.cleanRef(q.图鉴)?.归属));
  const put = (spec, who, lone) => {
    for (const q of sideQ(who)) {
      const O = optsOf(q, p);
      const names = (o) => [o.codex, o.字];
      const yes = O.filter((o) => spec.是.some((n) => names(o).includes(n)));
      const other = O.filter((o) => !spec.不是.some((n) => names(o).includes(n)) && !lone.some((n) => names(o).includes(n)));
      const one = spec.是.length ? yes[0] : spec.不是.length && other.length ? pickN(other, 1)[0] : null;
      if (one) { P.a[q.编号] = { on: [one.key], dog: false, own: '' }; break; }
    }
    for (const n of spec.都是) for (const q of sideQ(who)) { const o = optsOf(q, p).find((x) => [x.codex, x.字].includes(n)); if (!o) continue; const a = P.a[q.编号]; P.a[q.编号] = { on: q.多选 && a?.on?.length ? [...new Set([...a.on, o.key])] : [o.key], dog: false, own: '' }; break; }
  };
  const c = egg.条件;
  put(c.一方, '{{char}}', []); put(c.另一方, '{{user}}', c.一方.是);
  for (const k of c.设定 || []) { const q = questions(card).find((x) => x.编号 === k.题); const o = q && optsOf(q, p).find((x) => k.选.includes(x.字)); if (o) P.a[q.编号] = { on: [o.key], dog: false, own: '' }; }
  for (let i = 0; i < 30; i++) { roll(card, P, p); if (eggDraw(card, P, '', egg.编号)) break; } // 剩下的题随机；抽到跟这枚蛋打架的就再抽
  keep();
  if (!eggDraw(card, P, '', egg.编号)) say('info', '这张卡的题目里凑不出这枚蛋要的设定，先照普通的开，设定可以自己改。');
  stack = stack.slice(0, 1); ui.tab = 'dog';
  openWorld(card);
  go('穿越单', (bb) => orderPage(bb, card, P, () => { delete conf().picks[card.编号]; }));
}

// ---------- 枕边梦 ----------
// 酒馆里他每回完一楼，小狗悄悄从架上抽一本书、抽好设定，用单独挑的接口写一篇短番外，折在那一楼的气泡底下。
// 梦不进聊天正文、不进世界书、不进主线记忆：正文单独存成一个文件（一份聊天一个），页面上只是画出来给人看。
// 只有 MESSAGE_RECEIVED（真的新写好一楼、新刷出一个候选）才会去写；翻历史、换聊天、重画、展开收起，都只读存好的
const DLEN = { s: ['短', 800, 1500], m: ['中', 1500, 2500], l: ['长', 2500, 4000] };
const dlenNow = (d) => { if (d.len !== 'x') return (DLEN[d.len] || DLEN.m).slice(1); const lo = whole(d.min); const hi = whole(d.max); return [lo, hi && hi < lo + 200 ? lo + 800 : hi]; };
function dconf() {
  const s = conf();
  if (!s.dream || s.dream.v !== 2) { const o = s.dream || {}; s.dream = { ...Dream.fix(o || undefined), len: DLEN[o.len] || o.len === 'x' ? o.len : 'm', min: whole(o.min ?? 1500), max: whole(o.max ?? 2500), mems: { bbs: o.mems?.bbs !== false, qqj: o.mems?.qqj !== false }, v: 2 }; }
  s.dream.near ??= Dream.DEF.near; s.dream.nearN ??= Dream.DEF.nearN; // 0.27.0 才有的一项
  s.dream.gate ??= Dream.DEF.gate; // 0.31.0 才有的一项
  return s.dream;
}
const dreamApi = () => { const d = dconf(); const a = conf().apis.find((x) => x.id === d.api); return a?.url?.trim() && a?.model?.trim() ? a : null; };
// 一份聊天的梦分开放：目录一个文件（哪一楼、抽到了什么、状态），正文每四十场一个文件。每写完一场只重存目录和它那一页，聊得再长也不用整份重传
const DFILE = (id, pg = null) => `wanlai-dream-${id}${pg === null ? '' : `-${pg}`}.json`;
const DPAGE = 40;
const dstore = new Map(); // 梦的文件：id → { id, data, saving }
const dlive = new Map(); // 正在抽、正在写的：`${id}/${key}` → { state, ctrl }
const dopen = new Set(); // 展开着的那几场，重画以后照旧开着
const dfrom = new Set();
const dmull = new Set();
const dagain = new Set(); // 「再梦一次」点开着的
let dnow = null; // 眼下这份聊天的梦
async function dreamBox(make = false) {
  const c = ctx();
  const meta = c.chatMetadata;
  if (!meta) return null;
  let id = meta.wanlai_dream;
  if (!id) { if (!make) return null; id = meta.wanlai_dream = newId(); try { await (c.saveMetadata?.() ?? c.saveMetadataDebounced?.()); } catch { /* 存不上就下回再认 */ } }
  let box = dstore.get(id);
  if (!box) {
    box = { id, data: { 格式: '小狗的梦 1', dreams: {}, hist: { recent: [], used: {} } }, queue: Promise.resolve() };
    dstore.set(id, box);
    box.ready = Books.get(`/user/files/${DFILE(id)}`).then(async (j) => {
      if (!j?.dreams) return;
      const pages = await Promise.all([...new Set(Object.values(j.dreams).map((r) => r.pg).filter((n) => Number.isInteger(n)))].map((n) => Books.get(`/user/files/${DFILE(id, n)}`).then((t) => [n, t]).catch(() => [n, {}])));
      const text = Object.fromEntries(pages);
      for (const [k, r] of Object.entries(j.dreams)) { const t = text[r.pg]?.[k]; if (r.state === 'done' && !t?.text) continue; if (!box.data.dreams[k]) box.data.dreams[k] = Dream.join(r, t); } // 正文那一页丢了的，这一场就当没有
      box.data.hist = j.hist || box.data.hist;
    }).catch(() => { /* 还没有这个文件 */ });
  }
  await box.ready;
  return box;
}
function dreamKeep(box, rec = null) { // rec：刚写成的那一场，它的正文那一页也要存
  return (box.queue = box.queue.then(async () => {
    const all = Object.entries(box.data.dreams);
    if (rec?.state === 'done') {
      if (!Number.isInteger(rec.pg)) { const top = Math.max(-1, ...all.map(([, r]) => (Number.isInteger(r.pg) ? r.pg : -1))); rec.pg = top >= 0 && all.filter(([, r]) => r.pg === top).length < DPAGE ? top : top + 1; }
      await Books.save(DFILE(box.id, rec.pg), Object.fromEntries(all.filter(([, r]) => r.pg === rec.pg && r.state === 'done').map(([k, r]) => [k, Dream.words(r)])));
    }
    await Books.save(DFILE(box.id), { 格式: box.data.格式, hist: box.data.hist, dreams: Object.fromEntries(all.map(([k, r]) => [k, Dream.lean(r)])) });
  }).catch((e) => console.warn('[万籁回响] 梦没存上', e)));
}
// 能自己开书的位面：不要空白卡；要紧的题都得有现成的选项可抽（要读者自己填字的那种，小狗替不了）
const dreamWorlds = (p) => worlds().filter((c) => questions(c).filter((q) => q.要紧).every((q) => optsOf(q, p).length));
// 抽：全在本地，不花次数。抽好的记在这场梦上，重试还用这一份
function dreamDraw(box, p) {
  const d = dconf();
  const list = dreamWorlds(p);
  const card = Dream.pickWorld(list, box.data.hist.recent, d.avoid);
  if (!card) return null;
  const P = { a: {}, more: '', want: [], wantOwn: [], say: '', no: '', mode: 'one', view: '', tone: '' };
  roll(card, P, p);
  hideRoll(card, P, p);
  let trope = null; let round = false;
  const tag = chatTag(true);
  const egg = eggDraw(card, P, tag); // 设定对得上哪枚彩蛋，这一场就写它，不再掷梗库还是即兴
  if (egg) busyIn(tag).add(egg.编号);
  else if (card.梗单选 || Dream.source(d.lib) === 'lib') { const t = Dream.pickTrope(wantsOf(card), [...(box.data.hist.used[card.编号] || []), ...drewOf(card)], Math.random, box.data.hist.log?.[card.编号] || box.data.hist.last?.[card.编号] || []); if (t) { trope = t.w.名; round = t.round; P.want = [trope]; } } // 怪谈手册那种，一定从它自己那几十则里抽，不听滑条
  const opener = !egg && !trope ? Dream.pickOpener(OPENERS) : ''; // 即兴的梦，偶尔换个开头
  const fit = Tones.shown(tonesOf(card)); // 从这个位面配好的里头抽
  const tone = d.tone === 'fit' && fit.length ? pickN(fit, 1)[0].id : '';
  const picks = questions(card).map((q) => { const a = P.a[q.编号]; const O = optsOf(q, p); const on = O.filter((o) => a?.on?.includes(o.key)).map((o) => o.show); return on.length ? `${named(q.问, p).replace(/[？?]\s*$/, '')}：${on.join('、')}` : ''; }).filter(Boolean);
  return { world: card.编号, worldName: card.名字, cat: card.分类, parts: dreamParts(card, P, egg, p), picks, on: Object.fromEntries(Object.entries(P.a).filter(([, a]) => a.on?.length).map(([k, a]) => [k, a.on])), ...(P.hid ? { hid: P.hid } : {}), trope, round, ...(opener ? { opener } : {}), ...(egg ? { egg: egg.编号, tag } : {}), tone, tn: Tones.toneName(toneOf(tone)), ...dreamWay(d) };
}
const dreamParts = (card, P, egg, p) => (egg ? eggParts(brief(card, P, p), egg, p) : brief(card, P, p)).filter(([k]) => k !== '写法');
// 设置页上管的几样：内容偏好、篇幅、读什么、谁出场
const dreamRead = (d) => ({ clean: Dream.cleanOf(d), say: Dog.taste(Dream.cleanOf(d), d.taste ?? Dog.TASTE), size: dlenNow(d), mem: d.mem ? MEM.filter((m) => d.mems[m.id] !== false).map((m) => m.id) : [], echo: d.echo, near: Dream.nearOf(d) });
const dreamWay = (d) => ({ ...dreamRead(d), cast: castCopy(castNow(pair())) });
// 照这一版原来抽到的，把选好的那一单摆回来。早先的梦没记选项编号，照「来处」上写的字认。卡收走了就摆不出来
function dreamPick(w, p) {
  const card = cardOf(w?.world);
  if (!card) return null;
  const P = { a: {}, more: '', want: [], wantOwn: [], say: '', no: '', mode: 'one', view: '', tone: '' };
  for (const q of questions(card)) {
    const O = optsOf(q, p);
    const head = `${named(q.问, p).replace(/[？?]\s*$/, '')}：`;
    const said = `、${(w.picks || []).find((t) => t.startsWith(head))?.slice(head.length) || ''}、`;
    const on = O.filter((o) => (w.on ? (w.on[q.编号] || []).includes(o.key) : said.includes(`、${o.show}、`))).map((o) => o.key);
    if (on.length) P.a[q.编号] = { on, dog: false, own: '', rnd: true, lock: false };
  }
  if (w.trope && wantsOf(card).some((x) => x.名 === w.trope)) P.want = [w.trope];
  if (w.hid) P.hid = { ...w.hid }; else hideRoll(card, P, p);
  return { card, P, egg: w.egg ? eggOf(w.egg) : null };
}
async function dreamMem(who, before, ids) {
  const out = [];
  for (const m of mems().filter((x) => ids.includes(x.id))) { try { const t = heard(await m.read(before), who).text.slice(0, 16000); if (t) out.push({ name: m.name, text: t }); } catch (e) { console.warn('[万籁回响] 读不到' + m.name, e); } }
  return out;
}
const GONE = new Error('这一楼换掉了'); // 等着的时候那一楼没了、换了：这一场不算，占着的都放回去
const dreamDrop = (box, key, rec) => { if (rec.draw?.egg) busyIn(rec.draw.tag).delete(rec.draw.egg); delete box.data.dreams[key]; dlive.delete(`${box.id}/${key}`); dreamKeep(box); dreamSync(); };
const NEAR_MAX = 800000; // 不设限也得让模型装得下：最多念到最近的八十万字
const dreamFail = (box, key, rec, err) => { Object.assign(rec, { state: 'fail', err: String(err || '').slice(0, 80) }); dlive.delete(`${box.id}/${key}`); dreamKeep(box); dreamSync(); };
// 写：只发一次请求。成了才记「最近抽中的世界」和「读过的梗」
async function dreamWrite(box, key, rec, next = null, me = {}) { // next：再梦一次 { draw, same, echo }；me：正在抽书的那一笔，接着用。fresh：这一场是新抽的书
  const lk = `${box.id}/${key}`;
  if (dlive.has(lk) && dlive.get(lk) !== me) return;
  const api = dreamApi();
  if (!api) return void dreamFail(box, key, rec, '还没给枕边梦挑接口');
  const echo = next ? next.echo : rec.echo;
  Object.assign(me, { state: 'write', ctrl: new AbortController() });
  dlive.set(lk, me); dreamSync();
  let bag = null;
  try {
    const c = ctx();
    const w = next?.draw || rec.draw;
    const solo = !!w.solo; // 这一场不参考本楼：单独念的、跟着最近几楼一起念的，两边都不带，也不往前多读一楼补上
    const pr = rec.pair;
    const who = { char: pr.char, user: pr.user };
    const ch0 = c.characters?.find((x) => x.avatar === pr.key);
    if (!ch0) throw new Error('找不到这张角色卡了');
    const book = { id: 'dream', title: '', world: w.world, worldName: w.worldName, cat: w.cat, pair: pr, cast: w.cast, setup: { parts: w.parts, pick: { mode: 'one' } }, tone: w.tone, chapters: [] };
    const lore = await loreOf(pr.key);
    const nc = ctx();
    const here = pair().key === pr.key && nc.chatMetadata?.wanlai_dream === box.id; // 还开着这份聊天，才读得到它的正文和记忆
    const at = (here ? Dream.nearAt(nc.chat, rec.i, w.near) : []).filter((k) => !solo || k !== rec.i);
    const hear = w.echo && !solo ? echo || '' : '';
    const near = at.filter((k) => !(hear && k === rec.i)).map((k) => nc.chat[k]); // 「参考本楼」开着的，这一楼单独念，不念两遍
    const lores = conf().read.lore ? Dog.loreRows(lore.flatMap((k) => k.entries.filter((e) => readIt(pr.key, k.name, e))), who, hotWay()) : [];
    const floors = near.length ? Dog.chatRows(near, near.length, who, hotWay(), w.near === 'all' ? NEAR_MAX : Dog.CHAT_MAX) : [];
    book.mats = {
      card: Dog.cardText(ch0, who, hotWay()) || '',
      lore: lores.join('\n\n'),
      persona: pair().key === pr.key ? heard(c.powerUserSettings?.persona_description, who).text : '',
      chat: floors.join('\n\n'),
      mem: w.mem && here ? await dreamMem(who, at[0] ?? rec.i + (solo ? 0 : 1), w.mem === true ? MEM.map((m) => m.id) : w.mem) : [], // 照原文念了的那几楼，记忆插件不用再讲一遍
    };
    if (w.tone && !toneOf(w.tone)) await loadTones();
    const tone = toneOf(w.tone);
    const lead = leadOf(book);
    const pen = await style(lead, false);
    const [min, max] = w.size || (DLEN[w.len] || DLEN.m).slice(1);
    const said = tone ? toneSay(tone, lead) : null;
    const messages = Dog.compose({ pen, tone: tone ? { ...said, shift: false } : null, book, ch: { kind: 'first', min, max, want: [], say: '', view: '' }, tags: conf().tag, lock: lockNow(), dream: { echo: hear, clean: w.clean, say: w.say, opener: w.opener || '' } });
    if (me.still && !me.still()) throw GONE; // 要发出去之前再认一回：换了聊天、换了候选、删了楼、关了枕边梦，就不发了
    const m = book.mats;
    bag = bring('dream', messages, [['角色卡', m.card], ['你的人设', m.persona], ['世界书', lores, '条'], ...mems().map((x) => [x.name, m.mem.find((y) => y.name === x.name)?.text]), ['本楼正文', hear], ['最近几楼正文', floors, '楼'], ['图鉴', codexBits(w.parts)], ['文风', said?.text], ['写作预设', penBits(pen)]], { id: lk, what: '一场梦', ...(solo ? { solo } : {}) });
    const got = await Dog.ask(api, messages, { signal: me.ctrl.signal, headers: csrf, onCall: () => { bag.calls++; } });
    const sh = Dog.receive(got, Dog.sheet(got.text, true, conf().tag));
    const ver = { draw: w, title: sh.book || sh.title || '', text: sh.text, mull: sh.mull?.trim() || '', mind: got.mind?.trim() || '', cut: sh.cut, ...(sh.aside ? { aside: sh.aside } : {}), by: api.model, made: Date.now() };
    const met = next?.same && rec.eggDone; // 同一场重写：蛋早就遇见过了
    if (next) Dream.addVer(rec, ver); else Object.assign(rec, ver);
    Object.assign(rec, { state: 'done', at: Date.now(), err: '' });
    delete rec.echo; delete rec.draw.parts; // 写成了：那一楼的正文、发给笔的整份设定都不用再留，「来处」要看的几样另外记着
    if (!next?.same) box.data.hist = Dream.learn(box.data.hist, w.world, w.trope, w.round);
    if (met) Object.assign(rec, { eggDone: true, eggSeen: true }); else if (w.egg && !rec.eggDone) { rec.eggDone = true; eggSettle(w.egg, w.tag); }
    bag.end = `${ver.cut ? DCUT[ver.cut] || '停在半路' : '写好了'}，${Dog.count(ver.text)} 字`; keep();
    dlive.delete(lk);
    await dreamKeep(box, rec);
    dreamSync();
  } catch (e) {
    if (e === GONE && !me.hand) return void dreamDrop(box, key, rec);
    const why = e === GONE ? '等着的时候那一楼换掉了，没发出去' : e?.name === 'AbortError' ? '停下了' : (next?.draw || rec.draw)?.near && /一次装不下/.test(e?.message) ? '发过去的太长，这个模型一次装不下。把「读取最近几楼正文」改小一点再重试' : e?.message || '没写成';
    if (e !== GONE) { (bag ||= bring('dream', [], [], { id: lk, what: '一场梦' })).end = why.replace(/。$/, ''); keep(); }
    if (!next) return void dreamFail(box, key, rec, why);
    if (next.draw.egg && !next.same) busyIn(next.draw.tag).delete(next.draw.egg);
    dlive.delete(lk); dreamSync(); say('warning', `这一版没写成，原来的还在：${why}`);
  }
}
// 再梦一次：same 照这一版原来的设定重写，不然重新抽一本。各花一次请求；读多少、写多长、清水几成照设置页现在的
async function dreamAgain(box, key, same) {
  const rec = box.data.dreams[key];
  if (rec?.state !== 'done' || dlive.has(`${box.id}/${key}`)) return;
  if (!dreamApi()) return void say('info', '枕边梦还没挑接口：到 设置 › 枕边梦 里挑一个。');
  if (pair().key !== rec.pair.key) return;
  if (!libDone) await loadLib();
  if (!CARDS.length) await loadCards();
  if (!TONES.length && (rec.draw?.tone || dconf().tone === 'fit')) await loadTones();
  const p = leadNow();
  const old = same ? dreamPick(rec.draw, p) : null;
  if (same && !old) return void say('info', `「${rec.draw?.worldName || '那一本'}」已经从架上收走了，照原样写不了。换一场梦试试。`);
  const draw = same ? { ...structuredClone(rec.draw), parts: dreamParts(old.card, old.P, old.egg, p), ...dreamWay(dconf()) } : dreamDraw(box, p);
  if (!draw) return void say('info', '架上还没有小狗能自己开的位面。');
  const m = ctx().chat?.[dreamFloor(box, key)];
  if (!same && rec.draw?.solo && !Floor.look(m?.mes, { tag: conf().tag }).ok) draw.solo = true; // 那一楼还是没有故事：换一场也不参考它
  await dreamWrite(box, key, rec, { draw, same, echo: draw.echo && m && Dream.textMark(m) === rec.th ? heard(m.mes, rec.pair).text.slice(0, 6000) : '' }, { fresh: !same, hand: true, still: () => dreamFloor(box, key) >= 0 });
}
const dreamTurn = (box, key, d) => { const rec = box.data.dreams[key]; Dream.turnTo(rec, (rec.v || 0) + d); dreamKeep(box); dreamSync(); };
// 星星：点亮，这一版就照书架的规矩做成一本放上去，能接着往下写；再点一下拿下来。往下写过的不从这儿拿，免得把后面写的一起弄丢
const starOf = (rec) => (rec.star ? conf().shelf.find((x) => x.id === rec.star) : null);
const starring = new Set();
async function dreamStar(box, key) {
  const rec = box.data.dreams[key];
  if (rec?.state !== 'done' || starring.has(key)) return;
  starring.add(key);
  try {
    const s = conf();
    const had = starOf(rec);
    if (had) {
      const book = await bookOf(had).catch(() => null);
      if (writingOn(had) || (book && (book.chapters.length > 1 || book.chapters[0]?.vers.length > 1))) return void say('info', `《${had.title}》已经接着往下写过了，要拿掉就到书架上删，免得后面写的也没了。`);
      await Books.drop(had.path); loaded.delete(had.id); fails.delete(had.id);
      s.shelf = s.shelf.filter((x) => x.id !== had.id); if (s.recent === had.id) s.recent = s.shelf[0]?.id || '';
      delete rec.star; keep(); await dreamKeep(box);
      return void say('info', `《${had.title}》从书架上拿下来了，梦里这一篇还在。`);
    }
    if (!libDone) await loadLib();
    if (!CARDS.length) await loadCards();
    const w = rec.draw || {};
    const pr = rec.pair;
    const lead = Cast.leads(pr, w.cast);
    const got = pair().key === pr.key ? dreamPick(w, lead) : null; // 卡还在：设定原样摆回来；不在了：照「来处」上写的记一份
    const parts = got ? dreamParts(got.card, got.P, got.egg, lead) : [['基本准则', `世界：${w.worldName || ''}`], ['选定的设定', (w.picks || []).map((t) => `· ${t}`).join('\n')], ['我这次就想看', w.trope ? `· ${w.trope}` : '']].filter(([, t]) => t);
    const tone = toneOf(w.tone);
    const at = rec.made || rec.at || Date.now();
    const title = rec.title || String(w.worldName || '').replace(/\s*AU$/, '') || '一场梦';
    const book = { 格式: '小狗的书 1', id: newId(), title, auto: false, world: w.world, worldName: w.worldName, cat: w.cat, pair: { ...pr }, ...(lead.plain ? {} : { cast: w.cast }), dream: 1,
      setup: { parts, ...(got ? { pub: brief(got.card, got.P, lead, false).filter(([k]) => k !== '写法'), codex: codexOf(got.card, got.P, lead).blocks, pick: got.P } : { pick: { a: {}, want: [], wantOwn: [], mode: 'one' } }) }, tone: tone?.id || '', from: '', at,
      chapters: [{ id: newId(), kind: 'first', want: [], wn: [], say: '', view: '', who: '', on: 0, vers: [{ title: '', text: rec.text, memo: '', at, cut: rec.cut || '', ...(rec.aside ? { aside: rec.aside } : {}), by: rec.by || '', ...(rec.mull ? { mull: rec.mull } : {}), ...(rec.mind ? { mind: rec.mind } : {}), ...(tone ? { tone: tone.id, tn: w.tn } : {}) }] }] };
    const path = await Books.put(book);
    loaded.set(book.id, book);
    conf().shelf.unshift({ id: book.id, path, title, world: book.world, worldName: book.worldName, cat: book.cat, char: pr.char, user: pr.user, key: pr.key, ...(lead.plain ? {} : { who: w.cast.on }), n: 1, words: wordsOf(book), at });
    rec.star = book.id; keep(); await dreamKeep(box);
    say('success', `《${title}》放上书架了。`);
  } catch (e) { say('error', `没放上书架：${e?.message || '书没存上'}`); } finally { starring.delete(key); dreamSync(); }
}
// ---- 主楼安全阀：这一楼写成了故事，才去抽书、才花钱 ----
const gen = { on: false, n: 0, type: '', stop: 0, end: 0, kept: null }; // 酒馆这会儿在不在写、第几回、哪一种；读者自己按停的是第几回；什么时候写完的；接着往下写的那一楼原来的梦
const dgate = new Set(); // 正在等、正在看的那一楼，按聊天、楼层、候选认。自动和手动共用，同一楼同一个候选只有一个
const dhint = new Map(); // 先不做梦的那几楼：只在这一趟里记着，换了聊天就忘。{ why, open }
let dskip = null; // 最近一次先不做梦：什么时候、为什么
const floorKey = (box, m, i) => `${box.id}/${i}/${Dream.stamp(m)}`;
const peek = (m, stopped = false) => Floor.look(m?.mes, { tag: conf().tag, stopped });
const CALM = 1000; // 一秒没动静，就当写完了
const LATE = 5000; // 看着不像故事的，多等一会儿：有的先交记录、后交正文。酒馆一直没说「写完了」的，也等这么久
const LONG = 120000; // 一直在变，最多等两分钟
async function floorCalm(m, was, still, broke, n) { // was：600 毫秒以前是什么样；broke：写到一半断线了；n：这一楼是酒馆第几回写的。回 null 是那一楼换掉了，不用管了
  const t0 = Date.now();
  let last = Floor.mark(m);
  let at = last === was ? t0 - 600 : t0;
  for (;;) {
    await new Promise((r) => setTimeout(r, 250));
    if (!still()) return null;
    const now = Floor.mark(m);
    if (now !== last) { last = now; at = Date.now(); }
    const calm = Date.now() - at;
    const more = gen.n !== n && gen.type === 'continue'; // 酒馆自己接着往下写这一楼
    const mine = more ? gen.n : n;
    const busy = gen.n === mine && (gen.on || ctx().streamingProcessor?.isFinished === false); // 读者已经往下聊了：后面那一楼在写，不关这一楼的事
    if (calm >= (busy ? LATE : CALM) && !(more && gen.on)) {
      const cut = mine > 0 && gen.stop === mine;
      const v = peek(m, broke || cut);
      if (v.ok || calm >= LATE) { if (cut) gen.stop = 0; return v; }
    }
    if (Date.now() - t0 > LONG) return { ok: false, why: 'busy' };
  }
}
// 这一楼这个版本做过梦没有；同一个版本接着写长了，还是那一场梦
function dreamHad(box, m, id) {
  if (Dream.find(box.data.dreams, m, id)) return true;
  const kept = gen.kept?.m === m ? box.data.dreams[gen.kept.key] : null; // 点了「继续」：酒馆会给这一楼换个时间，照原来那场认
  if (kept) { kept.th = Dream.textMark(m); kept.i = id; dreamKeep(box); return true; }
  const old = box.data.dreams[Dream.stamp(m)];
  if (!old || old.i !== id || !document.querySelector(`#chat .mes[mesid="${id}"] > .mes_block > .xg-dream[data-k="${CSS.escape(Dream.stamp(m))}"]`)) return false;
  old.th = Dream.textMark(m); dreamKeep(box);
  return true;
}
// 新写好的一楼：一个版本只自动写一回
async function dreamOn(id, type) {
  const d = dconf();
  if (!d.on || type === 'first_message') return;
  const m = ctx().chat?.[id];
  const p = pair();
  if (!m || m.is_user || m.is_system || !p.key || (!d.gate && !String(m.mes || '').trim())) return;
  const n = gen.n;
  const k = Dream.stamp(m); // 报的是这份聊天的这个候选。等着的时候翻到别的候选、换到别的聊天去了，就不算了
  const from = ctx().chatMetadata?.wanlai_dream;
  const same = () => ctx().chat?.[id] === m && Dream.stamp(m) === k && (!from || ctx().chatMetadata?.wanlai_dream === from);
  if (gen.kept?.m === m && dnow && dreamHad(dnow, m, id)) return; // 马上认下来，折叠栏不闪
  const was = Floor.mark(m);
  const broke = ctx().streamingProcessor?.isStopped === true; // 酒馆写到一半断线，会照样说「收到了」
  await new Promise((r) => setTimeout(r, 600)); // 等别的扩展把这一楼收拾完
  if (!same()) return;
  const box = await dreamBox(true);
  if (!box || !same()) return;
  dnow = box; dchat = box.id;
  if (dreamHad(box, m, id)) return;
  const fk = floorKey(box, m, id);
  if (dgate.has(fk)) return; // 这一楼已经有一个在等了
  const still = () => dconf().on && ctx().chatMetadata?.wanlai_dream === box.id && ctx().chat?.[id] === m && floorKey(box, m, id) === fk;
  dgate.add(fk);
  try {
    if (d.gate) {
      const v = await floorCalm(m, was, still, broke, n);
      if (!v || dreamHad(box, m, id)) return;
      if (!v.ok) { dhint.set(fk, { why: v.why, is: Floor.mark(m) }); dskip = { at: Date.now(), why: v.why }; return void dreamSync(); }
    }
    dhint.delete(fk);
    await dreamBegin(box, m, id, p, still);
  } catch (e) { console.warn('[万籁回响] 枕边梦', e); } finally { dgate.delete(fk); }
}
// 开一场梦：抽书、抽设定，再交给笔。solo：不参考本楼
async function dreamBegin(box, m, id, p, still, solo = false) {
  const key = Dream.keyFor(box.data.dreams, m, id);
  const lk = `${box.id}/${key}`;
  if (dlive.has(lk)) return;
  const rec = box.data.dreams[key] = { i: id, th: Dream.textMark(m), state: 'wait', pair: { char: p.char, user: p.user, key: p.key }, at: Date.now(), ...(solo ? { solo: true } : {}) };
  const live = { state: 'draw', fresh: true, still };
  dlive.set(lk, live); dreamSync();
  try {
    if (!libDone) await loadLib();
    if (!CARDS.length) await loadCards();
    if (!TONES.length && dconf().tone === 'fit') await loadTones();
    if (!OPENERS) await loadOpeners();
    if (!still()) return void dreamDrop(box, key, rec);
    if (!dreamApi()) { say('info', '枕边梦还没挑接口：到 设置 › 枕边梦 里挑一个。'); return void dreamFail(box, key, rec, '还没给枕边梦挑接口'); }
    const draw = dreamDraw(box, leadNow());
    if (!draw) { say('info', '架上还没有小狗能自己开的位面，这一场梦先不做。'); return void dreamFail(box, key, rec, '架上没有能自己开书的位面'); }
    if (solo) draw.solo = true;
    rec.draw = draw;
    if (draw.echo && !solo) rec.echo = heard(m.mes, { char: p.char, user: p.user }).text.slice(0, 6000);
    await dreamKeep(box);
    await dreamWrite(box, key, rec, null, live);
  } catch (e) { console.warn('[万籁回响] 枕边梦', e); dreamFail(box, key, rec, e?.message); } // 抽书那一步出了岔子：别让小狗一直翻下去
}
// 读者自己点的：再认一回楼层和候选，再看一眼这一楼
async function dreamHand(fk, i) {
  const box = dnow;
  const m = ctx().chat?.[i];
  const p = pair();
  if (!box || !m || !p.key || !dhint.has(fk) || dgate.has(fk) || floorKey(box, m, i) !== fk) return void dreamSync();
  if (!dreamApi()) return void say('info', '枕边梦还没挑接口：到 设置 › 枕边梦 里挑一个。');
  dgate.add(fk); dhint.delete(fk);
  try {
    if (dreamHad(box, m, i)) return void dreamSync();
    const v = peek(m);
    await dreamBegin(box, m, i, p, () => dconf().on && ctx().chatMetadata?.wanlai_dream === box.id && ctx().chat?.[i] === m && floorKey(box, m, i) === fk, !v.ok && !!Floor.WHY[v.why].solo);
  } finally { dgate.delete(fk); }
}
// 改了那一楼的字：提示跟着重看一遍，做不做梦等读者点
function hintAgain(i) {
  const m = ctx().chat?.[i];
  const h = dnow && m && dhint.get(floorKey(dnow, m, Number(i)));
  if (!h || h.is === Floor.mark(m)) return; // 字没动
  const v = peek(m);
  Object.assign(h, { why: v.ok ? 'ready' : v.why, is: Floor.mark(m) });
  dreamSync();
}
function waitBar(fk, i, h) {
  const ready = h.why === 'ready';
  const W = Floor.WHY[h.why];
  const more = ready ? null : el('div', { class: 'xg-dwait-why', hidden: !h.open }, [el('p', { text: W.say }), el('span', { class: 'xg-dream-btn', role: 'button', text: W.solo ? '不参考本楼，独立做梦' : '仍要做梦', onclick: () => dreamHand(fk, i) })]);
  return el('div', { class: 'xg-dwait', 'data-why': h.why }, [
    el('div', { class: 'xg-dwait-h' }, [di('pillow'), el('span', { text: ready ? '这一页写好了，小狗还醒着。' : '这一页好像还没写完，小狗先趴在这里等你。' }),
      el('u', { role: 'button', text: ready ? '去做梦' : h.open ? '收起' : '查看原因', onclick: () => { if (ready) return void dreamHand(fk, i); h.open = !h.open; dreamSync(); } })]), more]);
}
// 这一场现在折在哪一楼：前头删过楼，号会往前挪，顺手记对；换了聊天、那一楼没了，回 -1
function dreamFloor(box, key) {
  const r = box.data.dreams[key]; const chat = ctx().chat || [];
  if (!r || ctx().chatMetadata?.wanlai_dream !== box.id) return -1;
  const is = (i) => !!chat[i] && !chat[i].is_user && Dream.find(box.data.dreams, chat[i], i)?.[0] === key;
  if (is(r.i)) return r.i;
  const i = chat.findIndex((m, k) => is(k));
  if (i >= 0) r.i = i;
  return i;
}
async function dreamRetry(box, key) {
  const rec = box.data.dreams[key];
  if (!rec || dlive.has(`${box.id}/${key}`)) return;
  if (!dreamApi()) { say('info', '枕边梦还没挑接口：到 设置 › 枕边梦 里挑一个。'); return; }
  const fresh = !rec.draw;
  if (fresh) { // 上回连书都没抽成：现在补抽一次
    if (!libDone) await loadLib();
    const draw = pair().key === rec.pair.key ? dreamDraw(box, leadNow()) : null;
    if (!draw) return void say('info', '架上还没有小狗能自己开的位面。');
    rec.draw = { ...draw, ...(rec.solo ? { solo: true } : {}) };
  } else Object.assign(rec.draw, dreamRead(dconf())); // 抽到的位面、设定、梗、彩蛋都不动；读什么、写多长，照设置页现在的
  const m = ctx().chat?.[dreamFloor(box, key)];
  if (!rec.draw.echo || rec.draw.solo) delete rec.echo; else if (m && Dream.textMark(m) === rec.th) rec.echo = heard(m.mes, rec.pair).text.slice(0, 6000);
  await dreamWrite(box, key, rec, null, { fresh, hand: true, still: () => dreamFloor(box, key) >= 0 });
}
// 画：把存好的梦折在那一楼底下。只读不写，不发请求
const di = (n) => el('i', { class: `xg-di ${n}` });
const dstate = (lk, rec) => (dlive.has(lk) ? Dream.shown(dlive.get(lk)) : rec.state === 'done' ? 'done' : 'fail');
// 小狗在不在屏幕上：不在就停下来省电；翻箱倒柜要等人看见了才开始算时间
const deye = window.IntersectionObserver ? new IntersectionObserver((l) => { for (const x of l) { const n = x.target.parentElement; n?.classList.toggle('far', !x.isIntersecting); if (x.isIntersecting && n) dseen(n.dataset.lk); } }, { threshold: 0.5 }) : null;
function dseen(lk) { const x = dlive.get(lk); if (!x?.fresh || x.seen) return; x.seen = Date.now(); setTimeout(dreamSync, Dream.DRAW_MS + 20); }
const DCUT = { refusal: '模型停止了写作', aside: '最后一句像是写作回复，小狗另收着了', length: '写到接口的长度上限了', held: '接口那头把后面的拦下了', half: '接口话说到一半就停了', net: '网断了', slow: '接口半天没有字过来' };
let pups = null; // 美卡的四张大图：开着枕边梦，一进来就先取好，换样子的那一下不会空着
const callPups = () => { pups ||= ['dream-draw', 'dream-write', 'dream-fail', 'pillow-dream'].map((n) => Object.assign(new Image(), { src: `${HERE}px/${n}.webp` })); };
function dreamBar(box, key, rec) {
  callPups();
  const lk = `${box.id}/${key}`;
  const st = dstate(lk, rec);
  const err = rec.state === 'wait' && !dlive.has(lk) ? '上回写到一半断了' : rec.err || '';
  const node = el('div', { class: 'xg-dream', 'data-k': key, 'data-st': st, 'data-lk': lk });
  const head = el('div', { class: 'xg-dream-bar' }, el('span', { class: 'xg-dream-say', text: Dream.SAY[st] }));
  node.append(head, el('i', { class: 'xg-dream-dog' }));
  if (st === 'fail') {
    head.append(el('span', { class: 'xg-dream-btn', role: 'button', text: '重试', onclick: (e) => { e.stopPropagation(); dreamRetry(box, key); } }));
    const z = conf().brought?.dream?.id === lk ? conf().brought.dream : null;
    const bag = z ? bagView(z, true) : null; // 没写成的原因就在上头，底下不重复
    if (bag) bag.hidden = true;
    if (err || bag) node.append(el('div', { class: 'xg-dream-why' }, [err ? el('p', { text: err }) : null, bag ? el('u', { role: 'button', text: '小狗带了什么', onclick: (e) => { bag.hidden = !bag.hidden; e.currentTarget.textContent = bag.hidden ? '小狗带了什么' : '收起来'; } }) : null, bag].filter(Boolean)));
  }
  if (st !== 'done') return node;
  const w = rec.draw || {};
  const body = el('div', { class: 'xg-dream-body', hidden: !dopen.has(lk) });
  const from = el('div', { class: 'xg-dream-from', hidden: !dfrom.has(lk) }, [
    el('p', {}, [el('b', { text: 'AU' }), w.worldName || '']),
    el('p', {}, [el('b', { text: '设定' }), el('span', {}, (w.picks?.length ? w.picks : ['（这个位面没有要抽的设定）']).map((t) => el('em', { text: t })))]),
    w.egg && eggOf(w.egg) ? el('p', {}, [el('b', { text: '彩蛋' }), `《${eggOf(w.egg).名}》`]) : el('p', {}, [el('b', { text: '梗' }), w.trope || '即兴创作']),
    el('p', {}, [el('b', { text: '文风' }), w.tn || '自由发挥']),
    w.opener ? el('p', {}, [el('b', { text: '开头' }), w.opener]) : null,
  ].filter(Boolean));
  const fromH = el('div', { class: 'xg-dream-fromh', role: 'button', 'aria-expanded': String(dfrom.has(lk)), onclick: () => { const on = from.hidden; from.hidden = !on; fromH.setAttribute('aria-expanded', String(on)); if (on) dfrom.add(lk); else dfrom.delete(lk); } }, [el('span', { text: '查看这场梦的来处' })]);
  const hit = rec.eggDone && !rec.eggSeen && eggOf(w.egg) ? eggHint(eggOf(w.egg)) : null; // 头一回翻开提示一次，回看不再播
  const kept = !hit && rec.eggDone && eggOf(w.egg) ? eggKept(eggOf(w.egg)) : null; // 以后原地留一行小的，不然刷新完像弄丢了
  // 小狗动笔前想的：跟书里的章节一样，折在篇名底下，写着多少字，点开看。没给的就不摆
  const thought = [['mull', '照写作预设想的'], ['mind', '接口自己给的思考']].filter(([k]) => String(rec[k] || '').trim());
  const mbd = el('div', { class: 'xg-dream-mull', hidden: !dmull.has(lk) });
  const mhd = el('div', { class: 'xg-dream-mullh', role: 'button', 'aria-expanded': String(dmull.has(lk)), onclick: () => mflip() }, [di('think'), el('span', { text: '小狗动笔前想的' }), el('small', { text: `${mullN(rec)} 字` }), di('down')]);
  const mflip = () => { const on = mbd.hidden; mbd.hidden = !on; mhd.setAttribute('aria-expanded', String(on)); if (on) dmull.add(lk); else dmull.delete(lk); };
  mbd.append(...thought.map(([k, t]) => el('div', {}, [thought.length > 1 ? el('small', { text: t }) : null, ...String(rec[k]).split(/\n+/).filter((x) => x.trim()).map((x) => el('p', { text: x.trim() }))])), el('u', { role: 'button', text: '收起来', onclick: () => { mflip(); mhd.scrollIntoView({ block: 'nearest' }); } }));
  body.append(el('div', { class: 'xg-dream-lead' }, [di('pillow'), `小狗往你枕头底下塞了 ${Dog.count(rec.text)} 个字`]), ...[hit, kept].filter(Boolean), rec.title ? el('div', { class: 'xg-dream-title', text: rec.title }) : '', ...(thought.length ? [el('div', { class: 'xg-dream-think' }, [mhd, mbd])] : []), el('div', { class: 'xg-dream-text' }, String(rec.text || '').split(/\n+/).filter((t) => t.trim()).map((t) => el('p', { text: t.trim() }))), ...[asideNote(rec)].filter(Boolean), ...(rec.cut ? [el('div', { class: 'xg-dream-cut' }, [di('broken'), `梦到这儿断了${DCUT[rec.cut] ? `，${DCUT[rec.cut]}` : ''}。`])] : []), fromH, from);
  head.setAttribute('role', 'button'); head.setAttribute('aria-expanded', String(dopen.has(lk)));
  const n = rec.vers?.length || 1;
  if (n > 1) { // 写过几版：左右翻，跟酒馆翻候选一个样
    const go1 = (d, t, label) => el('u', { class: (rec.v || 0) + d < 0 || (rec.v || 0) + d >= n ? 'off' : '', role: 'button', ariaLabel: label, onclick: (e) => { e.stopPropagation(); if ((rec.v || 0) + d >= 0 && (rec.v || 0) + d < n) dreamTurn(box, key, d); } }, di(t));
    head.append(el('span', { class: 'xg-dream-ver', onclick: (e) => e.stopPropagation() }, [go1(-1, 'left', '上一版'), el('b', { text: `${(rec.v || 0) + 1}/${n}` }), go1(1, 'left r', '下一版')]));
  }
  head.append(di('down'));
  head.onclick = () => { const on = body.hidden; body.hidden = !on; head.setAttribute('aria-expanded', String(on)); if (on) dopen.add(lk); else dopen.delete(lk); if (on && hit && !rec.eggSeen) { rec.eggSeen = true; dreamKeep(box); } };
  const lit = !!starOf(rec);
  fromH.append(el('span', { class: 'xg-dream-star', role: 'button', ariaLabel: lit ? '从书架上拿下来' : '收进书架', 'aria-pressed': String(lit), onclick: (e) => { e.stopPropagation(); dreamStar(box, key); } }, di('star')), di('down'));
  const two = el('div', { class: 'xg-dream-two', hidden: !dagain.has(lk) }, [['同一场梦', true], ['换一场梦', false]].map(([t, same]) => el('span', { role: 'button', onclick: () => { dagain.delete(lk); dreamAgain(box, key, same); } }, [di(same ? 'same' : 'other'), t])));
  body.append(el('div', { class: 'xg-dream-foot' }, [
    el('span', { role: 'button', 'aria-expanded': String(dagain.has(lk)), onclick: (e) => { const on = two.hidden; two.hidden = !on; e.currentTarget.setAttribute('aria-expanded', String(on)); if (on) dagain.add(lk); else dagain.delete(lk); } }, [di('again'), '再梦一次']),
    el('span', { class: 'xg-dream-shut', role: 'button', onclick: () => { head.click(); node.scrollIntoView({ block: 'nearest' }); } }, [di('shut'), '收起']),
  ]), two);
  node.append(body);
  return node;
}
let dsyncT = 0;
let dchat = ''; // 提示记的是哪一份聊天：酒馆把同一份聊天重画一遍，提示还在
function dreamSync() { cancelAnimationFrame(dsyncT); dsyncT = requestAnimationFrame(dreamPaint); }
function dreamPaint() {
  const chatEl = document.getElementById('chat');
  if (!chatEl) return;
  const box = dnow;
  const chat = ctx().chat || [];
  for (const mes of chatEl.querySelectorAll('.mes')) {
    const i = Number(mes.getAttribute('mesid'));
    const m = chat[i];
    const old = mes.querySelector(':scope > .mes_block > .xg-dream');
    const hit = box && m && !m.is_user && !m.is_system ? Dream.find(box.data.dreams, m, i) : null;
    const wait = mes.querySelector(':scope > .mes_block > .xg-dwait');
    const fk = box && m && !hit && dhint.size ? floorKey(box, m, i) : '';
    const h = fk && dconf().on ? dhint.get(fk) : null;
    if (!h) wait?.remove(); else if (wait?.dataset.sig !== `${fk}|${h.why}|${h.open ? 1 : 0}`) {
      const node = waitBar(fk, i, h); node.dataset.sig = `${fk}|${h.why}|${h.open ? 1 : 0}`;
      if (wait) wait.replaceWith(node); else (mes.querySelector('.mes_block') || mes).append(node);
    }
    if (!hit) { old?.remove(); continue; }
    const [key, rec] = hit;
    const lk = `${box.id}/${key}`;
    const st = dstate(lk, rec);
    const sig = `${key}|${st}|${rec.at}|${rec.err || ''}|${rec.v || 0}/${rec.vers?.length || 1}`;
    const lit = starOf(rec) ? '1' : '0';
    if (old?.dataset.sig === sig) { // 只是星星亮了、灭了：原地改，不把整条栏拆了重搭。重搭的那一下，酒馆会把这一楼滚回栏顶
      const s = old.dataset.lit === lit ? null : old.querySelector('.xg-dream-star');
      if (s) { s.setAttribute('aria-pressed', String(lit === '1')); s.ariaLabel = lit === '1' ? '从书架上拿下来' : '收进书架'; }
      old.dataset.lit = lit;
      continue;
    }
    const node = dreamBar(box, key, rec); node.dataset.sig = sig; node.dataset.lit = lit;
    if (old) { deye?.unobserve(old.querySelector('.xg-dream-dog')); old.replaceWith(node); } else (mes.querySelector('.mes_block') || mes).append(node);
    if (deye) deye.observe(node.querySelector('.xg-dream-dog')); else dseen(lk);
  }
}
async function dreamChat() { // 换了聊天、刚进门：认一下这份聊天有没有梦，有就画上
  dnow = null; if (dchat !== ctx().chatMetadata?.wanlai_dream) { dhint.clear(); dchat = ctx().chatMetadata?.wanlai_dream; } dreamPaint();
  try { const box = await dreamBox(false); if (box && ctx().chatMetadata?.wanlai_dream === box.id) { dnow = box; dreamSync(); } } catch { /* 读不出来就不画 */ }
}
function dreamStart() {
  const c = ctx();
  const T = c.eventTypes || {};
  const on = (t, f) => { if (t) c.eventSource?.on?.(t, (...a) => { f(...a); }); }; // 什么都不交回去：酒馆会等每一个听着的把事做完才往下走，把做梦交给它等，这一楼就一直存不了盘
  on(T.GENERATION_STARTED || 'generation_started', (type, o, dry) => { // 别的扩展悄悄问的、只算字数的，不算在写
    if (dry || type === 'quiet') return;
    const i = (ctx().chat?.length || 0) - 1; const m = ctx().chat?.[i];
    const hit = type === 'continue' && dnow && m ? Dream.find(dnow.data.dreams, m, i) : null;
    Object.assign(gen, { on: true, n: gen.n + 1, type: String(type || ''), stop: 0, end: 0, kept: hit ? { m, key: hit[0] } : null });
  });
  on(T.GENERATION_ENDED || 'generation_ended', () => { if (gen.on) Object.assign(gen, { on: false, end: Date.now() }); });
  on(T.GENERATION_STOPPED || 'generation_stopped', () => { if (gen.on || Date.now() - gen.end < 400) Object.assign(gen, { on: false, stop: gen.n }); }); // 按停的时候，酒馆先说「写完了」，紧接着才说「停了」
  on(T.MESSAGE_RECEIVED || 'message_received', (id, type) => dreamOn(Number(id), type));
  on(T.CHAT_CHANGED || 'chat_id_changed', dreamChat);
  for (const t of [T.CHARACTER_MESSAGE_RENDERED, T.MESSAGE_SWIPED, T.MESSAGE_UPDATED, T.MESSAGE_DELETED, T.MORE_MESSAGES_LOADED]) on(t, dreamSync);
  on(T.MESSAGE_EDITED, (id) => { // 改了这一楼的字：梦还是它的
    const m = ctx().chat?.[id]; const r = dnow?.data.dreams[m ? Dream.stamp(m) : ''];
    if (r && document.querySelector(`#chat .mes[mesid="${id}"] > .mes_block > .xg-dream[data-k="${CSS.escape(Dream.stamp(m))}"]`)) { r.th = Dream.textMark(m); r.i = Number(id); dreamKeep(dnow); }
    hintAgain(id);
    dreamSync();
  });
  on(T.MESSAGE_UPDATED, hintAgain);
  const chatEl = document.getElementById('chat');
  if (dconf().on) callPups();
  if (chatEl) new MutationObserver((l) => { if (dnow && l.some((x) => [...x.addedNodes].some((n) => n.classList?.contains('mes')))) dreamSync(); }).observe(chatEl, { childList: true });
  dreamChat();
}
// 设置页
function slide(left, right, v, put) {
  const a = el('b', {}); const z = el('b', {});
  const say2 = (n) => { a.textContent = `${left} ${n}%`; z.textContent = `${right} ${100 - n}%`; };
  const i = el('input', { type: 'range', min: 0, max: 100, step: 5, value: String(v), 'aria-label': `${left}和${right}各占多少`, oninput: (e) => { const n = Number(e.target.value); say2(n); e.target.style.setProperty('--v', `${n}%`); put(n); } });
  i.style.setProperty('--v', `${v}%`); say2(v);
  return el('div', { class: 'xg-slide' }, [el('div', { class: 'xg-slide-n' }, [a, z]), i]);
}
// 自己填读几楼：加减五楼，也能直接写
function nearBox(d) {
  const i = el('input', { type: 'text', inputMode: 'numeric', value: String(Dream.nearN(d.nearN)), ariaLabel: '读最近几楼' });
  const put = (n) => { d.nearN = Dream.nearN(n); keep(); i.value = String(d.nearN); };
  let typed = false;
  i.addEventListener('focus', () => { typed = false; i.select(); });
  i.addEventListener('input', () => { typed = true; });
  i.addEventListener('blur', () => { if (typed) put(i.value.replace(/\D/g, '')); });
  i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); });
  const btn = (mark, t, to) => el('u', { role: 'button', ariaLabel: t, text: mark, onclick: () => put(to(d.nearN)) });
  return el('div', { class: 'xg-len' }, [el('div', { class: 'xg-min near' }, [el('b', { text: '最近' }), btn('−', '少五楼', (n) => Math.ceil(n / 5 - 1) * 5), i, btn('＋', '多五楼', (n) => Math.floor(n / 5 + 1) * 5), el('span', { text: '楼' })])]);
}
function dreamPage(b) {
  const d = dconf();
  const p = pair();
  const api = dreamApi();
  b.append(el('div', { class: 'xg-q first' }, [el('div', { class: 'xg-qh' }, el('b', { text: '枕边梦' })), capsule([[0, '关'], [1, '开']], d.on ? 1 : 0, (k) => { d.on = !!k; keep(); redraw(); if (d.on) dreamChat(); })]));
  b.append(el('div', { class: 'xg-lns' }, [lineTo('梦用的接口', api ? apiName(api) : '还没挑', () => go('梦用的接口', dreamApiPage)), lineTo('读什么', readSay(), () => go('读什么', readSetPage)), bagLine('dream')]));
  if (d.on && !api) b.append(el('p', { class: 'xg-tip near warn', text: '还没挑接口，梦写不了。小狗不会自己拿平时写书的那个接口顶上，点上面那一行挑一个。' }));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '主楼安全阀' })), capsule([[0, '关'], [1, '开']], d.gate ? 1 : 0, (k) => { d.gate = !!k; keep(); })]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '出场的人' })), p.key ? castOpen(p) : el('p', { class: 'xg-tip near', text: '打开一个角色的聊天，这里能勾这张卡上谁出场。' })]));
  const has = mems().map((m) => m.id);
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '读取记忆' })), capsule([[1, '读'], [0, '不读']], d.mem ? 1 : 0, (k) => { d.mem = !!k; keep(); redraw(); }),
    d.mem ? el('div', { class: 'xg-chips xg-dmem' }, MEM.map((m) => chip(has.includes(m.id) ? m.name : [m.name, el('small', { text: '没装' })], d.mems[m.id] !== false, () => { d.mems[m.id] = d.mems[m.id] === false; keep(); redraw(); }, 'opt'))) : null]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '读取最近几楼正文' })), capsule(Dream.NEAR, d.near, (k) => { d.near = k; keep(); redraw(); }), d.near === 'x' ? nearBox(d) : null]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '参考本楼最新正文' })), capsule([[1, '参考'], [0, '不参考']], d.echo ? 1 : 0, (k) => { d.echo = !!k; keep(); })]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '剧情来源' })), slide('精选梗库', '即兴创作', d.lib, (n) => { d.lib = n; keep(); })]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '内容偏好' })), slide('清水', '18+', d.clean, (n) => { d.clean = n; keep(); }),
    el('div', { class: 'xg-lns slim' }, [lineTo('发给模型的那句话', d.taste == null ? '默认' : d.taste.trim() ? '自己写的' : '不发', () => go('发给模型的那句话', dreamSayPage))])]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '文风' })), capsule([['free', '自由发挥'], ['fit', '从本卡适配文风随机']], d.tone, (k) => { d.tone = k; keep(); })]));
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '篇幅' })), capsule([...Object.entries(DLEN).map(([k, [n]]) => [k, n]), ['x', '自己调']], d.len, (k) => { d.len = k; keep(); redraw(); }),
    d.len === 'x' ? lenBox(dconf, 100, 200) : el('p', { class: 'xg-tip near', text: `${DLEN[d.len][1]}–${DLEN[d.len][2]} 字` })]));
}
function dreamSayPage(b) {
  const d = dconf();
  const t = area(d.taste ?? Dog.TASTE, '空着就不发这句话', (v) => { d.taste = v; keep(); });
  b.append(el('div', { class: 'xg-q first' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '发给模型的那句话' }), el('u', { class: 'eye', role: 'button', text: '还原', onclick: () => { d.taste = null; keep(); redraw(); } })]), t,
    el('div', { class: 'xg-chips' }, ['{清水}', '{成人}'].map((k) => chip(k, false, () => { const at = t.selectionStart ?? t.value.length; t.setRangeText(k, at, t.selectionEnd ?? at, 'end'); t.dispatchEvent(new Event('input')); t.focus(); }, 'dash')))]));
}
function dreamApiPage(b) {
  const s = conf(); const d = dconf();
  const list = s.apis.filter((a) => a.url?.trim() && a.model?.trim());
  if (!list.length) b.append(el('p', { class: 'xg-tip first', text: '还没有存着的接口。' }));
  b.append(...list.map((a) => el('div', { class: `xg-pick ${a.id === d.api ? 'on' : ''}`, role: 'button', onclick: () => { d.api = a.id === d.api ? '' : a.id; keep(); redraw(); } }, [el('i', { class: 'dot' }), el('p', {}, [el('b', { text: apiName(a) }), el('small', { text: [hostOf(a.url), a.name?.trim() ? a.model : ''].filter(Boolean).join('，') })])])));
  b.append(el('div', { class: 'xg-two-l' }, [el('span', { class: 'xg-btn line', role: 'button', text: '去接口那一页', onclick: () => go('接口', apisPage) })]));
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
  loadCards(); loadLib(); loadEggs();
  dreamStart();
  diskVer().then((v) => { Upd.ver = v; });
  setTimeout(() => { if (!Upd.at) checkUpd(); }, 26000); // 酒馆打开一会儿以后悄悄看一次
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
