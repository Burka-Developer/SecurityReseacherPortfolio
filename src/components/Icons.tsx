export function ArrowUpRight({ className = 'w-2.5 h-2.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 10" fill="none" className={className} aria-hidden="true">
      <path
        d="M1.5 8.5L8.5 1.5M8.5 1.5H2.5M8.5 1.5V7.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ArrowLeft({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M13 8H3M3 8L7.5 3.5M3 8L7.5 12.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ArrowRight({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ChevronDown({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 5.25L7 9.25L11 5.25"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function CloseIcon({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
      <path
        d="M1.5 1.5L12.5 12.5M12.5 1.5L1.5 12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

// Baseline-inspired 3-bar architectural lockup for Munib Ahmad
export function BrandMark() {
  return (
    <span className="inline-flex flex-col gap-[3px] leading-none select-none" aria-label="Munib Ahmad">
      <span className="flex items-center gap-[5px]">
        <span className="text-[12px] font-semibold tracking-[-0.03em]">Munib</span>
        <span className="block h-[8px] w-[36px] bg-current" />
      </span>
      <span className="block h-[8px] w-[74px] bg-[#8CB31D]" />
      <span className="flex items-center gap-[5px]">
        <span className="block h-[8px] w-[33px] bg-current" />
        <span className="text-[12px] font-semibold tracking-[-0.03em]">Ahmad</span>
      </span>
    </span>
  );
}

export function EqualizerBars({ on }: { on: boolean }) {
  return (
    <span
      className={`inline-flex items-center justify-center gap-[2px] h-4 w-4 ${on ? 'eq-on' : ''}`}
      aria-hidden="true"
    >
      <span className={`eq-b1 block w-[2px] bg-current transition-all ${on ? 'h-3' : 'h-[4px]'}`} />
      <span className={`eq-b2 block w-[2px] bg-current transition-all ${on ? 'h-2' : 'h-[9px]'}`} />
      <span className={`eq-b3 block w-[2px] bg-current transition-all ${on ? 'h-3.5' : 'h-[6px]'}`} />
      <span className={`eq-b4 block w-[2px] bg-current transition-all ${on ? 'h-2.5' : 'h-[4px]'}`} />
    </span>
  );
}

export function AiProviderIcon({ id }: { id: string }) {
  switch (id) {
    case 'chatgpt':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="10" cy="10" r="6.2" />
          <path d="M10 3.8v12.4M4.6 6.9l10.8 6.2M15.4 6.9L4.6 13.1" opacity="0.65" />
        </svg>
      );
    case 'claude':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#d97757]" fill="currentColor">
          <path d="M10 2l1.6 5.4L17 5l-3.6 4.4L18 12l-5.6.4L14 18l-4-4-4 4 1.6-5.6L2 12l4.6-2.6L3 5l5.4 2.4L10 2z" />
        </svg>
      );
    case 'perplexity':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#20808d]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M10 2.5v15M4 6l6 4 6-4M4 14l6-4 6 4M5 3.5v13M15 3.5v13" />
        </svg>
      );
    case 'grok':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M14.5 5.5a6.2 6.2 0 1 0 1.4 6.3M4.5 15.5L15.8 4.2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#4285f4]" fill="currentColor">
          <path d="M10 2c.3 4.3 3.7 7.7 8 8-4.3.3-7.7 3.7-8 8-.3-4.3-3.7-7.7-8-8 4.3-.3 7.7-3.7 8-8z" />
        </svg>
      );
  }
}
