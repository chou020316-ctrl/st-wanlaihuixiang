// 小小的 ZIP：带图的图鉴包用。读：认「不压」和 deflate 两种（浏览器自己会解）；写：一律不压，图片本来就压过了。
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
const inflate = async (u8) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
// 回 [{ name, data: Uint8Array }]，文件夹不算。名字一律当 UTF-8 念
export async function unzip(buf) {
  const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  const v = new DataView(u.buffer, u.byteOffset, u.byteLength);
  let end = -1;
  for (let i = u.length - 22; i >= Math.max(0, u.length - 65557); i--) if (v.getUint32(i, true) === 0x06054b50) { end = i; break; }
  if (end < 0) throw new Error('这不是一个 ZIP 文件');
  const n = v.getUint16(end + 10, true);
  let at = v.getUint32(end + 16, true);
  const dec = new TextDecoder('utf-8');
  const out = [];
  for (let i = 0; i < n; i++) {
    if (v.getUint32(at, true) !== 0x02014b50) throw new Error('ZIP 的目录坏了');
    const how = v.getUint16(at + 10, true); const size = v.getUint32(at + 20, true);
    const nl = v.getUint16(at + 28, true); const xl = v.getUint16(at + 30, true); const cl = v.getUint16(at + 32, true);
    const head = v.getUint32(at + 42, true);
    const name = dec.decode(u.subarray(at + 46, at + 46 + nl));
    at += 46 + nl + xl + cl;
    if (name.endsWith('/')) continue;
    const from = head + 30 + v.getUint16(head + 26, true) + v.getUint16(head + 28, true);
    const raw = u.subarray(from, from + size);
    if (how !== 0 && how !== 8) throw new Error(`「${name}」用的压法这里解不开`);
    out.push({ name, data: how === 0 ? raw.slice() : await inflate(raw) });
  }
  return out;
}
// files: [{ name, data: Uint8Array | string }] → Uint8Array
export function zip(files) {
  const enc = new TextEncoder();
  const parts = []; const dir = []; let at = 0;
  for (const f of files) {
    const name = enc.encode(f.name); const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data; const crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, 0, true); h.setUint16(12, 0x21, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
    const d = new DataView(new ArrayBuffer(46));
    d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x0800, true); d.setUint16(10, 0, true); d.setUint16(12, 0, true); d.setUint16(14, 0x21, true);
    d.setUint32(16, crc, true); d.setUint32(20, data.length, true); d.setUint32(24, data.length, true); d.setUint16(28, name.length, true); d.setUint32(42, at, true);
    parts.push(new Uint8Array(h.buffer), name, data); dir.push(new Uint8Array(d.buffer), name);
    at += 30 + name.length + data.length;
  }
  const dl = dir.reduce((n, x) => n + x.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, dl, true); e.setUint32(16, at, true);
  const all = [...parts, ...dir, new Uint8Array(e.buffer)];
  const out = new Uint8Array(all.reduce((n, x) => n + x.length, 0));
  let o = 0; for (const x of all) { out.set(x, o); o += x.length; }
  return out;
}
