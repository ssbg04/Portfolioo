import React from 'react';
import type { SocialLink } from '../lib/data';
import ppDay from '../assets/pp-day.webp';
import ppNight from '../assets/pp-night.webp';

interface HeroProps {
  fullName: string;
  title: string;
  valueProposition: string;
  heroImage?: string;
  heroImageNight?: string;
  isAvailable?: boolean;
  availabilityStatus?: string;
  socialLinks?: SocialLink[];
  resumeFile?: string;
}

export default function Hero({
  fullName,
  title,
  valueProposition,
  heroImage,
  heroImageNight,
  isAvailable = true,
  availabilityStatus = 'Available for opportunities',
  socialLinks = [],
  resumeFile = '/CV-Cris-Charles-Garcia.pdf'
}: HeroProps) {
  const linksToRender = (socialLinks.length > 0
    ? socialLinks.filter(l => l.showInHero !== false)
    : [
        { platform: "GitHub", url: "https://github.com/ssbg04", icon: "github", order: 1 },
        { platform: "LinkedIn", url: "https://www.linkedin.com/in/cris-charles-garcia/", icon: "linkedin", order: 2 },
        { platform: "Email", url: "mailto:crischarlesgarcia345@gmail.com", icon: "mail", order: 3 }
      ]
  ).filter(l => !['facebook', 'tiktok'].includes(l.platform.toLowerCase()));

  const dayImg = heroImage || (ppDay as any).src || ppDay;
  const nightImg = heroImageNight || heroImage || (ppNight as any).src || ppNight;

  const renderPortraitImages = (size: number) =>
    nightImg && nightImg !== dayImg ? (
      <>
        <img
          src={dayImg}
          alt={fullName}
          width={size}
          height={size}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover dark:hidden transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <img
          src={nightImg}
          alt={fullName}
          width={size}
          height={size}
          loading="lazy"
          fetchPriority="auto"
          decoding="async"
          className="w-full h-full object-cover hidden dark:block dark:brightness-95 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </>
    ) : (
      <img
        src={dayImg}
        alt={fullName}
        width={size}
        height={size}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="w-full h-full object-cover dark:brightness-95 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      />
    );

  return (
    <section
      id="home"
      className="relative pt-6 sm:pt-10 md:pt-12 pb-10 sm:pb-12 border-b border-border-custom bryl-entrance stagger-1"
    >
      <div className="max-w-[56rem] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 md:gap-10 items-center">

          {/* Main Editorial Bio */}
          <div className="md:col-span-8 flex flex-col items-start text-left">

            {/* Live Availability Status Indicator */}
            {isAvailable !== false && (
              <div className="inline-flex items-center gap-2 mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-foreground-custom animate-pulse opacity-80" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground-custom">
                  {availabilityStatus.toLowerCase()}
                </span>
              </div>
            )}

            {/* Mobile Inline Portrait + Name Row / Desktop Stacked */}
            <div className="flex items-center gap-4 md:block mb-3 sm:mb-4 w-full">
              <div className="md:hidden group w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-border-custom p-1 bg-card-custom shadow-xs overflow-hidden shrink-0">
                <div className="w-full h-full rounded-[11px] overflow-hidden bg-elevated-custom">
                  {renderPortraitImages(80)}
                </div>
              </div>

              <div className="min-w-0">
                <h1 className="font-display text-2xl sm:text-4xl md:text-5xl lg:text-[3.25rem] leading-[1.08] tracking-tight text-foreground-custom break-words">
                  {fullName}
                </h1>
                <p className="text-[11px] sm:text-sm font-mono tracking-wider text-muted-foreground-custom mt-1.5 sm:mt-2.5">
                  {title}
                </p>
              </div>
            </div>

            {/* Value Proposition Body */}
            <p className="text-sm sm:text-base leading-relaxed text-foreground-custom/90 mb-6 max-w-xl font-normal">
              {valueProposition}
            </p>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <a
                href="#projects"
                className="bryl-btn-primary"
              >
                <span>View Projects</span>
                <span className="text-[10px]" aria-hidden="true">↓</span>
              </a>

              <a
                href={resumeFile}
                target="_blank"
                rel="noopener noreferrer"
                className="bryl-btn-secondary"
              >
                <span>Download CV</span>
                <span className="text-[10px]" aria-hidden="true">↗</span>
              </a>

              <a
                href="#contact"
                className="hidden sm:inline-flex text-xs font-mono text-muted-foreground-custom hover:text-foreground-custom transition-colors items-center gap-1.5 px-1 py-1"
              >
                <span>Contact</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>

            {/* Social Links (Clean hairline row, no extra text connector) */}
            <div className="flex items-center gap-4 sm:gap-5 flex-wrap mt-6 pt-4 border-t border-border-custom w-full max-w-md">
              {linksToRender.map((link) => {
                const isHttp = link.url.startsWith('http');
                return (
                  <a
                    key={link.platform}
                    href={link.url}
                    target={isHttp ? '_blank' : undefined}
                    rel={isHttp ? 'noopener noreferrer' : undefined}
                    className="text-xs font-mono text-foreground-custom/80 hover:text-foreground-custom transition-colors inline-flex items-center gap-1"
                  >
                    <span>{link.platform}</span>
                    <span className="text-[10px] opacity-60" aria-hidden="true">↗</span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Desktop Portrait Column */}
          <div className="hidden md:flex md:col-span-4 justify-end">
            <div className="group relative w-48 h-48 lg:w-52 lg:h-52 rounded-2xl border border-border-custom p-1.5 bg-card-custom shadow-sm overflow-hidden transition-all duration-300">
              <div className="w-full h-full rounded-[12px] overflow-hidden relative bg-elevated-custom">
                {renderPortraitImages(240)}
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
