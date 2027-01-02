// 万物图鉴：资料怎么存、世界卡怎么引用、这一趟到底带哪些去。这里只管算，不碰页面，也不碰文件。
// 一包图鉴：{ 格式: '小狗图鉴 1', 名字, 作者, 分类: [{ 名, 图, 子类: [{ 名, 图 }] }], 条目: [{ 编号, 名字, 分类, 子类, 简介, 图, 小节: [{ 名, 文, 给小狗 }], 给小狗 }] }
// 书房里存的那一库（lib）跟一包长得一样，多一个 图库：{ 包里写的相对路径或编号: 存下来的文件在哪儿 }

export const FORMAT = '小狗图鉴 1';
export const WHO = ['{{user}}', '{{char}}', '双方', '世界'];
const S = (v) => String(v ?? '').trim();
const idOk = (id) => /^[A-Za-z0-9][A-Za-z0-9-]{0,63}$/.test(id);
export const blank = () => ({ 格式: FORMAT, 分类: [], 条目: [], 改名: {} });
// 改名表：世界卡是随扩展带的文件，图鉴里改了名，卡里写的还是旧名。库里记一张「旧名 → 新名」，卡照旧名写的照样认得。
// 改名: { 分类: { 旧: 新 }, 子类: { '分类/旧': 新 }, 小节: { '编号/旧': 新 } }
const A = (lib, kind) => lib?.改名?.[kind] || {};
export const catNow = (lib, n) => A(lib, '分类')[n] || n;
export const subNow = (lib, cat, n) => A(lib, '子类')[`${cat}/${n}`] || n;
export const secNow = (lib, id, n) => A(lib, '小节')[`${id}/${n}`] || n;
function alias(lib, kind, from, to, pre = '') { // 旧 → 新；以前指到旧名的也跟着指到新名；改回原来的名字就把那一条划掉
  const m = ((lib.改名 ||= {})[kind] ||= {});
  for (const k of Object.keys(m)) if (k.startsWith(pre) && m[k] === from.slice(pre.length)) m[k] = to.slice(pre.length);
  m[from] = to.slice(pre.length);
  if (m[to]) delete m[to];
}
// 三种改名：分类、子类、小节。条目跟着改，改名表记一笔。回 false：新名字已经有了、或者没这个旧名
export function renameCat(lib, from, to) {
  to = S(to);
  if (!to || to === from || catsOf(lib).some((c) => c.名 === to) || !catsOf(lib).some((c) => c.名 === from)) return false;
  for (const e of lib.条目) if (e.分类 === from) e.分类 = to;
  for (const c of lib.分类 || []) if (c.名 === from) c.名 = to;
  const m = ((lib.改名 ||= {}).子类 ||= {});
  for (const k of Object.keys(m)) if (k.startsWith(`${from}/`)) { m[`${to}/${k.slice(from.length + 1)}`] = m[k]; delete m[k]; }
  alias(lib, '分类', from, to);
  return true;
}
export function renameSub(lib, cat, from, to) {
  to = S(to);
  const c = catsOf(lib).find((x) => x.名 === cat);
  if (!to || to === from || !c?.子类.some((x) => x.名 === from) || c.子类.some((x) => x.名 === to)) return false;
  for (const e of lib.条目) if (e.分类 === cat && e.子类 === from) e.子类 = to;
  for (const x of lib.分类 || []) if (x.名 === cat) for (const s of x.子类 || []) if (s.名 === from) s.名 = to;
  alias(lib, '子类', `${cat}/${from}`, `${cat}/${to}`, `${cat}/`);
  return true;
}
export function renameSec(lib, id, from, to) {
  to = S(to);
  const e = entryOf(lib, id);
  if (!to || to === from || !e?.小节.some((x) => x.名 === from) || e.小节.some((x) => x.名 === to)) return false;
  for (const x of e.小节) if (x.名 === from) x.名 = to;
  alias(lib, '小节', `${id}/${from}`, `${id}/${to}`, `${id}/`);
  return true;
}

// 归属：认四种写法，认不出来的、没写的都按「世界」
export const whoOf = (v) => (WHO.includes(S(v)) ? S(v) : '世界');
const list = (v) => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).map(S).filter(Boolean);

// 把一条收拾干净。回 null：这一条不能用（没编号、没名字）
export function cleanEntry(e) {
  if (!e || typeof e !== 'object') return null;
  const 编号 = S(e.编号); const 名字 = S(e.名字);
  if (!idOk(编号) || !名字) return null;
  const 小节 = (Array.isArray(e.小节) ? e.小节 : []).map((x) => ({ 名: S(x?.名), 文: S(x?.文), 给小狗: S(x?.给小狗) })).filter((x) => x.名 && (x.文 || x.给小狗));
  return { 编号, 名字, 分类: S(e.分类) || '未分类', 子类: S(e.子类), 简介: S(e.简介), 图: S(e.图), 小节, 给小狗: S(e.给小狗) };
}
const cleanCats = (l) => (Array.isArray(l) ? l : []).map((c) => ({ 名: S(c?.名), 图: S(c?.图), 子类: (Array.isArray(c?.子类) ? c.子类 : []).map((s) => (typeof s === 'string' ? { 名: S(s), 图: '' } : { 名: S(s?.名), 图: S(s?.图) })).filter((s) => s.名) })).filter((c) => c.名);

// 读一包：一包、一条、一串条目都认。回 { 名字, 作者, 分类, 条目, 坏的: [说明] }
export function readPack(j) {
  const bad = [];
  let raw = [];
  if (Array.isArray(j)) raw = j;
  else if (j && typeof j === 'object' && Array.isArray(j.条目)) { if (j.格式 && j.格式 !== FORMAT) bad.push(`格式写的是「${j.格式}」，这里按「${FORMAT}」读`); raw = j.条目; } else if (j && typeof j === 'object' && j.编号) raw = [j];
  else return { 名字: '', 作者: '', 分类: [], 条目: [], 坏的: ['这不是一包图鉴：没有「条目」，也不是一条带编号的资料'] };
  const seen = new Set(); const 条目 = [];
  raw.forEach((e, i) => {
    const c = cleanEntry(e);
    if (!c) return void bad.push(`第 ${i + 1} 条没收：${S(e?.名字) || '没名字'}，编号「${S(e?.编号)}」不能用（只用英文字母、数字、短横线）`);
    if (seen.has(c.编号)) return void bad.push(`编号「${c.编号}」在这一包里出现了两次，只收头一条`);
    seen.add(c.编号); 条目.push(c);
  });
  return { 名字: S(j?.名字), 作者: S(j?.作者), 分类: cleanCats(j?.分类), 条目, 改名: j?.改名 && typeof j.改名 === 'object' && !Array.isArray(j.改名) ? j.改名 : {}, 坏的: bad };
}

// ---------- 跟着扩展走的那一包（内置） ----------
// base：{ 分类, 条目, 旧版: { 编号: [以前发过的版本的指纹] } }。读者的库里只存读者自己的：跟内置一字不差的不存，它就是内置的那一条
export const print = (e) => JSON.stringify([e.名字, e.分类, e.子类, e.简介, e.小节, e.给小狗]); // 一条的文字（不算图）
const shipped = (lib, base) => (base?.条目 || []).map((e) => { const cat = catNow(lib, e.分类); return { ...structuredClone(e), 分类: cat, 子类: e.子类 ? subNow(lib, cat, e.子类) : '' }; }); // 读者给分类、子类改过名的，内置的跟着叫新名字
// 是不是内置的原样
export function stock(lib, base, e) { const b = shipped(lib, base).find((x) => x.编号 === e?.编号); return !!b && print(b) === print(e); }
// 读者库里没有的补进来；跟内置一字不差的、还是以前试用版原样没动过的，换成内置的；读者自己改过的留着，以它为准
export function settle(lib, base, hash = (t) => t) {
  if (!base?.条目?.length) return lib;
  const B = new Map(shipped(lib, base).map((e) => [e.编号, e]));
  const same = (e) => { const b = B.get(e.编号); return !!b && (print(e) === print(b) || (base.旧版?.[e.编号] || []).includes(hash(print(e)))); };
  const mine = lib.条目.filter((e) => !same(e));
  const have = new Set(mine.map((e) => e.编号));
  const cats = cleanCats(base.分类).map((c) => { const 名 = catNow(lib, c.名); return { ...c, 名, 子类: c.子类.map((s) => ({ ...s, 名: subNow(lib, 名, s.名) })) }; });
  return { ...lib, 分类: mergeCats(cleanCats(lib.分类), cats), 条目: [...mine, ...[...B.values()].filter((e) => !have.has(e.编号))] };
}
// 要存下来的：读者自己的那些
export const own = (lib, base) => { const B = new Map(shipped(lib, base).map((e) => [e.编号, print(e)])); return lib.条目.filter((e) => B.get(e.编号) !== print(e)); };

// 分类合进来：只往里添。已有的子类、默认图不清掉；包里带了图的，才换图
function mergeCats(old, more) {
  const out = old.map((c) => ({ ...c, 子类: c.子类.map((s) => ({ ...s })) }));
  for (const c of more) {
    let at = out.find((x) => x.名 === c.名);
    if (!at) { out.push((at = { 名: c.名, 图: '', 子类: [] })); }
    if (c.图) at.图 = c.图;
    for (const s of c.子类) { const s0 = at.子类.find((x) => x.名 === s.名); if (!s0) at.子类.push({ ...s }); else if (s.图) s0.图 = s.图; }
  }
  return out;
}
// 库里实际有哪些分类、子类：写明的排前面（那是作者定的顺序），条目里冒出来的新的跟在后面
export function catsOf(lib) {
  const out = mergeCats(cleanCats(lib.分类), []);
  for (const e of lib.条目) {
    let at = out.find((x) => x.名 === e.分类);
    if (!at) out.push((at = { 名: e.分类, 图: '', 子类: [] }));
    if (e.子类 && !at.子类.some((s) => s.名 === e.子类)) at.子类.push({ 名: e.子类, 图: '' });
  }
  return out;
}
export const clash = (lib, pack) => pack.条目.filter((e) => lib.条目.some((x) => x.编号 === e.编号)).map((e) => e.编号);
// 另存用的新编号：snake → snake-2、snake-3……
export function freshId(lib, id, taken = new Set()) {
  const base = id.replace(/-\d+$/, '');
  for (let n = 2; ; n++) { const k = `${base}-${n}`; if (!lib.条目.some((x) => x.编号 === k) && !taken.has(k)) return k; }
}
// 一包并进库里。how：{ 编号: 'update' 更新 | 'skip' 跳过 | 'copy' 另存 }，没写的同编号一律跳过。
// 更新的时候包里没带图（图 是空的）：原来的图留着。回 { lib, 加了, 更新了, 跳过了, 另存了: [[旧, 新]] }
export function merge(lib, pack, how = {}) {
  const out = { 格式: FORMAT, 分类: mergeCats(cleanCats(lib.分类), pack.分类), 条目: lib.条目.map((e) => ({ ...e })), 改名: structuredClone(lib.改名 || {}) };
  const rep = { 加了: [], 更新了: [], 跳过了: [], 另存了: [] };
  const taken = new Set();
  for (const e of pack.条目) {
    const i = out.条目.findIndex((x) => x.编号 === e.编号);
    if (i < 0) { out.条目.push({ ...e }); rep.加了.push(e.编号); continue; }
    const way = how[e.编号] || 'skip';
    if (way === 'update') { out.条目[i] = { ...e, 图: e.图 || out.条目[i].图 }; rep.更新了.push(e.编号); } else if (way === 'copy') { const id = freshId(out, e.编号, taken); taken.add(id); out.条目.push({ ...e, 编号: id }); rep.另存了.push([e.编号, id]); } else rep.跳过了.push(e.编号);
  }
  return { lib: out, ...rep };
}
export const entryOf = (lib, id) => lib.条目.find((e) => e.编号 === id) || null;
// 找图：条目自己的 → 子类的 → 大类的 → 没有
export function picOf(lib, e) {
  if (e.图) return e.图;
  const c = cleanCats(lib.分类).find((x) => x.名 === e.分类);
  return c?.子类.find((s) => s.名 === e.子类)?.图 || c?.图 || '';
}

// ---------- 世界卡的引用 ----------
// 一道题、一处固定带入里写的 { 分类, 子类（一个或一串）, 编号: [..], 归属, 小节: [..], 说明 }
export function cleanRef(r) {
  if (!r || typeof r !== 'object') return null;
  const 编号 = Array.isArray(r.编号) ? list(r.编号) : S(r.编号) ? [S(r.编号)] : null; // 没写编号这一栏：不按编号限
  return { 分类: S(r.分类), 子类: list(r.子类), 编号, 归属: whoOf(r.归属), 小节: Array.isArray(r.小节) ? list(r.小节) : null, 说明: S(r.说明) };
}
// 一道题的候选：分类、子类、编号同时写了就取交集；子类一串里头是「或」。什么范围都没写、或者交出来是空的，就是空的，不放大成整库
export function candidates(lib, ref) {
  const r = cleanRef(ref);
  if (!r || (!r.分类 && !r.子类.length && !r.编号)) return [];
  let l = lib.条目;
  const cat = r.分类 ? catNow(lib, r.分类) : '';
  if (cat) l = l.filter((e) => e.分类 === cat);
  if (r.子类.length) l = l.filter((e) => r.子类.some((n) => subNow(lib, e.分类, n) === e.子类));
  if (r.编号) l = r.编号.map((id) => l.find((e) => e.编号 === id)).filter(Boolean); // 点了名的照点名的顺序
  return l;
}
// 这张卡引用的东西，库里对不上的：[{ 在哪儿, 缺什么 }]。不悄悄改成发全文，说清楚是哪一处
export function gaps(lib, card) {
  const out = [];
  const cats = catsOf(lib);
  const look = (where, ref, fixed) => {
    const r = cleanRef(ref);
    if (!r) return;
    const cat = r.分类 ? catNow(lib, r.分类) : '';
    if (cat && !cats.some((c) => c.名 === cat)) out.push({ 在哪儿: where, 缺什么: `分类「${r.分类}」` });
    for (const s of r.子类) if (!cats.some((c) => (!cat || c.名 === cat) && c.子类.some((x) => x.名 === subNow(lib, c.名, s)))) out.push({ 在哪儿: where, 缺什么: `子类「${s}」` });
    for (const id of r.编号 || []) if (!entryOf(lib, id)) out.push({ 在哪儿: where, 缺什么: `编号「${id}」这一条` });
    if (r.小节) for (const e of fixed ? (r.编号 || []).map((id) => entryOf(lib, id)).filter(Boolean) : candidates(lib, r)) for (const n of r.小节) if (!e.小节.some((x) => x.名 === secNow(lib, e.编号, n))) out.push({ 在哪儿: where, 缺什么: `「${e.名字}」里的小节「${n}」` });
  };
  for (const r of Array.isArray(card?.图鉴) ? card.图鉴 : []) look('固定带入', r, true);
  for (const q of card?.问题 || []) if (q.图鉴) look(`「${S(q.问)}」这道题`, q.图鉴, false);
  return out;
}

// ---------- 这一趟带哪些 ----------
// 一处使用：{ 编号, 名字, 归属, 小节: [名] | null（整条）, 说明 卡里补的, 补 读者这一本补的, 来路: 'fix' | 'pick' | 'add', 题: 题目编号 }
// picks：{ 题目编号: [选中的条目编号] }；adds：开书时临时加的 [{ 编号, 归属, 小节, 说明 }]；notes：{ 题目编号: { 条目编号: 读者补的一句 } }
export function usesOf(lib, card, picks = {}, adds = [], notes = {}) {
  const out = [];
  const push = (e, r, 来路, 题 = '', 补 = '') => { if (e) out.push({ 编号: e.编号, 名字: e.名字, 归属: r.归属, 小节: r.小节 ? r.小节.map((n) => secNow(lib, e.编号, n)).filter((n) => e.小节.some((x) => x.名 === n)) : null, 说明: 来路 === 'add' ? '' : r.说明, 补: S(来路 === 'add' ? r.说明 : 补), 来路, 题 }); };
  for (const raw of Array.isArray(card?.图鉴) ? card.图鉴 : []) { const r = cleanRef(raw); for (const id of r?.编号 || []) push(entryOf(lib, id), r, 'fix'); }
  for (const q of card?.问题 || []) {
    const r = cleanRef(q.图鉴);
    if (!r) continue;
    const ok = candidates(lib, r).map((e) => e.编号);
    for (const id of picks[q.编号] || []) if (ok.includes(id)) push(entryOf(lib, id), r, 'pick', q.编号, notes[q.编号]?.[id]);
  }
  for (const a of Array.isArray(adds) ? adds : []) { const r = cleanRef(a); for (const id of r?.编号 || []) push(entryOf(lib, id), r, 'add'); }
  return out;
}
// 一处使用实际带的内容：[{ 名, 文, 密 }]。密：只给小狗看的那一句。
// 只带了几节的：这几节的正文、这几节自己的「给小狗」、条目上各节共用的「给小狗」。没带的节一个字都不出现
export function bodyOf(lib, u) {
  const e = entryOf(lib, u.编号);
  if (!e) return [];
  const secs = u.小节 ? u.小节.map((n) => e.小节.find((x) => x.名 === n)).filter(Boolean) : e.小节;
  const out = [];
  if (!u.小节 && e.简介 && !e.小节.length) out.push({ 名: '', 文: e.简介, 密: '' }); // 一节都没写的条目，简介就是它的全部
  for (const x of secs) out.push({ 名: x.名, 文: x.文, 密: x.给小狗 });
  if (e.给小狗) out.push({ 名: '', 文: '', 密: e.给小狗 });
  if (u.说明) out.push({ 名: '补充', 文: u.说明, 密: '' });
  if (u.补) out.push({ 名: '这一本里', 文: u.补, 密: '' });
  return out;
}
// 按实际内容去重：条目相同、带的内容相同、补充相同的合成一份，归属并起来；有一处不同就分开。
// 回 [{ 编号, 名字, 归属: [..], 内容: [{ 名, 文, 密 }], 来路: [..] }]，照头一次出现的先后
export function gather(lib, uses) {
  const out = [];
  for (const u of uses) {
    const 内容 = bodyOf(lib, u);
    const key = `${u.编号}\n${JSON.stringify(内容)}`;
    const at = out.find((x) => x.key === key);
    if (at) { if (!at.归属.includes(u.归属)) at.归属.push(u.归属); if (!at.来路.includes(u.来路)) at.来路.push(u.来路); } else out.push({ key, 编号: u.编号, 名字: u.名字, 归属: [u.归属], 内容, 来路: [u.来路] });
  }
  return out.map(({ key, ...x }) => x);
}
// 写成字。who(归属) 把四种归属换成这一趟的称呼；secret：带不带只给小狗看的那几句。
// 每一条头上写着它说的是谁：标着世界的，是这个世界里有这回事；标着人的，只说那个人
export function tell(blocks, who, secret) {
  return blocks.map((b) => {
    const only = b.归属.length === 1 && b.归属[0] === '世界';
    const head = `〔${b.名字}〕${only ? '这个世界的设定' : `说的是${[...new Set(b.归属.map(who))].join('、')}`}`;
    const lines = b.内容.flatMap((x) => [x.文 ? (x.名 ? `${x.名}：${x.文}` : x.文) : '', secret && x.密 ? `（不明说，照着写）${x.密}` : '']).filter(Boolean);
    return [head, ...lines].join('\n');
  }).join('\n\n');
}

// 一条里写着「甲为……，乙为……。」的（一对身份）：回两个人各自的身份名 [甲, 乙]；没这么写的回 null
export function roles(e) {
  for (const x of e?.小节 || []) { const m = /^甲为([^，。]{1,24})，乙为([^，。]{1,24})。/.exec(S(x.文)); if (m) return [m[1], m[2]]; }
  return null;
}

// ---------- 独占：多选题里「选了我就不能选别的」 ----------
// on 现在选着的，opts 这道题全部的选项 [{ key, 独占 }]。just：刚点上的那一个（没有就是恢复旧选择、随机之后收拾）
export function solo(on, opts, just = '') {
  const lone = new Set(opts.filter((o) => o.独占).map((o) => o.key));
  if (!lone.size || on.length < 2 || !on.some((k) => lone.has(k))) return on;
  if (just && lone.has(just)) return [just];
  if (just) return on.filter((k) => !lone.has(k));
  return [on.find((k) => lone.has(k))]; // 旧数据里两样都在：留独占的那一个
}

// 谁在用这一条、这个名字：[{ 卡: 卡名, 在哪儿 }]。what: { 编号 } | { 分类 } | { 分类, 子类 } | { 编号, 小节 }
export function usedBy(lib, cards, what) {
  const out = [];
  for (const card of cards || []) {
    const look = (where, raw, fixed) => {
      const r = cleanRef(raw);
      if (!r) return;
      const cat = r.分类 ? catNow(lib, r.分类) : '';
      const hit = what.小节 ? !!r.小节?.some((n) => secNow(lib, what.编号, n) === what.小节) && (fixed ? (r.编号 || []).includes(what.编号) : candidates(lib, r).some((e) => e.编号 === what.编号))
        : what.编号 ? (fixed ? (r.编号 || []).includes(what.编号) : candidates(lib, r).some((e) => e.编号 === what.编号))
          : what.子类 ? (!cat || cat === what.分类) && r.子类.some((n) => subNow(lib, what.分类, n) === what.子类)
            : cat === what.分类;
      if (hit) out.push({ 卡: card.名字, 在哪儿: where });
    };
    for (const r of Array.isArray(card?.图鉴) ? card.图鉴 : []) look('固定带入', r, true);
    for (const q of card?.问题 || []) if (q.图鉴) look(`「${S(q.问)}」`, q.图鉴, false);
  }
  return out;
}
