// 书架彩蛋：底下那个传送门连按五下，陈列架上的书掉成一堆，小狗从慌张到跃跃欲试，说完「全部都要吗？」就停在那儿。
// 只是盖在陈列架上的一层动画：世界卡、书架、存档一样不动；书堆接住点按，什么也不做；点紫色的传送门，书飞回原位。
// 动作照 GPT 的样机（360 宽的坐标，底边对齐）换算到真的陈列架上：书用的是架子上那几本真的书封和它们真的位置。

const PILE12 = [[52, 578, -1.32], [163, 576, 1.48], [299, 581, 1.41], [100, 543, -1.53], [240, 548, 1.39], [314, 536, 0.3], [43, 522, -0.43], [167, 521, 1.46], [262, 499, 0.66], [91, 488, -0.98], [216, 486, 0.45], [163, 455, -0.25]];
const PILE3 = [[91, 563, -1.21], [263, 566, 1.26], [180, 540, -0.19]]; // 三本以内：左、右，中间那本压在上头
const BASE = 644; // 样机里陈列架最底下那条线：对到这一页的底边
// 两只小狗各一张图：四个表情在图上哪一块（左、上、宽、高、鼻子在第几列），还有各自的个头、尾巴、气泡的位置
const DOGS = {
  west: { faces: [[40, 69, 550, 556, 280], [648, 3, 550, 622, 280], [25, 636, 550, 605, 292], [605, 636, 611, 605, 289]], floor: 463, size: [102, 115, 113, 122], say: [285, 252], tail: [222, -13, -0.66, 0.49, '#fff9f1'], up: 27, sway: [0.14, 0.048], stars: [57, 30] },
  cocker: { faces: [[0, 55, 596, 555, 323], [577, 55, 677, 555, 336], [0, 680, 600, 540, 329], [604, 680, 650, 540, 312]], floor: 461, size: [128, 137, 141, 146], say: [261, 226], tail: [241, -17, 0.82, 0.48, '#f9bb75'], up: 22, sway: [0.125, 0.046], stars: [74, 26], mask: true },
};
const INK = '#472f2b'; const PAPER = '#fff9e9'; const PURPLE = '#714d91';
const clamp = (t, a = 0, b = 1) => Math.max(a, Math.min(b, t));
const mix = (x, y, t) => x + (y - x) * t;
const ease = (t) => t * t * (3 - 2 * t);
const eout = (t) => 1 - (1 - clamp(t)) ** 3;

// env：here 扩展在哪儿；body 页面那一块；dock 底下那一条；title(字) 换顶上的字；dog() 现在值班的是谁；calm() 系统要不要少动
export function shelfEgg(env) {
  let asked = false; // 小狗问出口了没有：问了以后书堆才点得动
  let mode = 'idle'; let press = 0; let last = -100; let since = 0; let nervousAt = -99; let frightAt = -99;
  let y1 = 0; // 头一下把页面带回了最上头：原来滚到哪儿。紧跟着又按，就放回去，书在哪儿掉在哪儿
  let cv = null; let c = null; let raf = 0; let geo = null; let books = []; let ghosts = []; let hidden = []; let page = null; let rack = null; let was = null;
  const atlas = {}; // 小狗的图：用到了才去拿
  const now = () => performance.now() / 1000;
  const breed = () => (DOGS[env.dog()] ? env.dog() : 'west');
  const load = () => { const k = breed(); if (!atlas[k]) { const i = new Image(); i.src = `${env.here}egg/${k}.webp`; atlas[k] = i; } return atlas[k]; };
  const ready = (i) => !!i && i.complete && i.naturalWidth > 0;

  // ---- 画 ----
  const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const save = (x = 0, y = 0, r = 0, s = 1) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); };
  const star = (x, y, s, col = '#ffdb77') => { box(x - s * 0.15, y - s * 0.5, s * 0.3, s, col); box(x - s * 0.5, y - s * 0.15, s, s * 0.3, col); box(x - s * 0.27, y - s * 0.27, s * 0.54, s * 0.54, col); };
  const panel = (x, y, w, h, bg, edge = INK) => { for (let i = 0; i <= 2; i += 2) { const f = i ? bg : edge; box(x + i + 4, y + i, w - 8 - i * 2, h - 2 * i, f); box(x + i, y + i + 4, w - i * 2, h - 8 - i * 2, f); box(x + i + 2, y + i + 2, w - i * 2 - 4, h - i * 2 - 4, f); } };
  const text = (s, x, y, z, col) => { c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${z}px ${geo.font}`; c.fillText(s, x, y); };
  function bubble(y, lines, w) {
    const h = lines.length * 24 + 25;
    y = Math.max(geo.top + 6, y); // 页面矮的时候别顶出去
    panel(182 - w / 2, y + 4, w, h, '#b59168'); panel(180 - w / 2, y, w, h, PAPER);
    for (let i = 0; i < 4; i++) { box(171 + 2 * i, y + h + i * 2 - 1, 18 - 4 * i, 3, INK); box(173 + 2 * i, y + h + i * 2 - 2, 14 - 4 * i, 2, PAPER); }
    lines.forEach((s, i) => text(s, 180, y + 24 + i * 24, i === 0 ? 15 : 18, i === 0 ? INK : PURPLE));
  }
  function puppy(f, x, y, scale, angle = 0) {
    const d = DOGS[breed()]; const img = atlas[breed()];
    if (!ready(img)) return;
    const [sx, sy, w, h, pivot] = d.faces[f];
    save(x, y, angle, scale / 550);
    c.imageSmoothingEnabled = true;
    if (d.mask) { // 美卡那张图上两个表情挨得近：把隔壁的挡掉
      c.translate(-pivot, -h); c.beginPath();
      if (f === 0) { c.rect(0, 0, 575, h); c.rect(575, 407, w - 575, h - 407); } else if (f === 1) { c.rect(20, 0, w - 20, h); c.rect(0, 0, 20, 435); } else c.rect(0, 0, w, h);
      c.clip(); c.drawImage(img, sx, sy, w, h, 0, 0, w, h);
    } else c.drawImage(img, sx, sy, w, h, -pivot, -h, w, h);
    c.restore();
    c.imageSmoothingEnabled = false;
  }
  function wag(x, y, t) {
    const [, , a0, a1, col] = DOGS[breed()].tail;
    save(x, y, a0 + a1 * Math.sin(21 * t));
    for (let i = 0; i < 2; i++) { const f = i ? col : '#40241d'; const a = 3 * i; box(-9 + a, -30 + a, 18 - 2 * a, 38 - a, f); box(-6 + a, -37 + a, 12 - 2 * a, 20, f); box(-2 + a, -41 + a, 8 - 2 * a, 14, f); }
    c.restore();
  }
  // 还没掉的时候：第二下小狗从搁板后头探出来，第三下问一句，第四下吓得拦人
  function alarm(t, stage) {
    if (stage < 2) return;
    const d = DOGS[breed()];
    const nerv = t - nervousAt; const fright = t - frightAt;
    const scared = stage >= 4 && nerv >= 0.32;
    const k = scared ? Math.min(fright, nerv - 0.32) : nerv;
    const lift = eout(nerv / 0.2); const bounce = scared ? Math.sin(clamp(k / 0.35) * Math.PI) : 0;
    const floor = geo.floor; const cx = 180 + (scared ? 2.4 : 1.1) * Math.sin(t * 48);
    c.save(); c.globalAlpha *= lift;
    c.save(); c.beginPath(); c.rect(0, geo.top, 360, floor - geo.top); c.clip();
    puppy(scared ? 1 : 0, cx, floor + 7 + 88 * (1 - lift) - 13 * bounce, scared ? d.size[1] : d.size[0], scared ? 0.045 * Math.sin(t * 30) : -0.085);
    c.restore();
    const off = floor - d.floor;
    if (scared) bubble(d.say[1] + off, ['等一下！那个不能一直——'], 226);
    else if (stage > 2) bubble(d.say[0] + off, ['人类……？'], 139);
    c.restore();
  }
  function drawBook(b, x, y, r, s, turn, shad = 1) {
    save(x, y, r, s * b.s);
    c.transform(1, 0, 0.12 * turn, 1 - 0.5 * turn, 0, 0);
    c.save(); c.globalAlpha *= 0.17 * shad; box(-40 + turn * 3, -49 + 5 + turn * 10, 83, 109, INK); c.restore();
    if (turn > 0.03) { const h = 9 * turn; box(-37, 47, 74, 9 + h, INK); box(-34, 49, 68, 5 + h, '#fce7b5'); box(-34, 51 + h * 0.5, 68, 1, '#bd9369'); }
    const hh = 86 * b.ratio;
    c.drawImage(b.img, -43, -hh / 2, 86, hh);
    c.restore();
  }
  function sparkles(t, off) {
    for (let i = 0; i < 19; i++) {
      const k = (t * 0.54 + i * 0.283) % 1; const a = (i * 113) % 303 + 27;
      save(a + 7 * Math.cos(t * 3 + i), off + 76 - k * 260 + 50 * Math.sin(i * 41)); c.globalAlpha *= Math.sin(k * Math.PI);
      star(0, 0, 5 + (i % 4) * 2, i % 3 === 0 ? '#fbc5f5' : '#fff1a2'); c.restore();
    }
  }
  let seed = 31; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const bits = Array.from({ length: 25 }, (_, i) => ({ i, d: 0.1 + rnd() * 0.9, x: 13 + rnd() * 334, y: rnd(), life: 0.95 + rnd() * 1.3, z: rnd() * 6, size: 4 + 6 * rnd(), col: ['#fff4bd', '#fffdf0', '#9963c2', '#f39095'][i % 4] }));
  function floatPiece(p, t) { // 跟着书一起掉的书签、纸屑、星星
    const a = t - p.d; if (a <= 0 || a > p.life) return;
    const u = a / p.life; const y0 = mix(geo.top + 50, BASE - 230, p.y);
    save(p.x + Math.sin(6 * u + p.z) * 20, y0 + u * u * (BASE - 31 - y0) - 55 * Math.sin(3.14 * u), p.z + u * 4);
    c.globalAlpha *= Math.min(1, 6 * u, (1 - u) * 6);
    if (p.i % 3 === 0) { c.scale(1, 0.2 + Math.abs(Math.sin(10 * u))); box(-8, -10, 16, 19, '#ad845a'); box(-8, -10, 15, 18, PAPER); for (let l = -6; l < 5; l += 4) box(-5, l, 8, 1, '#b9a085'); } else star(0, 0, p.size, p.col);
    c.restore();
  }

  // ---- 量 ----
  // 这一页现在多大、在哪儿：样机坐标一格等于屏幕上几个点（k），顶边在样机坐标的第几行（top）
  function measure() {
    const r = env.body.getBoundingClientRect();
    const k = r.width / 360;
    const toP = (x, y) => [(x - r.left) / k, BASE - (r.bottom - y) / k];
    const top = BASE - r.height / k;
    const want = DOGS[breed()].floor; let floor = want; let best = 1e9;
    for (const bd of rack?.querySelectorAll('.bd') || []) { // 小狗从哪块搁板后头探出来：挑离样机那一块最近的
      const y = toP(0, bd.getBoundingClientRect().top)[1];
      const far = Math.abs(y - want);
      if (y > top + 150 && y < BASE - 60 && far < best) { best = far; floor = y; }
    }
    return { r, k, toP, top, floor, font: getComputedStyle(env.dock).fontFamily || 'sans-serif' };
  }
  function canvas() {
    if (cv) return;
    cv = document.createElement('canvas'); cv.className = 'xg-egg'; cv.setAttribute('aria-hidden', 'true');
    cv.addEventListener('click', (ev) => { const r = cv.getBoundingClientRect(); if (mode === 'pile' && asked && ev.clientY - r.top >= r.height * 0.3) env.yes?.(); }); // 小狗问完「全部都要吗？」，点一下书堆、小狗或者那句话就是「要」；上头空着的那一截不算
    env.body.prepend(cv); // 放在最前头（靠层级盖在上面）：别的地方拿「最后一页」的时候不会拿到它
    size();
  }
  function size() {
    geo = measure();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(geo.r.width * dpr); cv.height = Math.round(geo.r.height * dpr);
    c = cv.getContext('2d');
    c.setTransform(dpr * geo.k, 0, 0, dpr * geo.k, 0, -geo.top * geo.k * dpr); // 往下画的都是样机坐标
    c.imageSmoothingEnabled = false;
  }

  // ---- 掉 ----
  // 第五下：记下屏幕上看得见的每一本在哪儿，原来的书和名牌先藏起来（位置留着），画到这一层上
  function grab() {
    const cells = [...rack.querySelectorAll('.xg-cell')].map((node) => {
      const img = node.querySelector('img');
      if (!ready(img)) return null;
      const q = img.getBoundingClientRect();
      if (q.bottom < geo.r.top + q.height * 0.4 || q.top > geo.r.bottom - q.height * 0.4) return null; // 露出来不到一半的不算
      const [x, y] = geo.toP(q.left + q.width / 2, q.top + q.height / 2);
      return { node, img, x, y, s: q.width / geo.k / 86, ratio: q.height / q.width };
    }).filter(Boolean);
    const rows = [...new Set(cells.map((b) => Math.round(b.y / 20)))].sort((a, b) => b - a); // 从最下面一排往上
    const order = [];
    for (const ry of rows) { const row = cells.filter((b) => Math.round(b.y / 20) === ry).sort((a, b) => a.x - b.x); while (row.length) { order.push(row.shift()); if (row.length) order.push(row.pop()); } } // 一排里先两头后中间
    const use = order.slice(0, 12); ghosts = order.slice(12);
    const poses = use.length <= 3 ? PILE3 : PILE12;
    books = use.map((b, rank) => { const [X, Y, R] = poses[rank]; return { ...b, rank, X, Y, R, sign: rank % 2 ? -1 : 1, delay: 0.04 + rank * 0.066, air: 0.22 + Math.sqrt(Math.max(20, Y - b.y) / 1050) }; });
    return books.length;
  }
  function hide() {
    for (const n of rack.querySelectorAll('.xg-cell, .bd b')) { hidden.push([n, n.style.visibility]); n.style.visibility = 'hidden'; }
  }
  const dockSay = (t, violet) => { const g = env.dock.querySelector('.gate'); if (!g) return; g.classList.toggle('egg', !!violet); const s = g.querySelector('small'); if (s) s.textContent = t; };
  function change(m) {
    mode = m; since = now(); press = 0;
    if (!cv) return;
    cv.style.pointerEvents = m === 'idle' ? 'none' : 'auto';
    if (m === 'fall') { dockSay('小狗闯祸了', true); env.title('位面发生紊乱'); } else if (m === 'pile') dockSay('整理书架', true); else if (m === 'return') { dockSay('正在归位', true); env.title('选择目标位面'); }
  }
  function render() {
    raf = 0;
    if (!cv || !cv.isConnected) return void stop();
    const time = now();
    let t = time - since;
    if (mode === 'idle' && press && time - last > 1.05) return void stop(); // 慢了：不算，收起来
    if (mode === 'fall' && t >= 2.19) { change('pile'); t = 0; }
    if (mode === 'return' && t >= 1.28) return void stop();
    const piled = mode === 'pile'; const back = mode === 'return'; const falling = mode === 'fall'; const dt = time - last;
    const d = DOGS[breed()];
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.restore();
    if (mode === 'idle') { // 书还在架子上：架子和书轻轻晃（晃的是真的那几本），这一层只画小狗
      const shake = press > 1 ? (press - 1) * 0.85 * Math.exp(-4 * dt) : 0;
      if (rack) {
        rack.style.translate = `${(shake * Math.sin(time * 64) * geo.k).toFixed(2)}px ${(0.5 * shake * Math.cos(time * 80) * geo.k).toFixed(2)}px`;
        rack.querySelectorAll('.xg-cell .fly').forEach((f, i) => { const tilt = (press >= 3 ? 0.022 * (press - 2) ** 2 : 0) * Math.sin(2.1 * i + 3 * dt) + 0.014 * shake * Math.cos(dt * 34 + i); f.style.rotate = `${tilt.toFixed(4)}rad`; });
      }
      alarm(time, press);
      raf = requestAnimationFrame(render);
      return;
    }
    const shade = falling ? ease(clamp(t / 1.9)) : back ? 1 - ease(clamp(t)) : 1;
    const shake = falling ? 5 * Math.max(0, 1 - t / 0.42) : 0;
    const center = books.length <= 3 ? 531 : 450;
    c.save(); c.translate(shake * Math.sin(time * 64), 0.5 * shake * Math.cos(time * 80));
    box(-6, geo.top - 6, 372, BASE - geo.top + 12, `rgba(50,20,73,${0.34 * shade})`);
    c.save(); c.globalAlpha = shade; sparkles(time, center); c.restore();
    for (const g of ghosts) { const a = falling ? 1 - clamp(t / 0.4) : back ? clamp((t - 0.7) / 0.4) : 0; if (a > 0) { c.save(); c.globalAlpha = a; drawBook(g, g.x, g.y, 0, 1, 0, 0); c.restore(); } } // 太多了画不下的：淡出去，归位的时候再淡回来
    const f = falling ? t : 4;
    const dogT = piled ? t : 0;
    const eager = dogT >= 1.82;
    if ((piled && eager) !== asked) { asked = piled && eager; cv.dataset.ask = asked ? '1' : ''; }
    if (piled && dogT > 0.12) { // 落稳了：小狗从书堆后头探出来，先犹豫，尾巴先摇，再两眼放光
      const k = clamp((dogT - 0.12) / 0.54); const moment = dogT - 1.82;
      const y = center - d.up + 116 * (1 - eout(k));
      if (!eager) {
        if (dogT > 1.31) wag(d.tail[0], y + d.tail[1], dogT - 1.31);
        puppy(2, 179, y + 7 * Math.sin(clamp((dogT - 1.51) / 0.31) * Math.PI), d.size[2], d.sway[0] * Math.sin(4 * dogT));
      } else {
        const hop = Math.max(0, Math.sin(moment * 9)) * (22 * Math.exp(-1.4 * moment) + 3);
        puppy(3, 180, y - hop, d.size[3], d.sway[1] * Math.sin(moment * 13));
        for (let j = 0; j < 6; j++) { const v = (moment * 1.14 + j * 0.38) % 1; star(180 + (j % 2 ? 1 : -1) * (d.stars[0] + v * d.stars[1]), y - 47 - v * 78 + 13 * (j % 3), Math.sin(Math.PI * v) * 13, j % 2 ? '#fff4b0' : '#fff9ec'); }
      }
    }
    for (const b of books) { // 先画压在底下的
      const { X, Y, R, rank } = b; const a = f - b.delay;
      if (back) { // 归位：沿一道弧线飞回原来的地方
        const u = ease(clamp((t - 0.038 * (books.length - rank - 1)) / 0.68)); const v = Math.sin(Math.PI * u);
        drawBook(b, mix(X, b.x, u) + b.sign * 21 * v, mix(Y, b.y, u) - 110 * v, mix(R, 0, u) + v * b.sign * 0.18, mix(0.85, 1, u), v * 0.47);
        continue;
      }
      if (a < 0) { const m = clamp(1 + a / 0.65); drawBook(b, b.x, b.y - 3 * m, b.sign * 0.09 * m, 1, 0); continue; } // 还没轮到它：先松一松
      const u = clamp(a / b.air); const v = Math.sin(u * Math.PI); const z = Math.max(0, a - b.air); let dy = 0;
      if (z < 0.23) dy = -18 * 4 * (z / 0.23) * (1 - z / 0.23); else if (z < 0.36) dy = -4 * 4 * ((z - 0.23) / 0.13) * (1 - (z - 0.23) / 0.13); // 落地弹两下，先大后小
      const rock = z > 0 ? Math.sin(z * 26) * Math.exp(-z * 7) * 0.16 : 0;
      if (z > 0 && z < 0.43) for (let j = 0; j < 6; j++) { const w = z / 0.43; save(X + (j - 2.5) * (14 + 21 * w), Y + 27 - w * 42 * Math.abs(Math.cos(j)) + 31 * w * w); c.globalAlpha = 1 - w; star(0, 0, 6, j % 2 ? '#e6c5ff' : '#fff6b1'); c.restore(); }
      const r = mix(0.08 * b.sign, R, u) + b.sign * (rank % 3 === 0 ? 0.93 : 0.41) * v + rock * b.sign;
      drawBook(b, mix(b.x, X, ease(u)) + b.sign * 13 * v, mix(b.y, Y, u * u) - v * (b.y > 500 ? 39 : 28) + dy, r, 1 + 0.12 * v - 0.15 * u, v ** 2 * 0.77);
    }
    if (falling) {
      bits.forEach((p) => floatPiece(p, t));
      if (t < 0.69) { c.save(); c.globalAlpha = clamp((0.69 - t) / 0.25); if (time - nervousAt < 0.32) alarm(time, 3); else puppy(1, 180 + 4 * Math.sin(time * 36), geo.floor + 7 + 166 * ease(clamp((t - 0.31) / 0.42)), d.size[1], 0.12 * Math.sin(t * 19)); c.restore(); } // 小狗跟着掉下去
    }
    if (piled && dogT > 0.5) {
      c.save(); c.globalAlpha = clamp((dogT - 0.5) * 6);
      if (!eager) bubble(center - 246, [dogT < 0.88 ? '……' : '人类，你刚刚是想说……'], dogT < 0.88 ? 85 : 242);
      else bubble(center - 275, ['人类，你刚刚是想说……', '“全部都要吗？”'], 245);
      c.restore();
    }
    c.restore();
    if (piled && dogT > 4 && env.calm()) return; // 少动的：摆好就不再一帧一帧画了
    raf = requestAnimationFrame(render);
  }
  const loop = () => { if (!raf) raf = requestAnimationFrame(render); };

  // ---- 外头叫的 ----
  // 收起来：不管演到哪儿，书、名牌、滚动、底下那个传送门都放回原样
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    for (const [n, v] of hidden) n.style.visibility = v;
    hidden = []; books = []; ghosts = [];
    if (rack) { rack.style.translate = ''; rack.querySelectorAll('.xg-cell .fly').forEach((f) => { f.style.rotate = ''; }); }
    if (page && was) { page.style.overflowY = was.flow; page.scrollTop = was.y; }
    const moved = mode !== 'idle';
    was = null; cv?.remove(); cv = null; c = null; mode = 'idle'; press = 0; last = -100; asked = false;
    page?.removeEventListener('pointerdown', other, true);
    page = null; rack = null;
    dockSay('选择目标位面', false);
    if (moved) env.title('选择目标位面');
  }
  function other() { if (mode === 'idle') stop(); } // 点了别的：前面按的不算了
  const pageNow = () => [...env.body.children].filter((x) => x !== cv && x.classList.contains('xg-page')).at(-1) || null; // 自己那层画也在这一块里，别把它当成页面
  // 传送门被按了一下（进这一页的那一下也算）。toTop：已经在这一页上按的，头一下照老规矩回到最上头。回：这是第几下；书堆着的时候按，是让书回去
  function tap(toTop) {
    const time = now();
    if (mode === 'fall' || mode === 'return') return press;
    if (mode === 'pile') { if (env.calm()) stop(); else { change('return'); loop(); } return 0; } // 少动的：不飞，直接摆回去
    press = (time - last > 1.05 ? 0 : press) + 1; last = time;
    if (press === 1) { stop(); press = 1; last = time; const p = pageNow(); y1 = toTop && p ? p.scrollTop : 0; if (toTop && p) p.scrollTop = 0; return 1; } // 头一下只是照常进来（或者回到最上头），什么都不摆
    page = pageNow(); rack = page?.querySelector('.xg-rack') || null;
    if (press === 2 && y1 && page) page.scrollTop = y1;
    if (!rack || !rack.querySelector('.xg-cell')) { press = 0; return 0; } // 空架子：不闹
    load();
    if (env.calm() && press < 5) return press; // 少动的：前四下不晃，第五下直接摆成一堆
    canvas();
    if (press === 2) { nervousAt = time; page.addEventListener('pointerdown', other, true); }
    if (press === 4) { frightAt = time; dockSay('选择目标位面', true); }
    if (press === 5) {
      rack.style.translate = ''; rack.querySelectorAll('.xg-cell .fly').forEach((f) => { f.style.rotate = ''; });
      size();
      if (!grab()) { stop(); return 0; }
      was = { flow: page.style.overflowY, y: page.scrollTop }; page.style.overflowY = 'hidden';
      hide();
      change('fall');
      if (env.calm()) { change('pile'); since = now() - 10; } // 直接是落稳以后的样子
    }
    loop();
    return press;
  }
  const flat = () => { if (mode === 'fall') { change('pile'); since = now() - 10; } else if (mode === 'return') stop(); }; // 切到后台再回来：不接着演，直接到头
  return { tap, stop, flat, mode: () => mode, count: () => press };
}
