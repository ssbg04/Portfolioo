import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { SiteSettings } from '../lib/data';
import haptic from '../lib/haptics';
import { useBackToClose } from '../lib/hooks';

interface VirtualBusinessCardProps {
  settings: SiteSettings;
  avatarSrc?: string;
}

export default function VirtualBusinessCard({ settings, avatarSrc }: VirtualBusinessCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [qrPhOpen, setQrPhOpen] = useState(false);
  const [activeQrIdx, setActiveQrIdx] = useState(0);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | 'share' | 'qrph' | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const qrPhAccounts = settings.qrPhAccounts || [];
  const hasQrPh = settings.qrPhEnabled !== false && qrPhAccounts.length > 0;
  const activeQr = qrPhAccounts[activeQrIdx] || qrPhAccounts[0];

  useBackToClose(qrPhOpen, () => setQrPhOpen(false), 'qrph-modal');

  useEffect(() => {
    if (!qrPhOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQrPhOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [qrPhOpen]);

  const phone = '+63 991 497 0689';
  const cleanPhone = '+639914970689';
  const email = settings.email || 'crischarlesgarcia345@gmail.com';
  const website = 'crischarles.com';
  const location = settings.location || 'Laguna, Philippines';
  const title = settings.title ? settings.title.split('|')[0].trim() : 'Software Developer';
  const resolvedAvatar = avatarSrc || settings.heroImage || '/logo.png';

  const toggleFlip = () => {
    haptic.tap();
    setIsFlipped((prev) => !prev);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    cardRef.current.style.setProperty('--mx', `${x.toFixed(1)}%`);
    cardRef.current.style.setProperty('--my', `${y.toFixed(1)}%`);
    cardRef.current.style.setProperty('--sheen-o', '1');
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--sheen-o', '0');
  };

  const copyText = async (value: string, field: 'email' | 'phone' | 'share' | 'qrph', e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    haptic.tap();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField((cur) => (cur === field ? null : cur)), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const downloadVCard = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    haptic.tap();

    const vCardLines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${settings.fullName}`,
      'N:Garcia;Cris Charles;;;',
      `TITLE:${title}`,
      `ORG:${settings.fullName}`,
      `TEL;TYPE=CELL,VOICE:${cleanPhone}`,
      `EMAIL;TYPE=INTERNET,WORK:${email}`,
      'URL;TYPE=WORK:https://crischarles.com',
      'URL;TYPE=CARD:https://card.crischarles.com',
      'ADR;TYPE=WORK:;;Liliw;Laguna;4004;Philippines',
      'NOTE:Full-Stack Software Developer & Systems Specialist',
      'END:VCARD',
    ];

    const blob = new Blob([vCardLines.join('\r\n')], { type: 'text/vcard;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Cris-Charles-Garcia.vcf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleShare = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    haptic.tap();
    const shareUrl = 'https://card.crischarles.com';
    const shareData = {
      title: `${settings.fullName} — Digital Pass`,
      text: `${settings.fullName} · ${title}`,
      url: shareUrl,
    };

    if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.(shareData)) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }

    await copyText(shareUrl, 'share');
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* ─── Tactile Titanium Wallet Pass (3D Flip + Specular Sheen) ─── */}
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={toggleFlip}
        role="button"
        tabIndex={0}
        aria-label={`Digital Titanium Pass for ${settings.fullName}. Showing ${isFlipped ? 'QR back' : 'front'}. Tap to flip.`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFlip();
          }
        }}
        className="w-full max-w-[460px] perspective-1200 cursor-pointer select-none group"
        style={{ '--mx': '50%', '--my': '30%', '--sheen-o': '0' } as React.CSSProperties}
      >
        <div
          className="relative w-full aspect-[1.58/1] sm:aspect-[1.68/1] rounded-[22px] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] preserve-3d shadow-[0_24px_60px_-18px_rgba(0,0,0,0.45)] dark:shadow-[0_24px_60px_-18px_rgba(0,0,0,0.85)]"
          style={{
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* ══════════════════════════════════════════════════
              FRONT: Brushed Titanium Hardware Pass
             ══════════════════════════════════════════════════ */}
          <div
            className="absolute inset-0 w-full h-full rounded-[22px] overflow-hidden p-5 sm:p-6 flex flex-col justify-between text-zinc-100 ring-1 ring-inset ring-white/15 border border-zinc-700/70"
            style={{
              background: 'linear-gradient(135deg, #2b2c31 0%, #17181c 46%, #1f2025 100%)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            {/* Brushed Titanium Micro-Grain */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.07]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(115deg, rgba(255,255,255,0.6) 0px, rgba(255,255,255,0.6) 1px, transparent 1px, transparent 3px)',
              }}
            />

            {/* Interactive Specular Titanium Sheen */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-300"
              style={{
                opacity: 'var(--sheen-o)',
                background:
                  'radial-gradient(280px circle at var(--mx) var(--my), rgba(255,255,255,0.16), transparent 65%)',
              }}
            />

            {/* Top Metallic Rim Highlight */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none" />

            {/* Top Row: Engraved Monogram + Availability + NFC Icon */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-b from-zinc-600/60 to-zinc-800/80 border border-white/15 flex items-center justify-center text-[11px] font-mono font-bold tracking-tight text-zinc-100 shadow-inner">
                  CC
                </div>
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-400">
                  Digital Pass
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                {settings.isAvailable !== false && (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-mono text-zinc-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)] animate-pulse" />
                    <span>Available</span>
                  </span>
                )}
                {/* Contactless / NFC wave icon */}
                <svg className="w-4 h-4 text-zinc-400/80" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.288 15.038a5.25 5.25 0 0 1 7.424 0M5.106 11.856c3.807-3.808 9.98-3.808 13.788 0M1.924 8.674c5.565-5.565 14.587-5.565 20.152 0" />
                </svg>
              </div>
            </div>

            {/* Middle Row: Portrait + Identity */}
            <div className="relative z-10 flex items-center gap-3.5 sm:gap-4 my-auto py-1">
              <div className="w-13 h-13 sm:w-15 sm:h-15 rounded-2xl overflow-hidden border border-white/20 bg-zinc-800 shrink-0 shadow-md ring-2 ring-black/30">
                <img
                  src={resolvedAvatar}
                  alt={settings.fullName}
                  width="60"
                  height="60"
                  loading="eager"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-[22px] font-semibold tracking-tight text-white leading-tight truncate">
                  {settings.fullName}
                </h1>
                <p className="text-xs sm:text-[13px] font-mono text-zinc-300 mt-0.5 truncate">
                  {title}
                </p>
                <p className="text-[10px] font-mono text-zinc-400 mt-1 truncate">
                  {location} · UTC+8
                </p>
              </div>
            </div>

            {/* Bottom Row: One-Tap Copy Pills + Flip Hint */}
            <div className="relative z-10 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                <button
                  type="button"
                  onClick={(e) => copyText(email, 'email', e)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-[10px] sm:text-[11px] font-mono text-zinc-200 transition-colors cursor-pointer active:scale-95 max-w-[190px] sm:max-w-[220px]"
                  title={`Copy ${email}`}
                >
                  <span className="truncate">
                    {copiedField === 'email' ? 'Copied ✓' : email}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => copyText(cleanPhone, 'phone', e)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-[10px] sm:text-[11px] font-mono text-zinc-200 transition-colors cursor-pointer active:scale-95 shrink-0"
                  title={`Copy ${phone}`}
                >
                  <span>{copiedField === 'phone' ? 'Copied ✓' : 'Phone'}</span>
                </button>
              </div>

              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 shrink-0 hidden sm:inline">
                QR ⟲
              </span>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════
              BACK: Scannable Dynamic QR Pass
             ══════════════════════════════════════════════════ */}
          <div
            className="absolute inset-0 w-full h-full rounded-[22px] overflow-hidden p-5 sm:p-6 flex items-center justify-between gap-5 text-zinc-100 ring-1 ring-inset ring-white/15 border border-zinc-700/70"
            style={{
              background: 'linear-gradient(145deg, #1b1c20 0%, #101114 100%)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />

            {/* Left Meta */}
            <div className="relative z-10 flex flex-col justify-between h-full min-w-0 flex-1">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-400 block">
                  Scan to Connect
                </span>
                <p className="text-sm sm:text-base font-semibold text-white mt-1 truncate">
                  {settings.fullName}
                </p>
                <p className="text-[11px] font-mono text-zinc-400 mt-0.5 truncate">
                  card.crischarles.com
                </p>
              </div>

              <div className="flex flex-col gap-1 text-[10px] font-mono text-zinc-400">
                <span className="truncate">{website}</span>
                <span className="truncate">{phone}</span>
                <span className="text-zinc-500 mt-1">Tap card to flip back ⟲</span>
              </div>
            </div>

            {/* Right Scannable QR Code */}
            <div
              className="relative z-10 bg-white p-2 rounded-2xl shadow-lg shrink-0 ring-1 ring-white/20"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src="/card-qr.svg"
                alt="QR code for https://card.crischarles.com"
                width="124"
                height="124"
                loading="lazy"
                className="w-28 h-28 sm:w-32 sm:h-32 block rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ─── Above-the-Fold Primary Action Bar (Thumb-Zone Optimized) ─── */}
      <div className="w-full max-w-[460px] flex flex-col gap-2.5 mt-4">
        <button
          type="button"
          onClick={downloadVCard}
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-foreground-custom text-background-custom font-mono text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all cursor-pointer shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
          </svg>
          <span>Save to Contacts (.vcf)</span>
        </button>

        <div className={`grid gap-2.5 ${hasQrPh ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <button
            type="button"
            onClick={toggleFlip}
            className="min-h-[44px] px-3 py-2.5 rounded-xl border border-border-custom bg-card-custom hover:border-border-strong text-foreground-custom font-mono text-xs font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>{isFlipped ? 'Front' : 'Card QR'}</span>
            <span aria-hidden="true">⟲</span>
          </button>

          {hasQrPh && (
            <button
              type="button"
              onClick={() => {
                haptic.openModal();
                setQrPhOpen(true);
              }}
              className="min-h-[44px] px-3 py-2.5 rounded-xl border border-border-custom bg-card-custom hover:border-border-strong text-foreground-custom font-mono text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
              aria-haspopup="dialog"
              aria-expanded={qrPhOpen}
            >
              <span className="inline-flex h-2 w-2 rounded-full bg-gradient-to-tr from-[#0038A8] via-[#FCD116] to-[#CE1126]" aria-hidden="true" />
              <span>QR Ph</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleShare}
            className="min-h-[44px] px-3 py-2.5 rounded-xl border border-border-custom bg-card-custom hover:border-border-strong text-foreground-custom font-mono text-xs font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>{copiedField === 'share' ? 'Copied ✓' : 'Share'}</span>
            {copiedField !== 'share' && <span aria-hidden="true">↗</span>}
          </button>
        </div>
      </div>

      {/* ─── QR Ph Payment Modal (Multi-Account, Synced with Sanity) ─── */}
      {qrPhOpen && hasQrPh && activeQr && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-modal-fade"
          onClick={() => setQrPhOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="qrph-modal-title"
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-card-custom border border-border-custom shadow-2xl overflow-hidden flex flex-col text-foreground-custom animate-modal-scale max-h-[90dvh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Subtle QR Ph Tricolor Top Accent */}
            <div className="h-1 w-full bg-gradient-to-r from-[#0038A8] via-[#FCD116] to-[#CE1126] shrink-0" />

            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-border-custom flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2 id="qrph-modal-title" className="text-sm font-mono font-semibold tracking-tight text-foreground-custom flex items-center gap-2">
                  <span>QR Ph</span>
                  <span className="text-[10px] font-normal px-2 py-0.5 rounded-full border border-border-custom bg-elevated-custom text-muted-foreground-custom">
                    {activeQr.provider}
                  </span>
                </h2>
                <p className="text-[11px] font-mono text-muted-foreground-custom mt-0.5">
                  Scan with any QR Ph bank or e-wallet
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  haptic.tap();
                  setQrPhOpen(false);
                }}
                aria-label="Close QR Ph modal"
                className="w-8 h-8 rounded-lg border border-border-custom bg-elevated-custom/60 hover:bg-elevated-custom text-muted-foreground-custom hover:text-foreground-custom flex items-center justify-center cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Provider Tabs (when multiple QR Ph accounts exist) */}
            {qrPhAccounts.length > 1 && (
              <div className="px-5 pt-3.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                {qrPhAccounts.map((acc, idx) => {
                  const selected = idx === activeQrIdx;
                  return (
                    <button
                      key={`${acc.provider}-${idx}`}
                      type="button"
                      onClick={() => {
                        haptic.tap();
                        setActiveQrIdx(idx);
                      }}
                      aria-pressed={selected}
                      className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-mono transition-colors cursor-pointer border ${
                        selected
                          ? 'bg-foreground-custom text-background-custom border-foreground-custom font-semibold'
                          : 'bg-elevated-custom/60 text-muted-foreground-custom border-border-custom hover:text-foreground-custom hover:border-border-strong'
                      }`}
                    >
                      {acc.provider}
                    </button>
                  );
                })}
              </div>
            )}

            {/* QR Image Body (High-contrast white frame for reliable scanning) */}
            <div className="p-5 flex flex-col items-center gap-4 overflow-y-auto">
              <div className="w-full max-w-[260px] bg-white p-3 rounded-2xl border border-zinc-200 shadow-sm flex items-center justify-center">
                <img
                  src={activeQr.image}
                  alt={`QR Ph (${activeQr.provider}) for ${activeQr.accountName || settings.fullName}`}
                  loading="eager"
                  decoding="async"
                  className="w-full h-auto max-h-[260px] object-contain rounded-lg"
                />
              </div>

              <div className="w-full text-center">
                <p className="text-sm font-semibold text-foreground-custom">
                  {activeQr.accountName || settings.fullName}
                </p>
                {activeQr.accountNumber && (
                  <button
                    type="button"
                    onClick={(e) => copyText(activeQr.accountNumber!, 'qrph', e)}
                    className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-border-custom bg-elevated-custom/60 hover:border-border-strong text-xs font-mono text-foreground-custom cursor-pointer transition-colors"
                  >
                    <span>
                      {copiedField === 'qrph' ? 'Number Copied ✓' : activeQr.accountNumber}
                    </span>
                  </button>
                )}
              </div>

              <div className="w-full grid grid-cols-2 gap-2 pt-2 border-t border-border-custom">
                <a
                  href={activeQr.image}
                  download={`QRPh-${activeQr.provider.replace(/\s+/g, '-')}-${settings.fullName.replace(/\s+/g, '-')}.png`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-foreground-custom text-background-custom font-mono text-xs font-medium flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
                >
                  <span>Save QR</span>
                  <span aria-hidden="true">↓</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    haptic.tap();
                    setQrPhOpen(false);
                  }}
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-border-custom bg-card-custom hover:border-border-strong font-mono text-xs font-medium text-foreground-custom cursor-pointer transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
