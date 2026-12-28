'use strict';
// node arte/gera.js [id...] — desenha as folhas icones/cara_<id>.png a partir de arte/carao.js. Cinco quadros por linha
const fs = require('fs'), vm = require('vm'), zlib = require('zlib'), path = require('path'), RAIZ = path.join(__dirname, '..');
const vazio = new Proxy({}, { get: () => function () { return {}; } }), c = { console, performance: globalThis.performance, THREE: vazio, PX: { liso: a => a }, document: {} }; vm.createContext(c);
vm.runInContext(fs.readFileSync(path.join(RAIZ, 'js/selva.js'), 'utf8') + ';globalThis.Selva=Selva', c); vm.runInContext(fs.readFileSync(path.join(__dirname, 'carao.js'), 'utf8') + ';globalThis.Carao=Carao', c);
const crc = b => { let r = -1; for (const v of b) { r ^= v; for (let k = 0; k < 8; k++) r = r & 1 ? r >>> 1 ^ 0xedb88320 : r >>> 1; } return (r ^ -1) >>> 0; };
const bloco = (n, d) => { const t = Buffer.concat([Buffer.from(n), d]), o = Buffer.alloc(8 + t.length); o.writeUInt32BE(d.length, 0); t.copy(o, 4); o.writeUInt32BE(crc(t), 4 + t.length); return o; };
for (const id of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(c.Carao.R)) {
  const L = c.Carao.R[id].q.map((q, i) => c.Carao.faz(id, i)), w = L[0].w, h = L[0].h, W = w * 5, H = h * Math.ceil(L.length / 5), P = new Map([[-1, 0]]), D = Buffer.alloc((W + 1) * H);
  L.forEach((p, n) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = p.c[j * w + i]; if (!P.has(k)) P.set(k, P.size); D[((n / 5 | 0) * h + j) * (W + 1) + 1 + (n % 5) * w + i] = P.get(k); } });
  if (P.size > 256) throw new Error(id + ': mais de 256 cores'); const pl = Buffer.alloc(P.size * 3); for (const [k, i] of P) if (k >= 0) { pl[i * 3] = k >> 16; pl[i * 3 + 1] = k >> 8 & 255; pl[i * 3 + 2] = k & 255; } const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 3;
  const o = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ih), bloco('PLTE', pl), bloco('tRNS', Buffer.from([0])), bloco('IDAT', zlib.deflateSync(D, { level: 9, memLevel: 9 })), bloco('IEND', Buffer.alloc(0))]); fs.writeFileSync(path.join(RAIZ, 'icones/cara_' + id + '.png'), o); console.log(id, w + 'x' + h, L.length + ' quadros', P.size + ' cores', Math.round(o.length / 1024) + ' KB');
}
