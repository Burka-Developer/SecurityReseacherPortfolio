import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from './Icons';
import { sound } from '../lib/sound';

interface RollButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'lime' | 'moss' | 'dark' | 'muted' | 'light' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  showArrow?: boolean;
  cursorLabel?: string;
}

export function RollButton({
  label,
  variant = 'lime',
  size = 'md',
  showArrow = true,
  cursorLabel,
  className = '',
  onMouseMove,
  onMouseLeave,
  onMouseEnter,
  onClick,
  ...rest
}: RollButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);

  const variantCls = {
    lime: 'bg-[#8CB31D] text-[#0A0C09] hover:bg-[#a3cc29]',
    moss: 'bg-[#2D3F0E] text-[#F2F5EC] border border-[#8CB31D]/35 hover:bg-[#8CB31D] hover:text-[#0A0C09]',
    dark: 'bg-[#0A0C09] text-[#F2F5EC] hover:bg-[#2D3F0E]',
    muted: 'bg-[#1B1F1A] text-[#F2F5EC] border border-white/15 hover:border-[#8CB31D] hover:text-[#8CB31D]',
    light: 'bg-[#EFF3E8] text-[#0A0C09] hover:bg-[#8CB31D]',
    ghost: 'bg-[#1B1F1A]/80 text-[#F2F5EC] border border-white/15 hover:border-[#8CB31D] hover:bg-[#2D3F0E]',
    outline: 'bg-transparent text-[#0A0C09] border border-[#0A0C09]/20 hover:bg-[#0A0C09] hover:text-[#EFF3E8]',
  }[variant];

  const sizeCls = {
    sm: 'px-3.5 py-2 text-[12px] tracking-[-0.01em]',
    md: 'px-4 py-2.5 text-[13px] tracking-[-0.015em]',
    lg: 'px-5 py-3 text-[13.5px] tracking-[-0.015em]',
  }[size];

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }
    onMouseMove?.(e);
  };

  const handleLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (ref.current) ref.current.style.transform = 'translate3d(0px, 0px, 0px)';
    onMouseLeave?.(e);
  };

  return (
    <button
      ref={ref}
      type={rest.type ?? 'button'}
      data-cursor-label={cursorLabel}
      className={`roll-btn font-semibold ${variantCls} ${sizeCls} ${className}`}
      onMouseEnter={(e) => {
        sound.playTap();
        onMouseEnter?.(e);
      }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={(e) => {
        sound.playSelect();
        onClick?.(e);
      }}
      {...rest}
    >
      <span className="roll-btn-stack">
        <span className="roll-btn-layer base">
          <span>{label}</span>
          {showArrow && <ArrowUpRight className="w-2.5 h-2.5 shrink-0" />}
        </span>
        <span className="roll-btn-layer reveal" aria-hidden="true">
          <span>{label}</span>
          {showArrow && <ArrowUpRight className="w-2.5 h-2.5 shrink-0" />}
        </span>
      </span>
    </button>
  );
}

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789/·';

export function ScrambleText({
  text,
  triggerKey = 0,
  className = '',
}: {
  text: string;
  triggerKey?: number | string;
  className?: string;
}) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(text);
      return;
    }
    let frame = 0;
    const total = Math.max(12, Math.min(24, text.length));
    const timer = window.setInterval(() => {
      frame += 1;
      const settled = Math.floor((frame / total) * text.length);
      let next = '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ' || i < settled) next += text[i];
        else next += SCRAMBLE_GLYPHS[(frame * 7 + i * 13) % SCRAMBLE_GLYPHS.length];
      }
      setDisplay(next);
      if (frame >= total) {
        setDisplay(text);
        window.clearInterval(timer);
      }
    }, 26);
    return () => window.clearInterval(timer);
  }, [text, triggerKey]);

  return <span className={className}>{display}</span>;
}

// Baseline-inspired shutter preloader that triggers the synchronized Hero grid-snap opening
export function Preloader({
  onRevealStart,
  onDone,
}: {
  onRevealStart: () => void;
  onDone: () => void;
}) {
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 760;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(eased * 100));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setLeaving(true);
        onRevealStart();
        window.setTimeout(onDone, 560);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone, onRevealStart]);

  return (
    <div
      className={`fixed inset-0 z-[500] bg-[#0A0C09] text-[#F2F5EC] flex flex-col justify-between p-6 md:p-8 transition-transform duration-[560ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        leaving ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
      aria-hidden={leaving}
    >
      {/* Animated vertical hairline preview matching Baseline's opening rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-[55.5%] w-px bg-[#8CB31D]/25 origin-top transition-transform duration-500"
        style={{ transform: `scaleY(${count / 100})` }}
      />

      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-tech uppercase tracking-[0.08em] text-[#939d89]">
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8CB31D]" />
          Munib Ahmad
        </span>
        <span>MSRC · AI · Web</span>
      </div>

      <div className="relative z-10 flex items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <span className="block h-2 w-12 bg-[#F2F5EC]" />
            <span
              className="block h-2 bg-[#8CB31D] transition-all duration-75"
              style={{ width: `${Math.max(20, count * 1.35)}px` }}
            />
            <span className="block h-2 w-10 bg-[#2D3F0E]" />
          </div>
          <p className="text-[12.5px] text-[#939d89] tracking-[-0.01em]">
            Initializing portfolio system…
          </p>
        </div>

        <span className="font-mono-tech text-[clamp(48px,9vw,120px)] leading-none tracking-[-0.055em] tabular-nums text-[#8CB31D]">
          {String(count).padStart(3, '0')}
        </span>
      </div>
    </div>
  );
}

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFine) return;
    document.documentElement.classList.add('has-custom-cursor');

    let tx = -100;
    let ty = -100;
    let x = -100;
    let y = -100;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const labelled = target?.closest<HTMLElement>('[data-cursor-label]');
      const interactive = target?.closest<HTMLElement>('a, button, [role="button"], input, textarea');
      if (labelled?.dataset.cursorLabel) setLabel(labelled.dataset.cursorLabel);
      else if (interactive) setLabel('•');
      else setLabel('');
    };

    const clearLabel = () => setLabel('');
    const onLeave = () => {
      setVisible(false);
      setLabel('');
    };

    const loop = () => {
      x += (tx - x) * 0.28;
      y += (ty - y) * 0.28;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', clearLabel, { passive: true });
    window.addEventListener('mousedown', clearLabel, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', clearLabel);
      window.removeEventListener('mousedown', clearLabel);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  const isPill = label.length > 1;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-[600] pointer-events-none hidden md:flex items-center justify-center rounded-full transition-[width,height,padding,opacity,background-color] duration-150 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      } ${
        isPill
          ? 'px-3 py-1.5 h-7 min-w-14 bg-[#8CB31D] text-[#0A0C09] shadow-lg text-[10px] font-mono-tech font-semibold uppercase tracking-[0.08em]'
          : label === '•'
          ? 'w-5 h-5 bg-[#8CB31D] mix-blend-difference'
          : 'w-2.5 h-2.5 bg-[#8CB31D]'
      }`}
    >
      {isPill ? label : null}
    </div>
  );
}
