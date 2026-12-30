// 文风库：几处来的文风放在一起。
//  原稿（cards/styles.json）和小克改的（cards/styles-xk.json）跟着扩展走。
//  雨时的只有目录跟着扩展走（cards/styles-ys.json：编号、名字、归类、一句简介），原文由读者自己导进来，存在自己的酒馆里。
//  别处导进来的算「自己的」。
// 一种文风：{ id, name, note 给读者看, tip 作者写给读者的话, text 给小狗看, src 哪一边, cat 归类, base 原稿的 ID（小克改的才有）, add 新加的, kin 跟哪条原稿同名, sub 次要文风, ver 这一版叫什么, vers 有几版, of 是谁的另一版 }
const str = (x) => String(x ?? '').trim();
export const DRAFT = '@xk'; // 小克改的那一稿，ID 后面缀这个；原稿的 ID 不动，旧书照旧认
export const PLUS = '+'; // 叠了一层次要文风：主的+次的
export const SIDES = [['ys', '雨时'], ['', '原稿'], ['xk', '小克改'], ['me', '自己的']];

// ---------- 文风库文件 ----------
// { 格式:'小狗文风库 1', 文风: [{ 文风ID, 文风名称, 文风简介, 文风指令 }] }
export function readTones(j) {
  const get = (t, k) => str(t?.[`文风${k}`] ?? t?.[k]);
  const seen = new Set();
  return [Array.isArray(j) ? j : j?.文风].filter(Array.isArray).flat().map((t) => ({ id: get(t, 'ID') || get(t, '编号'), name: get(t, '名称') || get(t, '名字'), note: get(t, '简介'), text: get(t, '指令') }))
    .filter((t) => t.id && t.name && t.text && !seen.has(t.id) && seen.add(t.id));
}
// 编号跟原稿一样的，是同一种的另一稿；原稿里没有的，是新加的
export const mixTones = (base, more) => [...base, ...more.map((t) => (base.some((b) => b.id === t.id) ? { ...t, id: t.id + DRAFT, base: t.id } : { ...t, add: true }))];

// ---------- 世界书 ----------
// 一条就是一种文风。正文包在一对标签里，有几对就有几版；标签外面是作者写给读者的话，不发给小狗
const tidy = (t) => str(String(t).replace(/[\u200b-\u200f\u2060-\u206f\ufeff]/g, '').replace(/[ \t]*\$\\rightarrow\$[ \t]*/g, ' → ').replace(/<user>/gi, '{{user}}').replace(/<(char|bot)>/gi, '{{char}}').replace(/\n{3,}/g, '\n\n'));
export function blocks(t) {
  const out = [];
  String(t || '').replace(/<([^<>\n/]{1,40})>([\s\S]*?)<\/\1>/g, (_, tag, x) => { const text = tidy(x); if (text) out.push({ tag: str(tag), text }); return ''; });
  return out.length ? out : str(t) ? [{ tag: '', text: tidy(t) }] : [];
}
// 标签外面的：作者写给读者的话（什么时候别用、哪版配哪个模型）。只有「第一版：」这种光秃秃的标题不算
export const aside = (t) => { const all = String(t || ''); const rest = all.replace(/<([^<>\n/]{1,40})>[\s\S]*?<\/\1>/g, ''); return rest === all ? '' : tidy(rest).split('\n').map(str).filter((l) => l.length > 6).join('\n'); }; // 整条没有标签的，全是文风
const meId = (x) => `me:${String(x).replaceAll(PLUS, '＋')}`; // 加号留给「叠了一层」
const bare = (n) => str(n).replace(/[（(][^（()）]*[)）]/g, '').replace(/[\s·・.《》「」]/g, '').toLowerCase();
export function readDir(j) {
  const list = (Array.isArray(j?.文风) ? j.文风 : []).map((d) => ({ no: Number(d.号), name: str(d.名称), raw: str(d.原名 || d.名称), cat: str(d.类), note: str(d.简介), vers: Array.isArray(d.版) ? d.版.map(str) : [], first: Math.max(1, Number(d.先) || 1), kin: str(d.同), sub: !!d.叠 })).filter((d) => Number.isInteger(d.no) && d.name);
  return { from: str(j?.来源), cats: (Array.isArray(j?.分类) ? j.分类 : []).map(str), list, own: j?.归类 && typeof j.归类 === 'object' ? j.归类 : {} };
}
// 收进来。store：{ ys: { 编号: { n 名字, t 原文, at 那份文件的日期 } }, me: [{ id, name, note, text }], heads: [文件头，原样留着] }
// 认得出是雨时的合集就按编号放，两份合集能拼到一起；同一条两边都有，日期新的算数。认不出来的，算自己的
export function take(store, j, dir) {
  const ys = { ...(store?.ys || {}) };
  const me = [...(store?.me || [])];
  const heads = [...(store?.heads || [])];
  const lib = readTones(j); // 我们自己格式的文风库
  const rows = lib.length ? [] : Object.values(j?.entries && typeof j.entries === 'object' ? j.entries : {}).map((e) => ({ uid: Number(e?.uid), name: str(e?.comment || e?.name), text: String(e?.content || '') })).filter((e) => e.name && str(e.text));
  const at = String(j?._build || '').match(/_(\d{8,14})/)?.[1] || '';
  const byNo = new Map(dir.list.map((d) => [d.no, d]));
  const byName = new Map(dir.list.map((d) => [bare(d.raw), d]));
  const hit = (e) => { const d = byNo.get(e.uid); return d && bare(d.raw) === bare(e.name) ? d : byName.get(bare(e.name)) || null; };
  const known = rows.filter(hit).length;
  const steady = rows.filter((e) => byNo.has(e.uid) && hit(e) === byNo.get(e.uid)).length >= known * 0.8; // 编号没动过：名字对不上的是改了名。编号整个重排过的，只认名字，没见过的另外给号
  const spare = (n) => Object.keys(ys).find((k) => bare(ys[k].n) === bare(n)) ?? Math.max(999, ...Object.keys(ys).map(Number)) + 1;
  if (known >= 8 || (known && known >= rows.length / 2)) {
    let fresh = 0; let up = 0; let same = 0;
    for (const e of rows) {
      const no = hit(e)?.no ?? (steady ? e.uid : Number(spare(e.name)));
      if (!Number.isInteger(no)) continue;
      const was = ys[no];
      if (was && (was.t === e.text || (was.at || '') > at)) { same += 1; continue; }
      ys[no] = { n: e.name, t: e.text, at };
      if (was) up += 1; else fresh += 1;
    }
    const { entries, ...head } = j;
    if (Object.keys(head).length && !heads.some((h) => JSON.stringify(h) === JSON.stringify(head))) heads.push(head);
    return { kind: 'ys', store: { ys, me, heads }, fresh, up, same, n: rows.length };
  }
  const mine = lib.length ? lib.map((t) => ({ id: meId(t.id), name: t.name, note: t.note, text: t.text })) : rows.map((e) => { const b = blocks(e.text); return { id: meId(bare(e.name) || e.uid), name: e.name, note: '', text: b.length === 1 ? b[0].text : tidy(e.text) }; });
  let fresh = 0; let up = 0;
  for (const t of mine) { const k = me.findIndex((x) => x.id === t.id); if (k < 0) { me.push(t); fresh += 1; } else { me[k] = t; up += 1; } }
  return { kind: 'me', store: { ys, me, heads }, fresh, up, same: 0, n: mine.length };
}
// 目录对上原文，变成一条条能选的。几个版本的：不带尾巴的 ID 是默认那一版，ys64-1、ys64-2 是指定哪一版
export function shelf(store, dir) {
  const out = [];
  const has = new Set(dir.list.map((d) => d.no));
  const extra = Object.entries(store?.ys || {}).filter(([no]) => !has.has(Number(no))).map(([no, x]) => ({ no: Number(no), name: str(x.n), cat: '', note: '', vers: [], first: 1, kin: '', sub: false }));
  for (const d of [...dir.list, ...extra]) {
    const b = store?.ys?.[d.no] ? blocks(store.ys[d.no].t) : [];
    if (!b.length) continue;
    const many = b.length > 1;
    const tip = aside(store.ys[d.no].t);
    const label = (k) => d.vers[k] || `第 ${k + 1} 版`;
    const vers = many ? b.map((_, k) => ({ id: `ys${d.no}-${k + 1}`, t: label(k) })) : null;
    const one = (k, id, more) => ({ id, name: d.name, note: d.note, text: b[k].text, src: 'ys', cat: d.cat, ...(d.kin ? { kin: d.kin } : {}), ...(d.sub ? { sub: true } : {}), ...(tip ? { tip } : {}), ...(many ? { ver: label(k), vers, vid: vers[k].id } : {}), ...more });
    out.push(one(Math.min(d.first, b.length) - 1, `ys${d.no}`));
    if (many) b.forEach((_, k) => out.push(one(k, vers[k].id, { of: `ys${d.no}` })));
  }
  return out;
}
// 全部放到一起，挨个标上哪一边、归哪一类
export function gather({ base = [], more = [], store = null, dir = readDir(null) }) {
  const cat = (id) => dir.own[id] || '';
  return [...mixTones(base, more).map((t) => ({ ...t, src: t.base || t.add ? 'xk' : '', cat: cat(t.base || t.id) })), ...shelf(store, dir), ...(store?.me || []).map((t) => ({ ...t, src: 'me', cat: '' }))];
}

// ---------- 挑 ----------
// 次要文风管的是两个人之间怎么来往，叠上去的时候跟主的对不上的听它的
export const OVER = '（上面这份文风之外再叠一层。下面这份管两个人之间的感情：怎么靠近，怎么拉扯。跟上面说得不一样的地方，听下面这份的。）';
const one = (id, all) => all.find((t) => t.id === id) || (id.endsWith(DRAFT) ? all.find((t) => t.id === id.slice(0, -DRAFT.length)) : null) || (/^ys\d+-\d+$/.test(id) ? all.find((t) => t.id === id.replace(/-\d+$/, '')) : null) || null; // 改稿收走了回到原稿，那一版没了回到默认那版
export function pickTone(id, all) {
  const l = str(id).split(PLUS).filter(Boolean).map((x) => one(x, all)).filter(Boolean);
  if (l.length < 2) return l[0] || null;
  return { id: l.map((t) => t.id).join(PLUS), name: l.map((t) => t.name).join('＋'), note: l[0].note, text: l.map((t) => t.text).join(`\n\n${OVER}\n`), src: l[0].src, parts: l };
}
export const partsOf = (t) => (t ? t.parts || [t] : []);
export const mainOf = (t) => partsOf(t).find((x) => !x.sub) || null;
export const subOf = (t) => partsOf(t).find((x) => x.sub) || null;
export const joinId = (main, sub) => [main?.id, sub?.id].filter(Boolean).join(PLUS);
const tail = (t) => [t.base ? '小克改' : t.src === 'ys' && t.kin ? '雨时' : '', t.of ? t.ver : ''].filter(Boolean).join('，');
export const toneName = (t) => partsOf(t).map((x) => `${x.name}${tail(x) ? `（${tail(x)}）` : ''}`).join('＋');
// 世界卡「适配文风」里写的是 ID，写成了名称也认，库里没有的跳过。mine：读者自己在文风库里给这个位面加的、拿掉的
export function fitTones(list, all, mine) {
  const off = new Set(mine?.off || []);
  return [...new Set([...(Array.isArray(list) ? list : []), ...(mine?.on || [])].map((k) => str(k?.文风ID ?? k)).map((k) => all.find((t) => t.id === k) || all.find((t) => t.name === k)).filter((t) => t && !off.has(t.id)))];
}
// 同一种文风在另一边的那一稿；那边没有就是 null
const fam = (t) => t.kin || t.base || t.id;
export const twin = (t, side, all) => (t.src === side ? t : all.find((x) => x.src === side && !x.of && fam(x) === fam(t))) || null;
// 这个位面在某一边能挑哪几种（次要文风另外摆）
export function range(fit, side, all) {
  if (side === 'xk') return [...fit.filter((t) => t.src === '').map((t) => twin(t, 'xk', all) || t), ...fit.filter((t) => t.src === 'xk')];
  return fit.filter((t) => t.src === side && !t.sub);
}
export const sidesFor = (fit, all) => SIDES.filter(([k]) => range(fit, k, all).some((t) => t.src === k)); // 那一边真有东西才摆出来
export const fitId = (t) => t.base || t.of || t.id; // 记在位面上的是这一种，不分哪一稿哪一版
