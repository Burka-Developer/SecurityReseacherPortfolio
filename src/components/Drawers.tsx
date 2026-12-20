import React, { useEffect, useState } from 'react';
import {
  deleteInquiry,
  fetchInquiries,
  submitInquiry,
  updateInquiryStatus,
  type Discipline,
  type InquiryRecord,
  type InquiryStatus,
  type PortfolioPayload,
} from '../lib/api';
import { ArrowLeft, ArrowRight, ArrowUpRight, CloseIcon } from './Icons';
import { RollButton } from './UI';
import { DisciplineImageCard, REEL_SLIDES } from './Visuals';
import { sound } from '../lib/sound';

function DrawerShell({
  open,
  title,
  onClose,
  wide = false,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[300] flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button
        type="button"
        aria-label="Close drawer backdrop"
        className="absolute inset-0 bg-[#0A0C09]/70 backdrop-blur-[3px] transition-opacity"
        onClick={() => {
          sound.playDrawer(false);
          onClose();
        }}
      />
      <div
        className={`relative z-10 h-full bg-[#EFF3E8] text-[#0A0C09] flex flex-col w-full ${
          wide ? 'max-w-[780px]' : 'max-w-[540px]'
        } shadow-2xl border-l border-[#0A0C09]/15 overflow-hidden animate-[slideIn_0.38s_cubic-bezier(0.19,1,0.22,1)]`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#0A0C09]/12 shrink-0">
          <p className="font-semibold text-[15px] tracking-[-0.02em] flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[#8CB31D]" />
            {title}
          </p>
          <button
            type="button"
            onClick={() => {
              sound.playDrawer(false);
              onClose();
            }}
            onMouseEnter={() => sound.playTap()}
            aria-label="Close"
            data-cursor-label="CLOSE"
            className="w-8 h-8 rounded-full border border-[#0A0C09]/20 flex items-center justify-center hover:bg-[#0A0C09] hover:text-[#8CB31D] transition-colors"
          >
            <CloseIcon className="w-3 h-3" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5" data-lenis-prevent>
          {children}
        </div>
      </div>
    </div>
  );
}

export function ServicesDrawer({
  open,
  disciplines,
  onClose,
  onSelectDiscipline,
  onJumpServices,
}: {
  open: boolean;
  disciplines: Discipline[];
  onClose: () => void;
  onSelectDiscipline: (d: Discipline) => void;
  onJumpServices: () => void;
}) {
  return (
    <DrawerShell open={open} title="Capabilities & Systems" onClose={onClose}>
      <div className="space-y-6">
        <div className="space-y-3">
          <h2 className="font-tight font-semibold text-[32px] leading-[1.05] tracking-[-0.03em]">
            Services.
          </h2>
          <p className="text-[14px] leading-relaxed text-[#4b5244] max-w-[44ch]">
            Web development, business AI automation (RAG, n8n, agentic apps), and security research
            engineering — built as one coherent system.
          </p>
          <RollButton
            label="Explore on page"
            variant="dark"
            size="sm"
            onClick={() => {
              onClose();
              onJumpServices();
            }}
          />
        </div>

        <div className="divide-y divide-[#0A0C09]/12 border-t border-b border-[#0A0C09]/12">
          {disciplines.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                sound.playSelect();
                onClose();
                onSelectDiscipline(d);
              }}
              onMouseEnter={() => sound.playTap()}
              data-cursor-label="OPEN"
              className="group w-full py-5 text-left grid grid-cols-12 gap-4 items-stretch hover:bg-[#e3e8d8] transition-colors px-2 -mx-2"
            >
              <div className="col-span-5 overflow-hidden bg-[#1B1F1A]">
                <img
                  src={d.image}
                  alt={d.title}
                  className="w-full h-full aspect-[16/10] object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="col-span-7 flex flex-col justify-between gap-2">
                <div>
                  <h3 className="font-tight font-semibold text-[17.5px] tracking-[-0.02em] group-hover:translate-x-0.5 transition-transform">
                    {d.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#4b5244]">{d.summary}</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[11px] font-semibold text-[#2D3F0E]">
                    {d.index}
                  </span>
                  <span className="text-[11px] font-semibold inline-flex items-center gap-1">
                    Deep dive <ArrowUpRight className="w-2.5 h-2.5" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </DrawerShell>
  );
}

export function DisciplineDetailDrawer({
  discipline,
  profile,
  onClose,
  onOpenContact,
}: {
  discipline: Discipline | null;
  profile: PortfolioPayload['profile'];
  onClose: () => void;
  onOpenContact: (subject?: string) => void;
}) {
  return (
    <DrawerShell
      open={Boolean(discipline)}
      title={discipline ? `${discipline.index} — ${discipline.title}` : ''}
      onClose={onClose}
      wide
    >
      {discipline && (
        <div className="space-y-7">
          <div className="space-y-4">
            <h2 className="font-tight font-semibold text-[clamp(28px,4vw,42px)] leading-[1.03] tracking-[-0.035em]">
              {discipline.headline}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-[#0A0C09]/12 text-[12px]">
              <div>
                <p className="text-[#4b5244] mb-1">Owner</p>
                <p className="font-semibold">{profile.fullName}</p>
              </div>
              <div>
                <p className="text-[#4b5244] mb-1">Track</p>
                <p className="font-semibold">{discipline.shortTitle}</p>
              </div>
              <div>
                <p className="text-[#4b5244] mb-1">Recognition</p>
                <p className="font-semibold text-[#2D3F0E]">Microsoft MSRC</p>
              </div>
              <div>
                <p className="text-[#4b5244] mb-1">Code</p>
                <a
                  href={profile.socials[0].url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold underline underline-offset-4 inline-flex items-center gap-1"
                >
                  GitHub <ArrowUpRight className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>
          </div>

          <DisciplineImageCard
            src={discipline.image}
            alt={discipline.title}
            index={discipline.index}
            badge={discipline.badge}
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
            <div className="md:col-span-4">
              <p className="font-tight font-semibold text-[22px] tracking-[-0.03em]">Overview</p>
            </div>
            <div className="md:col-span-8 space-y-4 text-[14.5px] leading-relaxed text-[#2e3429]">
              {discipline.body.map((para) => (
                <p key={para}>{para}</p>
              ))}
              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-[#0A0C09]/12">
                {discipline.metrics.map((m) => (
                  <div key={m.label}>
                    <p className="font-tight font-semibold text-[32px] leading-none tracking-[-0.04em] text-[#0A0C09]">
                      {m.value}
                    </p>
                    <p className="mt-1 text-[12px] text-[#4b5244]">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#0A0C09]/12">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#4b5244] mb-3">
                Deliverables
              </p>
              <ul className="space-y-2 text-[13.5px] text-[#22271e]">
                {discipline.deliverables.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#8CB31D] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#4b5244] mb-3">
                Stack &amp; Tooling
              </p>
              <div className="flex flex-wrap gap-1.5">
                {discipline.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 border border-[#0A0C09]/15 bg-white text-[12px] font-medium"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#0A0C09]/12">
            <p className="text-[13px] text-[#4b5244]">Interested in {discipline.title.toLowerCase()}?</p>
            <RollButton
              label="Start a conversation"
              variant="lime"
              onClick={() => {
                onClose();
                onOpenContact(`${discipline.title} Inquiry`);
              }}
            />
          </div>
        </div>
      )}
    </DrawerShell>
  );
}

export function ContactDrawer({
  open,
  profile,
  defaultSubject = '',
  onClose,
  onSubmitted,
}: {
  open: boolean;
  profile: PortfolioPayload['profile'];
  defaultSubject?: string;
  onClose: () => void;
  onSubmitted?: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [savedRecord, setSavedRecord] = useState<{ id: number; createdAt: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSubject(defaultSubject);
    if (open) {
      setError('');
      setSavedRecord(null);
    }
  }, [defaultSubject, open]);

  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    subject || `Inquiry from ${name || 'Portfolio'}`,
  )}&body=${encodeURIComponent(`Hi Munib,\n\n${message}\n\n— ${name}\n${email}`)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      sound.playSelect();
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const saved = await submitInquiry({ name, email, subject, message });
      setSavedRecord({ id: saved.id, createdAt: saved.createdAt });
      sound.playSelect();
      onSubmitted?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach backend API.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DrawerShell open={open} title="Send a message" onClose={onClose}>
      <div className="space-y-4">
        <div className="space-y-1.5">
          <h2 className="font-tight font-semibold text-[28px] leading-[1.06] tracking-[-0.03em]">
            Let&apos;s build together.
          </h2>
          <p className="text-[12.5px] leading-relaxed text-[#4b5244]">{profile.contactIntro}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 bg-[#e3e8d8] border border-[#0A0C09]/10 text-[12px]">
          <div>
            <p className="text-[#4b5244] mb-0.5">Email</p>
            <button
              type="button"
              onClick={handleCopy}
              className="font-semibold underline underline-offset-4 hover:text-[#2D3F0E] text-left"
            >
              {copied ? 'Copied!' : profile.email}
            </button>
          </div>
          <div>
            <p className="text-[#4b5244] mb-0.5">Phone</p>
            <a href={profile.phoneHref} className="font-semibold hover:text-[#2D3F0E]">
              {profile.phoneDisplay}
            </a>
          </div>
          <div className="sm:col-span-2 pt-2 border-t border-[#0A0C09]/10 flex items-center justify-between">
            <span className="text-[#4b5244]">{profile.location}</span>
            <div className="flex items-center gap-3">
              {profile.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[11.5px] hover:underline underline-offset-4"
                >
                  {s.label.split(' ')[0]}
                </a>
              ))}
            </div>
          </div>
        </div>

        {savedRecord ? (
          <div className="p-5 bg-[#0A0C09] text-[#F2F5EC] border border-[#8CB31D]/40 space-y-4">
            <div className="flex items-center gap-2 font-mono-tech text-[10.5px] text-[#8CB31D] uppercase tracking-[0.08em]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8CB31D]" />
              Stored in SQLite · Ref #{savedRecord.id}
            </div>
            <p className="font-tight font-semibold text-[22px] tracking-[-0.02em]">
              Message received.
            </p>
            <p className="text-[13px] leading-relaxed text-[#939d89]">
              Your inquiry has been validated and persisted to the backend database. You can also send
              an immediate copy via email.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#8CB31D] text-[#0A0C09] text-[12.5px] font-semibold hover:bg-[#a3cc29]"
              >
                Open Email Copy <ArrowUpRight className="w-2.5 h-2.5" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setSavedRecord(null);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="px-4 py-2 border border-white/20 text-[12.5px] hover:border-[#8CB31D]"
              >
                Send another
              </button>
            </div>
          </div>
        ) : (
          <form className="space-y-3" onSubmit={handleSubmit}>
            {error && (
              <div className="px-3.5 py-2.5 bg-[#3b1512] text-[#ffd7d3] text-[12px] border border-red-400/30">
                {error}
              </div>
            )}
            <div className="space-y-1">
              <label htmlFor="c-name" className="block text-[11.5px] font-semibold text-[#2e3429]">
                Your Name
              </label>
              <input
                id="c-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full px-3 py-2 border border-[#0A0C09]/20 bg-white text-[13.5px] focus:outline-none focus:border-[#2D3F0E]"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="c-email" className="block text-[11.5px] font-semibold text-[#2e3429]">
                Your Email
              </label>
              <input
                id="c-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-3 py-2 border border-[#0A0C09]/20 bg-white text-[13.5px] focus:outline-none focus:border-[#2D3F0E]"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="c-subject" className="block text-[11.5px] font-semibold text-[#2e3429]">
                Subject
              </label>
              <input
                id="c-subject"
                type="text"
                required
                minLength={2}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="RAG automation / Web build / Security review"
                className="w-full px-3 py-2 border border-[#0A0C09]/20 bg-white text-[13.5px] focus:outline-none focus:border-[#2D3F0E]"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="c-msg" className="block text-[11.5px] font-semibold text-[#2e3429]">
                Your Message
              </label>
              <textarea
                id="c-msg"
                rows={3}
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your goals, stack, or automation workflow..."
                className="w-full px-3 py-2 border border-[#0A0C09]/20 bg-white text-[13.5px] resize-none focus:outline-none focus:border-[#2D3F0E]"
              />
            </div>
            <RollButton
              type="submit"
              disabled={submitting}
              label={submitting ? 'Sending…' : 'Send Message'}
              variant="lime"
              size="lg"
              className="w-full disabled:opacity-60"
            />
          </form>
        )}
      </div>
    </DrawerShell>
  );
}

// Authenticated admin drawer reading/updating SQLite inquiries (never hardcodes API key)
export function AdminInboxDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [adminKey, setAdminKey] = useState('');
  const [authed, setAuthed] = useState(false);
  const [items, setItems] = useState<InquiryRecord[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async (key: string) => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchInquiries(key);
      setItems(list);
      setAuthed(true);
    } catch (err) {
      setAuthed(false);
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatus = async (id: number, status: InquiryStatus) => {
    try {
      const updated = await updateInquiryStatus(adminKey, id, status);
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
      sound.playSelect();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteInquiry(adminKey, id);
      setItems((prev) => prev.filter((it) => it.id !== id));
      sound.playSelect();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <DrawerShell open={open} title="Admin Inbox (SQLite)" onClose={onClose} wide>
      <div className="space-y-5">
        {!authed ? (
          <form
            className="space-y-4 max-w-[420px]"
            onSubmit={(e) => {
              e.preventDefault();
              void load(adminKey);
            }}
          >
            <p className="text-[13.5px] leading-relaxed text-[#4b5244]">
              Enter your server&apos;s <code className="font-mono-tech text-black">ADMIN_API_KEY</code>{' '}
              (verified via constant-time header check) to inspect or manage inquiries stored in
              SQLite.
            </p>
            {error && (
              <div className="px-3.5 py-2.5 bg-[#3b1512] text-[#ffd7d3] text-[12px]">{error}</div>
            )}
            <input
              type="password"
              required
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="x-admin-key"
              className="w-full px-3.5 py-2.5 border border-[#0A0C09]/25 bg-white font-mono-tech text-[13px] focus:outline-none focus:border-[#2D3F0E]"
            />
            <RollButton
              type="submit"
              disabled={loading}
              label={loading ? 'Verifying…' : 'Unlock Inbox'}
              variant="dark"
            />
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#4b5244]">
                {items.length} Stored Inquiries
              </p>
              <button
                type="button"
                onClick={() => void load(adminKey)}
                className="text-[12px] font-semibold underline underline-offset-4"
              >
                Refresh
              </button>
            </div>
            {error && (
              <div className="px-3.5 py-2 bg-[#3b1512] text-[#ffd7d3] text-[12px]">{error}</div>
            )}
            {items.length === 0 ? (
              <p className="p-6 border border-[#0A0C09]/12 text-[13.5px] text-[#4b5244]">
                No inquiries stored yet. Submit a test message through &ldquo;Send a message&rdquo;.
              </p>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="p-4 bg-white border border-[#0A0C09]/12 space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[14.5px]">{item.subject}</p>
                        <p className="text-[12px] text-[#4b5244]">
                          {item.name} · {item.email} · #{item.id}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 font-mono-tech text-[10px] uppercase ${
                          item.status === 'new'
                            ? 'bg-[#8CB31D] text-[#0A0C09] font-semibold'
                            : 'bg-[#e3e8d8] text-[#2e3429]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-[13px] leading-relaxed text-[#2e3429]">{item.message}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#0A0C09]/8 text-[11.5px]">
                      <span className="font-mono-tech text-[#4b5244]">{item.createdAt}</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            void handleStatus(item.id, item.status === 'read' ? 'archived' : 'read')
                          }
                          className="font-semibold hover:underline underline-offset-4"
                        >
                          {item.status === 'read' ? 'Archive' : 'Mark read'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(item.id)}
                          className="font-semibold text-red-700 hover:underline underline-offset-4"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </DrawerShell>
  );
}

export function ReelModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % REEL_SLIDES.length);
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + REEL_SLIDES.length) % REEL_SLIDES.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const slide = REEL_SLIDES[idx];

  return (
    <div
      className="fixed inset-0 z-[350] bg-[#0A0C09]/95 text-[#F2F5EC] flex flex-col justify-between p-6 md:p-10"
      role="dialog"
      aria-modal="true"
      aria-label="Showcase reel"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#8CB31D]">
            {String(idx + 1).padStart(2, '0')} / 0{REEL_SLIDES.length}
          </p>
          <p className="font-tight font-semibold text-[18px] tracking-[-0.02em]">{slide.label}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            sound.playSelect();
            onClose();
          }}
          aria-label="Close reel"
          data-cursor-label="CLOSE"
          className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center hover:bg-[#8CB31D] hover:text-[#0A0C09] hover:border-[#8CB31D] transition-colors"
        >
          <CloseIcon className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="relative w-full max-w-[980px] mx-auto aspect-[16/9] border border-[#8CB31D]/30 overflow-hidden bg-[#1B1F1A]">
        <img src={slide.image} alt={slide.label} className="w-full h-full object-cover" />
      </div>

      <div className="flex items-center justify-between">
        <p className="text-[13px] text-[#939d89]">{slide.caption}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setIdx((i) => (i - 1 + REEL_SLIDES.length) % REEL_SLIDES.length);
            }}
            aria-label="Previous slide"
            className="w-9 h-9 border border-white/20 flex items-center justify-center hover:bg-[#8CB31D] hover:text-[#0A0C09] hover:border-[#8CB31D] transition-colors"
          >
            <ArrowLeft />
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setIdx((i) => (i + 1) % REEL_SLIDES.length);
            }}
            aria-label="Next slide"
            className="w-9 h-9 border border-white/20 flex items-center justify-center hover:bg-[#8CB31D] hover:text-[#0A0C09] hover:border-[#8CB31D] transition-colors"
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
