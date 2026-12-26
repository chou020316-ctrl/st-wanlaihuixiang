// 小狗书房 —— 带着这一对去别的世界看看：番外、AU、if 线
// 作者：香菜大王 & g老师 & 小克。世界卡和小狗的画像出自香菜大王 & g老师。
// 这一版是壳子：挑世界、细选、书架、阅读页都在，小狗还没动笔（点「开写」先给看这一单会怎么交过去）。

const NAME = 'xiaogou_shufang';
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
const dog = () => el('i', { class: 'xg-dog', svg: DOG });
const say = (kind, text) => { try { window.toastr?.[kind]?.(text, '小狗书房'); } catch { /* 没有提示框就算了 */ } };
const ask = async (title, lines = []) => {
  const P = ctx().Popup;
  if (P?.show?.confirm) return !!(await P.show.confirm(title, lines.map((t) => `<p>${String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</p>`).join('')));
  return window.confirm([title, ...lines].join('\n'));
};
// 跟着字长高。量高度时框会先缩一下，页面靠底的时候会被带着跳，所以量完把位置放回去
const grow = (t) => { const y = body?.scrollTop; t.style.height = 'auto'; t.style.height = `${Math.max(42, t.scrollHeight + 2)}px`; if (body && body.scrollTop !== y) body.scrollTop = y; };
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
const DEF = { v: 1, look: 'paper', picks: {}, mine: {}, rules: {}, shelf: [], recent: '' };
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
    const r = await fetch('/api/files/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ name: `xiaogou-${book.id}.json`, data: b64(JSON.stringify(book)) }) });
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
// 每张卡都一样的两句，程序里说一次，卡里不用写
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
  if (!all[id]) all[id] = { a: {}, want: [], wantOwn: [], say: '', no: '', mode: 'one', view: '', len: '' };
  return all[id];
}
const ansOf = (P, q) => (P.a[q.编号] ||= { on: [], dog: false, own: '' });
const filled = (a) => !!(a && (a.dog || a.on?.length || a.own?.trim()));
const questions = (card) => [...card.问题, ...(conf().mine[card.编号] || []).map((q) => ({ ...q, 我加的: true, 要紧: false }))];

// 这一单会怎么交给小狗：一段一段，原样给人看，下一步也原样发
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
  const wants = [...(card.想看 || []).filter((w) => P.want.includes(w.名)).map((w) => `${w.名}：${named(w.字, p)}`), ...P.wantOwn];
  const VIEW = { '': '', third: '第三人称', char: `${p.char || '他'}的视角`, user: `${p.user || '你'}的视角` };
  const LEN = { '': '', s: '短一点，八百字上下', m: '一千五百字上下', l: '长一点，三千字上下' };
  return [
    ['基本准则', [`世界：${card.名字}`, ...rulesOf(card).map((r) => named(r, p))].join('\n')],
    ['选定的设定', fix.map((t) => `· ${t}`).join('\n')],
    ['两个人', p.char ? `${p.char} 和 ${p.user || '读者扮演的人'}（角色卡、人设和相关世界书，开写时带上）` : '还没打开角色'],
    ['我这次就想看', [...wants.map((t) => `· ${t}`), P.say.trim()].filter(Boolean).join('\n')],
    ['不要写', P.no.trim()],
    ['交给小狗', free.length ? ['这几样读者点名要你来定，定下来就写进故事里：', ...free.map((t) => `· ${t}`)].join('\n') : ''],
    ['写法', [P.mode === 'more' ? '留有后续：这一章有一件事落地，自然留下下一件值得看的事' : '一发完：能独立读完，点的那场戏要真的写到', VIEW[P.view], LEN[P.len]].filter(Boolean).join('\n')],
    ['留白', [COMMON_RULE, ORDER_RULE].join('\n')],
  ].filter(([, t]) => t);
}

// ---------- 壳 ----------
let root; let head; let body; let stack = [];
const ui = { tab: 'pick', q: '', cat: '', more: {}, addQ: '', addWant: false };
function mount() {
  root = el('div', { id: 'xg-root', hidden: true });
  head = el('div', { class: 'xg-bar' });
  body = el('div', { class: 'xg-body' });
  root.append(el('div', { class: 'xg-sheet' }, [head, body]));
  document.body.append(root);
}
function show() {
  const top = stack.at(-1);
  root.dataset.look = conf().look;
  head.replaceChildren(
    stack.length > 1 ? el('span', { class: 'xg-bk', text: '‹', role: 'button', ariaLabel: '返回', onclick: back }) : el('i', { class: 'xg-dog big', svg: DOG_BIG }),
    el('b', { text: top.title }),
    ...[top.right].flat().filter(Boolean),
    el('span', { class: 'xg-x', text: '✕', role: 'button', ariaLabel: '关上', onclick: close }),
  );
  const keepTop = top.same ? body.scrollTop : 0;
  body.replaceChildren();
  top.draw(body);
  body.scrollTop = keepTop; top.same = true;
}
function go(title, draw, right) { stack.push({ title, draw, right }); show(); }
function back() { if (stack.length > 1) { stack.pop(); stack.at(-1).same = false; show(); } }
const redraw = () => show();
function open() {
  if (!root) mount();
  root.hidden = false;
  stack = [];
  go('小狗书房', homePage, el('span', { class: 'xg-gear', text: '⚙', role: 'button', ariaLabel: '设置', onclick: () => go('设置', setPage) }));
  if (!CARDS.length) loadCards().then(redraw);
}
function close() { if (root) root.hidden = true; }

// ---------- 首页：挑世界 / 我的书架 ----------
function homePage(b) {
  const p = pair();
  const s = conf();
  b.append(capsule([['pick', '挑世界'], ['shelf', '我的书架']], ui.tab, (k) => { ui.tab = k; stack.at(-1).same = false; redraw(); }));
  if (ui.tab === 'shelf') return shelfPage(b);
  const last = s.shelf.find((x) => x.id === s.recent);
  b.append(el('div', { class: 'xg-pair' }, p.char
    ? [p.face ? el('img', { class: 'xg-av', src: p.face, alt: '' }) : el('i', { class: 'xg-av', text: p.char.slice(0, 1) }), el('p', {}, [el('b', { text: `${p.char} × ${p.user}` }), last ? el('small', { text: `最近在读：《${last.title}》${last.n ? `第 ${last.n} 章` : ''} ›`, onclick: () => openBook(last) }) : el('small', { text: '带着这两个人，去别的世界看看' })])]
    : [el('i', { class: 'xg-av', svg: DOG }), el('p', {}, [el('b', { text: '还没打开角色' }), el('small', { text: '先在酒馆里点开一个角色的聊天，再来挑世界。现在可以先逛逛' })])]));
  if (cardsErr) return void b.append(el('p', { class: 'xg-tip', text: `${cardsErr}。关掉重开试试。` }));
  if (!CARDS.length) return void b.append(el('p', { class: 'xg-tip', text: '小狗在搬书……' }));
  const find = el('input', { class: 'xg-find', type: 'search', placeholder: '搜世界：穿书、循环、修仙……', value: ui.q, enterKeyHint: 'search' });
  const list = el('div', {});
  const cats = [...new Set(CARDS.map((c) => c.分类))];
  const catRow = el('div', { class: 'xg-cats' });
  const fillList = () => {
    const q = ui.q.trim().toLowerCase();
    const hit = (c) => !q || [c.名字, c.分类, c.设问, c.简介, ...(c.想看 || []).map((w) => w.名)].join('\n').toLowerCase().includes(q);
    const l = CARDS.filter((c) => (q || !ui.cat || c.分类 === ui.cat) && hit(c));
    catRow.replaceChildren(el('span', { class: !ui.cat ? 'on' : '', text: `全部 ${CARDS.length}`, onclick: () => { ui.cat = ''; fillList(); } }), ...cats.map((c) => el('span', { class: ui.cat === c ? 'on' : '', text: c, onclick: () => { ui.cat = c; fillList(); } })));
    catRow.style.display = q ? 'none' : '';
    list.replaceChildren(...(l.length ? l.map((c) => el('div', { class: 'xg-wc', role: 'button', onclick: () => openWorld(c) }, [el('b', { text: c.名字 }), !ui.cat || q ? el('small', { text: c.分类 }) : null, el('p', { text: named(c.设问, p) })])) : [el('p', { class: 'xg-tip', text: `没有搜到「${ui.q.trim()}」。换个词，或者去「自定义」里自己写一个。` })]));
  };
  find.addEventListener('input', () => { ui.q = find.value; fillList(); });
  b.append(find, catRow, list);
  fillList();
}

// ---------- 细选 ----------
function openWorld(card) {
  go(card.名字, (b) => worldPage(b, card));
}
function worldPage(b, card) {
  const p = pair();
  const P = pickOf(card.编号);
  const again = () => { keep(); redraw(); };
  const chip = (text, on, tap, cls = '') => el('span', { class: `xg-chip ${cls} ${on ? 'on' : ''}`, role: 'button', onclick: tap }, text);
  const qBlock = (q) => {
    const a = ansOf(P, q);
    const multi = !!q.多选;
    const tapOpt = (o) => { a.dog = false; a.on = a.on.includes(o.字) ? a.on.filter((x) => x !== o.字) : multi ? [...a.on, o.字] : [o.字]; again(); };
    const tapDog = () => { a.dog = !a.dog; if (a.dog) { a.on = []; a.own = ''; a.open = false; } again(); };
    const ownBox = () => area(a.own, q.选项.length ? '自己写：可以补一句，也可以整个换掉' : '自己写……', (v) => { a.own = v; if (v.trim() && a.dog) { a.dog = false; again(); } else keep(); });
    const tip = q.小字 && q.小字 !== '可以选好几样' && !/^填空/.test(q.小字) ? el('small', { class: 'xg-qtip', text: named(q.小字, p) }) : null;
    const tag = [multi ? '可以选好几样' : '', q.我加的 ? '我加的' : ''].filter(Boolean).join(' · ');
    const titleRow = el('div', { class: 'xg-qh' }, [el('b', { text: named(q.问, p) }), tag ? el('small', { text: tag }) : null, q.我加的 ? el('u', { text: '删掉', onclick: async () => { if (await ask(`删掉「${q.问}」这道题？`, ['只删你自己加的这一道，卡里原来的题不动。'])) { conf().mine[card.编号] = (conf().mine[card.编号] || []).filter((x) => x.编号 !== q.编号); delete P.a[q.编号]; again(); } } }) : null]);
    if (!q.选项.length) return el('div', { class: 'xg-q' }, [titleRow, tip, a.dog ? null : ownBox(), el('div', { class: 'xg-chips' }, chip([dog(), '小狗决定'], a.dog, tapDog, 'dash'))]);
    const showOwn = a.open || !!a.own.trim();
    return el('div', { class: 'xg-q' }, [titleRow, tip, el('div', { class: 'xg-chips' }, [
      ...q.选项.map((o) => chip(named(o.字, p), a.on.includes(o.字), () => tapOpt(o))),
      chip([dog(), '小狗决定'], a.dog, tapDog, 'dash'),
      chip('✎ 自己写', showOwn, () => { if (showOwn && !a.own.trim()) a.open = false; else if (showOwn) { a.own = ''; a.open = false; } else { a.open = true; a.dog = false; } again(); }, 'dash'),
    ]), showOwn ? ownBox() : null]);
  };
  const qs = questions(card);
  const key = qs.filter((q) => q.要紧);
  const rest = qs.filter((q) => !q.要紧);
  const open2 = !!ui.more[card.编号];
  const done = rest.filter((q) => filled(P.a[q.编号])).length;

  b.append(el('p', { class: 'xg-ask', text: named(card.设问, p) }), el('p', { class: 'xg-intro', text: named(card.简介, p) }));
  // 三大部分：基本准则（跟着世界走，不管怎么选都成立）、可选设定（跟着书走）、特别想看到的情节（跟着这一章走）
  const fold = (k) => () => { ui.more[k] = !ui.more[k]; redraw(); };
  const sec = (title, small, right, tap, cls = '') => el('div', { class: `xg-sec ${cls}`, ...(tap ? { role: 'button', onclick: tap } : {}) }, [el('b', { text: title }), el('small', { text: small }), right || null]);
  rulePart(b, card, p, sec, fold);
  b.append(sec('可选设定', '都能空着，空着的小狗自己发挥'));
  key.forEach((q) => b.append(qBlock(q)));
  b.append(el('div', { class: `xg-more ${open2 ? 'open' : ''}`, role: 'button', onclick: () => { ui.more[card.编号] = !open2; redraw(); } }, [el('b', { text: '更多细节' }), el('small', { text: rest.length ? `还有 ${rest.length} 题${done ? `，填了 ${done} 题` : '，不填也能开写'}` : '可以自己加一道题' }), el('span', { text: '›' })]));
  if (open2) {
    rest.forEach((q) => b.append(qBlock(q)));
    b.append(addQuestion(card, again));
  }

  // 特别想看到的情节：点一下展开看是哪场戏，同时算选中；再点收起
  if ((card.想看 || []).length || P.wantOwn.length) {
    const tapWant = (w) => { P.want = P.want.includes(w.名) ? P.want.filter((x) => x !== w.名) : [...P.want, w.名]; again(); };
    const kW = `want:${card.编号}`; // 梗多的时候一个个点开看太累：可以全摊开，挑好了再收起来
    b.append(sec('特别想看到的情节', '点一下看是哪场戏，同时算选中', (card.想看 || []).length > 3 ? el('u', { text: ui.more[kW] ? '收起来' : '全摊开', role: 'button', onclick: fold(kW) }) : null), el('div', { class: 'xg-q first' }, [el('div', { class: 'xg-chips' }, [
      ...(card.想看 || []).map((w) => { const on = P.want.includes(w.名); return on || ui.more[kW] ? el('span', { class: `xg-chip open ${on ? 'on' : ''}`, role: 'button', onclick: () => tapWant(w) }, [el('b', { text: w.名 }), named(w.字, p)]) : chip(w.名, false, () => tapWant(w)); }),
      ...P.wantOwn.map((t, i) => el('span', { class: 'xg-chip on open', role: 'button', onclick: () => { P.wantOwn.splice(i, 1); again(); } }, [el('b', { text: '我加的' }), t, el('em', { text: '　点一下删掉' })])),
      chip([dog(), '小狗再想几个 · 下一步'], false, () => say('info', '等小狗接上笔，这里就能让它照你已经选的再想几个。'), 'dash dim'),
      chip('✎ 自己添加', ui.addWant, () => { ui.addWant = !ui.addWant; redraw(); }, 'dash'),
    ]), ui.addWant ? addLine('想看哪场戏？写一句', (t) => { P.wantOwn.push(t); ui.addWant = false; again(); }) : null]));
  }
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '还有什么想告诉小狗的？' })), area(P.say, named(card.点梗框提示, p) || '这次就想看……', (v) => { P.say = v; keep(); }), area(P.no, '这次不要写……（可以空着）', (v) => { P.no = v; keep(); }, 'thin')]));
  b.append(el('div', { class: 'xg-sp' }), capsule([['one', '一发完'], ['more', '留有后续']], P.mode, (k) => { P.mode = k; again(); }));
  const openW = !!ui.more.write;
  b.append(el('div', { class: `xg-more ${openW ? 'open' : ''}`, role: 'button', onclick: () => { ui.more.write = !openW; redraw(); } }, [el('b', { text: '更多' }), el('small', { text: '视角、篇幅、写作预设' }), el('span', { text: '›' })]));
  if (openW) {
    b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '谁的视角' })), capsule([['', '小狗定'], ['third', '第三人称'], ['char', p.char || '他'], ['user', p.user || '你']], P.view, (k) => { P.view = k; again(); })]));
    b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '写多长' })), capsule([['', '小狗定'], ['s', '短'], ['m', '中'], ['l', '长']], P.len, (k) => { P.len = k; again(); })]));
    b.append(el('p', { class: 'xg-tip', text: '写作预设：下一步做。到时候可以粘贴自己的，也可以用小狗默认的。' }));
  }
  const any = Object.values(P.a).some(filled) || P.want.length || P.wantOwn.length || P.say.trim();
  b.append(el('div', { class: 'xg-go', role: 'button', onclick: () => go('这一单', (bb) => briefPage(bb, card)) }, [dog(), '小狗，开写']));
  if (any) b.append(el('p', { class: 'xg-link' }, el('u', { text: '清空这一页，重新选', onclick: async () => { if (await ask('清空这一页选的？', ['只清这个世界选到一半的，书架上的书不动。'])) { delete conf().picks[card.编号]; again(); } } })));
}
// 基本准则那一块：点开看、改一改、一键还原、用回我改的
function rulePart(b, card, p, sec, fold) {
  const kR = `rule:${card.编号}`; const kE = `edit:${card.编号}`;
  const e = editOf(card);
  b.append(sec('基本准则', e?.on ? '你改过' : '不管怎么选都成立', el('span', { text: '›' }), fold(kR), `tap ${ui.more[kR] ? 'open' : ''}`));
  if (!ui.more[kR]) return;
  const act = (text, tap) => el('u', { text, role: 'button', onclick: () => { tap(); keep(); redraw(); } });
  const back0 = () => act('还原', () => { editOf(card).on = false; ui.more[kE] = false; say('success', '换回原版了。你改的那份还留着。'); });
  if (ui.more[kE]) {
    const back1 = el('span', { class: 'slot' }, e?.on ? back0() : null);
    b.append(area(e?.on ? e.text : rawRule(card).join('\n\n'), '写这个世界里不管怎么选都成立的事，换一行就是新的一段', (v) => { const had = !!editOf(card)?.on; setRule(card, v); if (!!editOf(card)?.on !== had) { back1.replaceChildren(...(had ? [] : [back0()])); b.querySelector('.xg-sec.tap small').textContent = had ? '不管怎么选都成立' : '你改过'; } }, 'rule'),
      el('p', { class: 'xg-tip near', text: '换一行就是新的一段，边改边存。书架上的书不变。' }),
      el('div', { class: 'xg-acts' }, [back1, act('好了', () => { ui.more[kE] = false; })]));
    return;
  }
  const rules = rulesOf(card);
  b.append(el('div', { class: 'xg-part xg-rule' }, [
    ...(rules.length ? rules.map((r) => el('p', { text: named(r, p) })) : [el('p', { class: 'none', text: '准则现在是空的，小狗只看你选的设定。' })]),
    e?.on && e.base !== rawRule(card).join('\n') ? el('small', { class: 'xg-qtip', text: '这张卡的准则后来更新过，你现在用的还是自己改的那份。点「还原」就是新的。' }) : null,
    el('div', { class: 'xg-acts' }, [e?.on ? back0() : e ? act('用回我改的', () => { e.on = true; }) : null, act('改一改', () => { ui.more[kE] = true; })]),
  ]));
}
// 一行输入：回车或点「好了」
function addLine(placeholder, done) {
  const t = el('input', { class: 'xg-find', type: 'text', placeholder, enterKeyHint: 'done' });
  const ok = () => { const v = t.value.trim(); if (v) done(v); };
  t.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
  setTimeout(() => t.focus(), 60);
  return el('div', { class: 'xg-line' }, [t, el('span', { class: 'xg-chip on', text: '好了', role: 'button', onclick: ok })]);
}
// 读者自己给这个世界加一道题：只存在这台设备上，不动卡
function addQuestion(card, again) {
  if (ui.addQ !== card.编号) return el('p', { class: 'xg-link' }, el('u', { text: '＋ 自己加一道题', onclick: () => { ui.addQ = card.编号; redraw(); } }));
  const q = el('input', { class: 'xg-find', type: 'text', placeholder: '问什么？比如：伪人能不能拥有灵魂' });
  const o = el('input', { class: 'xg-find', type: 'text', placeholder: '选项，用顿号或逗号隔开（可以空着，那就是填空题）' });
  const multi = el('input', { type: 'checkbox' });
  const ok = () => {
    const ask2 = q.value.trim();
    if (!ask2) return void say('warning', '先写问什么。');
    const opts = [...new Set(o.value.split(/[、，,;；\n]/).map((x) => x.trim()).filter(Boolean))].slice(0, 12);
    (conf().mine[card.编号] ||= []).push({ 编号: `mine_${Date.now().toString(36)}`, 问: ask2, 多选: multi.checked, 选项: opts.map((x) => ({ 字: x })) });
    ui.addQ = ''; again();
  };
  return el('div', { class: 'xg-q xg-addq' }, [el('div', { class: 'xg-qh' }, [el('b', { text: '自己加一道题' }), el('small', { text: '存下来，这个世界以后每次都在' })]), q, o, el('label', { class: 'xg-ck' }, [multi, '可以选好几样']), el('div', { class: 'xg-line' }, [el('span', { class: 'xg-chip on', text: '加上', role: 'button', onclick: ok }), el('span', { class: 'xg-chip', text: '不加了', role: 'button', onclick: () => { ui.addQ = ''; redraw(); } })])]);
}

// ---------- 这一单：会怎么交给小狗 ----------
function briefPage(b, card) {
  const p = pair();
  const P = pickOf(card.编号);
  const parts = brief(card, P, p);
  b.append(el('p', { class: 'xg-note' }, [dog(), '小狗的笔下一步才接上。这一页先给你看：你选的、写的，会这样一段段交给它。没选的选项不会发过去。']));
  parts.forEach(([t, text]) => b.append(el('div', { class: 'xg-part' }, [el('small', { text: `【${t}】` }), el('p', { text })])));
  if (!p.char) return void b.append(el('p', { class: 'xg-tip', text: '还没打开角色，这一单先放不上书架。' }));
  let busy = false;
  b.append(el('div', { class: 'xg-go', role: 'button', onclick: async (e) => {
    if (busy) return; busy = true; e.currentTarget.classList.add('busy');
    try {
      const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      const title = (P.say.trim() || P.wantOwn[0] || (card.想看 || []).find((w) => P.want.includes(w.名))?.名 || card.名字).replace(/\s+/g, ' ').slice(0, 14);
      const book = { 格式: '小狗的书 1', id, title, world: card.编号, worldName: card.名字, cat: card.分类, pair: { char: p.char, user: p.user, key: p.key }, setup: { parts, pick: structuredClone(P) }, chapters: [], memo: '', at: Date.now() };
      const path = await Books.put(book);
      const s = conf();
      s.shelf.unshift({ id, path, title, world: card.编号, worldName: card.名字, char: p.char, user: p.user, n: 0, at: book.at, line: '' });
      s.recent = id; delete s.picks[card.编号]; keep();
      stack = stack.slice(0, 1); ui.tab = 'shelf'; stack[0].same = false;
      go(`《${title}》`, (bb) => readPage(bb, s.shelf[0]), bookRight(s.shelf[0]));
    } catch (err) { busy = false; e.currentTarget?.classList.remove('busy'); say('error', err.message || '书没存上'); }
  } }, '先放上书架'));
  b.append(el('p', { class: 'xg-tip', text: '放上书架以后，这本书的设定就定下来了，以后小狗只认这一本自己的经历。' }));
}

// ---------- 书架 ----------
function shelfPage(b) {
  const s = conf();
  if (!s.shelf.length) return void b.append(el('div', { class: 'xg-empty' }, [el('i', { class: 'xg-dog big', svg: DOG_BIG }), el('p', { text: '书架还是空的。去「挑世界」开第一本吧。' })]));
  const groups = new Map();
  for (const x of s.shelf) (groups.get(x.worldName) || groups.set(x.worldName, []).get(x.worldName)).push(x);
  for (const [w, l] of groups) {
    b.append(el('div', { class: 'xg-grp', text: `${w} · 共 ${l.length} 本` }));
    l.forEach((x) => b.append(el('div', { class: 'xg-bk2', role: 'button', onclick: () => openBook(x) }, [el('i', { class: 'spine' }), el('p', {}, [el('b', { text: `《${x.title}》` }), el('small', { text: `${x.char} × ${x.user} · ${x.n ? `写到第 ${x.n} 章` : '还没动笔'}` }), x.line ? el('em', { text: x.line }) : null]), el('span', { text: '›' })])));
  }
  b.append(el('p', { class: 'xg-tip', text: '每本书只认自己的经历。同一个世界开几本，互相不串。' }));
}
const bookRight = (x) => el('span', { class: 'xg-rt', text: '本书设定', role: 'button', onclick: () => go('本书设定', (b) => setupPage(b, x)) });
function openBook(x) { conf().recent = x.id; keep(); go(`《${x.title}》`, (b) => readPage(b, x), bookRight(x)); }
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
    box.replaceChildren(el('div', { class: 'xg-empty' }, [el('i', { class: 'xg-dog big', svg: DOG_BIG }), el('p', { text: '这本书还没有正文。小狗的笔下一步接上，接上以后从这里开始写。' })]), want ? el('div', { class: 'xg-part' }, [el('small', { text: '【这本书开头点的】' }), el('p', { text: want })]) : null);
  }).catch((e) => { if (box.isConnected) box.replaceChildren(el('p', { class: 'xg-tip', text: `${e.message}。这本书的文件可能被挪走或删掉了。` })); });
}
function setupPage(b, x) {
  const box = el('div', {}, el('p', { class: 'xg-tip', text: '小狗在翻书……' }));
  b.append(box);
  const drop = el('p', { class: 'xg-link' }, el('u', { class: 'warn', text: '删掉这本书', onclick: async () => {
    if (!(await ask(`删掉《${x.title}》？`, ['这本书的设定和正文都会删掉，找不回来。别的书不受影响。']))) return;
    await Books.drop(x.path); loaded.delete(x.id);
    const s = conf(); s.shelf = s.shelf.filter((y) => y.id !== x.id); if (s.recent === x.id) s.recent = ''; keep();
    stack = stack.slice(0, 1); ui.tab = 'shelf'; stack[0].same = false; show(); say('success', '删掉了。');
  } }));
  bookOf(x).then((book) => { if (box.isConnected) box.replaceChildren(el('p', { class: 'xg-tip', text: `${book.worldName} · ${book.pair.char} × ${book.pair.user} · ${new Date(book.at).toLocaleDateString()} 开的书。下面这些开书时就定了，往后不变。` }), ...(book.setup?.parts || []).filter(([t]) => t !== '交给小狗' && t !== '留白').map(([t, text]) => el('div', { class: 'xg-part' }, [el('small', { text: `【${t}】` }), el('p', { text })])), drop); })
    .catch((e) => { if (box.isConnected) box.replaceChildren(el('p', { class: 'xg-tip', text: `${e.message}。` }), drop); });
}

// ---------- 设置 ----------
function setPage(b) {
  const s = conf();
  b.append(el('div', { class: 'xg-q' }, [el('div', { class: 'xg-qh' }, el('b', { text: '书房的样子' })), capsule([['paper', '纸'], ['night', '夜'], ['tavern', '跟酒馆主题']], s.look, (k) => { s.look = k; keep(); redraw(); })]));
  b.append(el('div', { class: 'xg-part' }, [el('small', { text: '【现在有的】' }), el('p', { text: `世界卡 ${CARDS.length} 张，${new Set(CARDS.map((c) => c.分类)).size} 类；书架上 ${s.shelf.length} 本。\n自己加的题 ${Object.values(s.mine).reduce((n, l) => n + l.length, 0)} 道，改过准则的世界 ${Object.values(s.rules).filter((x) => x.on).length} 个，都只存在这台设备上。` })]));
  b.append(el('div', { class: 'xg-part' }, [el('small', { text: '【还没接上的】' }), el('p', { text: '小狗动笔（开写、接着写、换一版）、写作预设、换视角、给点灵感。' })]));
  b.append(el('p', { class: 'xg-tip', text: '世界卡和小狗的画像：香菜大王 & g老师。' }));
}

// ---------- 进门的地方 ----------
function addEntry() {
  const menu = document.getElementById('extensionsMenu');
  if (!menu || document.getElementById('xg-entry')) return !!menu;
  menu.append(el('div', { id: 'xg-entry', class: 'list-group-item flex-container flexGap5 interactable', tabIndex: 0, onclick: open }, [el('div', { class: 'fa-solid fa-dog extensionsMenuExtensionButton' }), el('span', { text: '小狗书房' })]));
  return true;
}
function start() {
  if (!addEntry()) { const t = setInterval(() => { if (addEntry()) clearInterval(t); }, 800); setTimeout(() => clearInterval(t), 60000); }
  const c = ctx();
  c.eventSource?.on?.(c.eventTypes?.CHAT_CHANGED || 'chat_id_changed', () => { if (root && !root.hidden && stack.length === 1) { stack[0].same = false; show(); } });
  window.XiaogouShufang = { open, close };
  loadCards();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
