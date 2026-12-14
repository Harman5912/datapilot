import React, { useEffect, useRef } from 'react';

export interface TopographyBackgroundProps {
  className?: string;
  lineColor?: string;
  levels?: number;
  speed?: number;
  scale?: number;
  peak?: number;
  interactive?: boolean;
}

// 2D Simplex Noise generator for organic topographic elevation
class SimplexNoise {
  private p: number[];
  private perm: number[];
  private permMod12: number[];

  constructor(seed = 1337) {
    this.p = new Array(256);
    for (let i = 0; i < 256; i++) {
      this.p[i] = Math.floor(((Math.sin(seed + i * 37.1) + 1) / 2) * 256);
    }
    this.perm = new Array(512);
    this.permMod12 = new Array(512);
    for (let i = 0; i < 512; i++) {
      this.perm[i] = this.p[i & 255];
      this.permMod12[i] = this.perm[i] % 12;
    }
  }

  private static G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
  private static F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
  private static grad3 = [
    [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
    [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
    [0, 1, 1], [0, -1, 1], [0, 1, -1], [-0, -1, -1]
  ];

  public noise2D(xin: number, yin: number): number {
    let n0 = 0, n1 = 0, n2 = 0;
    const s = (xin + yin) * SimplexNoise.F2;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const t = (i + j) * SimplexNoise.G2;
    const X0 = i - t;
    const Y0 = j - t;
    const x0 = xin - X0;
    const y0 = yin - Y0;

    let i1 = 0, j1 = 0;
    if (x0 > y0) { i1 = 1; j1 = 0; } else { i1 = 0; j1 = 1; }

    const x1 = x0 - i1 + SimplexNoise.G2;
    const y1 = y0 - j1 + SimplexNoise.G2;
    const x2 = x0 - 1.0 + 2.0 * SimplexNoise.G2;
    const y2 = y0 - 1.0 + 2.0 * SimplexNoise.G2;

    const ii = i & 255;
    const jj = j & 255;
    const gi0 = this.permMod12[ii + this.perm[jj]];
    const gi1 = this.permMod12[ii + i1 + this.perm[jj + j1]];
    const gi2 = this.permMod12[ii + 1 + this.perm[jj + 1]];

    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 >= 0) {
      t0 *= t0;
      n0 = t0 * t0 * (SimplexNoise.grad3[gi0][0] * x0 + SimplexNoise.grad3[gi0][1] * y0);
    }

    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 >= 0) {
      t1 *= t1;
      n1 = t1 * t1 * (SimplexNoise.grad3[gi1][0] * x1 + SimplexNoise.grad3[gi1][1] * y1);
    }

    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 >= 0) {
      t2 *= t2;
      n2 = t2 * t2 * (SimplexNoise.grad3[gi2][0] * x2 + SimplexNoise.grad3[gi2][1] * y2);
    }

    return 70.0 * (n0 + n1 + n2);
  }
}

export const TopographyBackground: React.FC<TopographyBackgroundProps> = ({
  className = '',
  lineColor = 'rgba(214, 179, 106, 0.65)',
  levels = 20,
  speed = 1.0,
  scale = 1.0,
  peak = 1.2,
  interactive = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<{ x: number; y: number; active: boolean; currentX: number; currentY: number }>({
    x: -9999,
    y: -9999,
    active: false,
    currentX: -9999,
    currentY: -9999,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const noise = new SimplexNoise(42);
    let time = 0;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const step = 20; // 20px grid spacing for high detail

    const render = () => {
      time += 0.0032 * speed;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;

      // Lock transform explicitly every frame
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Mouse smoothing
      if (mouseRef.current.active) {
        if (mouseRef.current.currentX === -9999) {
          mouseRef.current.currentX = mouseRef.current.x;
          mouseRef.current.currentY = mouseRef.current.y;
        } else {
          mouseRef.current.currentX += (mouseRef.current.x - mouseRef.current.currentX) * 0.1;
          mouseRef.current.currentY += (mouseRef.current.y - mouseRef.current.currentY) * 0.1;
        }
      }

      // 1. Draw rich obsidian background with center champagne-gold radial glow
      const bgGrad = ctx.createRadialGradient(
        width * 0.5, height * 0.45, 60,
        width * 0.5, height * 0.5, Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, '#151C26');
      bgGrad.addColorStop(0.45, '#0E1218');
      bgGrad.addColorStop(1, '#07090C');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;
      const field: number[][] = [];

      const spatialFreq = 0.0019 * scale;
      const mouseX = mouseRef.current.currentX;
      const mouseY = mouseRef.current.currentY;

      let minField = Infinity;
      let maxField = -Infinity;

      // 2. Compute height field with multi-octave harmonic noise
      for (let y = 0; y < rows; y++) {
        field[y] = [];
        const py = y * step;
        for (let x = 0; x < cols; x++) {
          const px = x * step;

          let h = noise.noise2D(px * spatialFreq + time * 0.35, py * spatialFreq + time * 0.25) * 0.65;
          h += noise.noise2D(px * spatialFreq * 2.2 - time * 0.25, py * spatialFreq * 2.2 - time * 0.25) * 0.35;
          h *= peak;

          // Cursor elevation ripples
          if (interactive && mouseRef.current.active) {
            const dx = px - mouseX;
            const dy = py - mouseY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const radius = 340;
            if (dist < radius) {
              const factor = (1 - dist / radius);
              h += Math.sin(factor * Math.PI) * 0.95 * peak;
            }
          }

          field[y][x] = h;
          if (h < minField) minField = h;
          if (h > maxField) maxField = h;
        }
      }

      // 3. Marching Squares contour generation across discrete elevation levels
      const range = maxField - minField;
      const numLevels = Math.max(6, levels);

      for (let l = 0; l < numLevels; l++) {
        const threshold = minField + (range / (numLevels + 1)) * (l + 1);

        const isMajorIndex = (l % 4 === 0);
        const isSemiMajor = (l % 2 === 0);

        if (isMajorIndex) {
          ctx.strokeStyle = 'rgba(235, 205, 140, 0.88)';
          ctx.lineWidth = 1.8;
          ctx.shadowColor = 'rgba(214, 179, 106, 0.4)';
          ctx.shadowBlur = 5;
        } else if (isSemiMajor) {
          ctx.strokeStyle = 'rgba(214, 179, 106, 0.60)';
          ctx.lineWidth = 1.2;
          ctx.shadowBlur = 0;
        } else {
          ctx.strokeStyle = 'rgba(214, 179, 106, 0.35)';
          ctx.lineWidth = 0.9;
          ctx.shadowBlur = 0;
        }

        ctx.beginPath();

        for (let y = 0; y < rows - 1; y++) {
          for (let x = 0; x < cols - 1; x++) {
            const x0 = x * step;
            const y0 = y * step;
            const x1 = x0 + step;
            const y1 = y0 + step;

            const v0 = field[y][x];
            const v1 = field[y][x + 1];
            const v2 = field[y + 1][x + 1];
            const v3 = field[y + 1][x];

            let cellIndex = 0;
            if (v0 >= threshold) cellIndex |= 8;
            if (v1 >= threshold) cellIndex |= 4;
            if (v2 >= threshold) cellIndex |= 2;
            if (v3 >= threshold) cellIndex |= 1;

            if (cellIndex === 0 || cellIndex === 15) continue;

            const lerp = (valA: number, valB: number) => {
              if (Math.abs(valB - valA) < 0.00001) return 0.5;
              return Math.max(0, Math.min(1, (threshold - valA) / (valB - valA)));
            };

            const top = { x: x0 + step * lerp(v0, v1), y: y0 };
            const right = { x: x1, y: y0 + step * lerp(v1, v2) };
            const bottom = { x: x0 + step * lerp(v3, v2), y: y1 };
            const left = { x: x0, y: y0 + step * lerp(v0, v3) };

            switch (cellIndex) {
              case 1:
              case 14:
                ctx.moveTo(left.x, left.y); ctx.lineTo(bottom.x, bottom.y);
                break;
              case 2:
              case 13:
                ctx.moveTo(bottom.x, bottom.y); ctx.lineTo(right.x, right.y);
                break;
              case 3:
              case 12:
                ctx.moveTo(left.x, left.y); ctx.lineTo(right.x, right.y);
                break;
              case 4:
              case 11:
                ctx.moveTo(top.x, top.y); ctx.lineTo(right.x, right.y);
                break;
              case 5:
                ctx.moveTo(left.x, left.y); ctx.lineTo(top.x, top.y);
                ctx.moveTo(bottom.x, bottom.y); ctx.lineTo(right.x, right.y);
                break;
              case 6:
              case 9:
                ctx.moveTo(top.x, top.y); ctx.lineTo(bottom.x, bottom.y);
                break;
              case 7:
              case 8:
                ctx.moveTo(left.x, left.y); ctx.lineTo(top.x, top.y);
                break;
              case 10:
                ctx.moveTo(top.x, top.y); ctx.lineTo(right.x, right.y);
                ctx.moveTo(left.x, left.y); ctx.lineTo(bottom.x, bottom.y);
                break;
            }
          }
        }
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [lineColor, levels, speed, scale, peak, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
        display: 'block',
      }}
    />
  );
};
