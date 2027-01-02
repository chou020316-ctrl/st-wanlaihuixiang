// 选项联动：世界卡自己说哪道题、哪个选项、哪一组在什么条件下出现。这里只管算，不碰界面，不发请求。
//
// 条件写在三个地方，写法一样：
//   问题上      "条件": [...]                         这道题出不出现
//   选项上      "条件": [...]                         这个选项出不出现
//   问题的分组  "分组": [{ "名": "卷名", "条件": [...] }]   这一组出不出现（顺带定下页签的先后）
// 一条条件：{ "题": 前面那道题的编号, "选": [选项编号…], "不选": [选项编号…] }
//   「选」是勾了其中任意一个；「不选」是一个都没勾；两样可以一起写。
//   写了好几条，就得每一条都成立。只有一条的时候可以不套方括号。没写条件：一直都在。
//   选项认编号，也认字；前面那道题的候选是图鉴来的，就写图鉴条目的编号。
const list = (x) => (Array.isArray(x) ? x : x === undefined || x === null || x === '' ? [] : [x]);
const S = (v) => String(v ?? '').trim();
export const clauses = (cond) => list(cond).filter((c) => c && typeof c === 'object' && S(c.题)).map((c) => ({ 题: S(c.题), 选: list(c.选).map(S).filter(Boolean), 不选: list(c.不选).map(S).filter(Boolean) })).filter((c) => c.选.length || c.不选.length);
export const groupOf = (q, name) => list(q?.分组).find((g) => S(g?.名) === S(name));
// 一个选项要看的：它自己的条件，加上它那一组的条件
export const optCond = (q, o) => [...clauses(o?.条件), ...clauses(groupOf(q, o?.组)?.条件)];
// 算一组条件。look(题编号) 回那道题现在的样子：{ st: 'none' 还没答 | 'free' 交给小狗定、或者只自己写了字 | 'on' 勾了选项, tags: [勾着的选项的编号、字…] }
// 回 true 成立 / false 不成立 / 'wait' 前面那道题还没答 / 'free' 前面那道题没法照编号认
export function test(cond, look) {
  let wait = false; let free = false;
  for (const c of clauses(cond)) {
    const at = look(c.题) || { st: 'none', tags: [] };
    if (at.st === 'none') { wait = true; continue; }
    if (at.st === 'free') { free = true; continue; }
    const has = (l) => l.some((n) => (at.tags || []).includes(n));
    if ((c.选.length && !has(c.选)) || (c.不选.length && has(c.不选))) return false;
  }
  return wait ? 'wait' : free ? 'free' : true;
}
// 题目出不出现：成立、或者前面那道题没法认（读者自己看着办）才出现；不成立、前面那道题还没答，先不出现
export const showQ = (st) => st === true || st === 'free';
// 选项出不出现：只有明明白白不成立才收起来
export const showO = (st) => st !== false;
// 这道题看着哪几道题（整题的、选项的、分组的条件里提到的）
export function needs(q) {
  const out = new Set();
  for (const c of clauses(q?.条件)) out.add(c.题);
  for (const o of list(q?.选项)) for (const c of clauses(o?.条件)) out.add(c.题);
  for (const g of list(q?.分组)) for (const c of clauses(g?.条件)) out.add(c.题);
  out.delete(q?.编号);
  return [...out];
}
// 随机的时候先抽谁后抽谁：被看着的排前面。卡里本来的先后尽量不动；绕成圈的（甲看乙、乙又看甲）照卡里的先后
export function order(qs) {
  const ids = qs.map((q) => q.编号);
  const need = new Map(qs.map((q) => [q.编号, needs(q).filter((k) => ids.includes(k))]));
  const out = []; const seen = new Set(); const on = new Set();
  const visit = (id) => { if (seen.has(id) || on.has(id)) return; on.add(id); for (const k of need.get(id) || []) visit(k); on.delete(id); seen.add(id); out.push(id); };
  for (const id of ids) visit(id);
  return out.map((id) => qs.find((q) => q.编号 === id));
}
// 谁看着这道题（它一变，这些题得重新看一眼）
export const watchers = (qs, id) => qs.filter((q) => needs(q).includes(id));
// 一张卡用没用联动
export const uses = (qs) => qs.some((q) => needs(q).length > 0);
// 查一张卡里的条件写得对不对：提到的题在不在、提到的选项在不在（图鉴来的题不查选项）、分组的名字有没有选项在用。回一串说明，空的就是没问题
export function lint(card) {
  const bad = []; const qs = list(card?.问题); const Q = new Map(qs.map((q) => [q.编号, q]));
  const check = (where, cond) => { for (const c of clauses(cond)) { const q = Q.get(c.题); if (!q) { bad.push(`${where}：没有「${c.题}」这道题`); continue; } if (q.图鉴) continue; for (const n of [...c.选, ...c.不选]) if (!list(q.选项).some((o) => o.编号 === n || o.字 === n)) bad.push(`${where}：「${c.题}」里没有「${n}」这个选项`); } };
  for (const q of qs) {
    check(`题 ${q.编号}`, q.条件);
    for (const o of list(q.选项)) check(`题 ${q.编号} 的选项 ${o.编号 || o.字}`, o.条件);
    for (const g of list(q.分组)) { if (!S(g?.名)) { bad.push(`题 ${q.编号} 的分组少了名字`); continue; } check(`题 ${q.编号} 的分组 ${g.名}`, g.条件); if (!list(q.选项).some((o) => S(o.组) === S(g.名))) bad.push(`题 ${q.编号} 的分组「${g.名}」没有选项在用`); }
    if (needs(q).some((k) => needs(Q.get(k)).includes(q.编号))) bad.push(`题 ${q.编号} 跟它看着的题互相看着，绕成圈了`);
  }
  return bad;
}
