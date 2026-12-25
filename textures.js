// Procedural Canvas Textures for Charles Leickert Winter Street (Three.js r147)
(function (global) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function configureTex(canvas, opts) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = opts.wrapS || THREE.RepeatWrapping;
    tex.wrapT = opts.wrapT || THREE.RepeatWrapping;
    if (opts.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
    if (opts.isColor) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = opts.anisotropy || 4;
    tex.needsUpdate = true;
    return tex;
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function createBrickTexture(opts) {
    const w = 512, h = 512;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rng = mulberry32(opts.seed || 101);

    // Mortar base
    ctx.fillStyle = opts.mortar || '#9f9487';
    ctx.fillRect(0, 0, w, h);

    // Slight mortar mottling
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(220,210,196,0.10)' : 'rgba(65,54,44,0.10)';
      const x = rng() * w, y = rng() * h;
      ctx.fillRect(x, y, 4 + rng() * 14, 3 + rng() * 10);
    }

    const rows = 32;
    const cols = 12;
    const rh = h / rows;
    const cw = w / cols;
    const gap = opts.gap || 2.1;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const bx = col * cw + offset + gap * 0.5;
        const by = r * rh + gap * 0.5;
        const bw = cw - gap + (rng() - 0.5) * 1.2;
        const bh = rh - gap + (rng() - 0.5) * 0.6;
        ctx.fillStyle = pick(rng, opts.palette);
        ctx.fillRect(bx, by, bw, bh);

        // Inner brick weathering / slight color gradient
        const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
        grad.addColorStop(0, 'rgba(255,232,205,0.12)');
        grad.addColorStop(0.5, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(30,18,12,0.18)');
        ctx.fillStyle = grad;
        ctx.fillRect(bx, by, bw, bh);

        if (rng() < 0.22) {
          ctx.fillStyle = rng() < 0.5 ? 'rgba(232,218,200,0.16)' : 'rgba(42,26,20,0.16)';
          ctx.fillRect(bx + rng() * bw * 0.5, by + rng() * bh * 0.4, bw * 0.45, bh * 0.5);
        }
      }
    }

    // Painterly weathered plaster patches & vertical damp streaks
    const plasterCount = opts.plasterCount != null ? opts.plasterCount : 18;
    for (let i = 0; i < plasterCount; i++) {
      const px = rng() * w, py = rng() * h;
      const rx = 18 + rng() * 52, ry = 12 + rng() * 36;
      const g = ctx.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
      g.addColorStop(0, opts.plasterColor || 'rgba(218, 198, 172, 0.28)');
      g.addColorStop(0.65, opts.plasterColor2 || 'rgba(198, 175, 148, 0.14)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 34; i++) {
      const sx = rng() * w, sy = rng() * h * 0.85;
      const sw = 4 + rng() * 16, sh = 40 + rng() * 140;
      const g = ctx.createLinearGradient(sx, sy, sx, sy + sh);
      g.addColorStop(0, 'rgba(40,30,24,0.16)');
      g.addColorStop(1, 'rgba(40,30,24,0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx, sy, sw, sh);
    }

    // Frost / snow flecks
    const snowAmt = opts.snowAmt != null ? opts.snowAmt : 28;
    for (let i = 0; i < snowAmt; i++) {
      const x = rng() * w, y = rng() * h;
      const rx = 10 + rng() * 30, ry = 3 + rng() * 9;
      const g = ctx.createRadialGradient(x, y, 1, x, y, rx);
      g.addColorStop(0, 'rgba(238,231,218,0.38)');
      g.addColorStop(1, 'rgba(238,231,218,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (rng() - 0.5) * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    return c;
  }

  function createBrickBumpCanvas() {
    const w = 512, h = 512;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rng = mulberry32(303);
    ctx.fillStyle = '#404040';
    ctx.fillRect(0, 0, w, h);
    const rows = 32, cols = 12, rh = h / rows, cw = w / cols, gap = 2.2;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const v = 165 + Math.floor((rng() - 0.5) * 45);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(col * cw + off + gap * 0.5, r * rh + gap * 0.5, cw - gap, rh - gap);
      }
    }
    return c;
  }

  function createRoofTileCanvas(opts) {
    const w = 512, h = 512;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rng = mulberry32(opts.seed || 202);
    const cols = 20, rows = 18;
    const cw = w / cols, rh = h / rows;

    ctx.fillStyle = '#753118';
    ctx.fillRect(0, 0, w, h);

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cw, y = r * rh;
        const base = pick(rng, opts.palette);
        ctx.fillStyle = base;
        ctx.fillRect(x, y, cw, rh);

        // Pantile wave highlight + shadow
        const g = ctx.createLinearGradient(x, y, x + cw, y);
        g.addColorStop(0, 'rgba(35,14,6,0.34)');
        g.addColorStop(0.28, 'rgba(255,204,160,0.22)');
        g.addColorStop(0.62, 'rgba(255,190,140,0.08)');
        g.addColorStop(1, 'rgba(30,12,5,0.36)');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, cw, rh);

        // Row bottom shadow lip
        ctx.fillStyle = 'rgba(28,12,6,0.32)';
        ctx.fillRect(x, y + rh - 3.2, cw, 3.2);
        // Subtle moss / frost speck
        if (rng() < 0.2) {
          ctx.fillStyle = 'rgba(235,226,210,0.28)';
          ctx.fillRect(x + rng() * cw * 0.4, y + rh - 8, cw * 0.45, 5);
        }
      }
    }

    // Irregular creamy-white snowdrifts with grey-taupe shadow rims
    const driftCount = opts.driftCount || 22;
    for (let i = 0; i < driftCount; i++) {
      const px = rng() * w;
      const py = rng() * h;
      const rx = 38 + rng() * (opts.driftMax || 110);
      const ry = 22 + rng() * (opts.driftMaxY || 68);
      // Warm grey-taupe edge shadow
      const gs = ctx.createRadialGradient(px + 5, py + 7, rx * 0.15, px + 5, py + 7, rx * 1.08);
      gs.addColorStop(0, 'rgba(130,118,108,0.45)');
      gs.addColorStop(0.75, 'rgba(155,145,134,0.28)');
      gs.addColorStop(1, 'rgba(155,145,134,0)');
      ctx.fillStyle = gs;
      ctx.beginPath();
      ctx.ellipse(px + 5, py + 7, rx * 1.05, ry * 1.05, (rng() - 0.5) * 0.45, 0, Math.PI * 2);
      ctx.fill();

      // Creamy snow body
      const g = ctx.createRadialGradient(px - 4, py - 4, rx * 0.08, px, py, rx);
      g.addColorStop(0, 'rgba(244,237,225,0.97)');
      g.addColorStop(0.62, 'rgba(232,223,209,0.90)');
      g.addColorStop(0.86, 'rgba(205,196,184,0.52)');
      g.addColorStop(1, 'rgba(205,196,184,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, (rng() - 0.5) * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    if (opts.heavyBand) {
      // Extra continuous snow blanket on lower/upper areas
      const gb = ctx.createLinearGradient(0, 0, 0, h);
      gb.addColorStop(0, 'rgba(240,233,220,0.92)');
      gb.addColorStop(0.45, 'rgba(234,225,212,0.72)');
      gb.addColorStop(0.78, 'rgba(238,230,217,0.88)');
      gb.addColorStop(1, 'rgba(218,210,198,0.85)');
      ctx.fillStyle = gb;
      ctx.fillRect(0, 0, w, h);
    }

    return c;
  }

  function createRoofBumpCanvas() {
    const w = 512, h = 512;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#555';
    ctx.fillRect(0, 0, w, h);
    const cols = 20, rows = 18, cw = w / cols, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const g = ctx.createLinearGradient(col * cw, 0, (col + 1) * cw, 0);
        g.addColorStop(0, '#383838');
        g.addColorStop(0.35, '#d8d8d8');
        g.addColorStop(0.7, '#9a9a9a');
        g.addColorStop(1, '#323232');
        ctx.fillStyle = g;
        ctx.fillRect(col * cw, r * rh, cw, rh - 2);
      }
    }
    return c;
  }

  function createSnowStreetCanvas() {
    const w = 1024, h = 1024;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rng = mulberry32(404);

    // Creamy-beige base snow (never pure white)
    ctx.fillStyle = '#dfd6c8';
    ctx.fillRect(0, 0, w, h);

    // Broad smooth warm-white and cool taupe-grey snow patches
    for (let i = 0; i < 360; i++) {
      const x = rng() * w, y = rng() * h;
      const rx = 28 + rng() * 140;
      const ry = 18 + rng() * 90;
      const g = ctx.createRadialGradient(x, y, 4, x, y, Math.max(rx, ry));
      const tone = rng();
      if (tone < 0.45) {
        g.addColorStop(0, 'rgba(238,230,216,0.50)');
        g.addColorStop(1, 'rgba(238,230,216,0)');
      } else if (tone < 0.80) {
        g.addColorStop(0, 'rgba(166,156,144,0.38)');
        g.addColorStop(1, 'rgba(166,156,144,0)');
      } else {
        g.addColorStop(0, 'rgba(132,114,96,0.32)');
        g.addColorStop(1, 'rgba(132,114,96,0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft organic muddy slush smudges (no stark repeating sine stripes!)
    for (let i = 0; i < 95; i++) {
      const sx = rng() * w, sy = rng() * h;
      const len = 35 + rng() * 120;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate((rng() - 0.5) * 0.25);
      const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, len * 0.5);
      sg.addColorStop(0, 'rgba(116,96,76,0.28)');
      sg.addColorStop(1, 'rgba(116,96,76,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10 + rng() * 14, len * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle fine exposed cobbles & slush flecks (irregular, painterly, not polka-dots!)
    for (let i = 0; i < 1200; i++) {
      const x = rng() * w, y = rng() * h;
      const rw = 2 + rng() * 5.5, rh = 1.5 + rng() * 4.2;
      ctx.fillStyle = rng() > 0.32
        ? `rgba(${86 + Math.floor(rng() * 34)},${72 + Math.floor(rng() * 24)},${58 + Math.floor(rng() * 20)},${0.12 + rng() * 0.24})`
        : `rgba(164,132,88,${0.16 + rng() * 0.20})`;
      ctx.beginPath();
      ctx.ellipse(x, y, rw, rh, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boot footprints scattered organically
    for (let i = 0; i < 320; i++) {
      const x = rng() * w, y = rng() * h;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((rng() - 0.5) * 1.1);
      ctx.fillStyle = 'rgba(112,100,88,0.26)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.8, 6.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    return c;
  }

  function createSnowBumpCanvas() {
    const w = 512, h = 512;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rng = mulberry32(505);
    ctx.fillStyle = '#999';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 380; i++) {
      const x = rng() * w, y = rng() * h, r = 8 + rng() * 42;
      const v = rng() > 0.5 ? 185 : 105;
      const g = ctx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, `rgba(${v},${v},${v},0.35)`);
      g.addColorStop(1, 'rgba(153,153,153,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }

  function createWoodCanvas(opts) {
    const w = 256, h = 256;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rng = mulberry32(opts.seed || 606);
    ctx.fillStyle = opts.base || '#4d3625';
    ctx.fillRect(0, 0, w, h);

    const planks = opts.planks || 6;
    const pw = w / planks;
    for (let i = 0; i < planks; i++) {
      ctx.fillStyle = pick(rng, opts.palette || ['#4a3423', '#5a402c', '#3d2a1c', '#634732']);
      ctx.fillRect(i * pw, 0, pw - 2, h);
      for (let g = 0; g < 18; g++) {
        ctx.strokeStyle = rng() > 0.5 ? 'rgba(20,12,8,0.22)' : 'rgba(220,190,155,0.10)';
        ctx.lineWidth = 1 + rng() * 1.5;
        ctx.beginPath();
        const gx = i * pw + rng() * (pw - 3);
        ctx.moveTo(gx, 0);
        ctx.bezierCurveTo(gx + (rng() - 0.5) * 6, h * 0.35, gx + (rng() - 0.5) * 6, h * 0.7, gx, h);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(18,10,6,0.45)';
      ctx.fillRect(i * pw + pw - 2, 0, 2, h);
    }

    // Light frost dusting
    if (opts.frost) {
      for (let i = 0; i < 20; i++) {
        const fx = rng() * w, fy = rng() * h, fr = 8 + rng() * 24;
        const gr = ctx.createRadialGradient(fx, fy, 1, fx, fy, fr);
        gr.addColorStop(0, 'rgba(235,228,215,0.22)');
        gr.addColorStop(1, 'rgba(235,228,215,0)');
        ctx.fillStyle = gr;
        ctx.fillRect(fx - fr, fy - fr, fr * 2, fr * 2);
      }
    }
    return c;
  }

  function createWindowGlassCanvas(opts) {
    const w = 256, h = 256;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rng = mulberry32(opts.seed || 707);
    const cols = opts.cols || 3;
    const rows = opts.rows || 4;
    const frameCol = opts.frame || '#3a4a3d';

    ctx.fillStyle = frameCol;
    ctx.fillRect(0, 0, w, h);

    const pad = 16;
    const innerW = w - pad * 2;
    const innerH = h - pad * 2;
    const pw = innerW / cols;
    const ph = innerH / rows;

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const x = pad + col * pw + 3;
        const y = pad + r * ph + 3;
        const gw = pw - 6;
        const gh = ph - 6;
        const grad = ctx.createLinearGradient(x, y, x + gw, y + gh);
        if (opts.warm) {
          grad.addColorStop(0, '#c69e66');
          grad.addColorStop(0.55, '#8a673c');
          grad.addColorStop(1, '#584129');
        } else {
          const glint = rng() * 0.16;
          grad.addColorStop(0, `rgba(${112 + Math.floor(glint * 90)},${128 + Math.floor(glint * 80)},${132 + Math.floor(glint * 70)},1)`);
          grad.addColorStop(0.45, '#596365');
          grad.addColorStop(1, '#313638');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, gw, gh);

        // Diagonal pale winter sky reflection sheen
        ctx.fillStyle = 'rgba(235,232,222,0.18)';
        ctx.beginPath();
        ctx.moveTo(x + gw * 0.15, y);
        ctx.lineTo(x + gw * 0.52, y);
        ctx.lineTo(x + gw * 0.22, y + gh);
        ctx.lineTo(x, y + gh);
        ctx.closePath();
        ctx.fill();

        // Corner frost on lower panes
        if (r === rows - 1 && !opts.warm) {
          ctx.fillStyle = 'rgba(232,226,216,0.28)';
          ctx.fillRect(x, y + gh - 8, gw, 8);
        }
      }
    }

    // Muntins slight highlight
    ctx.strokeStyle = 'rgba(225,214,196,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(pad - 2, pad - 2, innerW + 4, innerH + 4);
    return c;
  }

  function createSignboardTexture(label, motif) {
    const w = 256, h = 192;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2d241e';
    ctx.fillRect(0, 0, w, h);

    // Subtle weathered plank lines
    for (let y = 16; y < h; y += 32) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, y, w, 2);
    }

    // Ochre-cream border
    ctx.strokeStyle = '#9c8360';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.strokeStyle = '#c8b28e';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, w - 44, h - 44);

    // Simple vintage emblem
    ctx.fillStyle = '#d8c5a2';
    ctx.strokeStyle = '#d8c5a2';
    ctx.lineWidth = 4;
    if (motif === 'cup') {
      ctx.fillRect(102, 54, 48, 38);
      ctx.beginPath();
      ctx.arc(150, 72, 12, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.fillRect(92, 95, 68, 7);
    } else if (motif === 'wheat') {
      ctx.beginPath();
      ctx.moveTo(128, 102);
      ctx.lineTo(128, 44);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(116, 54 + i * 11, 10, 4, -0.5, 0, Math.PI * 2);
        ctx.ellipse(140, 54 + i * 11, 10, 4, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (motif === 'key') {
      ctx.beginPath();
      ctx.arc(104, 72, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(122, 68, 56, 8);
      ctx.fillRect(156, 76, 8, 16);
      ctx.fillRect(170, 76, 8, 12);
    } else {
      ctx.beginPath();
      ctx.arc(128, 72, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(116, 62, 24, 20);
    }

    ctx.fillStyle = '#e2d2b2';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label || 'HERBERG', w / 2, 138);

    return configureTex(c, { isColor: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function createPlaqueTexture() {
    const w = 256, h = 96;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#6e5e4e';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c5b49b';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#e5d9c3';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ANNO 1684', w / 2, h / 2 + 2);
    return configureTex(c, { isColor: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function createChurchStoneCanvas() {
    const w = 256, h = 512;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rng = mulberry32(808);
    ctx.fillStyle = '#5c6066';
    ctx.fillRect(0, 0, w, h);
    const rows = 28, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 6, cw = w / cols;
      const off = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        ctx.fillStyle = pick(rng, ['#55595f', '#64686e', '#4c5056', '#6e7175']);
        ctx.fillRect(col * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
      }
    }
    for (let i = 0; i < 60; i++) {
      const x = rng() * w, y = rng() * h;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(35,38,44,0.16)' : 'rgba(195,195,190,0.12)';
      ctx.fillRect(x, y, 8 + rng() * 24, 18 + rng() * 48);
    }
    return c;
  }

  function createSkyDomeTexture() {
    const w = 1024, h = 512;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rng = mulberry32(909);

    // Base painterly winter morning vertical gradient (focused on visible upper band y=0.22..0.52)
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0.0, '#9db4c4');
    bg.addColorStop(0.24, '#bfc9cf');
    bg.addColorStop(0.36, '#dfd3be');
    bg.addColorStop(0.45, '#e8d7bc');
    bg.addColorStop(0.52, '#c8bfb2');
    bg.addColorStop(1.0, '#bcb3a7');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Paint the soft winter pale-blue sky opening right inside the visible upper-right frustum (v=0.39..0.44, u=0.68..0.74)!
    const bluePatch = ctx.createRadialGradient(w * 0.715, h * 0.405, 8, w * 0.715, h * 0.405, 76);
    bluePatch.addColorStop(0, 'rgba(130, 168, 196, 0.92)');
    bluePatch.addColorStop(0.48, 'rgba(156, 184, 204, 0.70)');
    bluePatch.addColorStop(0.82, 'rgba(196, 204, 208, 0.28)');
    bluePatch.addColorStop(1, 'rgba(218, 212, 202, 0)');
    ctx.fillStyle = bluePatch;
    ctx.fillRect(0, 0, w, h);

    const bluePatch2 = ctx.createRadialGradient(w * 0.675, h * 0.392, 6, w * 0.675, h * 0.392, 64);
    bluePatch2.addColorStop(0, 'rgba(142, 176, 200, 0.82)');
    bluePatch2.addColorStop(1, 'rgba(218, 212, 202, 0)');
    ctx.fillStyle = bluePatch2;
    ctx.fillRect(0, 0, w, h);

    // Dramatic diagonal warm-grey cloud bank sweeping across middle/left sky (Leickert signature!)
    const greyBank = [
      [0.79, 0.35, 95, 28], [0.75, 0.38, 100, 26], [0.83, 0.39, 110, 30],
      [0.73, 0.42, 115, 28], [0.68, 0.43, 82, 20], [0.87, 0.34, 90, 26]
    ];
    greyBank.forEach(([ux, uy, rx, ry]) => {
      const cx = ux * w, cy = uy * h;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, rx);
      g.addColorStop(0, 'rgba(132, 128, 124, 0.64)');
      g.addColorStop(0.6, 'rgba(154, 149, 142, 0.36)');
      g.addColorStop(1, 'rgba(154, 149, 142, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, -0.26, 0, Math.PI * 2);
      ctx.fill();
    });

    // Soft ambient billowing clouds everywhere around the dome
    for (let i = 0; i < 95; i++) {
      const cx = rng() * w;
      const cy = h * (0.20 + rng() * 0.28);
      // Keep the pale blue upper-right opening partially clear
      if (cx > w * 0.65 && cx < w * 0.74 && cy < h * 0.37 && rng() < 0.72) continue;
      const rx = 40 + rng() * 115;
      const ry = 14 + rng() * 34;
      const g = ctx.createRadialGradient(cx, cy, rx * 0.08, cx, cy, rx);
      if (rng() < 0.48) {
        g.addColorStop(0, 'rgba(148, 142, 134, 0.38)');
        g.addColorStop(1, 'rgba(148, 142, 134, 0)');
      } else {
        g.addColorStop(0, 'rgba(246, 232, 206, 0.56)');
        g.addColorStop(1, 'rgba(246, 232, 206, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, -0.22 + (rng() - 0.5) * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hero luminous creamy-beige billowing cumulus crowns sweeping left -> center-top
    const billows = [
      [0.77, 0.41, 78, 28], [0.74, 0.37, 70, 24], [0.72, 0.34, 56, 22],
      [0.80, 0.36, 72, 26], [0.84, 0.38, 86, 30], [0.76, 0.44, 92, 24],
      [0.71, 0.45, 76, 22], [0.81, 0.44, 88, 26], [0.66, 0.44, 65, 20],
      [0.79, 0.31, 66, 20], [0.85, 0.32, 74, 22]
    ];
    billows.forEach(([ux, uy, rx, ry]) => {
      const cx = ux * w, cy = uy * h;
      // Warm-grey lower shadow
      const gs = ctx.createRadialGradient(cx + 6, cy + 10, 6, cx + 6, cy + 10, rx);
      gs.addColorStop(0, 'rgba(138, 132, 126, 0.46)');
      gs.addColorStop(1, 'rgba(138, 132, 126, 0)');
      ctx.fillStyle = gs;
      ctx.beginPath();
      ctx.ellipse(cx + 6, cy + 10, rx, ry * 0.85, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Sunlit creamy-beige crown
      const gc = ctx.createRadialGradient(cx - 8, cy - 6, 6, cx, cy, rx);
      gc.addColorStop(0, 'rgba(252, 240, 214, 0.88)');
      gc.addColorStop(0.55, 'rgba(236, 220, 194, 0.56)');
      gc.addColorStop(1, 'rgba(236, 220, 194, 0)');
      ctx.fillStyle = gc;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, -0.22, 0, Math.PI * 2);
      ctx.fill();
    });

    // Smooth misty horizon blend matching Fog(0xc6bfb4)
    const hz = ctx.createLinearGradient(0, h * 0.46, 0, h * 0.59);
    hz.addColorStop(0, 'rgba(198,191,180,0)');
    hz.addColorStop(0.68, 'rgba(198,191,180,0.88)');
    hz.addColorStop(1, 'rgba(198,191,180,1)');
    ctx.fillStyle = hz;
    ctx.fillRect(0, h * 0.46, w, h * 0.14);

    // Paint the soft pale-blue winter sky peek cleanly through the upper-right clouds
    // (after clouds so it actually shows above the church spire!)
    const bluePeek = ctx.createRadialGradient(w * 0.708, h * 0.392, 6, w * 0.708, h * 0.392, 58);
    bluePeek.addColorStop(0, 'rgba(128, 172, 206, 0.86)');
    bluePeek.addColorStop(0.45, 'rgba(154, 188, 212, 0.58)');
    bluePeek.addColorStop(1, 'rgba(218, 212, 202, 0)');
    ctx.fillStyle = bluePeek;
    ctx.fillRect(0, 0, w, h);

    const bluePeek2 = ctx.createRadialGradient(w * 0.675, h * 0.378, 5, w * 0.675, h * 0.378, 52);
    bluePeek2.addColorStop(0, 'rgba(138, 178, 208, 0.72)');
    bluePeek2.addColorStop(1, 'rgba(218, 212, 202, 0)');
    ctx.fillStyle = bluePeek2;
    ctx.fillRect(0, 0, w, h);

    return configureTex(c, { isColor: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function createRadialSprite(innerColor, midColor, outerColor, size) {
    const s = size || 128;
    const c = makeCanvas(s, s);
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.45, midColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    return configureTex(c, { isColor: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function createGoldFrameTextures() {
    const w = 512, h = 128;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const b = makeCanvas(w, h);
    const bctx = b.getContext('2d');

    // Antique gilded gold-leaf gradient across molding cross-section (vertical y)
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#6e5020');
    g.addColorStop(0.14, '#c79e4a');
    g.addColorStop(0.28, '#e3be68');
    g.addColorStop(0.45, '#a87f32');
    g.addColorStop(0.62, '#d9b159');
    g.addColorStop(0.78, '#8d6826');
    g.addColorStop(0.92, '#c89e48');
    g.addColorStop(1.0, '#5a3f17');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    bctx.fillStyle = '#787878';
    bctx.fillRect(0, 0, w, h);

    // Subtle gilded patina & fine horizontal molding grooves
    const grooves = [14, 34, 58, 86, 108];
    grooves.forEach((gy) => {
      ctx.fillStyle = 'rgba(46, 30, 10, 0.45)';
      ctx.fillRect(0, gy, w, 3);
      ctx.fillStyle = 'rgba(255, 238, 175, 0.35)';
      ctx.fillRect(0, gy + 3, w, 2);
      bctx.fillStyle = '#282828';
      bctx.fillRect(0, gy, w, 3);
      bctx.fillStyle = '#d8d8d8';
      bctx.fillRect(0, gy + 3, w, 3);
    });

    // Baroque repeating acanthus scrolls & bead-and-reel relief
    for (let x = 0; x < w; x += 32) {
      ctx.fillStyle = '#f0cf7b';
      ctx.beginPath();
      ctx.ellipse(x + 10, 24, 5.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(72, 46, 14, 0.45)';
      ctx.beginPath();
      ctx.ellipse(x + 24, 24, 3.2, 4.0, 0, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = '#efefef';
      bctx.beginPath();
      bctx.ellipse(x + 10, 24, 5.5, 4.2, 0, 0, Math.PI * 2);
      bctx.fill();

      ctx.strokeStyle = 'rgba(255, 232, 162, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 2, 76);
      ctx.bezierCurveTo(x + 10, 56, x + 22, 56, x + 30, 76);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(65, 42, 14, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 4, 80);
      ctx.bezierCurveTo(x + 12, 62, x + 20, 62, x + 28, 80);
      ctx.stroke();

      bctx.strokeStyle = '#ffffff';
      bctx.lineWidth = 4;
      bctx.beginPath();
      bctx.moveTo(x + 2, 76);
      bctx.bezierCurveTo(x + 10, 56, x + 22, 56, x + 30, 76);
      bctx.stroke();

      ctx.fillStyle = 'rgba(242, 206, 120, 0.52)';
      ctx.beginPath();
      ctx.ellipse(x + 16, 98, 9, 4.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      bctx.fillStyle = '#dcdcdc';
      bctx.beginPath();
      bctx.ellipse(x + 16, 98, 9, 4.5, -0.35, 0, Math.PI * 2);
      bctx.fill();
    }

    const rng = mulberry32(1212);
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(62,40,14,0.18)' : 'rgba(255,238,185,0.14)';
      ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 6, 1 + rng() * 3);
    }

    return {
      map: configureTex(c, { isColor: true, repeat: [3, 1], anisotropy: 4 }),
      bump: configureTex(b, { isColor: false, repeat: [3, 1], anisotropy: 4 })
    };
  }

  function createGalleryWallTexture() {
    const w = 512, h = 512;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rng = mulberry32(1313);

    // Rich dark museum charcoal-olive plaster wall
    ctx.fillStyle = '#1d1b19';
    ctx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(255,244,226,0.025)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 3) {
      ctx.fillStyle = x % 6 === 0 ? 'rgba(255,244,226,0.020)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(x, 0, 1, h);
    }
    for (let i = 0; i < 180; i++) {
      const x = rng() * w, y = rng() * h, r = 20 + rng() * 80;
      const gr = ctx.createRadialGradient(x, y, 2, x, y, r);
      gr.addColorStop(0, rng() > 0.5 ? 'rgba(54,48,40,0.10)' : 'rgba(10,9,8,0.12)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    return configureTex(c, { isColor: true, repeat: [4, 3], anisotropy: 4 });
  }

  function createBrassPlaqueTexture() {
    const w = 1024, h = 280;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    // Brushed antique museum brass gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0.0, '#785a2a');
    bg.addColorStop(0.22, '#b9934c');
    bg.addColorStop(0.50, '#d8b66c');
    bg.addColorStop(0.76, '#ab843e');
    bg.addColorStop(1.0, '#6e5022');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,242,200,0.06)' : 'rgba(38,24,8,0.07)';
      ctx.fillRect(0, y, w, 1);
    }

    // Engraved double border frame
    ctx.strokeStyle = '#33220c';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = 'rgba(255, 236, 180, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(25, 25, w - 50, h - 50);
    ctx.strokeStyle = '#473114';
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, w - 64, h - 64);

    // 4 Corner brass mounting rivets
    [[48, 48], [w - 48, 48], [48, h - 48], [w - 48, h - 48]].forEach(([rx, ry]) => {
      const rg = ctx.createRadialGradient(rx - 2, ry - 2, 1, rx, ry, 10);
      rg.addColorStop(0, '#f4d98d');
      rg.addColorStop(0.7, '#7d5c26');
      rg.addColorStop(1, '#2b1b08');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(rx, ry, 10, 0, Math.PI * 2);
      ctx.fill();
    });

    // Engraved dark bronze typography with high-contrast museum legibility
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '700 66px "Microsoft JhengHei", "PingFang TC", "Noto Serif TC", Georgia, serif';
    ctx.fillStyle = 'rgba(255, 240, 196, 0.50)';
    ctx.fillText('雪中荷蘭老城街道', w / 2, 86 + 2);
    ctx.fillStyle = '#1c1205';
    ctx.fillText('雪中荷蘭老城街道', w / 2, 86);

    ctx.font = 'italic 34px Georgia, "Times New Roman", serif';
    ctx.fillStyle = 'rgba(255, 240, 196, 0.42)';
    ctx.fillText('A Dutch Street in Winter (The Old Gate)', w / 2, 149 + 1.5);
    ctx.fillStyle = '#2b1b09';
    ctx.fillText('A Dutch Street in Winter (The Old Gate)', w / 2, 149);

    ctx.strokeStyle = 'rgba(46, 28, 10, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 230, 184);
    ctx.lineTo(w / 2 + 230, 184);
    ctx.stroke();

    ctx.font = '700 40px Georgia, "Times New Roman", serif';
    ctx.fillStyle = 'rgba(255, 240, 196, 0.46)';
    ctx.fillText('Charles Leickert (1816–1907)', w / 2, 224 + 1.5);
    ctx.fillStyle = '#1a1004';
    ctx.fillText('Charles Leickert (1816–1907)', w / 2, 224);

    return configureTex(c, { isColor: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: 4 });
  }

  function createCanvasGlazeTexture() {
    const w = 256, h = 256;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.72);
    vig.addColorStop(0, 'rgba(255, 242, 214, 0.04)');
    vig.addColorStop(0.75, 'rgba(130, 96, 52, 0.14)');
    vig.addColorStop(1, 'rgba(42, 28, 14, 0.44)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = 'rgba(255,240,210,0.03)';
      ctx.fillRect(0, y, w, 1);
    }
    return configureTex(c, { isColor: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  }

  function createTextures(renderer) {
    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy() || 4, 8);
    const brickBump = configureTex(createBrickBumpCanvas(), { isColor: false, repeat: [2, 2], anisotropy: maxAniso });
    const roofBump = configureTex(createRoofBumpCanvas(), { isColor: false, repeat: [2, 2], anisotropy: maxAniso });
    const streetBump = configureTex(createSnowBumpCanvas(), { isColor: false, repeat: [3, 5], anisotropy: maxAniso });
    const goldFrame = createGoldFrameTextures();

    return {
      maxAniso,
      goldFrameMap: goldFrame.map,
      goldFrameBump: goldFrame.bump,
      galleryWallTex: createGalleryWallTexture(),
      brassPlaqueTex: createBrassPlaqueTexture(),
      canvasGlazeTex: createCanvasGlazeTexture(),
      redBrickWarm: configureTex(createBrickTexture({
        seed: 101,
        palette: ['#8b4027', '#78341f', '#9b4d30', '#692d1b', '#924b2e', '#7f3a23'],
        mortar: '#7b6c5c',
        gap: 1.5,
        plasterCount: 28,
        plasterColor: 'rgba(182, 152, 122, 0.30)',
        snowAmt: 18
      }), { isColor: true, repeat: [2, 2], anisotropy: maxAniso }),

      redBrickHero: configureTex(createBrickTexture({
        seed: 133,
        palette: ['#934429', '#7d3620', '#a65532', '#6f2f1c', '#8c4b2d', '#9c5a38'],
        mortar: '#837260',
        gap: 1.5,
        plasterCount: 30,
        plasterColor: 'rgba(198, 170, 138, 0.34)',
        snowAmt: 22
      }), { isColor: true, repeat: [2, 2], anisotropy: maxAniso }),

      redBrickDark: configureTex(createBrickTexture({
        seed: 155,
        palette: ['#6e311f', '#5c2718', '#7d3a24', '#652c1b', '#743d28'],
        mortar: '#6b6056',
        gap: 1.5,
        plasterCount: 20,
        plasterColor: 'rgba(150, 130, 110, 0.24)',
        snowAmt: 16
      }), { isColor: true, repeat: [1.6, 2.2], anisotropy: maxAniso }),

      paleBeigeBrick: configureTex(createBrickTexture({
        seed: 177,
        palette: ['#bfa07e', '#b1916f', '#cbb08f', '#a68766', '#ba9b78'],
        mortar: '#c4b199',
        gap: 1.4,
        plasterCount: 38,
        plasterColor: 'rgba(222, 204, 178, 0.44)',
        plasterColor2: 'rgba(195, 172, 144, 0.26)',
        snowAmt: 18
      }), { isColor: true, repeat: [1.8, 2.0], anisotropy: maxAniso }),

      coolShadowBrick: configureTex(createBrickTexture({
        seed: 199,
        palette: ['#6a6058', '#59504a', '#766b62', '#625952'],
        mortar: '#7b746d',
        gap: 1.5,
        plasterCount: 20,
        snowAmt: 20
      }), { isColor: true, repeat: [1.8, 2.2], anisotropy: maxAniso }),

      warmCourtyard: configureTex(createBrickTexture({
        seed: 211,
        palette: ['#e5c592', '#dab67f', '#eed2a2', '#cfa971'],
        mortar: '#f0dfbe',
        plasterCount: 40,
        plasterColor: 'rgba(252,238,205,0.45)',
        snowAmt: 4
      }), { isColor: true, repeat: [1.5, 1.5], anisotropy: maxAniso }),

      brickBump,

      roofTileSnowHero: configureTex(createRoofTileCanvas({
        seed: 202,
        palette: ['#af4d24', '#bf5b2c', '#953e1b', '#aa4822', '#c86834'],
        driftCount: 24,
        driftMax: 100,
        driftMaxY: 62
      }), { isColor: true, repeat: [1.1, 1.0], anisotropy: maxAniso }),

      roofTileSnowHeavy: configureTex(createRoofTileCanvas({
        seed: 244,
        palette: ['#a94d26', '#b85a2e', '#8e3d1e'],
        driftCount: 36,
        driftMax: 135,
        driftMaxY: 88,
        heavyBand: true
      }), { isColor: true, repeat: [1.0, 1.0], anisotropy: maxAniso }),

      roofBump,

      snowStreet: configureTex(createSnowStreetCanvas(), { isColor: true, repeat: [1.6, 2.2], anisotropy: maxAniso }),
      streetBump,

      weatheredWood: configureTex(createWoodCanvas({
        seed: 606,
        palette: ['#4f3726', '#3d2a1c', '#5e422e', '#694b35'],
        frost: true
      }), { isColor: true, repeat: [1, 1], anisotropy: maxAniso }),

      lightWood: configureTex(createWoodCanvas({
        seed: 636,
        palette: ['#7b5a3c', '#6c4d32', '#8a6644', '#745336'],
        frost: true
      }), { isColor: true, repeat: [1, 1], anisotropy: maxAniso }),

      greenFrameWood: configureTex(createWoodCanvas({
        seed: 666,
        palette: ['#324739', '#3f5646', '#2a3d30', '#485f4f'],
        planks: 4,
        frost: true
      }), { isColor: true, repeat: [1, 1], anisotropy: maxAniso }),

      windowGlass: configureTex(createWindowGlassCanvas({ seed: 707, cols: 3, rows: 4, frame: '#4c5749' }), {
        isColor: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: maxAniso
      }),
      windowGlassGreen: configureTex(createWindowGlassCanvas({ seed: 717, cols: 3, rows: 4, frame: '#2d4637' }), {
        isColor: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: maxAniso
      }),
      windowGlassWarm: configureTex(createWindowGlassCanvas({ seed: 727, cols: 2, rows: 3, frame: '#3d3024', warm: true }), {
        isColor: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: maxAniso
      }),

      churchStone: configureTex(createChurchStoneCanvas(), { isColor: true, repeat: [1, 2], anisotropy: maxAniso }),
      plaqueTex: createPlaqueTexture(),
      makeSignboardTexture: createSignboardTexture,
      skyDomeTex: createSkyDomeTexture(),
      smokeTex: createRadialSprite('rgba(198,195,190,0.48)', 'rgba(176,174,170,0.22)', 'rgba(176,174,170,0)', 128),
      glowTex: createRadialSprite('rgba(255,244,205,0.95)', 'rgba(255,204,120,0.42)', 'rgba(255,175,80,0)', 128),
      snowTex: createRadialSprite('rgba(250,246,238,0.96)', 'rgba(235,230,220,0.55)', 'rgba(235,230,220,0)', 64)
    };
  }

  global.LeickertTextures = { createTextures: createTextures };
})(window);
