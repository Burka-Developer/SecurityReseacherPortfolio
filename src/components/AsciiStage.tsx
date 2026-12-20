import { useEffect, useRef } from 'react';

const RAMP = ' .:-=+*#%@';

export function AsciiStage({ portraitSrc }: { portraitSrc: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = portraitSrc;

    const mouse = { x: -9999, y: -9999, active: false };
    let imgReady = false;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    const cellW = 8;
    const cellH = 12;
    let samplePixels: Uint8ClampedArray | null = null;
    let raf = 0;
    let visible = false;

    const rebuildGrid = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(360, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / cellW);
      rows = Math.ceil(height / cellH);

      if (imgReady) {
        const off = document.createElement('canvas');
        off.width = cols;
        off.height = rows;
        const octx = off.getContext('2d');
        if (octx) {
          octx.fillStyle = '#0a0c09';
          octx.fillRect(0, 0, cols, rows);
          const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
          const gridRatio = (cols * cellW) / (rows * cellH);
          let drawW = cols;
          let drawH = rows;
          if (aspect > gridRatio) drawW = rows * (cellH / cellW) * aspect;
          else drawH = cols * (cellW / cellH) / aspect;
          const ox = (cols - drawW) / 2;
          const oy = (rows - drawH) * 0.22;
          octx.drawImage(img, ox, oy, drawW, drawH);
          samplePixels = octx.getImageData(0, 0, cols, rows).data;
        }
      }
    };

    const draw = (time: number) => {
      if (!visible) return;
      ctx.fillStyle = '#0A0C09';
      ctx.fillRect(0, 0, width, height);
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const t = time * 0.0012;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = c * cellW + cellW * 0.5;
          const cy = r * cellH + cellH * 0.5;
          const dx = cx - mouse.x;
          const dy = cy - mouse.y;
          const dist = Math.hypot(dx, dy);
          const hover = mouse.active ? Math.max(0, 1 - dist / 128) : 0;

          let lum = 0.2;
          if (samplePixels) {
            const idx = (r * cols + c) * 4;
            const red = samplePixels[idx];
            const grn = samplePixels[idx + 1];
            const blu = samplePixels[idx + 2];
            lum = (0.299 * red + 0.587 * grn + 0.114 * blu) / 255;
            lum = Math.max(0, Math.min(1, lum * 1.15 - 0.06));
          } else {
            lum = 0.35 + Math.sin(c * 0.14 + t) * Math.cos(r * 0.18 - t * 0.6) * 0.28;
          }

          const ripple = Math.sin(c * 0.08 + r * 0.05 - t * 1.5) * 0.04;
          const val = Math.max(0, Math.min(1, lum + ripple));

          // Feathered acid-lime / deep moss pixel tiles revealed around cursor
          const noise = ((c * 17 + r * 29) % 13) / 13;
          if (hover > 0.2 + noise * 0.42 && val > 0.14) {
            ctx.fillStyle = (c + r) % 3 === 0 ? '#8CB31D' : '#2D3F0E';
            ctx.globalAlpha = Math.min(0.85, 0.28 + hover * 0.58);
            ctx.fillRect(c * cellW, r * cellH, cellW - 1, cellH - 1.5);
            ctx.globalAlpha = 1;
            continue;
          }

          const glyphIdx = Math.min(RAMP.length - 1, Math.floor(val * RAMP.length));
          const ch = RAMP[glyphIdx];
          if (ch === ' ' && hover < 0.08) continue;

          if (hover > 0.1) ctx.fillStyle = '#a3cc29';
          else if (val > 0.72) ctx.fillStyle = '#8CB31D';
          else if (val > 0.45) ctx.fillStyle = '#6c8738';
          else ctx.fillStyle = '#2D3F0E';

          const oy = hover > 0 ? Math.sin(dist * 0.09 - t * 4) * hover * 3.5 : 0;
          ctx.fillText(ch === ' ' ? '·' : ch, cx, cy + oy);
        }
      }

      raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(draw);
        } else {
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.05 },
    );
    io.observe(wrap);

    const ro = new ResizeObserver(() => rebuildGrid());
    ro.observe(wrap);

    img.onload = () => {
      imgReady = true;
      rebuildGrid();
    };
    rebuildGrid();

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    wrap.addEventListener('pointermove', onMove, { passive: true });
    wrap.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
    };
  }, [portraitSrc]);

  return (
    <section
      ref={wrapRef}
      aria-label="Interactive ASCII portrait"
      data-cursor-label="MOVE"
      className="relative w-full h-[76vh] min-h-[460px] max-h-[820px] overflow-hidden bg-[#0A0C09] border-t border-white/10 select-none"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-5 md:px-7 py-4 text-[10px] font-mono-tech uppercase tracking-[0.08em] text-[#8CB31D]/85 bg-gradient-to-t from-[#0A0C09]/90 to-transparent">
        <span>Munib Ahmad · Phosphor ASCII Field</span>
        <span>Move cursor to illuminate</span>
      </div>
    </section>
  );
}
