import React, { useState } from 'react';
import type { SocialLink } from '../lib/data';
import haptic from '../lib/haptics';

interface ContactFormProps {
  socialLinks?: SocialLink[];
  contactHeading?: string;
  contactSubtitle?: string;
  email?: string;
  hideHeader?: boolean;
}

export default function ContactForm({
  socialLinks = [],
  contactHeading = "Let's Talk.",
  contactSubtitle = "Open to software engineering roles, system architecture consulting, and project collaborations.",
  email = "crischarlesgarcia345@gmail.com",
  hideHeader = false
}: ContactFormProps) {
  const [copied, setCopied] = useState(false);

  const linksToRender = (socialLinks.length > 0
    ? socialLinks.filter(l => l.url && l.url !== '#' && !l.url.includes('/N/A'))
    : [
        { platform: 'GitHub', url: 'https://github.com/ssbg04', icon: 'github', order: 1 },
        { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/cris-charles-garcia/', icon: 'linkedin', order: 2 },
      ]
  ).filter(l => !['facebook', 'tiktok', 'email', 'mail'].includes(l.platform.toLowerCase()) && !l.url.startsWith('mailto:'));

  const handleCopyEmail = async () => {
    haptic.tap();
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback: open mailto if clipboard blocked
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <section id="contact" className={`${hideHeader ? 'pb-12 sm:pb-16' : 'py-12 sm:py-16'} bryl-entrance`}>
      <div className="max-w-[56rem] mx-auto px-4 sm:px-6">

        {!hideHeader && (
          <div className="pb-4 mb-6 sm:mb-8 border-b border-border-custom">
            <h2 className="font-display text-2xl sm:text-3xl tracking-tight text-foreground-custom">
              Contact
            </h2>
          </div>
        )}

        <div className="bryl-card p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
          {/* Left: Pitch */}
          <div className="md:col-span-6">
            <h3 className="font-display text-xl sm:text-2xl text-foreground-custom mb-2.5">
              {contactHeading}
            </h3>
            <p className="text-muted-foreground-custom text-[14px] leading-relaxed font-normal">
              {contactSubtitle}
            </p>
          </div>

          {/* Right: Direct Email Copy + Open Mail + Channels */}
          <div className="md:col-span-6 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-border-custom bg-elevated-custom/70">
              <a
                href={`mailto:${email}`}
                className="text-xs sm:text-[13px] font-mono text-foreground-custom hover:underline truncate"
              >
                {email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="shrink-0 px-2.5 py-1 rounded-md border border-border-custom bg-card-custom hover:border-border-strong text-[11px] font-mono text-foreground-custom transition-colors cursor-pointer active:scale-95"
              >
                {copied ? 'Copied ✓' : 'Copy'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${email}?subject=${encodeURIComponent('Inquiry via Portfolio')}`}
                className="bryl-btn-primary text-xs"
              >
                <span>Open Email</span>
                <span className="text-[10px]" aria-hidden="true">↗</span>
              </a>

              <div className="flex items-center gap-3.5 sm:gap-4 flex-wrap text-xs font-mono pl-1">
                {linksToRender.map((link) => (
                  <a
                    key={link.platform}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground-custom hover:text-foreground-custom transition-colors inline-flex items-center gap-1"
                  >
                    <span>{link.platform}</span>
                    <span className="text-[10px] opacity-60" aria-hidden="true">↗</span>
                  </a>
                ))}
                <a
                  href="https://card.crischarles.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground-custom hover:text-foreground-custom transition-colors inline-flex items-center gap-1"
                >
                  <span>Card</span>
                  <span className="text-[10px] opacity-60" aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
