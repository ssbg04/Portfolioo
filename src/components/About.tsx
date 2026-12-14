import React from 'react';
import type { Education, Experience, SiteSettings } from '../lib/data';

interface AboutProps {
  settings: SiteSettings;
  experience: Experience[];
  education?: Education[];
  isPage?: boolean;
  isCompact?: boolean;
}

export default function About({
  settings,
  experience,
  education = [],
  isPage = false,
  isCompact = false
}: AboutProps) {
  const rawParagraphs = (settings.biography && settings.biography.length > 0)
    ? settings.biography
    : [];
  const paragraphs = isPage ? rawParagraphs : rawParagraphs.slice(0, 2);

  const resumeUrl = settings.resumeFile && settings.resumeFile !== '#' ? settings.resumeFile : '/CV-Cris-Charles-Garcia.pdf';
  const hasExperience = experience && experience.length > 0;
  const hasEducation = education && education.length > 0;

  return (
    <section id="about" className="pt-12 sm:pt-16 pb-5 sm:pb-6 bryl-entrance stagger-4">
      <div className="max-w-[56rem] mx-auto px-4 sm:px-6">

        {/* Section Header */}
        <div className="flex items-end justify-between gap-4 pb-4 mb-6 sm:mb-8 border-b border-border-custom">
          {isPage ? (
            <h1 className="font-display text-3xl sm:text-4xl tracking-tight text-foreground-custom">
              Experience &amp; Background
            </h1>
          ) : (
            <h2 className="font-display text-2xl sm:text-3xl tracking-tight text-foreground-custom">
              Experience &amp; Background
            </h2>
          )}
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono text-muted-foreground-custom hover:text-foreground-custom transition-colors inline-flex items-center gap-1 shrink-0"
          >
            <span>CV</span>
            <span className="text-[10px] opacity-60" aria-hidden="true">↗</span>
          </a>
        </div>

        {/* Concise Lead Biography (No redundant environment box) */}
        {paragraphs.length > 0 && (
          <div className="flex flex-col gap-3 text-[14px] sm:text-[15px] leading-relaxed text-foreground-custom/85 max-w-3xl mb-7 sm:mb-8">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}

        {/* Unified Hairline Card: Experience + Education */}
        {!isCompact && (hasExperience || hasEducation) && (
          <div className="bryl-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-border-custom gap-px">

            {/* Work Experience Column */}
            {hasExperience && (
              <div className={`${hasEducation ? 'lg:col-span-7' : 'lg:col-span-12'} p-5 sm:p-6 bg-card-custom flex flex-col gap-5`}>
                <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-muted-foreground-custom">
                  Experience
                </span>

                <div className="flex flex-col gap-5">
                  {experience.map((exp, idx) => {
                    const bullets = exp.description
                      ? (isPage ? exp.description : exp.description.slice(0, 2))
                      : [];
                    return (
                      <div key={idx} className={idx > 0 ? 'pt-5 border-t border-border-custom' : ''}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                          <h3 className="text-sm sm:text-base font-semibold text-foreground-custom">
                            {exp.role}
                          </h3>
                          <span className="text-[11px] font-mono text-subtle-custom shrink-0">
                            {exp.startDate} — {exp.endDate}
                          </span>
                        </div>

                        <p className="text-xs font-mono text-muted-foreground-custom mb-2.5">
                          {exp.company}{exp.employmentType ? ` · ${exp.employmentType}` : ''}{exp.location ? ` · ${exp.location}` : ''}
                        </p>

                        {bullets.length > 0 && (
                          <ul className="flex flex-col gap-1.5 my-2.5 text-[13px] leading-relaxed text-foreground-custom/85">
                            {bullets.map((bullet, bIdx) => (
                              <li key={bIdx} className="flex items-start gap-2">
                                <span className="text-subtle-custom select-none text-[10px] mt-1" aria-hidden="true">▸</span>
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {exp.technologies && exp.technologies.length > 0 && (
                          <div className="pt-2 flex flex-wrap gap-1.5">
                            {exp.technologies.map((t) => (
                              <span key={t} className="tech-tag text-[9px]">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Education Column */}
            {hasEducation && (
              <div className={`${hasExperience ? 'lg:col-span-5' : 'lg:col-span-12'} p-5 sm:p-6 bg-card-custom flex flex-col gap-5`}>
                <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-muted-foreground-custom">
                  Education
                </span>

                <div className="flex flex-col gap-5">
                  {education.map((edu, idx) => (
                    <div key={idx} className={idx > 0 ? 'pt-5 border-t border-border-custom' : ''}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                        <h3 className="text-sm sm:text-base font-semibold text-foreground-custom leading-snug">
                          {edu.degree}
                        </h3>
                        <span className="text-[11px] font-mono text-subtle-custom shrink-0">
                          {edu.startDate} — {edu.endDate}
                        </span>
                      </div>

                      <p className="text-xs font-mono text-muted-foreground-custom mt-0.5">
                        {edu.fieldOfStudy ? `${edu.fieldOfStudy} · ` : ''}{edu.institution}
                      </p>

                      {isPage && edu.achievements && edu.achievements.length > 0 && (
                        <ul className="flex flex-col gap-1.5 my-2.5 text-[13px] leading-relaxed text-foreground-custom/85">
                          {edu.achievements.map((item, aIdx) => (
                            <li key={aIdx} className="flex items-start gap-2">
                              <span className="text-subtle-custom select-none text-[10px] mt-1" aria-hidden="true">▸</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {!isPage && (
          <div className="mt-6 pt-1">
            <a
              href="/about"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground-custom hover:text-foreground-custom transition-colors bryl-link"
            >
              <span>Full Background</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        )}

      </div>
    </section>
  );
}
