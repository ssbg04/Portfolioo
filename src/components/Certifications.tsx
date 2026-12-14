import React, { useState, lazy, Suspense } from 'react';
import { mockCertifications, isDocumentCertificate, type Certification } from '../lib/data';
import haptic from '../lib/haptics';

const CertificationModal = lazy(() => import('./CertificationModal'));

interface Props {
  certifications?: Certification[];
  extraCerts?: Certification[];
  sectionTag?: string;
  isPage?: boolean;
}

type FilterMode = 'all' | 'certificates' | 'badges';

export default function Certifications({ certifications, extraCerts = [], sectionTag = 'Certifications' }: Props) {
  const baseCerts = (certifications && certifications.length > 0) ? certifications : mockCertifications;
  const allCerts = [...baseCerts, ...extraCerts];

  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);

  const documentCerts = allCerts.filter(isDocumentCertificate);
  const skillBadges = allCerts.filter((c) => !isDocumentCertificate(c));

  if (allCerts.length === 0) {
    return null;
  }

  const hasBothTypes = documentCerts.length > 0 && skillBadges.length > 0;

  return (
    <section id="certifications" className="py-12 sm:py-16 border-b border-border-custom bryl-entrance stagger-5 relative">
      <div className="max-w-[56rem] mx-auto px-4 sm:px-6 relative z-10">

        {/* Section Header */}
        <div className="pb-4 mb-6 sm:mb-8 border-b border-border-custom">
          <span className="section-marker mb-1 block">
            {sectionTag.includes('—') ? sectionTag : `05 — ${sectionTag}`}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl tracking-tight text-foreground-custom">
            Verified Credentials
          </h2>
        </div>

        {/* Category Filter Tabs */}
        {hasBothTypes && (
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  haptic.tap();
                  setFilterMode('all');
                }}
                className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-foreground-custom text-background-custom font-semibold'
                    : 'border border-border-custom text-muted-foreground-custom hover:text-foreground-custom hover:border-border-strong bg-transparent'
                }`}
              >
                all ({allCerts.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  haptic.tap();
                  setFilterMode('certificates');
                }}
                className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                  filterMode === 'certificates'
                    ? 'bg-foreground-custom text-background-custom font-semibold'
                    : 'border border-border-custom text-muted-foreground-custom hover:text-foreground-custom hover:border-border-strong bg-transparent'
                }`}
              >
                certificates ({documentCerts.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  haptic.tap();
                  setFilterMode('badges');
                }}
                className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                  filterMode === 'badges'
                    ? 'bg-foreground-custom text-background-custom font-semibold'
                    : 'border border-border-custom text-muted-foreground-custom hover:text-foreground-custom hover:border-border-strong bg-transparent'
                }`}
              >
                badges ({skillBadges.length})
              </button>
            </div>
          </div>
        )}

        {/* Category Container Cards */}
        <div className="space-y-6 sm:space-y-8">
          {(filterMode === 'all' || filterMode === 'certificates') && documentCerts.length > 0 && (
            <div className="bryl-card overflow-hidden divide-y divide-border-custom">
              <div className="px-4 sm:px-6 py-3.5 bg-surface-custom/50 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-foreground-custom" />
                  <h3 className="text-xs sm:text-sm font-mono font-semibold uppercase tracking-wider text-foreground-custom">
                    Certificates
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground-custom">
                  {documentCerts.length} Document{documentCerts.length > 1 ? 's' : ''}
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
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 transition-colors hover:bg-elevated-custom/60 cursor-pointer group focus-visible:outline-none focus-visible:bg-elevated-custom/60"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-md bg-foreground-custom/[0.04] text-muted-foreground-custom border border-border-custom flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-foreground-custom opacity-75" />
                        <span>CERT // {cert.code}</span>
                      </span>
                      <span className="text-xs font-mono font-semibold text-foreground-custom">
                        {cert.issuer}
                      </span>
                      {cert.category && (
                        <span className="text-[10px] font-mono text-muted-foreground-custom">
                          · {cert.category}
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm sm:text-base font-semibold text-foreground-custom group-hover:underline leading-snug">
                      {cert.title}
                    </h4>

                    {cert.description && (
                      <p className="text-xs text-muted-foreground-custom line-clamp-1 mt-1 font-normal max-w-2xl">
                        {cert.description}
                      </p>
                    )}

                    {cert.skills && cert.skills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                        {cert.skills.slice(0, 4).map((skill) => (
                          <span key={skill} className="tech-tag text-[9px] py-0.5 px-2">
                            {skill}
                          </span>
                        ))}
                        {cert.skills.length > 4 && (
                          <span className="text-[9px] font-mono text-muted-foreground-custom">
                            +{cert.skills.length - 4}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="md:shrink-0 flex items-center justify-between md:flex-col md:items-end md:justify-center gap-1.5 pt-2 md:pt-0 border-t md:border-t-0 border-border-custom/50 text-xs font-mono">
                    {cert.issueDate && (
                      <span className="text-[11px] text-muted-foreground-custom">
                        Issued {cert.issueDate}
                      </span>
                    )}
                    <span className="text-xs text-foreground-custom font-medium group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                      <span>Inspect Proof</span>
                      <span aria-hidden="true">↗</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {(filterMode === 'all' || filterMode === 'badges') && skillBadges.length > 0 && (
            <div className="bryl-card overflow-hidden divide-y divide-border-custom">
              <div className="px-4 sm:px-6 py-3.5 bg-surface-custom/50 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-foreground-custom" />
                  <h3 className="text-xs sm:text-sm font-mono font-semibold uppercase tracking-wider text-foreground-custom">
                    Badges
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground-custom">
                  {skillBadges.length} Badge{skillBadges.length > 1 ? 's' : ''}
                </span>
              </div>

              {skillBadges.map((badge, idx) => (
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
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 transition-colors hover:bg-elevated-custom/60 cursor-pointer group focus-visible:outline-none focus-visible:bg-elevated-custom/60"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-md bg-foreground-custom/[0.04] text-muted-foreground-custom border border-border-custom flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-foreground-custom opacity-75" />
                        <span>BADGE // {badge.code}</span>
                      </span>
                      <span className="text-xs font-mono font-semibold text-foreground-custom">
                        {badge.issuer}
                      </span>
                      {badge.category && (
                        <span className="text-[10px] font-mono text-muted-foreground-custom">
                          · {badge.category}
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm sm:text-base font-semibold text-foreground-custom group-hover:underline leading-snug">
                      {badge.title}
                    </h4>

                    {badge.description && (
                      <p className="text-xs text-muted-foreground-custom line-clamp-1 mt-1 font-normal max-w-2xl">
                        {badge.description}
                      </p>
                    )}

                    {badge.skills && badge.skills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                        {badge.skills.slice(0, 4).map((skill) => (
                          <span key={skill} className="tech-tag text-[9px] py-0.5 px-2">
                            {skill}
                          </span>
                        ))}
                        {badge.skills.length > 4 && (
                          <span className="text-[9px] font-mono text-muted-foreground-custom">
                            +{badge.skills.length - 4}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="md:shrink-0 flex items-center justify-between md:flex-col md:items-end md:justify-center gap-1.5 pt-2 md:pt-0 border-t md:border-t-0 border-border-custom/50 text-xs font-mono">
                    {badge.issueDate && (
                      <span className="text-[11px] text-muted-foreground-custom">
                        Issued {badge.issueDate}
                      </span>
                    )}
                    <span className="text-xs text-foreground-custom font-medium group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                      <span>Inspect Proof</span>
                      <span aria-hidden="true">↗</span>
                    </span>
                  </div>
                </div>
              ))}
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
