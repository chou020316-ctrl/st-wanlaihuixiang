// 书架上的书脊，一格一格画出来的：两个界面像素算一格，跟小图标的格子一样大。
// 像一本精装书：圆鼓鼓的，左边亮右边暗，单双行错开一格过渡；顶上两个角下台阶，上下两道箍弯着、往外鼓一格；箍的两边和书名外面是烫金线。
// 每本书拿自己的编号当种子：书名外面是金框、纸签还是两道虚线，框是实的还是点的，都由它定。同一本每次都一个样
const INK = [71, 49, 45];
const WHITE = [255, 255, 250];
const PAPER = [255, 247, 226];
const RIM = [200, 188, 172]; // 纸签的边
const RED = [226, 103, 92];
const GOLD = [[255, 228, 150], [216, 162, 60], [176, 122, 40]]; // 照着光的、平常的、背光的
const rgb = (s) => [1, 3, 5].map((i) => parseInt(String(s).slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const lev = (c, k) => (k > 0 ? mix(c, WHITE, k > 1 ? 0.56 : 0.3) : k < 0 ? mix(c, INK, [0, 0.11, 0.22, 0.36][Math.min(3, -k)]) : c); // 亮两档、暗三档
export const CELL = 2; // 一格几个界面像素
export const HEAD = 13; // 书名从第几格开始
export const FOOT = 29; // 书名底下留几格：箍、小图案
const ARC = [3, 1, 1]; // 顶上两个角，从边上往里各矮几格
const EVEN = [[0.045, -1], [0.12, 1], [0.3, 2], [0.42, 1], [0.58, 0], [0.81, -1], [9, -2]]; // 从左到右哪一段是哪一档
const ODD = [[0.12, 1], [0.25, 2], [0.375, 1], [0.62, 0], [0.76, -1], [9, -2]];
const done = new Map();
// w、h 是书身几格宽、几格高（箍再往两边各鼓一格，图比 w 宽两格）；c 书皮，d 箍；rib 夹一条红带子
export function spineArt({ w, h, c, d, seed, rib = false }) {
  const key = [w, h, c, d, seed % 12, rib].join();
  if (done.has(key)) return done.get(key);
  const cv = document.createElement('canvas');
  cv.width = w + 2; cv.height = h;
  const g = cv.getContext('2d');
  const put = (x, y, k, a = 1, b = 1) => { g.fillStyle = `rgb(${k.join()})`; g.fillRect(x, y, a, b); };
  const base = rgb(c);
  const band = rgb(d);
  const kind = seed % 3; // 0 金框，1 纸签，2 上下两道虚线
  const dots = seed % 4 === 3; // 金框是点出来的
  const drop = (x) => ARC[Math.min(x, w - 1 - x)] ?? 0;
  const bands = [5, h - 24];
  const golds = [3, 10, h - 26, h - 19, h - 3];
  const top = HEAD - 1;
  const low = h - FOOT + 1;
  const face = (x, y) => { // 书身上这一格什么颜色
    const u = (x - 0.5) / (w - 2);
    const y2 = y - drop(x); // 箍和金线到了两边跟着往下弯
    let k = (y % 2 ? ODD : EVEN).find(([m]) => u < m)[1];
    if (y2 === 1) k = Math.min(2, k + 1);
    const gold = GOLD[k >= 2 ? 0 : k <= -2 ? 2 : 1];
    if (golds.includes(y2)) return gold;
    for (const b of bands) {
      const r = y2 - b;
      if (r >= 0 && r < 3) return lev(band, k + 1 - r);
      if (r === 3) return mix(band, INK, 0.62);
      if (r === 4) return lev(base, k - 2);
    }
    if (y >= top && y <= low) {
      const edge = y === top || y === low;
      const inside = x > 2 && x < w - 3;
      const side = (x === 2 || x === w - 3) && !edge;
      if (kind === 1 && x >= 2 && x <= w - 3) return side || edge ? RIM : k >= 2 ? mix(PAPER, WHITE, 0.4) : k <= -2 ? mix(PAPER, INK, 0.11) : PAPER;
      if (kind === 0 && (side || (edge && inside)) && (!dots || (x + y) % 2)) return gold;
      if (kind === 2 && edge && inside && x % 2) return gold;
    }
    return lev(base, k || (y % 8 === 5 && x === (w >> 1) - 1 ? -1 : 0)); // 布面上偶尔一个小点
  };
  for (let x = 0; x < w; x++) {
    for (let y = drop(x); y < h; y++) {
      const rim = x === 0 || x === w - 1 || y === drop(x) || y < drop(x - 1) || y < drop(x + 1);
      put(x + 1, y, rim ? INK : face(x, y));
    }
  }
  for (const b of bands) { // 箍往两边鼓出去的那一格
    const y = b + drop(0);
    put(0, y - 1, INK, 1, 5); put(w + 1, y - 1, INK, 1, 5);
    for (let r = 0; r < 3; r++) { put(1, y + r, lev(band, 1 - r)); put(w, y + r, lev(band, -2 - r)); }
  }
  if (rib) { // 小狗正在写的这本：夹着一条红带子
    const x = w - 7;
    put(x, 0, INK, 5, 14); put(x + 1, 0, RED, 2, 14); put(x + 3, 0, mix(RED, INK, 0.2), 1, 14);
    put(x + 1, 13, INK, 3, 1); put(x + 2, 12, INK); g.clearRect(x + 2, 13, 1, 1);
    put(x + 2, 13, face(x + 1, 13));
  }
  const url = cv.toDataURL();
  done.set(key, url);
  return url;
}

// ---------- 书架 ----------
// 木纹：一小块，铺着用。横着的给隔板，竖着的给后板
export function wood(kind) {
  if (done.has(kind)) return done.get(kind);
  const cv = document.createElement('canvas');
  const g = cv.getContext('2d');
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  if (kind === 'board') { // 隔板的正面：上沿一道亮，中间几缕木纹
    cv.width = 64; cv.height = 8;
    px(0, 0, 64, 8, '#d3a66a'); px(0, 0, 64, 1, '#f3d9a6'); px(0, 1, 64, 1, '#e9c98f'); px(0, 7, 64, 1, '#a97b43');
    for (const [x, y, w] of [[3, 3, 11], [22, 4, 17], [47, 3, 9], [10, 5, 8], [33, 6, 13], [54, 5, 7]]) px(x, y, w, 1, '#bd8d52');
    for (const [x, y, w] of [[15, 3, 4], [40, 4, 3], [19, 5, 5]]) px(x, y, w, 1, '#e0b77b');
  } else { // 后板：一条条木板拼的，缝里暗一点
    cv.width = 38; cv.height = 56;
    px(0, 0, 38, 56, '#ecd9b2'); px(0, 0, 1, 56, '#cfb383'); px(1, 0, 1, 56, '#f6e8c8');
    for (const [x, y, h] of [[8, 4, 13], [9, 17, 6], [15, 30, 18], [22, 8, 21], [23, 29, 5], [30, 38, 12], [31, 2, 9]]) px(x, y, 1, h, '#e2cc9f');
    px(21, 40, 3, 1, '#d9c08f'); px(20, 41, 5, 2, '#d9c08f'); px(21, 43, 3, 1, '#d9c08f'); px(22, 41, 1, 2, '#c9ac77');
  }
  const url = cv.toDataURL();
  done.set(kind, url);
  return url;
}
