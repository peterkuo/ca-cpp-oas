// Custom icon for CPP 60/65/70 & OAS Clawback: ascending 60/65/70 steps with breakeven curve.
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

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (!len2) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bars = [
    { x0: 0.18, x1: 0.34, y0: 0.56, y1: 0.78 },
    { x0: 0.42, x1: 0.58, y0: 0.42, y1: 0.78 },
    { x0: 0.66, x1: 0.82, y0: 0.24, y1: 0.78 }
  ];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      let color = 0x2e5a44; // Pine green background
      const inBar = bars.some(b => nx >= b.x0 && nx <= b.x1 && ny >= b.y0 && ny <= b.y1);
      const onThreshold = Math.abs(ny - 0.34) <= 0.022 && nx >= 0.14 && nx <= 0.86;
      const onCross1 = distToSegment(nx, ny, 0.18, 0.74, 0.82, 0.20) <= 0.028;
      const onCross2 = distToSegment(nx, ny, 0.18, 0.60, 0.82, 0.42) <= 0.024;
      const onDot = Math.hypot(nx - 0.53, ny - 0.49) <= 0.048;
      if (inBar) color = 0xf5f3ec;
      if (onCross2) color = 0xd9a773;
      if (onCross1) color = 0xfffef9;
      if (onThreshold) color = 0xe68a5c;
      if (onDot) color = 0xfffef9;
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
