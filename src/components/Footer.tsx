import React from 'react';
import type { SocialLink } from '../lib/data';

interface FooterProps {
  fullName?: string;
  socialLinks?: SocialLink[];
}

export default function Footer({ fullName = 'Cris Charles Garcia', socialLinks = [] }: FooterProps) {
  const linksToRender = (socialLinks.length > 0
    ? socialLinks.filter(l => l.showInFooter !== false)
    : [
        { platform: 'GitHub', url: 'https://github.com/ssbg04', icon: 'github', order: 1 },
        { platform: 'Email', url: 'mailto:crischarlesgarcia345@gmail.com', icon: 'mail', order: 2 }
      ]
  ).filter(l => !['facebook', 'tiktok'].includes(l.platform.toLowerCase()));

  return (
    <footer className="relative z-30 pt-10 pb-24 sm:pb-14 border-t border-border-custom bg-background-custom">
      <div className="max-w-[56rem] mx-auto px-4 sm:px-6 flex flex-col gap-6">

        {/* Top Row: Brand */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="font-mono text-sm font-medium text-foreground-custom">
              {fullName}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground-custom mt-0.5">
              Software Developer · Technical Portfolio
            </span>
          </div>
        </div>

        {/* Middle Row: Navigation Links */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3 border-y border-border-custom text-xs font-mono text-muted-foreground-custom">
          <a href="/" className="hover:text-foreground-custom transition-colors">Home</a>
          <span className="text-border-strong">/</span>
          <a href="/projects" className="hover:text-foreground-custom transition-colors">Projects</a>
          <span className="text-border-strong">/</span>
          <a href="/about" className="hover:text-foreground-custom transition-colors">About</a>
          <span className="text-border-strong">/</span>
          <a href="/certifications" className="hover:text-foreground-custom transition-colors">Certifications</a>
          <span className="text-border-strong">/</span>
          <a href="/gallery" className="hover:text-foreground-custom transition-colors">Gallery</a>
          <span className="text-border-strong">/</span>
          <a href="/contact" className="hover:text-foreground-custom transition-colors">Contact</a>
          <span className="text-border-strong">/</span>
          <a href="https://card.crischarles.com" target="_blank" rel="noopener noreferrer" className="hover:text-foreground-custom transition-colors">Card ↗</a>
        </div>

        {/* Bottom Row: Copyright, Socials & Back to Top */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono">
          <p className="text-[11px] text-subtle-custom">
            &copy; {new Date().getFullYear()} {fullName} · All rights reserved
          </p>
          <div className="flex items-center gap-4 sm:gap-5 flex-wrap">
            {linksToRender.map((link) => (
              <a
                key={link.platform}
                href={link.url}
                target={link.url.startsWith('http') ? '_blank' : undefined}
                rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="text-[12px] text-muted-foreground-custom hover:text-foreground-custom transition-colors inline-flex items-center gap-1 font-medium py-1"
              >
                <span>{link.platform}</span>
                <span className="text-[10px]" aria-hidden="true">↗</span>
              </a>
            ))}
            <a
              href="#top"
              aria-label="Scroll back to top"
              className="text-[11px] text-muted-foreground-custom hover:text-foreground-custom transition-colors inline-flex items-center gap-1 font-mono uppercase tracking-wider border border-border-custom px-2 py-0.5 rounded hover:border-border-strong bg-elevated-custom/50"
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
