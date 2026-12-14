import React from 'react';
import type { SocialLink } from '../lib/data';

interface FooterProps {
  fullName?: string;
  socialLinks?: SocialLink[];
}

export default function Footer({ fullName = 'Cris Charles Garcia', socialLinks = [] }: FooterProps) {
  const linksToRender = (socialLinks.length > 0
    ? socialLinks.filter((l) => l.showInFooter !== false)
    : [
        { platform: 'GitHub', url: 'https://github.com/ssbg04', icon: 'github', order: 1 },
        { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/cris-charles-garcia/', icon: 'linkedin', order: 2 },
        { platform: 'Email', url: 'mailto:crischarlesgarcia345@gmail.com', icon: 'mail', order: 3 },
      ]
  ).filter((l) => !['facebook', 'tiktok'].includes(l.platform.toLowerCase()));

  return (
    <footer className="relative z-30 py-8 sm:py-10 pb-20 sm:pb-10 border-t border-border-custom bg-background-custom">
      <div className="max-w-[56rem] mx-auto px-4 sm:px-6 flex flex-col gap-5">

        {/* Row 1: Identity & Direct Channels */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="font-mono text-sm font-medium text-foreground-custom">
              {fullName}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground-custom mt-0.5">
              Software Developer
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-5 flex-wrap text-xs font-mono">
            {linksToRender.map((link) => (
              <a
                key={link.platform}
                href={link.url}
                target={link.url.startsWith('http') ? '_blank' : undefined}
                rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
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

        {/* Mobile-only Quick Links (Desktop already has fixed left sidebar) */}
        <nav
          className="lg:hidden flex flex-wrap items-center gap-x-4 gap-y-2 py-3 border-y border-border-custom text-xs font-mono text-muted-foreground-custom"
          aria-label="Footer navigation"
        >
          <a href="/" className="hover:text-foreground-custom transition-colors">Home</a>
          <a href="/projects" className="hover:text-foreground-custom transition-colors">Projects</a>
          <a href="/about" className="hover:text-foreground-custom transition-colors">About</a>
          <a href="/certifications" className="hover:text-foreground-custom transition-colors">Certifications</a>
          <a href="/gallery" className="hover:text-foreground-custom transition-colors">Gallery</a>
          <a href="/contact" className="hover:text-foreground-custom transition-colors">Contact</a>
        </nav>

        {/* Row 2: Minimal Colophon & Back to Top */}
        <div className="flex items-center justify-between gap-4 pt-1 lg:pt-4 lg:border-t lg:border-border-custom text-[11px] font-mono text-subtle-custom">
          <p>
            &copy; {new Date().getFullYear()} {fullName}
          </p>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline">Laguna, PH · UTC+8</span>
            <a
              href="#top"
              aria-label="Scroll back to top"
              className="text-muted-foreground-custom hover:text-foreground-custom transition-colors inline-flex items-center gap-1 uppercase tracking-wider border border-border-custom px-2 py-0.5 rounded-md hover:border-border-strong bg-elevated-custom/50"
            >
              <span>Top</span>
              <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}
