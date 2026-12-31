// Canada 2026 CPP1/CPP2 & OAS Recovery Tax emblem icon generator (180, 192, 512 PNG)
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n - 0.5;
      const ny = (y + 0.5) / n - 0.5;
      const adx = Math.abs(nx);
      const ady = Math.abs(ny);
      const inWhiteBand = adx <= 0.25 && ady <= 0.36;
      const inFrame = adx <= 0.38 && ady <= 0.38 && !(adx <= 0.33 && ady <= 0.33);
      // Stylized geometric maple-diamond center inside Canadian pale
      const inLeaf = (adx + Math.abs(ny + 0.02) <= 0.17) || (adx <= 0.028 && ny >= 0.08 && ny <= 0.24);
      let color = 0xb91c1c; // Canadian crimson red
      if (inFrame) color = 0xfef2f2;
      else if (inWhiteBand) color = inLeaf ? 0xb91c1c : 0xffffff;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
