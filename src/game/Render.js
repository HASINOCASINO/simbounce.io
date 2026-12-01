// Studio-Grade Canvas Renderer matching Retro CRT Arcade Style

import { drawSprite, hasSprite } from '../data/sprites.js';
import { getTrailById } from '../data/achievements.js';

export class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.floatingTexts = [];
    this.shakeAmount = 0;
    this.shakeDuration = 0;
  }

  shake(amount = 8, duration = 0.25) {
    this.shakeAmount = Math.max(this.shakeAmount, amount);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
  }

  resize(width, height) {
    this.canvas.width = width;
    this.canvas.height = height;
  }

  addParticle(x, y, color, size = 3, vx = (Math.random() - 0.5) * 100, vy = (Math.random() - 0.5) * 100, life = 0.5, isSpark = false) {
    this.particles.push({ x, y, color, size, vx, vy, life, maxLife: life, isSpark });
  }

  addHitSparks(x, y, fromX, fromY, color = '#ffffff', count = 10) {
    const baseAng = (fromX != null && fromY != null) ? Math.atan2(y - fromY, x - fromX) : Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 1.3;
      const ang = baseAng + spread;
      const speed = 130 + Math.random() * 210;
      const sparkColor = i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? '#fde047' : color);
      this.addParticle(
        x, y,
        sparkColor,
        2.5 + Math.random() * 2,
        Math.cos(ang) * speed,
        Math.sin(ang) * speed,
        0.18 + Math.random() * 0.16,
        true
      );
    }
  }

  addFloatingText(text, x, y, color = '#ffffff') {
    this.floatingTexts.push({ text, x, y, color, life: 1.0, maxLife: 1.0, vy: -42 });
  }

  updateParticles(dt) {
    if (this.shakeDuration > 0) {
      this.shakeDuration = Math.max(0, this.shakeDuration - dt);
      if (this.shakeDuration <= 0) this.shakeAmount = 0;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.isSpark) {
        p.vx *= 0.92;
        p.vy *= 0.92;
      }
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      ft.vy *= 0.96;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  drawStarShape(ctx, x, y, points, outerR, innerR, rotation = 0) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = rotation + (i * Math.PI) / points;
      const sx = x + Math.cos(a) * r;
      const sy = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
  }

  drawBoneShape(ctx, x, y, length, thickness, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const halfL = length * 0.5;
    const knobR = thickness * 0.68;

    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;

    // Central bone shaft
    ctx.fillRect(-halfL, -thickness * 0.36, length, thickness * 0.72);

    // 4 rounded bone ends
    const ends = [
      [-halfL, -knobR * 0.55],
      [-halfL, knobR * 0.55],
      [halfL, -knobR * 0.55],
      [halfL, knobR * 0.55]
    ];
    ends.forEach(([ex, ey]) => {
      ctx.beginPath();
      ctx.arc(ex, ey, knobR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillRect(-halfL, -thickness * 0.36, length, thickness * 0.72);
    ctx.restore();
  }

  renderArenaTheme(gameState, bounds) {
    const { ctx } = this;
    const worldId = gameState.worldId || 'BASIC';
    const t = gameState.time || 0;
    const w = bounds.maxX - bounds.minX;
    const h = bounds.maxY - bounds.minY;
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cy = (bounds.minY + bounds.maxY) / 2;

    ctx.save();
    // Clip inside arena bounds for floor art
    ctx.beginPath();
    ctx.rect(bounds.minX, bounds.minY, w, h);
    ctx.clip();

    let borderGlow = '#00ffcc';

    if (worldId === 'MINECRAFT') {
      borderGlow = '#10b981';
      ctx.fillStyle = '#071b10';
      ctx.fillRect(bounds.minX, bounds.minY, w, h);

      // Blocky pixel checkerboard turf
      const tile = 45;
      for (let x = bounds.minX; x < bounds.maxX; x += tile) {
        for (let y = bounds.minY; y < bounds.maxY; y += tile) {
          const ix = Math.floor((x - bounds.minX) / tile);
          const iy = Math.floor((y - bounds.minY) / tile);
          ctx.fillStyle = (ix + iy) % 2 === 0 ? 'rgba(16, 185, 129, 0.08)' : 'rgba(6, 78, 59, 0.15)';
          ctx.fillRect(x, y, tile, tile);
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.12)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 2, y + 2, tile - 4, tile - 4);
        }
      }
      // Corner redstone / torch glow accents & floating torch embers
      const corners = [
        [bounds.minX + 22, bounds.minY + 22],
        [bounds.maxX - 22, bounds.minY + 22],
        [bounds.minX + 22, bounds.maxY - 22],
        [bounds.maxX - 22, bounds.maxY - 22]
      ];
      corners.forEach(([tx, ty], i) => {
        const pulse = 14 + Math.sin(t * 5 + i) * 4;
        const grad = ctx.createRadialGradient(tx, ty, 2, tx, ty, pulse * 2.4);
        grad.addColorStop(0, 'rgba(251, 146, 60, 0.7)');
        grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(tx, ty, pulse * 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(tx - 4, ty - 4, 8, 8);
      });
      // Floating square XP / torch embers
      for (let i = 0; i < 12; i++) {
        const ex = bounds.minX + ((i * 97 + Math.floor(t * 18)) % (w - 30)) + 15;
        const ey = bounds.maxY - ((i * 73 + Math.floor(t * 28)) % (h - 20)) - 10;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(250, 204, 21, 0.25)' : 'rgba(52, 211, 153, 0.22)';
        ctx.fillRect(ex, ey, 4, 4);
      }
    } else if (worldId === 'PVZ') {
      borderGlow = '#84cc16';
      // Alternating lawn stripes
      const rows = 5;
      const cols = 9;
      const rw = w / cols;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const isLight = (r + c) % 2 === 0;
          ctx.fillStyle = isLight ? '#132a08' : '#0e2005';
          ctx.fillRect(bounds.minX + c * rw, bounds.minY + r * rh, rw + 1, rh + 1);
        }
      }
      // Animated swaying grass tufts
      ctx.strokeStyle = 'rgba(132, 204, 22, 0.24)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const gx = bounds.minX + ((i * 137) % (w - 40)) + 20;
        const gy = bounds.minY + ((i * 89) % (h - 40)) + 20;
        const sway = Math.sin(t * 2.5 + i) * 4;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + sway - 3, gy - 9);
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + sway + 3, gy - 8);
        ctx.stroke();
      }
      // Drifting golden Sun-Pollen motes
      for (let i = 0; i < 10; i++) {
        const px = bounds.minX + ((i * 83 + Math.sin(t + i) * 20) % (w - 30)) + 15;
        const py = bounds.minY + ((i * 67 + t * 16) % (h - 30)) + 15;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
        ctx.beginPath();
        ctx.arc(px, py, 2.5 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (worldId === 'UNDERTALE') {
      borderGlow = '#a855f7';
      ctx.fillStyle = '#090414';
      ctx.fillRect(bounds.minX, bounds.minY, w, h);

      // Judgment Hall diamond tiles & glowing cavern runes
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.16)';
      ctx.lineWidth = 1.5;
      const step = 60;
      for (let x = bounds.minX; x <= bounds.maxX; x += step) {
        ctx.beginPath(); ctx.moveTo(x, bounds.minY); ctx.lineTo(x, bounds.maxY); ctx.stroke();
      }
      for (let y = bounds.minY; y <= bounds.maxY; y += step) {
        ctx.beginPath(); ctx.moveTo(bounds.minX, y); ctx.lineTo(bounds.maxX, y); ctx.stroke();
      }

      // Pulsing Determination Soul circles + Golden Save Point Star in center
      const pulse = 0.16 + 0.08 * Math.sin(t * 3);
      ctx.strokeStyle = `rgba(192, 132, 252, ${pulse + 0.12})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, 95 + Math.sin(t * 2) * 5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 65 - Math.sin(t * 2) * 4, 0, Math.PI * 2); ctx.stroke();

      ctx.save();
      ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
      this.drawStarShape(ctx, cx, cy, 4, 22 + Math.sin(t * 4) * 3, 7, t * 0.8);
      ctx.fill();
      ctx.restore();

      // Rising Determination Soul embers
      ctx.font = '11px sans-serif';
      const soulColors = ['rgba(239,68,68,0.22)', 'rgba(56,189,248,0.22)', 'rgba(250,204,21,0.22)', 'rgba(168,85,247,0.22)'];
      for (let i = 0; i < 8; i++) {
        const sx = bounds.minX + 50 + ((i * 95) % (w - 100)) + Math.sin(t * 2 + i) * 8;
        const sy = bounds.maxY - ((t * 24 + i * 75) % (h - 30));
        ctx.fillStyle = soulColors[i % soulColors.length];
        ctx.fillText('♥', sx, sy);
      }
    } else if (worldId === 'POKEMON') {
      borderGlow = '#ef4444';
      ctx.fillStyle = '#16080c';
      ctx.fillRect(bounds.minX, bounds.minY, w, h);

      // Sweeping Stadium Spotlights
      for (let s = 0; s < 2; s++) {
        const sx = cx + Math.cos(t * 0.9 + s * Math.PI) * 160;
        const sy = cy + Math.sin(t * 1.3 + s * Math.PI) * 90;
        const spotGrad = ctx.createRadialGradient(sx, sy, 5, sx, sy, 140);
        spotGrad.addColorStop(0, s === 0 ? 'rgba(239, 68, 68, 0.11)' : 'rgba(56, 189, 248, 0.11)');
        spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = spotGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, 140, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stadium outer court lines & center line
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.25)';
      ctx.lineWidth = 3;
      ctx.strokeRect(bounds.minX + 24, bounds.minY + 24, w - 48, h - 48);
      ctx.beginPath();
      ctx.moveTo(cx, bounds.minY + 24);
      ctx.lineTo(cx, bounds.maxY - 24);
      ctx.stroke();

      // Central Pokéball Ring
      const pr = 85;
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(cx, cy, pr, Math.PI, 0, false); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI, false); ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#16080c';
      ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
      ctx.stroke();
    } else if (worldId === 'MARIO') {
      borderGlow = '#f59e0b';
      ctx.fillStyle = '#1c0a08';
      ctx.fillRect(bounds.minX, bounds.minY, w, h);

      // Brick pattern floor
      const bw = 48, bh = 24;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.16)';
      ctx.lineWidth = 1.5;
      for (let row = 0; row * bh < h; row++) {
        const y = bounds.minY + row * bh;
        const offset = (row % 2) * (bw / 2);
        for (let col = -1; col * bw < w; col++) {
          const x = bounds.minX + col * bw + offset;
          ctx.strokeRect(x, y, bw, bh);
        }
      }
      // Golden center star ring & twinkling Star-Bits
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, 80, 0, Math.PI * 2); ctx.stroke();

      ctx.fillStyle = 'rgba(253, 224, 71, 0.18)';
      this.drawStarShape(ctx, cx, cy, 5, 34, 15, t * 0.6);
      ctx.fill();
    } else if (worldId === 'DELTARUNE') {
      borderGlow = '#ec4899';
      ctx.fillStyle = '#070514';
      ctx.fillRect(bounds.minX, bounds.minY, w, h);

      // Cyber City neon magenta/cyan grid floor
      const step = 52;
      for (let x = bounds.minX; x <= bounds.maxX; x += step) {
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x, bounds.minY); ctx.lineTo(x, bounds.maxY); ctx.stroke();
      }
      for (let y = bounds.minY; y <= bounds.maxY; y += step) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(bounds.minX, y); ctx.lineTo(bounds.maxX, y); ctx.stroke();
      }

      // Central Dark Fountain beam & pulsing Delta Rune emblem
      const fountainGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 115);
      fountainGrad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      fountainGrad.addColorStop(0.5, 'rgba(236, 72, 153, 0.12)');
      fountainGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = fountainGrad;
      ctx.beginPath(); ctx.arc(cx, cy, 115, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = 'rgba(244, 114, 182, 0.32)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, cy, 78 + Math.sin(t * 2.5) * 4, 0, Math.PI * 2); ctx.stroke();

      // Floating Card Suits (♠ ♦ ♥ ♣) drifting upward
      const suits = ['♠', '♦', '♥', '♣'];
      const suitColors = ['rgba(56,189,248,0.26)', 'rgba(244,114,182,0.26)', 'rgba(250,204,21,0.26)', 'rgba(168,85,247,0.26)'];
      ctx.font = '14px sans-serif';
      for (let i = 0; i < 10; i++) {
        const sx = bounds.minX + 45 + ((i * 89) % (w - 90)) + Math.sin(t * 2 + i) * 10;
        const sy = bounds.maxY - ((t * 26 + i * 65) % (h - 30));
        ctx.fillStyle = suitColors[i % suitColors.length];
        ctx.fillText(suits[i % suits.length], sx, sy);
      }
    } else if (worldId === 'ENTITY') {
      borderGlow = '#f43f5e';
      ctx.fillStyle = '#04010a';
      ctx.fillRect(bounds.minX, bounds.minY, w, h);

      // Reality-rift crimson & violet grid
      const grid = 44;
      for (let x = bounds.minX; x <= bounds.maxX; x += grid) {
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x, bounds.minY); ctx.lineTo(x, bounds.maxY); ctx.stroke();
      }
      for (let y = bounds.minY; y <= bounds.maxY; y += grid) {
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(bounds.minX, y); ctx.lineTo(bounds.maxX, y); ctx.stroke();
      }

      // Swirling Singularity Vortex in center
      for (let rIdx = 1; rIdx <= 3; rIdx++) {
        const rad = 45 * rIdx + Math.sin(t * 3 + rIdx) * 8;
        ctx.strokeStyle = rIdx % 2 === 0 ? 'rgba(244, 63, 94, 0.28)' : 'rgba(192, 132, 252, 0.28)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = (rIdx % 2 === 0 ? 1 : -1) * t * 35;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    } else {
      // BASIC: Neon Cyber Grid
      borderGlow = '#00f0ff';
      ctx.fillStyle = '#060a17';
      ctx.fillRect(bounds.minX, bounds.minY, w, h);

      const grid = 40;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.lineWidth = 1;
      for (let x = bounds.minX; x <= bounds.maxX; x += grid) {
        ctx.beginPath(); ctx.moveTo(x, bounds.minY); ctx.lineTo(x, bounds.maxY); ctx.stroke();
      }
      for (let y = bounds.minY; y <= bounds.maxY; y += grid) {
        ctx.beginPath(); ctx.moveTo(bounds.minX, y); ctx.lineTo(bounds.maxX, y); ctx.stroke();
      }
      // Animated cyber pulse ring
      const pulseR = 65 + ((t * 35) % 90);
      const pulseAlpha = Math.max(0, 0.22 * (1 - ((t * 35) % 90) / 90));
      ctx.strokeStyle = `rgba(0, 240, 255, ${pulseAlpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, pulseR, 0, Math.PI * 2); ctx.stroke();

      // Floating cyber data motes
      ctx.fillStyle = 'rgba(0, 240, 255, 0.22)';
      for (let i = 0; i < 10; i++) {
        const mx = bounds.minX + ((i * 89 + Math.floor(t * 22)) % (w - 20)) + 10;
        const my = bounds.minY + ((i * 61 + Math.floor(Math.sin(t + i) * 15)) % (h - 20)) + 10;
        ctx.fillRect(mx, my, 3, 3);
      }
    }

    ctx.restore();
    return borderGlow;
  }

  render(gameState, bounds) {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const isShaking = this.shakeDuration > 0;
    if (isShaking) {
      ctx.save();
      const ox = (Math.random() - 0.5) * this.shakeAmount;
      const oy = (Math.random() - 0.5) * this.shakeAmount;
      ctx.translate(ox, oy);
    }

    // 1. Draw Outer Frame & World-Themed Arena Floor
    ctx.fillStyle = '#050508';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const borderGlow = this.renderArenaTheme(gameState, bounds);

    // CRT Scanline pattern
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    for (let y = 0; y < canvas.height; y += 4) {
      ctx.fillRect(0, y, canvas.width, 2);
    }

    // 2. Arena Outer Glowing Border
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.shadowColor = borderGlow;
    ctx.shadowBlur = 14;
    ctx.strokeRect(bounds.minX, bounds.minY, bounds.maxX - bounds.minX, bounds.maxY - bounds.minY);
    ctx.shadowBlur = 0;

    // 3. Central OOO TOURNAMENT Watermark
    ctx.save();
    ctx.font = '900 36px "Courier New", monospace, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.075)';
    ctx.fillText('OOO', canvas.width / 2, canvas.height / 2 - 15);
    ctx.font = '900 24px "Courier New", monospace, sans-serif';
    ctx.fillText('TOURNAMENT', canvas.width / 2, canvas.height / 2 + 20);
    ctx.restore();

    // 4. Water Level Overlay (Water Element) with Animated Sine-Wave Crest & Bubbles
    if (gameState.waterLevel > 0) {
      const t = gameState.time || 0;
      const waterHeight = (bounds.maxY - bounds.minY) * (gameState.waterLevel / 100);
      const surfaceY = bounds.maxY - waterHeight;

      ctx.save();
      const waterGrad = ctx.createLinearGradient(0, surfaceY, 0, bounds.maxY);
      waterGrad.addColorStop(0, 'rgba(14, 165, 233, 0.32)');
      waterGrad.addColorStop(1, 'rgba(2, 132, 199, 0.45)');
      ctx.fillStyle = waterGrad;

      ctx.beginPath();
      ctx.moveTo(bounds.minX, bounds.maxY);
      for (let x = bounds.minX; x <= bounds.maxX; x += 16) {
        const wy = surfaceY + Math.sin(x * 0.035 + t * 4.5) * 3.5;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(bounds.maxX, bounds.maxY);
      ctx.closePath();
      ctx.fill();

      // Glowing wave crest line
      ctx.strokeStyle = '#38bdf8';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 8;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = bounds.minX; x <= bounds.maxX; x += 16) {
        const wy = surfaceY + Math.sin(x * 0.035 + t * 4.5) * 3.5;
        if (x === bounds.minX) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();

      // Rising underwater bubbles
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 8; i++) {
        const bx = bounds.minX + 35 + ((i * 93) % (bounds.maxX - bounds.minX - 70)) + Math.sin(t * 3 + i) * 5;
        const by = bounds.maxY - ((t * 35 + i * 31) % Math.max(12, waterHeight - 6));
        if (by > surfaceY + 4) {
          ctx.beginPath();
          ctx.arc(bx, by, 2.5 + (i % 2), 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 5. Fire Floor Tiles (Flint & Steel / Moon Bean) with Flickering Multi-Layer Flames
    if (gameState.fireTiles) {
      const now = performance.now() * 0.008;
      gameState.fireTiles.forEach((tile, idx) => {
        ctx.save();
        const pulse = Math.sin(now * 2 + idx) * 2.5;
        const grad = ctx.createRadialGradient(tile.x, tile.y, 2, tile.x, tile.y, tile.radius + pulse);
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
        grad.addColorStop(0.5, 'rgba(249, 115, 22, 0.55)');
        grad.addColorStop(1, 'rgba(220, 38, 38, 0.15)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(tile.x, tile.y, tile.radius + pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ff6600';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });
    }

    // 5b. Arena Hazards (Ice Zones, Lava Vents, Cyber Bumpers) & Supply Crates
    this.renderHazards(gameState);

    // 6. Arena Objects & Spawns (Baseballs, Footballs, Landmines, Crops, Builder Blocks)
    this.renderObjects(gameState);

    // 6b. Ground effects: lingering clouds, incoming slams / suns, shockwave rings
    this.renderGroundEffects(gameState);

    // 7. Projectiles
    this.renderProjectiles(gameState);

    // 7b. Lightning beams (Pikachu-free zaps: Reed, Asriel, Rayquaza...)
    this.renderBeams(gameState);

    // 8. Players & Minions
    if (gameState.players) {
      gameState.players.forEach(p => {
        if (p.isAlive) this.renderPlayer(p);
      });
    }

    if (gameState.minions) {
      gameState.minions.forEach(m => {
        if (m.isAlive) this.renderPlayer(m);
      });
    }

    // 9. Particles & Directional Hit Sparks
    this.particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      if (p.isSpark) {
        ctx.strokeStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 10. Pop-In Animated Damage & Callout Floating Text
    this.floatingTexts.forEach(ft => {
      ctx.save();
      const maxL = ft.maxLife || 1.0;
      const ratio = Math.max(0, ft.life / maxL);
      const age = 1 - ratio;
      // Pop-in scale (1.42x -> 1.0x over first 18% of lifetime)
      const scale = age < 0.18 ? (1.42 - (age / 0.18) * 0.42) : 1.0;

      ctx.globalAlpha = Math.min(1, ratio * 1.25);
      ctx.translate(ft.x, ft.y);
      ctx.scale(scale, scale);
      ctx.font = '900 16px "Courier New", monospace, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = ft.color;
      ctx.shadowBlur = 8;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3.5;
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    });

    // 10b. Low-HP / Heavy Impact Crimson Edge Vignette for Player 1
    const p1 = (gameState.players || []).find(p => p.isPlayer1 && p.isAlive);
    if (p1 && !gameState.entityDeathCutscene) {
      const hpRatio = p1.hp / Math.max(1, p1.maxHp);
      const isLowHp = hpRatio <= 0.3;
      const isFlashing = (p1.hitFlash || 0) > 0;
      if (isLowHp || isFlashing) {
        ctx.save();
        const pulseAlpha = isFlashing
          ? Math.min(0.32, p1.hitFlash * 2.2)
          : (0.12 + 0.08 * Math.sin((gameState.time || 0) * 6.5));
        const vig = ctx.createRadialGradient(
          canvas.width / 2, canvas.height / 2, canvas.height * 0.28,
          canvas.width / 2, canvas.height / 2, canvas.width * 0.65
        );
        vig.addColorStop(0, 'rgba(220, 38, 38, 0)');
        vig.addColorStop(1, `rgba(220, 38, 38, ${pulseAlpha})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
    }

    // 11. Boss Health Bar, Active Buffs & Mode Status HUD
    this.renderBossHealthBar(gameState);
    this.renderModeStatusHud(gameState, bounds);

    // 12. Arcade Intro ("READY... FIGHT!"), KO ("KNOCKOUT!"), & Entity Cutscene
    this.renderMatchBanner(gameState);
    this.renderEasterEggBanner(gameState);
    if (gameState.entityDeathCutscene) {
      this.renderEntityCutscene(gameState);
    }

    if (isShaking) {
      ctx.restore();
    }
  }

  renderHazards(gameState) {
    const { ctx } = this;
    const now = performance.now() * 0.003;

    if (gameState.hazards && gameState.hazards.length) {
      gameState.hazards.forEach(h => {
        ctx.save();
        if (h.type === 'ice_zone') {
          const grad = ctx.createRadialGradient(h.x, h.y, 6, h.x, h.y, h.r);
          grad.addColorStop(0, 'rgba(186, 230, 253, 0.35)');
          grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.18)');
          grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = 'rgba(125, 211, 252, 0.5)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r - 3, now * 0.3, now * 0.3 + Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (h.type === 'lava') {
          const pulse = Math.sin(h.pulse || now * 2) * 3;
          if (h.active) {
            const grad = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.r + 6);
            grad.addColorStop(0, '#fef08a');
            grad.addColorStop(0.45, '#f97316');
            grad.addColorStop(0.85, '#dc2626');
            grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
            ctx.fillStyle = grad;
            ctx.shadowColor = '#ff4400';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.r + pulse, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 2.5;
            ctx.stroke();
          } else {
            ctx.fillStyle = 'rgba(127, 29, 29, 0.45)';
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = h.timer < 0.8 ? '#f97316' : 'rgba(239, 68, 68, 0.5)';
            ctx.lineWidth = h.timer < 0.8 ? 3 : 2;
            ctx.setLineDash([5, 5]);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        } else if (h.type === 'bumper') {
          const r = h.r + (h.flash > 0 ? h.flash * 18 : 0);
          const col = h.color || '#00f0ff';
          ctx.shadowColor = col;
          ctx.shadowBlur = h.flash > 0 ? 24 : 12;
          ctx.fillStyle = h.flash > 0 ? '#ffffff' : (h.noteBlock ? '#fef3c7' : '#0f172a');
          ctx.strokeStyle = col;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (h.noteBlock) {
            ctx.shadowBlur = 0;
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#d97706';
            ctx.fillText('🎵', h.x, h.y + 1);
          } else {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(h.x, h.y, r * 0.42, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (h.type === 'tesla_pylon') {
          const x1 = h.x1 ?? h.x;
          const y1 = h.y1 ?? h.y;
          const x2 = h.x2 ?? h.partnerX ?? h.x;
          const y2 = h.y2 ?? h.partnerY ?? h.y;
          const rNode = h.r || 16;

          // Warning / charging arc between pylons
          if (h.active || h.timer > 3.4) {
            ctx.strokeStyle = '#00f0ff';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 18;
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            const steps = 6;
            for (let s = 1; s < steps; s++) {
              const t = s / steps;
              const lx = x1 + (x2 - x1) * t + Math.sin(now * 25 + s * 3) * 9;
              const ly = y1 + (y2 - y1) * t + Math.cos(now * 25 + s * 2) * 5;
              ctx.lineTo(lx, ly);
            }
            ctx.lineTo(x2, y2);
            ctx.stroke();
          } else if (h.timer < 1.1) {
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
            ctx.lineWidth = 2.5;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // Draw both Tesla Pylon nodes
          [[x1, y1], [x2, y2]].forEach(([px, py]) => {
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = h.timer < 1.1 ? '#fde047' : '#38bdf8';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = h.timer < 1.1 ? 16 : 8;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(px, py, rNode, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('⚡', px, py + 1);
          });
        } else if (h.type === 'redstone_tnt') {
          const warn = (h.tntFuse && h.tntFuse > 0) || h.timer < 0.9;
          ctx.fillStyle = warn ? '#7f1d1d' : '#334155';
          ctx.strokeStyle = warn ? '#fde047' : '#ef4444';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = warn ? 14 : 6;
          ctx.lineWidth = 2.5;
          const sz = (h.r || 22) * 1.5;
          ctx.fillRect(h.x - sz / 2, h.y - sz / 2, sz, sz);
          ctx.strokeRect(h.x - sz / 2, h.y - sz / 2, sz, sz);
          ctx.shadowBlur = 0;
          ctx.font = 'bold 10px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#ffffff';
          ctx.fillText('🧨DISP', h.x, h.y);

          // Render active lit TNT block & blast radius warning
          if (h.tntFuse && h.tntFuse > 0) {
            const tx = h.tntX ?? h.x;
            const ty = h.tntY ?? h.y;
            const flash = Math.floor(now * 6) % 2 === 0;
            ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
            ctx.strokeStyle = flash ? '#fde047' : '#ef4444';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.arc(tx, ty, 90, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.setLineDash([]);

            const tSz = 24;
            ctx.fillStyle = flash ? '#ffffff' : '#dc2626';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.fillRect(tx - tSz / 2, ty - tSz / 2, tSz, tSz);
            ctx.strokeRect(tx - tSz / 2, ty - tSz / 2, tSz, tSz);
            ctx.fillStyle = flash ? '#dc2626' : '#ffffff';
            ctx.font = 'bold 9px "Courier New", monospace';
            ctx.fillText('TNT', tx, ty + 1);
          }
        } else if (h.type === 'sun_bloom') {
          const isPulse = !!h.active;
          const grad = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.r);
          grad.addColorStop(0, isPulse ? 'rgba(254, 240, 138, 0.58)' : 'rgba(254, 240, 138, 0.28)');
          grad.addColorStop(0.65, isPulse ? 'rgba(250, 204, 21, 0.26)' : 'rgba(250, 204, 21, 0.12)');
          grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = isPulse ? '#fde047' : 'rgba(250, 204, 21, 0.55)';
          ctx.lineWidth = isPulse ? 2.5 : 1.8;
          ctx.setLineDash([8, 5]);
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r - 2, -now * 0.6, -now * 0.6 + Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '20px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🌻', h.x, h.y);
        } else if (h.type === 'soul_laser') {
          const isCyan = (h.laserColor || h.mode || '').toString().toUpperCase() === 'CYAN';
          const col = isCyan ? '#38bdf8' : '#f97316';
          const y = h.yPos ?? h.y ?? 300;
          const x1 = h.x1 ?? 30;
          const x2 = h.x2 ?? 770;
          if (h.state === 'warn' || h.active) {
            ctx.strokeStyle = col;
            ctx.shadowColor = col;
            ctx.shadowBlur = 14;
            ctx.lineWidth = 3;
            ctx.setLineDash([10, 6]);
            ctx.beginPath();
            ctx.moveTo(x1, y);
            ctx.lineTo(x2, y);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.shadowBlur = 0;
            ctx.font = 'bold 11px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = col;
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 3;
            const label = isCyan ? '💙 CYAN LASER INCOMING: STAND STILL!' : '🧡 ORANGE LASER INCOMING: KEEP MOVING!';
            ctx.strokeText(label, (x1 + x2) / 2, y - 10);
            ctx.fillText(label, (x1 + x2) / 2, y - 10);
          }
        } else if (h.type === 'stadium_vortex') {
          const isIce = (h.mode || h.elementMode) === 'ice';
          const col = isIce ? '#7dd3fc' : '#0284c7';
          const grad = ctx.createRadialGradient(h.x, h.y, 8, h.x, h.y, h.r);
          grad.addColorStop(0, isIce ? 'rgba(186, 230, 253, 0.36)' : 'rgba(14, 165, 233, 0.34)');
          grad.addColorStop(0.75, isIce ? 'rgba(56, 189, 248, 0.14)' : 'rgba(2, 132, 199, 0.16)');
          grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 6]);
          ctx.lineDashOffset = (isIce ? 1 : -2.5) * now * 14;
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r * 0.75, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isIce ? '❄️' : '🌊', h.x, h.y);
        } else if (h.type === 'thwomp_trap') {
          if (h.state === 'shadow' || h.state === 'warn') {
            const prog = h.shadowT ? Math.max(0, 1 - h.shadowT / 1.15) : 0.5;
            ctx.fillStyle = `rgba(239, 68, 68, ${0.18 + prog * 0.25})`;
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2.5;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.font = 'bold 13px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#fde047';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 3;
            ctx.strokeText('🗿 THWOMP!', h.x, h.y);
            ctx.fillText('🗿 THWOMP!', h.x, h.y);
          } else {
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 6]);
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.r * 0.65, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        } else if (h.type === 'dark_fountain') {
          const grad = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.r * 1.4);
          grad.addColorStop(0, '#c084fc');
          grad.addColorStop(0.5, '#6b21a8');
          grad.addColorStop(1, 'rgba(88, 28, 135, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r * 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (h.type === 'singularity_well') {
          const grad = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.r);
          grad.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
          grad.addColorStop(0.35, 'rgba(168, 85, 247, 0.35)');
          grad.addColorStop(0.75, 'rgba(244, 63, 94, 0.14)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 6]);
          ctx.lineDashOffset = -now * 24;
          ctx.beginPath();
          ctx.arc(h.x, h.y, 26, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      });
    }

    // Render Arena Supply Crates (Power-Ups)
    if (gameState.powerups && gameState.powerups.length) {
      gameState.powerups.forEach(pw => {
        ctx.save();
        const bob = Math.sin(pw.bob || now * 2) * 3.5;
        const py = pw.y + bob;

        // Rotating outer tech ring
        ctx.strokeStyle = pw.color || '#22c55e';
        ctx.shadowColor = pw.color || '#22c55e';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.lineDashOffset = -now * 16;
        ctx.beginPath();
        ctx.arc(pw.x, py, pw.r + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Inner beacon core
        ctx.lineWidth = 2.5;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.beginPath();
        ctx.arc(pw.x, py, pw.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Icon / Sprite
        ctx.shadowBlur = 0;
        if (pw.sprite && hasSprite(pw.sprite)) {
          drawSprite(ctx, pw.sprite, pw.x, py, pw.r * 2.2, 0);
        } else {
          ctx.font = '18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(pw.icon || '📦', pw.x, py + 1);
        }

        // Mini label below crate
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.fillStyle = pw.color || '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2.5;
        ctx.strokeText(pw.label || 'CRATE', pw.x, py + pw.r + 11);
        ctx.fillText(pw.label || 'CRATE', pw.x, py + pw.r + 11);
        ctx.restore();
      });
    }
  }

  renderModeStatusHud(gameState, bounds) {
    if (gameState.entityDeathCutscene) return;
    const { ctx, canvas } = this;
    if (gameState.mode === 'ENDLESS') {
      ctx.save();
      const hasBoss = (gameState.players || []).some(p => p.isBoss && p.isAlive);
      const y = hasBoss ? 58 : 22;
      ctx.font = '900 13px "Courier New", monospace, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      const txt = `🔥 ENDLESS SURVIVAL — WAVE ${gameState.endlessWave || 1} (CLEARED: ${gameState.endlessWavesCleared || 0} | +${(gameState.endlessWavesCleared || 0) * 50} 🪙) 🔥`;
      ctx.strokeText(txt, canvas.width / 2, y);
      ctx.fillText(txt, canvas.width / 2, y);
      ctx.restore();
    } else if (gameState.mode === 'BOSS_RUSH' && gameState.bossRushQueue) {
      ctx.save();
      ctx.font = '900 12px "Courier New", monospace, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      const stageNum = (gameState.bossRushIndex || 0) + 1;
      const total = gameState.bossRushQueue.length;
      const txt = `💀 BOSS RUSH GAUNTLET: STAGE ${stageNum} / ${total} 💀`;
      ctx.strokeText(txt, canvas.width / 2, 58);
      ctx.fillText(txt, canvas.width / 2, 58);
      ctx.restore();
    } else if (gameState.mode === 'SANDBOX') {
      ctx.save();
      ctx.font = '900 12px "Courier New", monospace, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#4ade80';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      const txt = `🎯 SANDBOX DOJO — INFINITE TRAINING DUMMY | PRESS [Q] FOR OVERDRIVE BURST 🎯`;
      ctx.strokeText(txt, canvas.width / 2, 22);
      ctx.fillText(txt, canvas.width / 2, 22);
      ctx.restore();
    }

    // Bottom Tactical Status Bar: Active P1 Buffs & Match Mutators
    const p1 = (gameState.players || []).find(p => p.isPlayer1 && !p.isCoopP2 && !p.isCoopPartner && p.isAlive);
    const pills = [];
    if (p1) {
      const ultPct = Math.floor(p1.ultMeter || 0);
      if (ultPct >= 100) {
        pills.push({ text: '💥 OVERDRIVE READY [Q]!', color: '#fde047' });
      } else if (ultPct > 0) {
        pills.push({ text: `⚡ ULT ${ultPct}%`, color: '#a855f7' });
      }
      if (p1.isAwakened) {
        const nextReady = ((p1.awakenedCount || 0) % 2 === 1);
        pills.push({ text: nextReady ? '🌟 SURGE READY!' : '🌟 AWAKENED', color: '#fde047' });
      }
      const p2Coop = (gameState.players || []).find(p => p.isCoopP2 && p.isAlive);
      if (p2Coop && Math.floor(p2Coop.ultMeter || 0) >= 100) {
        pills.push({ text: '💥 P2 OVERDRIVE [/]!', color: '#38bdf8' });
      }
      if ((p1.overdriveTimer || 0) > 0) {
        pills.push({ text: `🔥 OVERDRIVE ${p1.overdriveTimer.toFixed(1)}s`, color: '#f97316' });
      }
      if ((p1.shieldHp || 0) > 0) {
        pills.push({ text: `🛡️ SHIELD ${Math.ceil(p1.shieldHp)} HP`, color: '#38bdf8' });
      }
      if (p1.pf && p1.pf.active > 0) {
        pills.push({ text: `🌱 PLANT FOOD ${p1.pf.active.toFixed(1)}s`, color: '#4ade80' });
      }
    }
    if (gameState.mutators) {
      if (gameState.mutators.turbo) pills.push({ text: '⚡ TURBO 2.5x', color: '#facc15' });
      if (gameState.mutators.pinball) pills.push({ text: '🎱 PINBALL', color: '#00f0ff' });
      if (gameState.mutators.lava_floor) pills.push({ text: '🌋 LAVA FLOOR', color: '#ef4444' });
    }
    if (gameState.activeMatchupEasterEgg && gameState.activeMatchupEasterEgg.combatEffect) {
      pills.push({
        text: `⚔️ RIVALRY: ${gameState.activeMatchupEasterEgg.combatEffect.name}`,
        color: gameState.activeMatchupEasterEgg.color || '#fde047'
      });
    }

    if (pills.length > 0 && bounds) {
      ctx.save();
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.textBaseline = 'middle';
      let curX = bounds.minX + 10;
      const barY = bounds.maxY - 14;
      pills.forEach(pill => {
        const tw = ctx.measureText(pill.text).width + 12;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        ctx.strokeStyle = pill.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(curX, barY - 9, tw, 18, 4);
        else ctx.rect(curX, barY - 9, tw, 18);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pill.color;
        ctx.textAlign = 'left';
        ctx.fillText(pill.text, curX + 6, barY + 1);
        curX += tw + 6;
      });
      ctx.restore();
    }
  }

  renderEntityCutscene(gameState) {
    const c = gameState.entityDeathCutscene;
    if (!c) return;
    const { ctx, canvas } = this;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    ctx.save();

    if (c.t < 2.2) {
      // Phase 1: Destabilizing Entity Body with Fracturing Energy Rays
      const prog = c.t / 2.2;
      const jx = c.x + (Math.random() - 0.5) * (10 + prog * 26);
      const jy = c.y + (Math.random() - 0.5) * (10 + prog * 26);
      const rad = c.radius * (1 + prog * 0.45 + Math.sin(c.t * 35) * 0.12);

      // Radiant light beams piercing out of the cracking core
      const rayCount = 8 + Math.floor(prog * 10);
      for (let i = 0; i < rayCount; i++) {
        const ang = (i / rayCount) * Math.PI * 2 + c.t * 3.5;
        const rayLen = rad * (1.8 + prog * 3.5);
        ctx.strokeStyle = i % 2 === 0 ? `rgba(255, 255, 255, ${0.4 + prog * 0.5})` : `rgba(244, 63, 94, ${0.5 + prog * 0.5})`;
        ctx.lineWidth = 3 + prog * 5;
        ctx.beginPath();
        ctx.moveTo(jx, jy);
        ctx.lineTo(jx + Math.cos(ang) * rayLen, jy + Math.sin(ang) * rayLen);
        ctx.stroke();
      }

      // Overheating core sphere
      const coreGrad = ctx.createRadialGradient(jx, jy, 2, jx, jy, rad * 1.4);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.45, '#fde047');
      coreGrad.addColorStop(0.8, '#f43f5e');
      coreGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(jx, jy, rad * 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(jx, jy, rad, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Phase 2 & 3: Blinding Supernova Flash & Expanding Void Wave
      const postT = c.t - 2.2;
      if (postT < 1.1) {
        const flashAlpha = Math.max(0, 0.92 * (1 - postT / 1.1));
        ctx.fillStyle = `rgba(255, 250, 235, ${flashAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }

    // Cinematic Letterbox Bars (top & bottom)
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.fillRect(0, 0, canvas.width, 64);
    ctx.fillRect(0, canvas.height - 72, canvas.width, 72);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 64); ctx.lineTo(canvas.width, 64);
    ctx.moveTo(0, canvas.height - 72); ctx.lineTo(canvas.width, canvas.height - 72);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (c.t < 2.2) {
      ctx.font = '900 20px "Courier New", monospace, sans-serif';
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 14;
      ctx.fillText('⚠️ CRITICAL SINGULARITY COLLAPSE — THE ENTITY IS DESTABILIZING! ⚠️', cx, 32);
      ctx.font = 'bold 15px "Courier New", monospace, sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText('0 / 10,000 HP — CORE IMPLOSION IMMINENT...', cx, canvas.height - 36);
    } else {
      const pulse = 1 + Math.sin(c.t * 14) * 0.04;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(5, 5, 15, 0.72)';
      ctx.fillRect(-canvas.width / 2, -58, canvas.width, 116);
      ctx.font = '900 34px "Courier New", monospace, sans-serif';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 24;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 7;
      ctx.strokeText('💥 THE ENTITY OBLITERATED! 💥', 0, -14);
      ctx.fillStyle = '#fde047';
      ctx.fillText('💥 THE ENTITY OBLITERATED! 💥', 0, -14);

      ctx.font = '900 22px "Courier New", monospace, sans-serif';
      ctx.shadowColor = '#22c55e';
      ctx.shadowBlur = 16;
      ctx.strokeText('🪙 +15,000 COINS GRAND REWARD! 🪙', 0, 26);
      ctx.fillStyle = '#4ade80';
      ctx.fillText('🪙 +15,000 COINS GRAND REWARD! 🪙', 0, 26);
      ctx.restore();
    }

    ctx.restore();
  }

  renderMatchBanner(gameState) {
    const { ctx, canvas } = this;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    if (gameState.introTimer > 0) {
      ctx.save();
      const isFight = gameState.introTimer <= 0.45;
      const label = isFight ? 'FIGHT! ⚔️' : 'READY...';
      const color = isFight ? '#22c55e' : '#00f0ff';
      const scale = isFight ? 1.15 + (0.45 - gameState.introTimer) * 0.4 : 1.0;

      ctx.fillStyle = 'rgba(5, 5, 12, 0.35)';
      ctx.fillRect(0, cy - 54, canvas.width, 108);

      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      ctx.font = '900 48px "Courier New", monospace, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = color;
      ctx.shadowBlur = 22;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 7;
      ctx.strokeText(label, 0, 0);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, 0, 0);
      ctx.restore();
    } else if (gameState.koTimer > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(220, 38, 38, 0.22)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = 'rgba(5, 5, 12, 0.65)';
      ctx.fillRect(0, cy - 64, canvas.width, 128);

      const scale = 1.08 + Math.sin(gameState.koTimer * 18) * 0.06;
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      ctx.font = '900 54px "Courier New", monospace, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 28;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 8;
      ctx.strokeText('💥 KNOCKOUT! 💥', 0, 0);
      ctx.fillStyle = '#fde047';
      ctx.fillText('💥 KNOCKOUT! 💥', 0, 0);
      ctx.restore();
    }
  }

  renderEasterEggBanner(gameState) {
    const ee = gameState.activeMatchupEasterEgg;
    const timer = gameState.easterEggBannerTimer;
    if (!ee || !timer || timer <= 0) return;

    const { ctx, canvas } = this;
    const alpha = Math.min(1, Math.min(timer * 2.5, (4.5 - timer) * 4));
    if (alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    const bannerW = Math.min(720, canvas.width - 32);
    const bannerH = 90;
    const bx = (canvas.width - bannerW) / 2;
    const by = 14;

    // Outer glow & container
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.strokeStyle = ee.color || '#fde047';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = ee.color || '#fde047';
    ctx.shadowBlur = 16;

    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, bannerW, bannerH, 10);
    else ctx.rect(bx, by, bannerW, bannerH);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Header Title
    ctx.font = '900 11px "Courier New", monospace, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = ee.color || '#fde047';
    ctx.fillText(ee.title, canvas.width / 2, by + 8);

    // Center divider between dialogue
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, by + 25);
    ctx.lineTo(canvas.width / 2, by + 57);
    ctx.stroke();

    // P1 Speech (Left)
    ctx.textAlign = 'left';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = '#4ade80';
    ctx.fillText('P1:', bx + 14, by + 30);
    ctx.font = 'italic 10px sans-serif';
    ctx.fillStyle = '#f1f5f9';
    const p1Quote = ee.p1Quote || '...';
    ctx.fillText(p1Quote.length > 50 ? p1Quote.slice(0, 48) + '…' : p1Quote, bx + 36, by + 30);

    // P2 Speech (Right)
    ctx.textAlign = 'left';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('P2:', canvas.width / 2 + 12, by + 30);
    ctx.font = 'italic 10px sans-serif';
    ctx.fillStyle = '#f1f5f9';
    const p2Quote = ee.p2Quote || '...';
    ctx.fillText(p2Quote.length > 50 ? p2Quote.slice(0, 48) + '…' : p2Quote, canvas.width / 2 + 34, by + 30);

    // Footer Combat Modifier Badge
    const eff = ee.combatEffect;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx + 10, by + 60, bannerW - 20, 22, 6);
    else ctx.rect(bx + 10, by + 60, bannerW - 20, 22);
    ctx.fill();

    ctx.font = 'bold 9.5px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ee.color || '#fde047';
    const effText = eff ? `⚔️ COMBAT EFFECT: ${eff.name} — ${eff.desc}` : '★ RIVALRY EASTER EGG UNLOCKED! ★';
    ctx.fillText(effText.length > 96 ? effText.slice(0, 94) + '…' : effText, canvas.width / 2, by + 71);

    ctx.restore();
  }

  renderBossHealthBar(gameState) {
    if (gameState.entityDeathCutscene) return;
    const boss = (gameState.players || []).find(p => p.isBoss && p.isAlive);
    if (!boss) return;

    const { ctx } = this;
    const canvasWidth = this.canvas.width;
    const barWidth = Math.min(480, canvasWidth - 100);
    const barHeight = 20;
    const barX = (canvasWidth - barWidth) / 2;
    const barY = 26;

    const isEntity = boss.id === 'the_entity';
    const hpPct = Math.max(0, Math.min(1, boss.hp / (boss.maxHp || 100)));
    const title = isEntity
      ? `👁️ FINAL BOSS: THE ENTITY (DEFEAT FOR 15,000 COINS!) 👁️`
      : `👑 ${(boss.bossTitle || `WORLD BOSS: ${boss.name}`).toUpperCase()} 👑`;

    ctx.save();

    // 1. Title Banner above bar
    ctx.font = '900 13px "Courier New", monospace, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.shadowColor = isEntity ? '#f43f5e' : '#f59e0b';
    ctx.shadowBlur = 10;
    ctx.fillStyle = isEntity ? '#f43f5e' : '#fde047';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.strokeText(title, canvasWidth / 2, barY - 4);
    ctx.fillText(title, canvasWidth / 2, barY - 4);
    ctx.shadowBlur = 0;

    // 2. Bar Outer Frame & Glow
    ctx.shadowColor = isEntity ? 'rgba(244, 63, 94, 0.8)' : 'rgba(239, 68, 68, 0.6)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = isEntity ? '#f43f5e' : '#f59e0b';
    ctx.lineWidth = 3;

    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4, 6);
    } else {
      ctx.rect(barX - 2, barY - 2, barWidth + 4, barHeight + 4);
    }
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 3. Inner Health Fill
    if (hpPct > 0) {
      const grad = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
      if (isEntity) {
        grad.addColorStop(0, '#be123c');   // rose
        grad.addColorStop(0.5, '#7e22ce'); // cosmic purple
        grad.addColorStop(1, '#f43f5e');   // neon crimson
      } else {
        grad.addColorStop(0, '#dc2626');   // deep red
        grad.addColorStop(0.5, '#ef4444'); // crimson
        grad.addColorStop(1, '#f59e0b');   // gold
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(barX, barY, barWidth * hpPct, barHeight, 4);
      } else {
        ctx.rect(barX, barY, barWidth * hpPct, barHeight);
      }
      ctx.fill();

      // Subtle top highlight shine
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(barX + 2, barY + 2, Math.max(0, (barWidth * hpPct) - 4), barHeight * 0.35);
    }

    // 4. HP Text in Center of Bar
    ctx.font = 'bold 12px "Courier New", monospace, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    const hpText = `${Math.ceil(boss.hp).toLocaleString()} / ${(boss.maxHp || 100).toLocaleString()} HP (${Math.round(hpPct * 100)}%)`;
    ctx.strokeText(hpText, canvasWidth / 2, barY + barHeight / 2 + 1);
    ctx.fillText(hpText, canvasWidth / 2, barY + barHeight / 2 + 1);

    ctx.restore();
  }

  renderGroundEffects(gameState) {
    const { ctx } = this;

    (gameState.clouds || []).forEach(c => {
      ctx.save();
      ctx.globalAlpha = 0.25 + 0.15 * Math.sin(gameState.time * 6);
      ctx.fillStyle = c.color;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Slams: a warning circle plus a falling glowing sun / star (or vertical lightning telegraph)
    (gameState.slams || []).forEach(s => {
      const prog = Math.min(1, s.t / s.delay);
      ctx.save();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.5 + 0.4 * prog;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.12 + 0.28 * prog;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();

      if (s.isLightningBolt) {
        // Undertale-style vertical lightning warning line + flashing [!] indicator
        const flash = Math.floor(s.t * 16) % 2 === 0;
        const topY = (gameState.bounds && gameState.bounds.minY) || 20;
        ctx.strokeStyle = flash ? '#ffffff' : (s.color || '#fef08a');
        ctx.lineWidth = 2 + prog * 2.5;
        ctx.globalAlpha = 0.45 + 0.5 * prog;
        ctx.setLineDash([10, 6]);
        ctx.beginPath();
        ctx.moveTo(s.x, topY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.globalAlpha = 0.85 + 0.15 * prog;
        ctx.font = '900 16px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = flash ? '#ef4444' : '#fef08a';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeText('!', s.x, s.y);
        ctx.fillText('!', s.x, s.y);
      } else {
        // Falling star/sun meteor
        const sr = 8 + prog * Math.min(26, s.r * 0.5);
        const sy = s.y - (1 - prog) * 120;
        const g = ctx.createRadialGradient(s.x, sy, 1, s.x, sy, sr);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.35, s.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 1;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 18;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(s.x, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });

    (gameState.rings || []).forEach(r => {
      const t = 1 - r.life / r.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 5;
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r + (r.max - r.r) * t, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });
  }

  renderBeams(gameState) {
    const { ctx } = this;
    (gameState.beams || []).forEach(b => {
      const len = Math.hypot(b.x2 - b.x1, b.y2 - b.y1) || 1;
      const nx = -(b.y2 - b.y1) / len;
      const ny = (b.x2 - b.x1) / len;
      const segs = b.straight ? 2 : Math.max(4, Math.round(len / 22));
      const pts = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const j = (b.straight || i === 0 || i === segs) ? 0 : (Math.random() - 0.5) * 22;
        pts.push([b.x1 + (b.x2 - b.x1) * t + nx * j, b.y1 + (b.y2 - b.y1) * t + ny * j]);
      }
      const draw = (color, width) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.stroke();
      };
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.life / 0.15);
      ctx.shadowColor = b.color;
      ctx.shadowBlur = b.straight ? 26 : 16;
      draw(b.color, (b.width || 4) + (b.straight ? 6 : 4));
      ctx.shadowBlur = 0;
      draw('#ffffff', Math.max(2, (b.width || 4) - 2));

      // Endpoint impact flare
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(b.x2, b.y2, (b.width || 4) + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  renderPlayer(p) {
    const { ctx } = this;
    ctx.save();

    // Creeper fuse: flashing red/white ring showing the blast radius, plus a white flash
    if (p.creeperFuse > 0) {
      const flash = Math.floor(p.creeperFuse * 10) % 2 === 0;
      const blast = (p.def.attack && p.def.attack.radius) || 120;
      ctx.save();
      ctx.fillStyle = flash ? 'rgba(239,68,68,0.28)' : 'rgba(255,255,255,0.28)';
      ctx.strokeStyle = flash ? '#ef4444' : '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(p.x, p.y, blast, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Smooth Multi-Point Ribbon Trail & Dash Afterimages
    if (p.trail && p.trail.length > 1) {
      const speed = Math.hypot(p.vx || 0, p.vy || 0);
      const isGhosting = !!(p.dash || p.nitroTimer > 0 || (p.overdriveTimer || 0) > 0 || p.isAwakened);
      const cosmeticTrail = p.trailStyle ? getTrailById(p.trailStyle) : null;
      if (speed > 45 || isGhosting) {
        const hasAscendedBoost = p.isAwakened || (p.powerBoost && (p.powerBoost.damageBoost || 0) >= 25);
        const trailCol = (p.overdriveTimer || 0) > 0
          ? '#f97316'
          : (hasAscendedBoost ? '#fde047' : (p.ballColor || p.color || '#3b82f6'));

        for (let i = 0; i < p.trail.length - 1; i++) {
          const pt = p.trail[i];
          const frac = (i + 1) / p.trail.length;
          ctx.save();
          let fill = trailCol;
          if (cosmeticTrail) {
            if (cosmeticTrail.color === 'rainbow') {
              fill = `hsl(${(i * 42 + performance.now() * 0.25) % 360}, 95%, 60%)`;
            } else {
              fill = i % 2 === 0 ? cosmeticTrail.color : cosmeticTrail.color2;
            }
          }
          ctx.fillStyle = fill;
          ctx.globalAlpha = (cosmeticTrail ? 0.42 : (isGhosting ? 0.28 : 0.16)) * frac;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, p.radius * (0.42 + (cosmeticTrail ? 0.7 : 0.5) * frac), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Racer Car Mount (Racer rides on top of race_car sprite)
    if (p.def && p.def.visual === 'racer_car') {
      const facing = typeof p.rotation === 'number' ? p.rotation : 0;
      if (hasSprite('race_car')) {
        drawSprite(ctx, 'race_car', p.x, p.y + 4, p.radius * 2.8, facing);
      } else {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(p.x - p.radius * 1.2, p.y - p.radius * 0.6, p.radius * 2.4, p.radius * 1.2);
      }
    }

    // Duplicate Power Boost Radiating Aura & Orbiting Energy Motes
    if (p.powerBoost && p.powerBoost.dupes > 0) {
      const now = performance.now() * 0.004;
      const dmgPct = p.powerBoost.damageBoost || 0;
      const isGolden = dmgPct >= 25;
      const auraColor = isGolden ? '#fde047' : (dmgPct >= 15 ? '#c084fc' : '#38bdf8');

      ctx.save();
      ctx.strokeStyle = auraColor;
      ctx.shadowColor = auraColor;
      ctx.shadowBlur = isGolden ? 18 : 10;
      ctx.lineWidth = isGolden ? 3 : 2;
      ctx.globalAlpha = 0.65 + 0.25 * Math.sin(now * 2.5);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 5 + Math.sin(now * 3) * 1.5, 0, Math.PI * 2);
      ctx.stroke();

      // Orbiting energy motes scaling with boost tier
      const moteCount = Math.min(5, Math.max(2, Math.ceil(dmgPct / 10)));
      const orbitR = p.radius + 9;
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < moteCount; i++) {
        const ang = now * 1.8 + (i * Math.PI * 2) / moteCount;
        const mx = p.x + Math.cos(ang) * orbitR;
        const my = p.y + Math.sin(ang) * orbitR;
        ctx.beginPath();
        ctx.arc(mx, my, isGolden ? 3.2 : 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Awakened Fighter Star Halo (5x+ Duplicates Mastery)
    if (p.isAwakened && !p.isClone) {
      const now = performance.now() * 0.004;
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 5]);
      ctx.lineDashOffset = -now * 24;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 3 Orbiting Golden Stars
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde047';
      for (let i = 0; i < 3; i++) {
        const ang = -now * 1.4 + (i * Math.PI * 2) / 3;
        const sx = p.x + Math.cos(ang) * (p.radius + 14);
        const sy = p.y + Math.sin(ang) * (p.radius + 14);
        ctx.fillText('★', sx, sy);
      }
      ctx.restore();
    }

    // Overdrive Core Aura (2x Atk Speed, +35% Dmg, +10% Dmg Taken)
    if (p.overdriveTimer && p.overdriveTimer > 0) {
      const now = performance.now() * 0.012;
      ctx.save();
      ctx.strokeStyle = '#f97316';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 20;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 8 + Math.sin(now * 2) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Aegis Shield Barrier Ring (Absorbs up to 10 Damage)
    if (p.shieldHp && p.shieldHp > 0) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Farmer Enraged Flame Aura
    if (p.enrage) {
      ctx.strokeStyle = '#ef4444';
      ctx.shadowColor = '#dc2626';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Moon Bean Purple Sun Aura
    if (p.def && p.def.visual === 'moon_aura') {
      ctx.strokeStyle = '#a855f7';
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // The Entity Boss Omniverse Void Aura
    if (p.def && p.def.visual === 'entity_boss') {
      const now = performance.now() * 0.004;
      ctx.save();
      for (let ring = 0; ring < 2; ring++) {
        ctx.strokeStyle = ring === 0 ? '#f43f5e' : '#a855f7';
        ctx.shadowColor = ring === 0 ? '#f43f5e' : '#c084fc';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = (ring === 0 ? -1 : 1) * now * 28;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 7 + ring * 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Boss Phase 2 Enrage Crimson-Gold Aura
    if (p.bossPhase2) {
      const now = performance.now() * 0.006;
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([10, 5]);
      ctx.lineDashOffset = -now * 32;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Chill visual stage outlines (1 = light blue, 2 = deep blue)
    if (p.chillCounters === 1) {
      ctx.strokeStyle = '#93c5fd';
      ctx.shadowColor = '#60a5fa';
      ctx.shadowBlur = 8;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (p.chillCounters >= 2 && !p.isFrozen) {
      ctx.strokeStyle = '#2563eb';
      ctx.shadowColor = '#3b82f6';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Animated Elemental Auras (from equipped or innate elements)
    const elems = p.elements || [];
    if (elems.length > 0) {
      const now = performance.now() * 0.004;
      const auraColorMap = {
        FIRE: '#f97316',
        ICE: '#38bdf8',
        THUNDER: '#facc15',
        POISON: '#22c55e',
        WATER: '#0ea5e9',
        WIND: '#a7f3d0',
        MAGIC: '#d946ef',
        OOZING: '#84cc16',
        PIERCING: '#f43f5e',
        KARMA: '#a855f7',
        VAMPIRISM: '#dc2626'
      };
      const primaryElem = elems[elems.length - 1];
      const auraColor = auraColorMap[primaryElem] || '#38bdf8';

      ctx.save();
      ctx.strokeStyle = auraColor;
      ctx.shadowColor = auraColor;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(now * 2.5);
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -now * 18;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Ball Base Fill
    ctx.fillStyle = p.color || '#3b82f6';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();

    // Inner 3D radial highlight
    const ballGrad = ctx.createRadialGradient(
      p.x - p.radius * 0.3,
      p.y - p.radius * 0.3,
      p.radius * 0.1,
      p.x,
      p.y,
      p.radius
    );
    ballGrad.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
    ballGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
    ballGrad.addColorStop(1, 'rgba(0, 0, 0, 0.32)');
    ctx.fillStyle = ballGrad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();

    // Fighter Body Sprite (e.g. Sticky, Sticky Jr)
    if (p.def && p.def.sprites && p.def.sprites.body && hasSprite(p.def.sprites.body)) {
      const facing = typeof p.rotation === 'number' ? p.rotation : 0;
      drawSprite(ctx, p.def.sprites.body, p.x, p.y, p.radius * 2.1, facing);
    }

    // White Damage Hit-Flash Overlay
    if (p.hitFlash && p.hitFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.9, p.hitFlash * 7.5)})`;
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Animated Crescent Slash Arcs & Kinetic Punch Shock-Cones
    if (p.swing) {
      const s = p.swing;
      const prog = Math.min(1, s.t / Math.max(0.01, s.dur));
      const baseRot = typeof p.rotation === 'number' ? p.rotation : 0;
      const slashCol = p.isAwakened ? '#fde047' : (p.color || (p.isPlayer1 ? '#00ff66' : '#00ccff'));

      ctx.save();
      if (s.kind === 'swing') {
        const arcSpan = s.arc || Math.PI * 0.9;
        const startA = baseRot - arcSpan * 0.5;
        const endA = startA + arcSpan * Math.min(1, prog * 1.25);
        const rOuter = s.range || (p.radius + 36);

        ctx.globalAlpha = Math.max(0, 1 - prog * 0.85);
        ctx.strokeStyle = slashCol;
        ctx.shadowColor = slashCol;
        ctx.shadowBlur = 16;
        ctx.lineWidth = 10 * (1 - prog * 0.4);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(p.x, p.y, rOuter * 0.88, startA, endA, false);
        ctx.stroke();

        // Bright white inner blade edge
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5 * (1 - prog * 0.4);
        ctx.beginPath();
        ctx.arc(p.x, p.y, rOuter * 0.92, startA, endA, false);
        ctx.stroke();
      } else {
        // Kinetic Punch / Bite Shock-Cone
        const reach = p.radius + (12 + Math.sin(prog * Math.PI) * 22);
        const fx = p.x + Math.cos(baseRot) * reach;
        const fy = p.y + Math.sin(baseRot) * reach;
        ctx.globalAlpha = Math.max(0, 1 - prog * 0.8);
        ctx.strokeStyle = '#ffffff';
        ctx.shadowColor = slashCol;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(fx, fy, 12 + prog * 10, baseRot - 0.9, baseRot + 0.9);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Cricket Bat / Whirlwind Spin Vortex Ring
    if (p.spin) {
      ctx.save();
      const spinAng = p.spin.angle || 0;
      const spinR = p.radius + ((p.spin.a && p.spin.a.range) || 52) * 0.8;
      ctx.strokeStyle = '#fde047';
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 5;
      ctx.setLineDash([18, 12]);
      ctx.lineDashOffset = -spinAng * 20;
      ctx.beginPath();
      ctx.arc(p.x, p.y, spinR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Gargantuar Wooden Mallet Weapon
    if (p.def && p.def.visual === 'mallet') {
      const rot = typeof p.rotation === 'number' ? p.rotation : 0;
      if (hasSprite('wooden_mallet')) {
        drawSprite(ctx, 'wooden_mallet', p.x + Math.cos(rot) * (p.radius + 12), p.y + Math.sin(rot) * (p.radius + 12), 48, rot);
      }
    }

    // Held Weapon Sprite (animated during swings / punches / lunges)
    const wKey = p.def && p.def.sprites && p.def.sprites.weapon;
    const weaponShown = wKey && hasSprite(wKey);
    if (weaponShown) {
      let rot = typeof p.rotation === 'number' ? p.rotation : 0;
      let reach = p.radius + 8;
      const s = p.swing;
      if (p.spin) {
        rot = p.spin.angle || rot;
      } else if (s) {
        const prog = Math.min(1, s.t / s.dur);
        if (s.kind === 'swing') rot += (prog - 0.5) * (s.arc || Math.PI);
        else reach += Math.sin(prog * Math.PI) * 14;
      }
      drawSprite(ctx, wKey, p.x + Math.cos(rot) * reach, p.y + Math.sin(rot) * reach, p.radius * 1.8, rot);
    }

    // Ball Outer Outline
    ctx.strokeStyle = p.isNeutral
      ? (p.neutralState === 'peaceful' ? '#facc15' : '#ef4444')
      : (p.isPlayer1 ? '#00ff66' : '#00ccff');
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Burn Flame Corona (DoT: FIRE)
    const isBurning = p.dotEffects && p.dotEffects.some(d => d.key === 'FIRE');
    if (isBurning) {
      ctx.save();
      const now = performance.now() * 0.008;
      const numFlames = 8;
      for (let i = 0; i < numFlames; i++) {
        const ang = (i / numFlames) * Math.PI * 2 + Math.sin(now + i) * 0.25;
        const dist = p.radius + 3 + Math.sin(now * 2 + i * 2) * 5;
        const fx = p.x + Math.cos(ang) * dist;
        const fy = p.y + Math.sin(ang) * dist;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(239, 68, 68, 0.75)' : 'rgba(245, 158, 11, 0.85)';
        ctx.beginPath();
        ctx.arc(fx, fy, 4 + Math.sin(now + i) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Poison Toxic Bubbles (DoT: POISON / KARMA)
    const isPoisoned = p.dotEffects && p.dotEffects.some(d => d.key === 'POISON' || d.key === 'KARMA');
    if (isPoisoned) {
      ctx.save();
      const now = performance.now() * 0.005;
      for (let i = 0; i < 4; i++) {
        const bx = p.x + ((i - 1.5) * 11) + Math.sin(now * 3 + i) * 4;
        const by = p.y - p.radius - 2 - ((now * 30 + i * 16) % 26);
        ctx.fillStyle = 'rgba(34, 197, 94, 0.7)';
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bx, by, 3 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Freeze Ice Overlay
    if (p.isFrozen) {
      ctx.fillStyle = 'rgba(136, 224, 255, 0.6)';
      ctx.fillRect(p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
    }

    // Animated Sleep Overlay
    if (p.isAsleep) {
      ctx.save();
      const now = performance.now() * 0.003;
      const zY = p.y - p.radius - 22 - ((now * 22) % 22);
      const zX = p.x + Math.sin(now * 4) * 6;
      ctx.font = 'bold 14px "Courier New", monospace, sans-serif';
      ctx.fillStyle = '#c084fc';
      ctx.strokeStyle = '#3b0764';
      ctx.lineWidth = 3;
      ctx.strokeText('💤 Zzz...', zX - 16, zY);
      ctx.fillText('💤 Zzz...', zX - 16, zY);
      ctx.restore();
    }

    // Pinned Spear / Trident Overlay
    if (p.isPinned && p.pin) {
      const pinSpriteKey = p.pin.sprite && hasSprite(p.pin.sprite) ? p.pin.sprite : (hasSprite('undyne_ground_spear') ? 'undyne_ground_spear' : (hasSprite('spear') ? 'spear' : null));
      if (pinSpriteKey) {
        drawSprite(ctx, pinSpriteKey, p.x, p.y, p.pin.size || 52, p.pin.angle || 0);
      } else {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(p.x - 20, p.y - 20);
        ctx.lineTo(p.x + 20, p.y + 20);
        ctx.stroke();
      }
    }

    // Orbiting Stun Stars
    if (p.isStunned) {
      ctx.save();
      const now = performance.now() * 0.006;
      for (let i = 0; i < 3; i++) {
        const ang = now + (i * Math.PI * 2 / 3);
        const sx = p.x + Math.cos(ang) * (p.radius + 6);
        const sy = p.y - p.radius * 0.6 + Math.sin(ang) * 6;
        ctx.font = '12px sans-serif';
        ctx.fillText('⭐', sx - 6, sy + 4);
      }
      ctx.restore();
    }

    // Cooldown Arc Ring around ball
    if (p.cooldownTotal > 0 && p.cooldownTimer > 0) {
      const pct = p.cooldownTimer / p.cooldownTotal;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 6, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pct), false);
      ctx.stroke();
    }

    // Circular Charge Ring around ball (for Baseball Bat / Citron / Venusaur / Drowned)
    if (p.isCharging && p.chargeProgress > 0) {
      ctx.save();
      const isReady = p.chargeProgress >= 0.99;
      const ringColor = isReady ? '#22c55e' : '#facc15';
      ctx.strokeStyle = ringColor;
      ctx.shadowColor = ringColor;
      ctx.shadowBlur = isReady ? 16 : 8;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 9, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * p.chargeProgress), false);
      ctx.stroke();
      ctx.restore();
    }

    // Center HP Text Number (or ∞ for The Entity)
    ctx.font = p.isInfiniteBoss ? '900 22px "Courier New", monospace, sans-serif' : '900 17px "Courier New", monospace, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p.isInfiniteBoss ? '#fde047' : '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 4;
    const displayHp = p.isInfiniteBoss ? '∞' : Math.max(0, Math.ceil(p.hp));
    ctx.strokeText(displayHp, p.x, p.y);
    ctx.fillText(displayHp, p.x, p.y);

    // Sleek Overhead Floating Mini-HP Bar (Green -> Yellow -> Red gradient)
    if (!p.isBoss) {
      const maxHp = Math.max(1, p.maxHp || 100);
      const hpRatio = Math.max(0, Math.min(1, p.hp / maxHp));
      const bw = Math.max(38, p.radius * 1.9);
      const bh = 6;
      const bx = p.x - bw / 2;
      const by = p.y - p.radius - 16;

      ctx.save();
      // Outer dark frame
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = p.isNeutral
        ? (p.neutralState === 'peaceful' ? 'rgba(250, 204, 21, 0.85)' : 'rgba(239, 68, 68, 0.9)')
        : (p.isPlayer1 ? 'rgba(0, 255, 102, 0.7)' : 'rgba(0, 204, 255, 0.7)');
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx - 1, by - 1, bw + 2, bh + 2, 3);
      else ctx.rect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fill();
      ctx.stroke();

      // Smooth dynamic color based on HP percentage
      let barColor = '#22c55e'; // green
      if (hpRatio <= 0.3) barColor = '#ef4444'; // red
      else if (hpRatio <= 0.6) barColor = '#eab308'; // yellow

      if (hpRatio > 0) {
        ctx.fillStyle = barColor;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx, by, bw * hpRatio, bh, 2);
        else ctx.rect(bx, by, bw * hpRatio, bh);
        ctx.fill();
      }

      if (p.isNeutral) {
        ctx.font = 'bold 9px "Courier New", monospace, sans-serif';
        ctx.fillStyle = p.neutralState === 'peaceful' ? '#fde047' : '#f87171';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2.5;
        const iconStr = (p.def && p.def.icon) ? `${p.def.icon} ` : '';
        const nameStr = (p.def && p.def.name) ? `${p.def.name.toUpperCase()} • ` : '';
        const nTag = p.neutralState === 'peaceful' ? `${iconStr}${nameStr}PEACEFUL` : `${iconStr}${nameStr}PROVOKED!`;
        ctx.strokeText(nTag, p.x, by - 7);
        ctx.fillText(nTag, p.x, by - 7);
      } else if (((p.powerBoost && p.powerBoost.dupes > 0) || p.shieldHp > 0) && !p.isClone && !p.ownerId) {
        // Duplicate Power Boost / Awakened / Shield Star Badge if boosted
        ctx.font = 'bold 10px "Courier New", monospace, sans-serif';
        ctx.fillStyle = p.isAwakened ? '#fde047' : (p.shieldHp > 0 ? '#38bdf8' : '#fde047');
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2.5;
        const boostPart = (p.powerBoost && p.powerBoost.dupes > 0)
          ? `${p.isAwakened ? '🌟' : '⚡'}+${Math.round(p.powerBoost.damageBoost)}%`
          : '';
        const shieldPart = p.shieldHp > 0 ? ` 🛡️${Math.ceil(p.shieldHp)}` : '';
        const boostLabel = `${boostPart}${shieldPart}`.trim();
        ctx.strokeText(boostLabel, p.x, by - 7);
        ctx.fillText(boostLabel, p.x, by - 7);
      }
      ctx.restore();
    }

    // Icon / Face Badge (sprite if available, emoji otherwise)
    const iconKey = p.def && p.def.sprites && p.def.sprites.icon;
    const iconYOffset = p.isBoss ? p.radius + 14 : p.radius + 28;
    if (iconKey && !wKey && hasSprite(iconKey)) {
      drawSprite(ctx, iconKey, p.x, p.y - iconYOffset, 20);
    } else if (p.icon && !wKey) {
      ctx.font = '14px sans-serif';
      ctx.fillText(p.icon, p.x, p.y - iconYOffset + 4);
    }

    ctx.restore();
  }

  renderObjects(gameState) {
    const { ctx } = this;
    if (!gameState.objects) return;

    gameState.objects.forEach(obj => {
      ctx.save();
      if (obj.type === 'ball') {
        const speed = Math.hypot(obj.vx || 0, obj.vy || 0);
        if (obj.launched && speed > 80) {
          ctx.save();
          const trailColor = obj.sprite === 'cricket_ball' ? '#ef4444' : (obj.sprite === 'football' ? '#f59e0b' : '#38bdf8');
          ctx.strokeStyle = trailColor;
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.45;
          ctx.beginPath();
          ctx.moveTo(obj.x, obj.y);
          ctx.lineTo(obj.x - (obj.vx / speed) * 36, obj.y - (obj.vy / speed) * 36);
          ctx.stroke();
          ctx.restore();
        }

        const spriteKey = obj.sprite || 'baseball';
        if (!hasSprite(spriteKey) || !drawSprite(ctx, spriteKey, obj.x, obj.y, (obj.radius || 12) * 2, obj.angle || 0)) {
          ctx.fillStyle = obj.sprite === 'cricket_ball' ? '#ef4444' : obj.sprite === 'football' ? '#b45309' : '#ffffff';
          ctx.beginPath(); ctx.arc(obj.x, obj.y, obj.radius || 12, 0, Math.PI * 2); ctx.fill();
        }
      } else if (obj.type === 'mine' || obj.type === 'landmine') {
        const spriteKey = obj.sprite || 'landmine';
        if (!hasSprite(spriteKey) || !drawSprite(ctx, spriteKey, obj.x, obj.y, 24)) {
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.arc(obj.x, obj.y, 8, 0, Math.PI * 2); ctx.fill();
        }
      } else if (obj.type === 'crop') {
        const cropKey = obj.stage === 0 ? 'crop_planted' : 'crop_grown';
        if (!hasSprite(cropKey) || !drawSprite(ctx, cropKey, obj.x, obj.y, 28)) {
          ctx.font = '18px sans-serif';
          const cropIcon = obj.stage === 0 ? '🌱' : '🥕';
          ctx.fillText(cropIcon, obj.x - 8, obj.y + 6);
        }
      } else if (obj.type === 'block' || obj.type === 'builder_block') {
        if (!hasSprite('builder_block') || !drawSprite(ctx, 'builder_block', obj.x, obj.y, 28)) {
          ctx.fillStyle = '#d97706';
          ctx.fillRect(obj.x - 14, obj.y - 14, 28, 28);
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 2;
          ctx.strokeRect(obj.x - 14, obj.y - 14, 28, 28);
          ctx.font = 'bold 12px sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(obj.hp, obj.x, obj.y);
        }
      } else if (obj.type === 'egg') {
        const eggSprite = obj.stage === 2 ? 'egg_cracked_2' : (obj.stage === 1 ? 'egg_cracked_1' : 'egg');
        if (!hasSprite(eggSprite) || !drawSprite(ctx, eggSprite, obj.x, obj.y, 24)) {
          ctx.font = '16px sans-serif';
          ctx.fillText('🥚', obj.x - 8, obj.y + 6);
        }
      }
      ctx.restore();
    });
  }

  renderProjectiles(gameState) {
    const { ctx } = this;
    if (!gameState.projectiles) return;

    gameState.projectiles.forEach(proj => {
      ctx.save();
      const facing = Math.atan2(proj.vy || 0, proj.vx || 1);
      const spriteKey = proj.sprite;
      const col = proj.color || '#ff4400';

      // 1. Glowing Comet Tail from recorded projectile trail
      if (proj.trail && proj.trail.length > 1) {
        ctx.save();
        for (let i = 0; i < proj.trail.length - 1; i++) {
          const p0 = proj.trail[i];
          const p1 = proj.trail[i + 1];
          const frac = (i + 1) / proj.trail.length;
          ctx.strokeStyle = col;
          ctx.globalAlpha = 0.38 * frac;
          ctx.lineWidth = Math.max(2, (proj.radius || 7) * 1.2 * frac);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Projectile Body (Sprite or Custom Vector Art)
      if (spriteKey && hasSprite(spriteKey)) {
        drawSprite(ctx, spriteKey, proj.x, proj.y, proj.size || (proj.radius ? proj.radius * 2.2 : 30), facing, { spin: proj.spinAngle || 0 });
      } else if (spriteKey === 'star') {
        // Awakened Starburst / Star Projectile
        const spin = (proj.spinAngle || 0) + (gameState.time || 0) * 10;
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 14;
        ctx.fillStyle = col || '#fde047';
        this.drawStarShape(ctx, proj.x, proj.y, 5, (proj.radius || 8) * 1.45, (proj.radius || 8) * 0.6, spin);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        this.drawStarShape(ctx, proj.x, proj.y, 5, (proj.radius || 8) * 0.7, (proj.radius || 8) * 0.3, spin);
        ctx.fill();
      } else if (spriteKey === 'sonic_boom') {
        // Concentric Sonic Wave Rings
        ctx.strokeStyle = '#c084fc';
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3;
        for (let r = 0; r < 2; r++) {
          ctx.beginPath();
          ctx.arc(proj.x - Math.cos(facing) * r * 6, proj.y - Math.sin(facing) * r * 6, (proj.radius || 10) + r * 4, facing - 1.1, facing + 1.1);
          ctx.stroke();
        }
      } else if ((proj.owner && proj.owner.id === 'papyrus') || (proj.returns && !spriteKey)) {
        // Custom Spinning Bone Vector for Papyrus / Boomerang Bone
        const spin = proj.spinAngle || (gameState.time || 0) * 12;
        this.drawBoneShape(ctx, proj.x, proj.y, (proj.size || 24), 7, spin);
      } else {
        // Radiant Energy Sphere with Hot White Core
        const r = proj.radius || 8;
        ctx.shadowColor = col;
        ctx.shadowBlur = 14;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(proj.x - r * 0.2, proj.y - r * 0.2, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }
}
