import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { ASK_AI_PROVIDERS, FALLBACK_PORTFOLIO } from './data/munib';
import {
  fetchPortfolio,
  recordPageView,
  type Discipline,
  type PortfolioPayload,
} from './lib/api';
import { sound } from './lib/sound';
import {
  AiProviderIcon,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BrandMark,
  ChevronDown,
  CloseIcon,
  EqualizerBars,
} from './components/Icons';
import { CustomCursor, Preloader, RollButton, ScrambleText } from './components/UI';
import { DisciplineImageCard, HeroKineticReel, ProcessImageCard } from './components/Visuals';
import { AsciiStage } from './components/AsciiStage';
import {
  AdminInboxDrawer,
  ContactDrawer,
  DisciplineDetailDrawer,
  ReelModal,
  ServicesDrawer,
} from './components/Drawers';

function formatClock(now: Date, location: string, timeZone: string, gmtLabel: string) {
  const timeStr = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(now);
  const dateStr = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(now);
  return `${location}, ${timeStr}\n${dateStr} (${gmtLabel})`;
}

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [data, setData] = useState<PortfolioPayload>(FALLBACK_PORTFOLIO);
  const [apiConnected, setApiConnected] = useState(false);

  // Baseline-style starting animation handshake: preloader lifts -> hero grid snaps into lock
  const [introReady, setIntroReady] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const [soundOn, setSoundOn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [headerTheme, setHeaderTheme] = useState<'hero' | 'dark' | 'paper' | 'ascii'>('hero');
  const [activeNav, setActiveNav] = useState<'home' | 'services' | 'skills' | 'about' | 'contact'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Drawers & Modals
  const [servicesOpen, setServicesOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState('');
  const [adminOpen, setAdminOpen] = useState(false);
  const [selectedDiscipline, setSelectedDiscipline] = useState<Discipline | null>(null);
  const [reelOpen, setReelOpen] = useState(false);

  // Rail sync & carousels
  const [activeDiscIdx, setActiveDiscIdx] = useState(-1);
  const [railSlide, setRailSlide] = useState(0);
  const [railPaused, setRailPaused] = useState(false);
  const [skillSlide, setSkillSlide] = useState(0);
  const [skillPaused, setSkillPaused] = useState(false);

  // Scroll-driven statement word reveal
  const statementRef = useRef<HTMLDivElement>(null);
  const [statementProgress, setStatementProgress] = useState(0);

  // FAQ state
  const [faqCatId, setFaqCatId] = useState<string>(FALLBACK_PORTFOLIO.faqCategories[0].id);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const { profile } = data;
  const [clockText, setClockText] = useState(() =>
    formatClock(new Date(), profile.location, profile.timeZone, profile.gmtLabel),
  );

  // Hydrate live content & metrics from Express + SQLite backend
  useEffect(() => {
    let active = true;
    fetchPortfolio()
      .then((payload) => {
        if (!active) return;
        setData(payload);
        setApiConnected(true);
      })
      .catch(() => {
        // Fallback keeps frontend functional when opened purely statically
      });
    void recordPageView().then((views) => {
      if (active && views !== null) {
        setData((prev) => ({ ...prev, metrics: { ...prev.metrics, pageViews: views } }));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => sound.subscribe(setSoundOn), []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(formatClock(new Date(), profile.location, profile.timeZone, profile.gmtLabel));
    }, 1000);
    return () => window.clearInterval(id);
  }, [profile.location, profile.timeZone, profile.gmtLabel]);

  // Lenis buttery smooth scroll
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const locked =
      servicesOpen ||
      contactOpen ||
      adminOpen ||
      Boolean(selectedDiscipline) ||
      reelOpen ||
      mobileMenuOpen;
    if (locked) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, [servicesOpen, contactOpen, adminOpen, selectedDiscipline, reelOpen, mobileMenuOpen]);

  const scrollTo = useCallback((selector: string) => {
    setMobileMenuOpen(false);
    if (selector === '#top') {
      if (lenisRef.current) lenisRef.current.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.querySelector<HTMLElement>(selector);
    if (!target) return;
    if (lenisRef.current) lenisRef.current.scrollTo(target, { offset: 0 });
    else target.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (railPaused) return;
    const t = window.setInterval(() => {
      setRailSlide((i) => (i + 1) % data.railSlides.length);
    }, 6000);
    return () => window.clearInterval(t);
  }, [railPaused, railSlide, data.railSlides.length]);

  useEffect(() => {
    if (skillPaused) return;
    const t = window.setInterval(() => {
      setSkillSlide((i) => (i + 1) % data.skillGroups.length);
    }, 6000);
    return () => window.clearInterval(t);
  }, [skillPaused, skillSlide, data.skillGroups.length]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.52);

      if (statementRef.current) {
        const rect = statementRef.current.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = Math.max(0, Math.min(1, (vh * 0.8 - rect.top) / (vh * 0.65 + rect.height * 0.4)));
        setStatementProgress(p);
      }

      const cards = document.querySelectorAll<HTMLElement>('[data-disc-idx]');
      let found = -1;
      cards.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= window.innerHeight * 0.55 && r.bottom >= window.innerHeight * 0.25) {
          found = Number(el.dataset.discIdx);
        }
      });
      setActiveDiscIdx(found);

      const order: { id: string; key: typeof activeNav }[] = [
        { id: 'contact', key: 'contact' },
        { id: 'skills', key: 'skills' },
        { id: 'about', key: 'about' },
        { id: 'services', key: 'services' },
        { id: 'home', key: 'home' },
      ];
      for (const item of order) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.42) {
          setActiveNav(item.key);
          break;
        }
      }

      const probeY = 48;
      const footerEl = document.getElementById('contact');
      const asciiEl = document.querySelector<HTMLElement>('section[aria-label="Interactive ASCII portrait"]');
      const paperEl = document.getElementById('paper-zone');
      const servicesEl = document.getElementById('services');
      const isAt = (el: HTMLElement | null) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top <= probeY && r.bottom > probeY;
      };
      if (isAt(footerEl)) setHeaderTheme('dark');
      else if (isAt(asciiEl)) setHeaderTheme('ascii');
      else if (isAt(paperEl)) setHeaderTheme('paper');
      else if (isAt(servicesEl) || window.scrollY > 24) setHeaderTheme('dark');
      else setHeaderTheme('hero');
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const revealVisible = () => {
      for (const el of nodes) {
        if (el.getAttribute('data-reveal') === 'true') continue;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.96 && r.bottom > 0) {
          el.setAttribute('data-reveal', 'true');
        }
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', 'true');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05 },
    );
    nodes.forEach((n) => io.observe(n));
    window.addEventListener('scroll', revealVisible, { passive: true });
    revealVisible();
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', revealVisible);
    };
  }, [data.disciplines.length]);

  const openContact = (subject = '') => {
    setContactSubject(subject);
    sound.playDrawer(true);
    setContactOpen(true);
  };

  const refreshMetrics = () => {
    void fetchPortfolio()
      .then((p) => {
        setData(p);
        setApiConnected(true);
      })
      .catch(() => {});
  };

  const headerClass = {
    hero: 'bg-transparent text-[#F2F5EC] border-b border-transparent',
    dark: 'bg-[#0A0C09]/88 text-[#F2F5EC] border-b border-[#8CB31D]/20 backdrop-blur-md',
    paper: 'bg-[#EFF3E8]/92 text-[#0A0C09] border-b border-[#0A0C09]/12 backdrop-blur-md',
    ascii: 'bg-[#0A0C09]/85 text-[#F2F5EC] border-b border-[#8CB31D]/25 backdrop-blur-md',
  }[headerTheme];
  const isHeaderDark = headerTheme !== 'paper';

  const activeDisc = activeDiscIdx >= 0 ? data.disciplines[activeDiscIdx] : null;
  const currentFaq = data.faqCategories.find((c) => c.id === faqCatId) ?? data.faqCategories[0];
  const statementPara1 =
    'I engineer full-stack web products, AI automation systems for real business leverage, and security research backed by Microsoft MSRC recognition.';
  const statementPara2 =
    'RAG pipelines, n8n workflows, and agentic apps run cleanly alongside MERN/Next.js interfaces — hardened from the first commit through SQLite/MongoDB persistence and deployment.';
  const para2Words = statementPara2.split(' ');

  return (
    <div className={`relative min-h-screen w-full overflow-x-clip ${introReady ? 'intro-ready' : ''}`}>
      {!preloaderDone && (
        <Preloader
          onRevealStart={() => setIntroReady(true)}
          onDone={() => setPreloaderDone(true)}
        />
      )}
      <CustomCursor />

      {/* FIXED THEME-AWARE SWISS HEADER */}
      <header
        className={`fixed top-0 inset-x-0 z-[200] px-[var(--edge)] pt-4 pb-3 transition-colors duration-300 ${headerClass}`}
      >
        <div className="grid grid-cols-12 items-start gap-4">
          <div className="col-span-6 md:col-span-5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                sound.playSelect();
                scrollTo('#top');
              }}
              onMouseEnter={() => sound.playTap()}
              className="inline-block focus-visible:outline-1 focus-visible:outline-[#8CB31D]"
            >
              <BrandMark />
            </a>
          </div>

          <div className="hidden md:flex col-span-3 items-center justify-start pt-1">
            <span
              className={`inline-flex items-center gap-2 text-[11.5px] font-medium tracking-[-0.01em] transition-opacity duration-300 ${
                scrolled ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#8CB31D] status-dot" />
              <ScrambleText
                text="MSRC Rewarded · Available"
                triggerKey={scrolled ? 's1' : 's0'}
              />
            </span>
          </div>

          <div className="col-span-6 md:col-span-4 flex items-start justify-end gap-5 md:gap-7">
            <nav aria-label="Primary navigation" className="hidden md:flex items-start gap-4">
              <ul className="flex flex-col gap-[2px] text-[12px] font-medium leading-[1.32] tracking-[-0.01em] min-w-[78px]">
                {(
                  [
                    { key: 'home', label: 'Home', action: () => scrollTo('#top') },
                    {
                      key: 'services',
                      label: 'Services',
                      action: () => {
                        sound.playDrawer(true);
                        setServicesOpen(true);
                      },
                    },
                    { key: 'skills', label: 'Skills', action: () => scrollTo('#skills') },
                    { key: 'about', label: 'About', action: () => scrollTo('#about') },
                    { key: 'contact', label: 'Contact', action: () => scrollTo('#contact') },
                  ] as const
                ).map((item) => (
                  <li key={item.key}>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playSelect();
                        item.action();
                      }}
                      onMouseEnter={() => sound.playTap()}
                      className="inline-flex items-center gap-1 hover:translate-x-0.5 transition-transform text-left"
                    >
                      {activeNav === item.key && (
                        <span className="font-mono-tech text-[10px] text-[#8CB31D]" aria-hidden="true">
                          &gt;
                        </span>
                      )}
                      <span
                        className={
                          activeNav === item.key
                            ? 'opacity-100 font-semibold'
                            : 'opacity-65 hover:opacity-100'
                        }
                      >
                        {item.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                aria-label="Open contact drawer"
                data-cursor-label="TALK"
                onClick={() => openContact()}
                onMouseEnter={() => sound.playTap()}
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 hover:scale-110 transition-all duration-300 ${
                  isHeaderDark
                    ? 'bg-[#8CB31D] text-[#0A0C09]'
                    : 'bg-[#0A0C09] text-[#8CB31D]'
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </nav>

            <div className="flex flex-col items-end gap-2.5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => openContact()}
                  onMouseEnter={() => sound.playTap()}
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold tracking-[-0.015em] hover:text-[#8CB31D] transition-colors"
                >
                  <span>Let&apos;s Talk</span>
                  <ArrowUpRight className="w-2.5 h-2.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playSelect();
                    setMobileMenuOpen((v) => !v);
                  }}
                  aria-label="Toggle mobile menu"
                  className={`md:hidden px-2 py-1 border text-[11px] font-mono-tech uppercase ${
                    isHeaderDark ? 'border-[#8CB31D]/45' : 'border-[#0A0C09]/30'
                  }`}
                >
                  {mobileMenuOpen ? 'Close' : 'Menu'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => sound.toggle()}
                aria-label={soundOn ? 'Mute interface audio' : 'Enable interface audio'}
                aria-pressed={soundOn}
                title={soundOn ? 'Sound ON (click to mute)' : 'Sound OFF (click to enable)'}
                data-cursor-label="AUDIO"
                className={`w-8 h-8 flex items-center justify-center transition-colors ${
                  soundOn
                    ? 'bg-[#8CB31D] text-[#0A0C09]'
                    : isHeaderDark
                    ? 'bg-white/12 hover:bg-[#2D3F0E] text-[#F2F5EC]'
                    : 'bg-[#0A0C09]/10 hover:bg-[#8CB31D] text-[#0A0C09]'
                }`}
              >
                <EqualizerBars on={soundOn} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE FULLSCREEN MENU */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[250] bg-[#0A0C09] text-[#F2F5EC] p-6 flex flex-col justify-between md:hidden">
          <div className="flex items-center justify-between">
            <BrandMark />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="w-9 h-9 rounded-full border border-[#8CB31D]/40 flex items-center justify-center"
            >
              <CloseIcon className="w-3.5 h-3.5" />
            </button>
          </div>
          <nav className="flex flex-col gap-4 font-tight text-[36px] font-semibold tracking-[-0.03em]">
            {[
              { label: 'Home', fn: () => scrollTo('#top') },
              {
                label: 'Services',
                fn: () => {
                  setMobileMenuOpen(false);
                  setServicesOpen(true);
                },
              },
              { label: 'Skills', fn: () => scrollTo('#skills') },
              { label: 'About', fn: () => scrollTo('#about') },
              { label: 'Contact', fn: () => scrollTo('#contact') },
            ].map((l) => (
              <button
                key={l.label}
                type="button"
                onClick={l.fn}
                className="text-left hover:text-[#8CB31D] transition-colors"
              >
                {l.label}
              </button>
            ))}
          </nav>
          <div className="text-[12px] text-[#939d89] space-y-1">
            <p className="text-[#8CB31D]">{profile.recognitionBadge}</p>
            <p>{profile.email}</p>
          </div>
        </div>
      )}

      <main>
        {/* =================================================================
            CHAPTER 1: HERO (#1B1F1A surface with exact Baseline grid-snap opening!)
           ================================================================= */}
        <section
          id="home"
          className="relative grain-layer min-h-[100svh] w-full bg-[#1B1F1A] text-[#F2F5EC] flex flex-col justify-between overflow-hidden"
        >
          {/* Subtle atmospheric moss glow from top-right */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-32 w-[560px] h-[560px] rounded-full bg-[#2D3F0E]/60 blur-[120px] z-[1]"
          />

          {/* Baseline signature opening hairlines + gliding crosshair (+) */}
          <div
            aria-hidden="true"
            className="hero-rule-x hidden md:block pointer-events-none absolute top-0 bottom-0 left-[55.5%] w-px bg-[#8CB31D]/28 z-[2]"
          />
          <div
            aria-hidden="true"
            className="hero-rule-y hidden md:block pointer-events-none absolute left-0 right-0 top-[59%] h-px bg-[#8CB31D]/28 z-[2]"
          />
          <div
            aria-hidden="true"
            className="hero-crosshair hidden md:flex pointer-events-none absolute left-[55.5%] top-[59%] z-[3] text-[#8CB31D]"
          >
            <span className="crosshair" />
          </div>

          {/* Upper band */}
          <div className="relative z-[4] grid grid-cols-1 md:grid-cols-[55.5%_44.5%] pt-28 md:pt-8 min-h-[59vh]">
            <div className="flex flex-col justify-end px-[var(--edge)] pb-8 md:pb-10 pt-24 md:pt-40">
              {/* Microsoft MSRC recognition chip */}
              <div className="mb-5 hero-rise" style={{ ['--rise' as string]: 0.5 }}>
                <span className="inline-flex items-center gap-2 px-3 py-1 bg-[#2D3F0E] border border-[#8CB31D]/40 font-mono-tech text-[10.5px] uppercase tracking-[0.07em] text-[#F2F5EC]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8CB31D] status-dot" />
                  {profile.recognitionBadge}
                </span>
              </div>

              <div
                className="flex flex-wrap items-center gap-3 hero-rise"
                style={{ ['--rise' as string]: 1 }}
              >
                <RollButton
                  label="Send a message"
                  variant="lime"
                  size="md"
                  onClick={() => openContact('Project Inquiry')}
                />
                <RollButton
                  label="Explore skills"
                  variant="ghost"
                  size="md"
                  onClick={() => scrollTo('#skills')}
                />
              </div>

              <div
                className="mt-6 max-w-[44ch] space-y-3.5 text-[14px] md:text-[15px] leading-[1.48] hero-rise"
                style={{ ['--rise' as string]: 2 }}
              >
                <p className="text-[#939d89]">{profile.heroSubtext}</p>
                <p>
                  <strong className="font-semibold text-[#F2F5EC]">{profile.heroLeadBold}</strong>{' '}
                  <span className="text-[#939d89]">
                    Based in {profile.location} · live SQLite-backed API &amp; inquiry system.
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between px-[var(--edge)] md:pl-8 pb-8 md:pb-10">
              <p className="hidden md:block text-[12.5px] font-mono-tech text-[#8CB31D] tracking-[0.02em] hero-rise">
                {profile.eyebrow}
              </p>

              <h1
                className="hero-clip font-tight font-semibold text-[clamp(34px,4.05vw,58px)] leading-[1.01] tracking-[-0.038em] max-w-[14ch] mt-auto"
                style={{ ['--rise' as string]: 1.4 }}
              >
                <span className="text-[#939d89]">{profile.heroHeadlineMuted} </span>
                <span className="text-[#F2F5EC]">{profile.heroHeadlineStrong}</span>
              </h1>
            </div>
          </div>

          {/* Lower band: Stats left + Hero AI Visual Reel bloom right */}
          <div className="relative z-[4] grid grid-cols-1 md:grid-cols-[55.5%_44.5%] items-end gap-8 md:gap-0 px-[var(--edge)] md:px-0 py-6 md:py-7 border-t border-white/10 md:border-t-0">
            <div
              className="grid grid-cols-3 gap-4 md:px-[var(--edge)] md:pb-2 hero-rise"
              style={{ ['--rise' as string]: 2.8 }}
            >
              {data.heroStats.map((st) => (
                <div key={st.label}>
                  <p
                    className={`text-[clamp(24px,2.45vw,38px)] leading-none tracking-[-0.035em] text-[#8CB31D] ${
                      st.serif ? 'font-serif-accent' : 'font-tight font-semibold'
                    }`}
                  >
                    {st.value}
                  </p>
                  <p className="mt-1.5 text-[11.5px] font-medium text-[#F2F5EC]/80 leading-tight">
                    {st.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="md:px-8">
              <HeroKineticReel onOpenModal={() => setReelOpen(true)} />
            </div>
          </div>
        </section>

        {/* =================================================================
            CHAPTER 2: OBSIDIAN SPLIT-RAIL (#0A0C09 + AI-generated imagery)
           ================================================================= */}
        <section
          id="services"
          className="relative grain-layer w-full bg-[#0A0C09] text-[#F2F5EC] border-t border-[#8CB31D]/20"
        >
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute top-0 bottom-0 left-[31.8%] w-px bg-[#8CB31D]/18 z-[2]"
          />

          <div className="relative z-[4] grid grid-cols-1 md:grid-cols-[31.8%_68.2%]">
            <aside className="md:sticky md:top-0 md:h-[100svh] flex flex-col justify-between px-[var(--edge)] pt-24 md:pt-28 pb-8 border-b md:border-b-0 border-white/10">
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <RollButton
                    label="Send a message"
                    variant="lime"
                    size="sm"
                    onClick={() => openContact('AI & Full Stack Inquiry')}
                  />
                  <RollButton
                    label="GitHub"
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(profile.socials[0].url, '_blank', 'noreferrer')}
                  />
                </div>

                <div className="hidden md:block max-w-[34ch]">
                  {activeDisc ? (
                    <div key={activeDisc.id} className="space-y-2.5 animate-[heroRise_0.4s_ease-out]">
                      <p className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#8CB31D]">
                        Track {activeDisc.index} / 0{data.disciplines.length}
                      </p>
                      <p className="text-[15px] font-semibold text-[#F2F5EC] tracking-[-0.015em]">
                        {activeDisc.title}
                      </p>
                      <p className="text-[13px] leading-[1.52] text-[#939d89]">
                        {activeDisc.summary}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <p className="text-[14px] font-semibold text-[#F2F5EC]">
                        {profile.fullName}
                      </p>
                      <p className="text-[12.5px] leading-[1.5] text-[#939d89]">
                        Web development, RAG / n8n / agentic AI automation, and Microsoft MSRC
                        security research under one roof.
                      </p>
                      <p className="font-mono-tech text-[10px] text-[#8CB31D]/85 pt-2">
                        {apiConnected
                          ? `API live · ${data.metrics.pageViews} views · SQLite`
                          : 'Offline seed mode'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div
                className="pt-8 md:pt-0"
                onMouseEnter={() => setRailPaused(true)}
                onMouseLeave={() => setRailPaused(false)}
              >
                {activeDisc ? (
                  <div className="space-y-3 border-t border-[#8CB31D]/20 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-[#939d89]">
                        {activeDisc.shortTitle}
                      </span>
                      <RollButton
                        label="Deep Dive"
                        variant="moss"
                        size="sm"
                        onClick={() => {
                          sound.playDrawer(true);
                          setSelectedDiscipline(activeDisc);
                        }}
                      />
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {activeDisc.stack.slice(0, 4).map((t) => (
                        <span key={t} className="font-mono-tech text-[10px] text-[#8CB31D]/80">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[#939d89]">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          aria-label="Previous highlight"
                          onClick={() => {
                            sound.playTap();
                            setRailSlide(
                              (i) => (i - 1 + data.railSlides.length) % data.railSlides.length,
                            );
                          }}
                          className="hover:text-[#8CB31D] transition-colors"
                        >
                          <ArrowLeft />
                        </button>
                        <button
                          type="button"
                          aria-label="Next highlight"
                          onClick={() => {
                            sound.playTap();
                            setRailSlide((i) => (i + 1) % data.railSlides.length);
                          }}
                          className="hover:text-[#8CB31D] transition-colors"
                        >
                          <ArrowRight />
                        </button>
                      </div>
                      <span className="font-mono-tech text-[11px]">
                        {railSlide + 1}/{data.railSlides.length}
                      </span>
                    </div>

                    <div className="flex items-end gap-3.5">
                      <span className="font-serif-accent text-[40px] leading-none text-[#8CB31D]">
                        {data.railSlides[railSlide].value}
                      </span>
                      <p className="text-[11.5px] leading-[1.35] text-[#939d89] max-w-[24ch] pb-1">
                        {data.railSlides[railSlide].caption}
                      </p>
                    </div>

                    <div className="h-[1px] w-full bg-white/12 overflow-hidden">
                      <div
                        key={railSlide}
                        data-paused={railPaused}
                        className="stat-progress-bar h-full w-full bg-[#8CB31D]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </aside>

            <div className="px-[var(--edge)] md:px-10 pb-24">
              <div className="hidden md:flex -ml-[48.5px] pt-28 pb-4 text-[#8CB31D]">
                <span className="crosshair" />
              </div>

              {/* Scroll-illuminated statement */}
              <div ref={statementRef} className="py-12 md:py-16 space-y-10 max-w-[780px]">
                <h2 className="font-tight font-medium text-[clamp(26px,3.3vw,46px)] leading-[1.12] tracking-[-0.03em] text-[#F2F5EC]">
                  {statementPara1}
                </h2>
                <p className="font-tight font-medium text-[clamp(22px,2.7vw,38px)] leading-[1.16] tracking-[-0.025em]">
                  {para2Words.map((word, idx) => {
                    const threshold = idx / Math.max(1, para2Words.length);
                    const lit = statementProgress >= threshold * 0.92;
                    return (
                      <span
                        key={`${word}-${idx}`}
                        className={`transition-colors duration-300 ${
                          lit ? 'text-[#8CB31D]' : 'text-[#F2F5EC]/20'
                        }`}
                      >
                        {word}{' '}
                      </span>
                    );
                  })}
                </p>
              </div>

              <div className="border-t border-white/12 pt-14 pb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#8CB31D] mb-2">
                    Core Capabilities
                  </p>
                  <h3 className="font-tight font-semibold text-[clamp(28px,3.4vw,48px)] leading-none tracking-[-0.035em]">
                    Three pillars. Zero compromise.
                  </h3>
                </div>
                <p className="text-[13px] text-[#939d89] max-w-[36ch]">
                  Click any track to inspect deliverables, security architecture, and full tooling.
                </p>
              </div>

              <div className="space-y-24 pt-6">
                {data.disciplines.map((disc, idx) => (
                  <article
                    key={disc.id}
                    data-disc-idx={idx}
                    className="group space-y-6 pb-16 border-b border-white/10 last:border-b-0"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        sound.playDrawer(true);
                        setSelectedDiscipline(disc);
                      }}
                      onMouseEnter={() => sound.playTap()}
                      data-cursor-label="INSPECT"
                      data-reveal=""
                      className="block w-full text-left overflow-hidden"
                    >
                      <DisciplineImageCard
                        src={disc.image}
                        alt={disc.title}
                        index={disc.index}
                        badge={disc.badge}
                      />
                    </button>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      <div className="lg:col-span-7 space-y-3">
                        <div className="flex items-center gap-3">
                          <span className="font-mono-tech text-[11px] text-[#8CB31D]">
                            {disc.index}
                          </span>
                          <h4 className="font-tight font-semibold text-[clamp(22px,2.4vw,30px)] tracking-[-0.025em]">
                            {disc.title}
                          </h4>
                        </div>
                        <p className="text-[14.5px] leading-relaxed text-[#939d89] max-w-[56ch]">
                          {disc.body[0]}
                        </p>
                      </div>

                      <div className="lg:col-span-5 flex flex-col lg:items-end gap-4">
                        <div className="grid grid-cols-2 gap-5 w-full lg:w-auto">
                          {disc.metrics.map((m) => (
                            <div key={m.label}>
                              <p className="font-tight font-semibold text-[28px] leading-none tracking-[-0.03em] text-[#8CB31D]">
                                {m.value}
                              </p>
                              <p className="mt-1 text-[11px] text-[#939d89]">{m.label}</p>
                            </div>
                          ))}
                        </div>

                        <RollButton
                          label="Open breakdown"
                          variant="moss"
                          size="sm"
                          className="w-fit self-start lg:self-end"
                          onClick={() => {
                            sound.playDrawer(true);
                            setSelectedDiscipline(disc);
                          }}
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-8 p-6 md:p-8 border border-[#8CB31D]/30 bg-[#1B1F1A] flex flex-wrap items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-[48ch]">
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#8CB31D]">
                    Public Repositories &amp; Research
                  </p>
                  <p className="font-tight font-semibold text-[22px] tracking-[-0.025em]">
                    Explore source code on GitHub
                  </p>
                  <p className="text-[13.5px] text-[#939d89]">
                    Inspect open-source builds, automation tools, and experiments directly at
                    github.com/mistermunib.
                  </p>
                </div>
                <RollButton
                  label="github.com/mistermunib"
                  variant="lime"
                  onClick={() => window.open(profile.socials[0].url, '_blank', 'noreferrer')}
                />
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            CHAPTER 3: BOTANICAL BONE-WHITE EDITORIAL (#EFF3E8)
           ================================================================= */}
        <div
          id="paper-zone"
          className="relative grain-layer grain-light bg-[#EFF3E8] text-[#0A0C09]"
        >
          {/* ABOUT */}
          <section
            id="about"
            className="relative z-[2] px-[var(--edge)] py-24 md:py-32 border-b border-[#0A0C09]/10"
          >
            <div className="grid grid-cols-1 md:grid-cols-[31.8%_68.2%] gap-10 md:gap-0">
              <div className="md:pr-10 flex flex-col justify-between gap-8">
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#2D3F0E] mb-2">
                    About Me
                  </p>
                  <h2 className="font-tight font-semibold text-[clamp(30px,3.2vw,44px)] leading-[1.05] tracking-[-0.035em]">
                    My journey.
                  </h2>
                </div>

                <div className="max-w-[268px] space-y-3">
                  <div
                    className="overflow-hidden border border-[#0A0C09]/15 bg-[#1B1F1A] aspect-square"
                    data-reveal=""
                  >
                    <img
                      src={profile.portrait}
                      alt={profile.fullName}
                      className="w-full h-full object-cover contrast-[1.06] hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[12px]">
                    <div>
                      <p className="font-semibold text-[#0A0C09]">{profile.fullName}</p>
                      <p className="text-[#4b5244]">MSRC Rewarded Bug Hunter</p>
                    </div>
                    <span className="font-mono-tech text-[10px] text-[#2D3F0E] font-semibold">
                      {profile.location}
                    </span>
                  </div>
                </div>
              </div>

              <div className="md:pl-10 md:border-l border-[#0A0C09]/10 space-y-10">
                <p className="font-tight font-medium text-[clamp(22px,2.5vw,34px)] leading-[1.2] tracking-[-0.025em] max-w-[30ch]">
                  {profile.aboutIntro}
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-[14.5px] leading-[1.6] text-[#2e3429] max-w-[78ch]">
                  {profile.journey.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>

                <div className="pt-2 flex flex-wrap gap-3 items-center">
                  <RollButton
                    label="Let's connect"
                    variant="dark"
                    onClick={() => openContact('Collaboration Inquiry')}
                  />
                  <span className="px-3 py-2 bg-[#2D3F0E] text-[#8CB31D] font-mono-tech text-[10.5px] uppercase tracking-[0.06em]">
                    Microsoft MSRC Rewarded
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* SKILLS & TECHNOLOGIES */}
          <section
            id="skills"
            className="relative z-[2] py-24 md:py-28 border-b border-[#0A0C09]/10 overflow-hidden"
          >
            <div className="px-[var(--edge)] grid grid-cols-1 md:grid-cols-[31.8%_68.2%] gap-10 md:gap-0 mb-14">
              <div className="md:pr-10 space-y-4">
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#2D3F0E]">
                  Skills &amp; Architecture
                </p>
                <h2 className="font-tight font-semibold text-[clamp(28px,3.1vw,42px)] leading-[1.06] tracking-[-0.035em]">
                  Tools powering every build.
                </h2>

                <div
                  className="pt-4 space-y-3 max-w-[280px]"
                  onMouseEnter={() => setSkillPaused(true)}
                  onMouseLeave={() => setSkillPaused(false)}
                >
                  <div className="flex items-center justify-between text-[#4b5244]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Previous skill group"
                        onClick={() => {
                          sound.playTap();
                          setSkillSlide(
                            (i) => (i - 1 + data.skillGroups.length) % data.skillGroups.length,
                          );
                        }}
                        className="hover:text-[#0A0C09]"
                      >
                        <ArrowLeft />
                      </button>
                      <button
                        type="button"
                        aria-label="Next skill group"
                        onClick={() => {
                          sound.playTap();
                          setSkillSlide((i) => (i + 1) % data.skillGroups.length);
                        }}
                        className="hover:text-[#0A0C09]"
                      >
                        <ArrowRight />
                      </button>
                    </div>
                    <span className="font-mono-tech text-[11px]">
                      {skillSlide + 1}/{data.skillGroups.length}
                    </span>
                  </div>
                  <p className="font-serif-accent text-[22px] leading-tight text-[#0A0C09]">
                    {data.skillGroups[skillSlide].title}
                  </p>
                  <p className="text-[12.5px] text-[#4b5244]">
                    {data.skillGroups[skillSlide].subtitle}
                  </p>
                  <div className="h-[2px] w-full bg-[#0A0C09]/10 overflow-hidden">
                    <div
                      key={skillSlide}
                      data-paused={skillPaused}
                      className="stat-progress-bar h-full w-full bg-[#8CB31D]"
                    />
                  </div>
                </div>
              </div>

              <div className="md:pl-10 md:border-l border-[#0A0C09]/10 grid grid-cols-1 sm:grid-cols-3 gap-6">
                {data.skillGroups.map((group, idx) => (
                  <div
                    key={group.id}
                    onMouseEnter={() => {
                      sound.playTap();
                      setSkillSlide(idx);
                    }}
                    className={`p-5 border transition-colors ${
                      skillSlide === idx
                        ? 'border-[#2D3F0E] bg-[#e3e8d8]'
                        : 'border-[#0A0C09]/12 bg-white/70 hover:border-[#2D3F0E]/60'
                    }`}
                  >
                    <p className="font-mono-tech text-[10px] text-[#2D3F0E] font-semibold mb-3">
                      {group.index}
                    </p>
                    <h3 className="font-tight font-semibold text-[18px] tracking-[-0.02em] mb-4">
                      {group.title}
                    </h3>
                    <ul className="space-y-2 text-[13.5px] text-[#22271e]">
                      {group.items.map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-[#8CB31D] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="marquee-wrap border-t border-b border-[#0A0C09]/10 py-5 bg-[#e3e8d8] overflow-hidden">
              <div className="marquee-track items-center gap-10">
                {[...data.technologies, ...data.technologies].map((tech, idx) => (
                  <span
                    key={`${tech}-${idx}`}
                    className="font-tight font-medium text-[clamp(18px,2vw,26px)] tracking-[-0.03em] text-[#4b5244] hover:text-[#0A0C09] transition-colors whitespace-nowrap flex items-center gap-10"
                  >
                    <span>{tech}</span>
                    <span className="text-[#8CB31D] text-[14px]" aria-hidden="true">
                      /
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* PROCESS — 3 STEPS WITH AI-GENERATED PHOTOGRAPHY */}
          <section className="relative z-[2] px-[var(--edge)] py-24 md:py-32 border-b border-[#0A0C09]/10">
            <h2 className="font-tight font-semibold text-[clamp(32px,4.1vw,58px)] leading-[1.02] tracking-[-0.038em] mb-14 max-w-[14ch]">
              Three steps.
              <br />
              Built to hold up.
            </h2>

            <div className="divide-y divide-[#0A0C09]/10 border-t border-[#0A0C09]/10">
              {data.processSteps.map((step) => (
                <article
                  key={step.index}
                  className="py-12 md:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-stretch"
                >
                  <div className="md:col-span-8" data-reveal="">
                    <ProcessImageCard src={step.image} alt={step.title} index={step.index} />
                  </div>

                  <div className="md:col-span-4 flex flex-col justify-between gap-8">
                    <div className="space-y-3">
                      <h3 className="font-tight font-semibold text-[clamp(22px,2.2vw,30px)] leading-[1.1] tracking-[-0.025em]">
                        {step.title}
                      </h3>
                      <p className="text-[14px] leading-[1.58] text-[#4b5244]">
                        {step.description}
                      </p>
                    </div>

                    <div className="flex items-end justify-between gap-4">
                      <div className="flex flex-wrap gap-1.5">
                        {step.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 border border-[#2D3F0E]/35 bg-white/60 text-[11px] font-medium text-[#2D3F0E]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <span
                        aria-hidden="true"
                        className="font-tight font-medium text-[clamp(56px,7vw,96px)] leading-[0.82] tracking-[-0.05em] text-[#2D3F0E]/16 select-none"
                      >
                        {step.index}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section className="relative z-[2] px-[var(--edge)] py-24 md:py-32">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">
              <div className="lg:col-span-4 space-y-8">
                <h2 className="font-tight font-semibold text-[clamp(28px,2.7vw,38px)] leading-[1.08] tracking-[-0.03em] max-w-[16ch]">
                  The things worth asking before we build.
                </h2>

                <div className="flex items-center gap-4 pt-2 max-w-[290px]">
                  <img
                    src={profile.portrait}
                    alt={profile.fullName}
                    className="w-16 h-16 object-cover border border-[#0A0C09]/15 shrink-0"
                  />
                  <div className="text-[12.5px] leading-snug">
                    <p className="font-semibold text-[#0A0C09]">{profile.fullName}</p>
                    <p className="text-[#4b5244]">{profile.location}</p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-[#2D3F0E] font-medium underline underline-offset-4 hover:text-[#0A0C09]"
                    >
                      {profile.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-6">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[clamp(19px,1.9vw,26px)] leading-tight tracking-[-0.02em]">
                  {data.faqCategories.map((cat, i) => {
                    const active = cat.id === faqCatId;
                    return (
                      <span key={cat.id} className="inline-flex items-baseline gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            sound.playSelect();
                            setFaqCatId(cat.id);
                            setOpenFaqIdx(0);
                          }}
                          onMouseEnter={() => sound.playTap()}
                          className={`transition-colors ${
                            active
                              ? 'font-serif-accent text-[#0A0C09]'
                              : 'font-tight font-medium text-[#0A0C09]/30 hover:text-[#2D3F0E]'
                          }`}
                        >
                          {cat.label}
                        </button>
                        {i < data.faqCategories.length - 1 && (
                          <span className="text-[#0A0C09]/20 font-light">/</span>
                        )}
                      </span>
                    );
                  })}
                </div>

                <div className="divide-y divide-[#0A0C09]/12 border-t border-b border-[#0A0C09]/12">
                  {currentFaq.items.map((item, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div key={item.q} className={isOpen ? 'bg-[#e3e8d8]' : 'bg-transparent'}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => {
                            sound.playSelect();
                            setOpenFaqIdx(isOpen ? -1 : idx);
                          }}
                          onMouseEnter={() => sound.playTap()}
                          className="w-full flex items-center justify-between gap-4 px-4 py-4 text-left"
                        >
                          <span className="font-tight font-semibold text-[16px] md:text-[17px] tracking-[-0.02em]">
                            {item.q}
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 shrink-0 text-[#2D3F0E] transition-transform duration-300 ${
                              isOpen ? 'rotate-180' : 'rotate-0'
                            }`}
                          />
                        </button>
                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                            isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <p className="px-4 pb-5 text-[13.5px] leading-relaxed text-[#2e3429] max-w-[62ch]">
                              {item.a}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-2 lg:pt-2 space-y-3">
                <p className="text-[12px] font-semibold tracking-[-0.01em] text-[#0A0C09]">
                  Ask AI about Munib
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  {ASK_AI_PROVIDERS.map((p) => (
                    <a
                      key={p.id}
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Ask ${p.name} about Munib Ahmad`}
                      title={`Ask ${p.name}`}
                      onMouseEnter={() => sound.playTap()}
                      onClick={() => sound.playSelect()}
                      className="w-8 h-8 bg-white hover:bg-[#8CB31D] border border-[#0A0C09]/12 flex items-center justify-center transition-colors"
                    >
                      <AiProviderIcon id={p.id} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* CHAPTER 4: PHOSPHOR ASCII PORTRAIT FIELD */}
        <AsciiStage portraitSrc={profile.portrait} />
      </main>

      {/* =================================================================
          CHAPTER 5: CINEMATIC FULL-VIEWPORT FOOTER (with AI ambient image)
         ================================================================= */}
      <footer
        id="contact"
        className="relative grain-layer min-h-[100svh] bg-[#0A0C09] text-[#F2F5EC] flex flex-col justify-between overflow-hidden px-[var(--edge)] pt-28 pb-8"
      >
        {/* AI-generated fluted smoked glass architectural ambient backdrop */}
        <img
          src="/images/footer-ambient.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0C09]/85 via-[#0A0C09]/55 to-[#0A0C09]/92"
        />

        {/* Subtle 12-column hairline lime grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid grid-cols-6 md:grid-cols-12"
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="border-r border-[#8CB31D]/[0.06] h-full" />
          ))}
        </div>

        <div className="relative z-[2] flex flex-wrap items-start justify-between gap-4 text-[12px] font-medium">
          <div className="inline-flex items-center gap-2 text-[#F2F5EC]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8CB31D] status-dot" />
            <span>Open to projects · Web · AI Automation · Security</span>
          </div>
          <div className="text-right whitespace-pre-line font-mono-tech text-[11px] leading-[1.45] text-[#8CB31D]">
            {clockText}
          </div>
        </div>

        <div className="relative z-[2] my-auto py-16 flex flex-col items-center text-center gap-6">
          <h2 className="font-tight font-semibold text-[clamp(36px,5.2vw,72px)] leading-[1.01] tracking-[-0.04em] max-w-[14ch]">
            Let&apos;s build something intelligent &amp; secure
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <RollButton
              label="Send a message"
              variant="lime"
              size="lg"
              onClick={() => openContact('Project Inquiry')}
            />
            <RollButton
              label={profile.email}
              variant="ghost"
              size="lg"
              onClick={() => {
                window.location.href = `mailto:${profile.email}`;
              }}
            />
          </div>

          <p className="font-mono-tech text-[11.5px] text-[#939d89]">
            {profile.phoneDisplay} · {profile.location} ·{' '}
            <span className="text-[#8CB31D]">Rewarded by Microsoft MSRC</span>
          </p>
        </div>

        <div className="relative z-[2] flex flex-wrap items-end justify-between gap-6 pt-6 border-t border-white/12">
          <div className="space-y-1.5 max-w-[44ch]">
            <p className="text-[12px] font-semibold text-[#F2F5EC]">{profile.fullName}</p>
            <p className="text-[12px] leading-relaxed text-[#939d89]">
              Web development, RAG/n8n/agentic AI automation, and Microsoft MSRC-rewarded security
              research. © 2026 {profile.fullName}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-5 text-[14.5px] font-tight font-medium tracking-[-0.02em] text-[#939d89]">
              {profile.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  onMouseEnter={() => sound.playTap()}
                  onClick={() => sound.playSelect()}
                  className="hover:text-[#8CB31D] transition-colors"
                >
                  {s.label.split(' ')[0]}
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playDrawer(true);
                setAdminOpen(true);
              }}
              className="px-3 py-1.5 border border-[#8CB31D]/30 font-mono-tech text-[10.5px] uppercase tracking-[0.06em] text-[#8CB31D] hover:bg-[#8CB31D] hover:text-[#0A0C09] transition-colors"
            >
              Inbox
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playSelect();
                scrollTo('#top');
              }}
              aria-label="Scroll to top"
              className="px-3 py-1.5 border border-white/20 text-[10.5px] font-mono-tech uppercase tracking-[0.06em] hover:bg-[#F2F5EC] hover:text-[#0A0C09] transition-colors"
            >
              Top ↑
            </button>
          </div>
        </div>
      </footer>

      <ServicesDrawer
        open={servicesOpen}
        disciplines={data.disciplines}
        onClose={() => setServicesOpen(false)}
        onSelectDiscipline={(d) => setSelectedDiscipline(d)}
        onJumpServices={() => scrollTo('#services')}
      />

      <DisciplineDetailDrawer
        discipline={selectedDiscipline}
        profile={profile}
        onClose={() => setSelectedDiscipline(null)}
        onOpenContact={(subj) => openContact(subj)}
      />

      <ContactDrawer
        open={contactOpen}
        profile={profile}
        defaultSubject={contactSubject}
        onClose={() => setContactOpen(false)}
        onSubmitted={refreshMetrics}
      />

      <AdminInboxDrawer open={adminOpen} onClose={() => setAdminOpen(false)} />
      <ReelModal open={reelOpen} onClose={() => setReelOpen(false)} />
    </div>
  );
}
