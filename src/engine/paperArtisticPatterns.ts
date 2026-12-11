import type { PaperPatternId } from '../types/booth';

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.42);
  ctx.bezierCurveTo(cx - size * 0.9, cy - size * 0.1, cx - size * 0.48, cy - size * 0.78, cx, cy - size * 0.25);
  ctx.bezierCurveTo(cx + size * 0.48, cy - size * 0.78, cx + size * 0.9, cy - size * 0.1, cx, cy + size * 0.42);
  ctx.fill();
}

function drawRibbonBow(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.bezierCurveTo(cx - size, cy - size * 0.75, cx - size, cy + size * 0.75, cx, cy);
  ctx.bezierCurveTo(cx + size, cy - size * 0.75, cx + size, cy + size * 0.75, cx, cy);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(1.5, size * 0.2), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.1, cy + size * 0.1);
  ctx.lineTo(cx - size * 0.52, cy + size * 0.85);
  ctx.moveTo(cx + size * 0.1, cy + size * 0.1);
  ctx.lineTo(cx + size * 0.52, cy + size * 0.85);
  ctx.stroke();
}

function drawCloud(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number): void {
  ctx.beginPath();
  ctx.arc(cx - size * 0.4, cy + size * 0.12, size * 0.34, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.4, cy + size * 0.12, size * 0.32, 0, Math.PI * 2);
  ctx.arc(cx, cy - size * 0.12, size * 0.44, 0, Math.PI * 2);
  ctx.fill();
}

function drawFourPointSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx, cy, cx + size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + size);
  ctx.quadraticCurveTo(cx, cy, cx - size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - size);
  ctx.fill();
}

export function drawArtisticPatternTile(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  patternId: PaperPatternId,
  accent: string,
  scale: number,
): boolean {
  ctx.fillStyle = accent;
  ctx.strokeStyle = accent;

  if (patternId === 'waves') {
    const amp = 6.5 * scale;
    const waveLen = 36 * scale;
    const rowGap = 20 * scale;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = Math.max(1.4, 2.4 * scale);
    ctx.lineCap = 'round';
    for (let y = -rowGap; y < height + rowGap * 2; y += rowGap) {
      ctx.beginPath();
      for (let x = 0; x <= width + 6; x += 6) {
        const py = y + Math.sin((x / waveLen) * Math.PI * 2 + y * 0.04) * amp;
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();
    }
    return true;
  }

  if (patternId === 'swirl') {
    const cell = Math.max(24, Math.round(46 * scale));
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = Math.max(1.2, 2.0 * scale);
    ctx.lineCap = 'round';
    for (let row = -1; row * cell < height + cell; row += 1) {
      const shiftX = row % 2 === 1 ? cell * 0.5 : 0;
      for (let col = -1; col * cell < width + cell; col += 1) {
        const cx = col * cell + shiftX + cell * 0.5;
        const cy = row * cell + cell * 0.5;
        ctx.beginPath();
        const turns = 2.4;
        const maxR = cell * 0.36;
        for (let step = 0; step <= 26; step += 1) {
          const t = step / 26;
          const angle = t * Math.PI * 2 * turns;
          const r = t * maxR;
          const px = cx + Math.cos(angle) * r;
          const py = cy + Math.sin(angle) * r;
          if (step === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
    return true;
  }

  if (patternId === 'wavy-checker') {
    const cell = Math.max(12, Math.round(20 * scale));
    ctx.globalAlpha = 0.28;
    for (let row = 0; row * cell < height + cell; row += 1) {
      for (let col = -1; col * cell < width + cell * 2; col += 1) {
        if ((row + col) % 2 !== 0) continue;
        const waveShift = Math.sin(row * 0.9) * (cell * 0.38);
        ctx.beginPath();
        ctx.roundRect(col * cell + waveShift, row * cell, cell + 0.5, cell + 0.5, 4 * scale);
        ctx.fill();
      }
    }
    return true;
  }

  if (patternId === 'terrazzo') {
    const step = Math.max(20, Math.round(32 * scale));
    ctx.globalAlpha = 0.55;
    for (let row = 0; row * step < height + step; row += 1) {
      for (let col = 0; col * step < width + step; col += 1) {
        const seed = (row * 31 + col * 17) % 13;
        const cx = col * step + ((seed * 7) % 12) + 8 * scale;
        const cy = row * step + ((seed * 11) % 12) + 8 * scale;
        const r = (4 + (seed % 4) * 1.4) * scale;
        const angle = seed * 0.55;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
        ctx.lineTo(cx + Math.cos(angle + 1.9) * r * 1.15, cy + Math.sin(angle + 1.9) * r * 0.85);
        ctx.lineTo(cx + Math.cos(angle + 3.8) * r * 0.9, cy + Math.sin(angle + 3.8) * r * 1.1);
        ctx.closePath();
        ctx.fill();
      }
    }
    return true;
  }

  if (patternId === 'aura') {
    const rMain = Math.max(width, height) * 0.48 * Math.min(1.3, Math.max(0.75, scale));
    const g1 = ctx.createRadialGradient(width * 0.25, height * 0.24, rMain * 0.08, width * 0.25, height * 0.24, rMain);
    g1.addColorStop(0, accent);
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const g2 = ctx.createRadialGradient(width * 0.82, height * 0.78, rMain * 0.05, width * 0.82, height * 0.78, rMain * 0.9);
    g2.addColorStop(0, accent);
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);
    return true;
  }

  if (patternId === 'scallop') {
    const r = Math.max(10, Math.round(18 * scale));
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = Math.max(1.2, 2.0 * scale);
    for (let row = 0; row * r < height + r * 2; row += 1) {
      const shift = row % 2 === 1 ? r : 0;
      for (let col = -1; col * (r * 2) < width + r * 3; col += 1) {
        ctx.beginPath();
        ctx.arc(col * r * 2 + shift, row * r, r, 0, Math.PI);
        ctx.stroke();
      }
    }
    return true;
  }

  if (patternId === 'hearts') {
    const step = Math.round(32 * scale);
    ctx.globalAlpha = 0.62;
    for (let row = 0; row * step < height + step; row += 1) {
      const offsetX = row % 2 === 1 ? step * 0.5 : 0;
      for (let col = -1; col * step < width + step; col += 1) {
        drawHeart(ctx, col * step + offsetX + step * 0.4, row * step + step * 0.5, 6.8 * scale);
      }
    }
    return true;
  }

  if (patternId === 'bows') {
    const step = Math.round(42 * scale);
    ctx.globalAlpha = 0.62;
    ctx.lineWidth = Math.max(1.3, 1.8 * scale);
    ctx.lineCap = 'round';
    for (let row = 0; row * step < height + step; row += 1) {
      const offsetX = row % 2 === 1 ? step * 0.5 : 0;
      for (let col = -1; col * step < width + step; col += 1) {
        drawRibbonBow(ctx, col * step + offsetX + step * 0.45, row * step + step * 0.45, 7.5 * scale);
      }
    }
    return true;
  }

  if (patternId === 'clouds') {
    const step = Math.round(46 * scale);
    ctx.globalAlpha = 0.46;
    for (let row = 0; row * step < height + step; row += 1) {
      const offsetX = row % 2 === 1 ? step * 0.5 : 0;
      for (let col = -1; col * step < width + step; col += 1) {
        drawCloud(ctx, col * step + offsetX + step * 0.45, row * step + step * 0.52, 11 * scale);
      }
    }
    return true;
  }

  if (patternId === 'confetti') {
    const step = Math.round(28 * scale);
    ctx.globalAlpha = 0.66;
    for (let row = 0; row * step < height + step; row += 1) {
      for (let col = 0; col * step < width + step; col += 1) {
        const seed = (row * 19 + col * 29) % 11;
        const cx = col * step + (seed % 5) * 3 * scale + 6 * scale;
        const cy = row * step + ((seed * 3) % 5) * 3 * scale + 6 * scale;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((seed * 35 * Math.PI) / 180);
        ctx.fillRect(-4.5 * scale, -1.8 * scale, 9 * scale, 3.6 * scale);
        ctx.restore();
      }
    }
    return true;
  }

  if (patternId === 'sparkles') {
    const step = Math.round(36 * scale);
    ctx.globalAlpha = 0.72;
    for (let row = 0; row * step < height + step; row += 1) {
      const shift = row % 2 === 1 ? step * 0.5 : 0;
      for (let col = -1; col * step < width + step; col += 1) {
        const cx = col * step + shift + step * 0.45;
        const cy = row * step + step * 0.5;
        drawFourPointSparkle(ctx, cx, cy, 7.2 * scale);
        if ((row + col) % 2 === 0) {
          drawFourPointSparkle(ctx, cx + step * 0.28, cy - step * 0.25, 3.6 * scale);
        }
      }
    }
    return true;
  }

  if (patternId === 'diagonal') {
    const gap = Math.round(18 * scale);
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = Math.max(1.5, 2.5 * scale);
    for (let offset = -height; offset < width + height; offset += gap) {
      ctx.beginPath();
      ctx.moveTo(offset, 0);
      ctx.lineTo(offset + height, height);
      ctx.stroke();
    }
    return true;
  }

  return false;
}
