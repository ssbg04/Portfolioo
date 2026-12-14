import React, { useState, lazy, Suspense } from 'react';
import type { Certification } from '../lib/data';
import { isDocumentCertificate } from '../lib/cert-utils';
import haptic from '../lib/haptics';

const CertificationModal = lazy(() => import('./CertificationModal'));

interface Props {
  certifications?: Certification[];
  extraCerts?: Certification[];
  isPage?: boolean;
}

type FilterMode = 'all' | 'certificates' | 'badges';

export default function Certifications({ certifications = [], extraCerts = [], isPage = false }: Props) {
  const allCerts = [...certifications, ...extraCerts];

  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);

  const documentCerts = allCerts.filter(isDocumentCertificate);
  const skillBadges = allCerts.filter((c) => !isDocumentCertificate(c));

  if (allCerts.length === 0) {
    return null;
  }

  const hasBothTypes = documentCerts.length > 0 && skillBadges.length > 0;

  return (
    <section id="certifications" className={`${isPage ? 'pt-0 pb-12 sm:pb-16' : 'py-12 sm:py-16 border-b border-border-custom'} bryl-entrance stagger-5 relative`}>
      <div className="max-w-[56rem] mx-auto px-4 sm:px-6 relative z-10">

        {/* Section Header + Inline Filter Pills */}
        {(!isPage || hasBothTypes) && (
          <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 mb-6 sm:mb-8 ${!isPage ? 'border-b border-border-custom' : ''}`}>
            {!isPage && (
              <h2 className="font-display text-2xl sm:text-3xl tracking-tight text-foreground-custom">
                Verified Credentials
              </h2>
            )}

            {hasBothTypes && (
              <div className="flex flex-wrap items-center gap-1.5">
                {(['all', 'certificates', 'badges'] as const).map((mode) => {
                  const active = filterMode === mode;
                  const count = mode === 'all' ? allCerts.length : mode === 'certificates' ? documentCerts.length : skillBadges.length;
                  return (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        haptic.tap();
                        setFilterMode(mode);
                      }}
                      className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                        active
                          ? 'bg-foreground-custom text-background-custom font-semibold'
                          : 'border border-border-custom text-muted-foreground-custom hover:text-foreground-custom hover:border-border-strong bg-transparent'
                      }`}
                    >
                      {mode} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="space-y-6">
          {/* Formal Certificates (Full-width hairline rows) */}
          {(filterMode === 'all' || filterMode === 'certificates') && documentCerts.length > 0 && (
            <div className="bryl-card overflow-hidden divide-y divide-border-custom">
              <div className="px-5 py-3 bg-elevated-custom/40">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-muted-foreground-custom">
                  Certificates
                </span>
              </div>

              {documentCerts.map((cert, idx) => (
                <div
                  key={cert.id || idx}
                  onClick={() => {
                    haptic.openModal();
                    setSelectedCert(cert);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      haptic.openModal();
                      setSelectedCert(cert);
                    }
                  }}
                  aria-label={`Inspect certificate proof for ${cert.title}`}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 transition-colors hover:bg-elevated-custom/50 cursor-pointer group focus-visible:outline-none focus-visible:bg-elevated-custom/60"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground-custom mb-1">
                      <span className="text-foreground-custom font-medium">{cert.issuer}</span>
                      {cert.category && <span>· {cert.category}</span>}
                    </div>

                    <h3 className="text-sm sm:text-base font-semibold text-foreground-custom group-hover:underline leading-snug">
                      {cert.title}
                    </h3>

                    {isPage && cert.description && (
                      <p className="text-xs text-muted-foreground-custom line-clamp-1 mt-1 max-w-2xl">
                        {cert.description}
                      </p>
                    )}

                    {cert.skills && cert.skills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        {cert.skills.slice(0, 3).map((skill) => (
                          <span key={skill} className="tech-tag text-[9px] py-0.5 px-2">
                            {skill}
                          </span>
                        ))}
                        {cert.skills.length > 3 && (
                          <span className="text-[9px] font-mono text-subtle-custom">
                            +{cert.skills.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="sm:shrink-0 flex items-center justify-between sm:justify-end gap-3 text-xs font-mono">
                    {cert.issueDate && (
                      <span className="text-[11px] text-subtle-custom">
                        {cert.issueDate}
                      </span>
                    )}
                    <span className="text-muted-foreground-custom group-hover:text-foreground-custom group-hover:translate-x-0.5 transition-all" aria-hidden="true">
                      ↗
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Digital Skill Badges (Compact 2-column hairline grid) */}
          {(filterMode === 'all' || filterMode === 'badges') && skillBadges.length > 0 && (
            <div className="bryl-card overflow-hidden">
              <div className="px-5 py-3 bg-elevated-custom/40 border-b border-border-custom">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-muted-foreground-custom">
                  Badges
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 bg-border-custom gap-px">
                {skillBadges.map((badge, idx) => {
                  const isLastOdd = skillBadges.length % 2 === 1 && idx === skillBadges.length - 1;
                  return (
                    <div
                      key={badge.id || idx}
                      onClick={() => {
                        haptic.openModal();
                        setSelectedCert(badge);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          haptic.openModal();
                          setSelectedCert(badge);
                        }
                      }}
                      aria-label={`Inspect badge proof for ${badge.title}`}
                      className={`p-4 sm:p-5 bg-card-custom hover:bg-elevated-custom/50 transition-colors cursor-pointer group focus-visible:outline-none focus-visible:bg-elevated-custom/60 flex flex-col justify-between gap-3 ${isLastOdd ? 'md:col-span-2' : ''}`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground-custom mb-1">
                          <span className="text-foreground-custom font-medium truncate">{badge.issuer}</span>
                          {badge.issueDate && (
                            <span className="text-[10px] text-subtle-custom shrink-0">{badge.issueDate}</span>
                          )}
                        </div>

                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-foreground-custom group-hover:underline leading-snug">
                            {badge.title}
                          </h3>
                          <span className="text-xs font-mono text-muted-foreground-custom group-hover:text-foreground-custom group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" aria-hidden="true">
                            ↗
                          </span>
                        </div>
                      </div>

                      {badge.skills && badge.skills.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {badge.skills.slice(0, 3).map((skill) => (
                            <span key={skill} className="tech-tag text-[9px] py-0.5 px-2">
                              {skill}
                            </span>
                          ))}
                          {badge.skills.length > 3 && (
                            <span className="text-[9px] font-mono text-subtle-custom">
                              +{badge.skills.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedCert && (
        <Suspense fallback={null}>
          <CertificationModal cert={selectedCert} onClose={() => setSelectedCert(null)} />
        </Suspense>
      )}
    </section>
  );
}
