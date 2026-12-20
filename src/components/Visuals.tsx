import { useEffect, useState } from 'react';
import { sound } from '../lib/sound';

export const REEL_SLIDES = [
  {
    id: 'ai',
    label: 'AI Automation · RAG & n8n',
    caption: 'Retrieval pipelines, n8n workflows & agentic business apps',
    image: '/images/ai-automation.jpg',
  },
  {
    id: 'security',
    label: 'Security Research · MSRC',
    caption: 'Bug hunter rewarded by Microsoft Security Response Center',
    image: '/images/security-msrc.jpg',
  },
  {
    id: 'web',
    label: 'Web Development · MERN & TS',
    caption: 'Full-stack React, Next.js, Node.js, SQL & API architecture',
    image: '/images/web-dev.jpg',
  },
  {
    id: 'studio',
    label: 'System Design · Process',
    caption: 'Architecture mapping, automation engineering & hardening',
    image: '/images/process-studio.jpg',
  },
] as const;

export function HeroKineticReel({ onOpenModal }: { onOpenModal: () => void }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => {
      setIndex((i) => (i + 1) % REEL_SLIDES.length);
    }, 3400);
    return () => window.clearInterval(t);
  }, []);

  const slide = REEL_SLIDES[index];

  return (
    <button
      type="button"
      onClick={() => {
        sound.playSelect();
        onOpenModal();
      }}
      onMouseEnter={() => sound.playTap()}
      data-cursor-label="VIEW"
      className="group hero-shot relative w-full aspect-[16/9] bg-[#0A0C09] border border-[#8CB31D]/30 overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-[#8CB31D]"
      aria-label="Open showcase reel"
    >
      {REEL_SLIDES.map((s, i) => (
        <img
          key={s.id}
          src={s.image}
          alt={s.label}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] ${
            i === index ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
          } group-hover:scale-[1.06]`}
        />
      ))}

      {/* Subtle architectural vignette & lime edge ticks */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0C09]/90 via-[#0A0C09]/10 to-transparent pointer-events-none" />
      <span className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#8CB31D]/80 pointer-events-none" />
      <span className="absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[#8CB31D]/80 pointer-events-none" />

      <div className="absolute bottom-0 inset-x-0 px-3.5 py-2.5 flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-[0.06em] text-[#F2F5EC]/85">
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8CB31D] status-dot" />
          {String(index + 1).padStart(2, '0')} / 0{REEL_SLIDES.length}
        </span>
        <span className="group-hover:text-[#8CB31D] transition-colors">{slide.label} ↗</span>
      </div>
    </button>
  );
}

export function DisciplineImageCard({
  src,
  alt,
  index,
  badge,
}: {
  src: string;
  alt: string;
  index: string;
  badge?: string;
}) {
  return (
    <div className="relative w-full aspect-[16/9] bg-[#1B1F1A] border border-white/10 overflow-hidden">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.045]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0C09]/70 via-transparent to-[#0A0C09]/25" />

      {/* Subtle top Swiss metadata bar */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.08em]">
        <span className="px-2 py-1 bg-[#0A0C09]/75 border border-white/12 text-[#F2F5EC]">
          {index}
        </span>
        {badge && (
          <span className="px-2.5 py-1 bg-[#8CB31D] text-[#0A0C09] font-semibold">
            {badge}
          </span>
        )}
      </div>

      {/* Corner lime hairline accents */}
      <span className="pointer-events-none absolute bottom-3 left-3 w-4 h-4 border-b border-l border-[#8CB31D]/70" />
      <span className="pointer-events-none absolute bottom-3 right-3 w-4 h-4 border-b border-r border-[#8CB31D]/70" />
    </div>
  );
}

export function ProcessImageCard({
  src,
  alt,
  index,
}: {
  src: string;
  alt: string;
  index: string;
}) {
  return (
    <div className="group relative w-full aspect-[16/9] bg-[#1B1F1A] overflow-hidden border border-[#0A0C09]/10">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.04]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0A0C09]/55 via-transparent to-transparent" />
      <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 bg-[#0A0C09]/85 text-[#8CB31D] font-mono-tech text-[10px] tracking-[0.08em] uppercase">
        Step {index}
      </span>
    </div>
  );
}
