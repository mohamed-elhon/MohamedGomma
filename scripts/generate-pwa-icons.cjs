const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const publicDir = path.resolve(__dirname, '../public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// 1. Create SVG Icon
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#08090B"/>
      <stop offset="50%" stop-color="#0F1318"/>
      <stop offset="100%" stop-color="#050608"/>
    </linearGradient>
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10B981"/>
      <stop offset="50%" stop-color="#06B6D4"/>
      <stop offset="100%" stop-color="#3B82F6"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="16" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>
  
  <!-- Base Background -->
  <rect width="512" height="512" rx="112" fill="url(#bgGrad)" />
  <rect x="12" y="12" width="488" height="488" rx="100" fill="none" stroke="url(#accentGrad)" stroke-width="4" stroke-opacity="0.35" />
  
  <!-- Ambient Inner Glow Circle -->
  <circle cx="256" cy="256" r="180" fill="none" stroke="url(#accentGrad)" stroke-width="2" stroke-opacity="0.2" stroke-dasharray="12 8" />
  <circle cx="256" cy="256" r="140" fill="#10B981" fill-opacity="0.08" filter="url(#glow)" />
  
  <!-- Central Stylized MG Monogram -->
  <g transform="translate(106, 126)">
    <!-- Letter M Left Wing -->
    <path d="M 30,220 L 30,40 L 95,140 L 150,40 L 150,220" 
          fill="none" stroke="url(#accentGrad)" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" />
    
    <!-- Letter G Right Swirl -->
    <path d="M 270,70 C 240,40 180,45 180,130 C 180,210 240,220 275,190 C 290,175 295,150 295,140 L 235,140" 
          fill="none" stroke="url(#accentGrad)" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" />
  </g>

  <!-- Accent Status Light -->
  <circle cx="395" cy="115" r="14" fill="#10B981" filter="url(#glow)" />
  <circle cx="395" cy="115" r="8" fill="#E6FFFA" />
</svg>`;

fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgContent, 'utf8');

// CRC32 helper
function crc32(buf) {
  let table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = ((c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1));
    table[i] = c;
  }
  let crc = 0 ^ (-1);
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ (-1)) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const toCrc = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(toCrc), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

/**
 * Creates a valid RGBA PNG buffer with high fidelity raster design
 */
function generatePng(size, isMaskable = false) {
  const width = size;
  const height = size;
  const bytesPerPixel = 4;
  const rowBytes = width * bytesPerPixel;
  const rawBuffer = Buffer.alloc((1 + rowBytes) * height);

  const cx = width / 2;
  const cy = height / 2;
  const maxR = width / 2;
  const safeMargin = isMaskable ? 0.20 : 0.06; // 20% safe margin for maskable, 6% otherwise
  const rEffective = maxR * (1 - safeMargin);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * (1 + rowBytes);
    rawBuffer[rowOffset] = 0; // Filter: None

    for (let x = 0; x < width; x++) {
      const pOffset = rowOffset + 1 + x * bytesPerPixel;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Base background: Obsidian Dark (#08090B)
      let r = 8;
      let g = 9;
      let b = 11;
      let a = 255;

      // Outer Rounded Squircle/Border if not maskable
      if (!isMaskable) {
        const cornerR = width * 0.22;
        const qx = Math.max(Math.abs(dx) - (width / 2 - cornerR), 0);
        const qy = Math.max(Math.abs(dy) - (height / 2 - cornerR), 0);
        const cornerDist = Math.sqrt(qx * qx + qy * qy);
        if (cornerDist > cornerR) {
          a = 0; // transparent outside rounded corner
        }
      }

      if (a > 0) {
        // Subtle radial gradient background
        const gradRatio = Math.min(dist / maxR, 1);
        r = Math.round(8 + (15 - 8) * (1 - gradRatio));
        g = Math.round(9 + (24 - 9) * (1 - gradRatio));
        b = Math.round(11 + (32 - 11) * (1 - gradRatio));

        // Circular ring glow around center
        const ringDist = Math.abs(dist - rEffective * 0.88);
        if (ringDist < width * 0.02) {
          const ringAlpha = (1 - ringDist / (width * 0.02)) * 0.45;
          r = Math.round(r * (1 - ringAlpha) + 16 * ringAlpha);
          g = Math.round(g * (1 - ringAlpha) + 185 * ringAlpha);
          b = Math.round(b * (1 - ringAlpha) + 129 * ringAlpha);
        }

        // Inner glowing core
        if (dist < rEffective * 0.65) {
          const coreFactor = (1 - dist / (rEffective * 0.65)) * 0.25;
          r = Math.round(r * (1 - coreFactor) + 6 * coreFactor);
          g = Math.round(g * (1 - coreFactor) + 182 * coreFactor);
          b = Math.round(b * (1 - coreFactor) + 212 * coreFactor);
        }

        // Geometric stylized "M" & "G" center glyph
        const nx = (x - cx) / rEffective; // -1 to +1 normalized
        const ny = (y - cy) / rEffective; // -1 to +1 normalized

        let isGlyph = false;
        const thick = 0.09;

        // Left 'M' glyph (-0.7 to 0.0)
        if (nx >= -0.65 && nx <= 0.05 && ny >= -0.55 && ny <= 0.55) {
          // Left stem
          if (Math.abs(nx - -0.55) < thick) isGlyph = true;
          // Middle right stem
          else if (Math.abs(nx - -0.05) < thick) isGlyph = true;
          // Left diagonal
          else {
            const diag1 = Math.abs((ny + 0.55) - 2 * (nx + 0.55));
            if (diag1 < thick * 1.5 && nx >= -0.55 && nx <= -0.3) isGlyph = true;
            const diag2 = Math.abs((ny + 0.55) - 2 * (-0.05 - nx));
            if (diag2 < thick * 1.5 && nx >= -0.3 && nx <= -0.05) isGlyph = true;
          }
        }

        // Right 'G' glyph (0.05 to 0.70)
        if (nx >= 0.05 && nx <= 0.65 && ny >= -0.55 && ny <= 0.55) {
          const gRadius = Math.sqrt((nx - 0.35) * (nx - 0.35) + ny * ny);
          if (Math.abs(gRadius - 0.42) < thick) {
            // Cut out right opening between -20deg and 30deg
            const angle = Math.atan2(ny, nx - 0.35);
            if (angle < -0.45 || angle > 0.4) {
              isGlyph = true;
            }
          }
          // G horizontal bar
          if (nx >= 0.32 && nx <= 0.65 && Math.abs(ny - 0.05) < thick * 0.9) {
            isGlyph = true;
          }
          // G right vertical stop
          if (Math.abs(nx - 0.65) < thick * 0.9 && ny >= 0.05 && ny <= 0.35) {
            isGlyph = true;
          }
        }

        // Dot accent in top right
        const dotDist = Math.sqrt((nx - 0.65) * (nx - 0.65) + (ny - -0.65) * (ny - -0.65));
        if (dotDist < 0.09) {
          isGlyph = true;
        }

        if (isGlyph) {
          // Gradient between emerald (#10B981) and cyan/blue (#06B6D4)
          const gLerp = (nx + 0.7) / 1.4;
          r = Math.round(16 * (1 - gLerp) + 6 * gLerp);
          g = Math.round(185 * (1 - gLerp) + 182 * gLerp);
          b = Math.round(129 * (1 - gLerp) + 212 * gLerp);
        }
      }

      rawBuffer[pOffset] = r;
      rawBuffer[pOffset + 1] = g;
      rawBuffer[pOffset + 2] = b;
      rawBuffer[pOffset + 3] = a;
    }
  }

  // Build PNG Structure
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // Bit depth: 8
  ihdrData[9] = 6; // Color type: RGBA (6)
  ihdrData[10] = 0; // Compression: Deflate (0)
  ihdrData[11] = 0; // Filter method: (0)
  ihdrData[12] = 0; // Interlace: None (0)
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  // IDAT chunk
  const compressed = zlib.deflateSync(rawBuffer, { level: 9 });
  const idatChunk = makeChunk('IDAT', compressed);

  // IEND chunk
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

console.log('Generating PWA icons...');
fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), generatePng(192, false));
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), generatePng(512, false));
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), generatePng(512, true));
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), generatePng(180, false));
fs.writeFileSync(path.join(publicDir, 'favicon.png'), generatePng(64, false));

console.log('PWA icons successfully created in public directory.');
