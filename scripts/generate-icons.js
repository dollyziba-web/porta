const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Create valid PNG files in pure Node.js using zlib
function createLuxuryIconPng(size, outputPath) {
  const width = size;
  const height = size;

  // RGBA buffer: 4 bytes per pixel + 1 filter byte per row
  const rowSize = width * 4 + 1;
  const rawData = Buffer.alloc(rowSize * height);

  const cx = width / 2;
  const cy = height / 2;
  const rOuter = width * 0.44;
  const rInner = width * 0.40;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // Filter type 0 (None)

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Base background: Deep Espresso #100A07
      let r = 16, g = 10, b = 7, a = 255;

      // Outer gold circle ring #C49A45
      if (dist <= rOuter && dist >= rInner) {
        r = 196; g = 154; b = 69;
      } else if (dist < rInner) {
        // Subtle radial dark gradient inside medallion
        const factor = 1 - (dist / rInner) * 0.4;
        r = Math.floor(36 * factor);
        g = Math.floor(19 * factor);
        b = Math.floor(12 * factor);

        // Elegant Serif "Z" Monogram drawing
        const nx = dx / (width * 0.28);
        const ny = dy / (height * 0.28);

        // Top bar
        const inTopBar = (ny >= -0.75 && ny <= -0.52 && nx >= -0.75 && nx <= 0.75);
        // Bottom bar
        const inBottomBar = (ny >= 0.52 && ny <= 0.75 && nx >= -0.75 && nx <= 0.75);
        // Diagonal stroke
        const diagDist = Math.abs(nx + ny);
        const inDiag = (diagDist <= 0.22 && ny >= -0.65 && ny <= 0.65);

        if (inTopBar || inBottomBar || inDiag) {
          // Champagne Gold #D6B878
          r = 214; g = 184; b = 120;
        }
      }

      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  // Deflate image data
  const compressedData = zlib.deflateSync(rawData, { level: 9 });

  // Build PNG chunks
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // Bit depth: 8
  ihdr[9] = 6; // Color type: 6 (RGBA)
  ihdr[10] = 0; // Compression: 0
  ihdr[11] = 0; // Filter: 0
  ihdr[12] = 0; // Interlace: 0

  function makeChunk(type, data) {
    const len = data.length;
    const buf = Buffer.alloc(4 + 4 + len + 4);
    buf.writeUInt32BE(len, 0);
    buf.write(type, 4);
    data.copy(buf, 8);
    const crc = crc32(Buffer.concat([Buffer.from(type), data]));
    buf.writeUInt32BE(crc, 8 + len);
    return buf;
  }

  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', compressedData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  const png = Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
  fs.writeFileSync(outputPath, png);
  console.log(`Generated: ${outputPath} (${size}x${size})`);
}

// CRC32 table & calculator
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

const iconsDir = path.join(__dirname, '..', 'assets', 'icons');
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir, { recursive: true });

// Generate standard icons
createLuxuryIconPng(192, path.join(iconsDir, 'icon-192.png'));
createLuxuryIconPng(512, path.join(iconsDir, 'icon-512.png'));
createLuxuryIconPng(192, path.join(iconsDir, 'icon-maskable.png'));
createLuxuryIconPng(180, path.join(iconsDir, 'apple-touch-icon.png'));

// Also write SVG icon
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="espressoGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#24130C"/>
      <stop offset="100%" stop-color="#100A07"/>
    </radialGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F3EBDD"/>
      <stop offset="30%" stop-color="#D6B878"/>
      <stop offset="70%" stop-color="#C49A45"/>
      <stop offset="100%" stop-color="#8C6826"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="104" fill="url(#espressoGrad)"/>
  <circle cx="256" cy="256" r="218" fill="none" stroke="url(#goldGrad)" stroke-width="8"/>
  <circle cx="256" cy="256" r="206" fill="none" stroke="url(#goldGrad)" stroke-width="2" stroke-dasharray="4 8"/>
  <text x="256" y="335" font-family="'Cormorant Garamond', serif" font-size="240" font-weight="700" fill="url(#goldGrad)" text-anchor="middle">Z</text>
  <text x="256" y="390" font-family="'Montserrat', sans-serif" font-size="28" font-weight="600" fill="#D6B878" letter-spacing="8" text-anchor="middle">ZEE EATERY</text>
  <text x="256" y="420" font-family="'Manrope', sans-serif" font-size="16" font-weight="400" fill="#C49A45" letter-spacing="4" text-anchor="middle">ITALIA</text>
</svg>`;
fs.writeFileSync(path.join(iconsDir, 'icon.svg'), svg);
console.log('Generated icon.svg');
