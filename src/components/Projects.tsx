import React, { useState } from 'react';
import type { Project } from '../lib/data';

interface ProjectsProps {
  initialProjects: Project[];
  showArchiveLink?: boolean;
  limit?: number;
}

export default function Projects({
  initialProjects,
  showArchiveLink = true,
  limit
}: ProjectsProps) {
  const [filter, setFilter] = useState<string>('All');

  const categories = Array.from(
    new Set(initialProjects.map((p) => p.category).filter(Boolean) as string[])
  );
  const filterOptions = ['All', ...categories];

  const rawFilteredProjects = filter === 'All'
    ? initialProjects
    : initialProjects.filter((p) => p.category === filter || p.technologies.includes(filter));

  const filteredProjects = limit ? rawFilteredProjects.slice(0, limit) : rawFilteredProjects;

  return (
    <section id="projects" className={`${showArchiveLink ? 'py-12 sm:py-16 border-b border-border-custom' : 'pt-0 pb-12 sm:pb-16'} bryl-entrance stagger-2`}>
      <div className="max-w-[56rem] mx-auto px-4 sm:px-6">

        {/* Section Header (Title on homepage, clean filter bar on /projects archive) */}
        <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 mb-6 sm:mb-8 ${showArchiveLink ? 'border-b border-border-custom' : ''}`}>
          {showArchiveLink && (
            <h2 className="font-display text-2xl sm:text-3xl tracking-tight text-foreground-custom">
              Featured Work
            </h2>
          )}

          {/* Filter Pills (Shown on full archive, hidden on compact homepage preview) */}
          {!limit && (
            <div className="flex flex-wrap items-center gap-1.5">
              {filterOptions.map((opt) => {
                const active = filter === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(opt)}
                    className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                      active
                        ? 'bg-foreground-custom text-background-custom font-semibold'
                        : 'border border-border-custom text-muted-foreground-custom hover:text-foreground-custom hover:border-border-strong bg-transparent'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Project Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {filteredProjects.map((project, idx) => {
            const isFeatured = idx === 0 && filter === 'All';

            return (
              <article
                key={project.slug}
                className={`bryl-card p-4 sm:p-6 group ${
                  isFeatured
                    ? 'md:col-span-2 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 items-stretch'
                    : 'flex flex-col justify-between'
                }`}
              >
                {/* Clean Screenshot Viewport (No duplicate text overlay) */}
                {project.coverImage && (
                  <a
                    href={`/projects/${project.slug}`}
                    className={`relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-border-custom bg-elevated-custom block ${
                      isFeatured ? 'md:col-span-6 md:aspect-auto md:min-h-[260px]' : 'mb-4'
                    }`}
                    aria-label={`View ${project.title}`}
                  >
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover dark:brightness-[0.92] dark:group-hover:brightness-100 transition-all duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </a>
                )}

                {/* Card Content Column */}
                <div className={`flex flex-col justify-between min-w-0 ${isFeatured ? (project.coverImage ? 'md:col-span-6' : 'md:col-span-12') : 'flex-1'}`}>
                  <div>
                    {/* Single Eyebrow Row: Category · Status · Year */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground-custom truncate">
                          {project.category?.toLowerCase() || 'application'}
                        </span>
                        {project.status && (
                          <span className="text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border border-border-custom bg-elevated-custom text-foreground-custom/80 shrink-0">
                            {project.status}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-subtle-custom shrink-0">
                        {project.publishedAt || '2026'}
                      </span>
                    </div>

                    {/* Title */}
                    <a href={`/projects/${project.slug}`} className="block group/title">
                      <h3 className={`${isFeatured ? 'text-lg sm:text-2xl' : 'text-base sm:text-lg'} font-semibold tracking-tight text-foreground-custom group-hover/title:underline transition-all leading-snug`}>
                        {project.title}
                      </h3>
                    </a>

                    {/* Summary (Visible on mobile with 2-line clamp) */}
                    <p className="text-[13px] sm:text-[14px] leading-relaxed text-foreground-custom/80 mt-2 mb-3.5 line-clamp-2 sm:line-clamp-3 font-normal">
                      {project.summary || project.description}
                    </p>

                    {/* Concise Highlights (Flagship card only, no extra heading label) */}
                    {isFeatured && project.highlights && project.highlights.length > 0 && (
                      <ul className="hidden sm:flex flex-col gap-1 mb-4">
                        {project.highlights.slice(0, 3).map((h) => (
                          <li key={h} className="text-xs font-mono text-foreground-custom/85 flex items-start gap-1.5">
                            <span className="text-subtle-custom select-none text-[10px] mt-0.5" aria-hidden="true">▸</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Technologies Pill Row */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-4">
                      {project.technologies.slice(0, 3).map((tech) => (
                        <span key={tech} className="tech-tag text-[10px]">
                          {tech}
                        </span>
                      ))}
                      {project.technologies.slice(3, 5).map((tech) => (
                        <span key={tech} className="tech-tag text-[10px] hidden sm:inline-flex">
                          {tech}
                        </span>
                      ))}
                      {project.technologies.length > 3 && (
                        <span className="text-[9px] font-mono text-subtle-custom sm:hidden">
                          +{project.technologies.length - 3}
                        </span>
                      )}
                      {project.technologies.length > 5 && (
                        <span className="text-[9px] font-mono text-subtle-custom hidden sm:inline-block">
                          +{project.technologies.length - 5}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Actions Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-border-custom mt-auto">
                    <a
                      href={`/projects/${project.slug}`}
                      className="text-xs font-mono text-foreground-custom hover:underline transition-all inline-flex items-center gap-1"
                    >
                      <span>Case Study</span>
                      <span aria-hidden="true">→</span>
                    </a>

                    <div className="flex items-center gap-3.5">
                      {project.repositoryUrl && (
                        <a
                          href={project.repositoryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-muted-foreground-custom hover:text-foreground-custom transition-colors inline-flex items-center gap-1"
                        >
                          <span>Source</span>
                          <span className="text-[10px] opacity-60" aria-hidden="true">↗</span>
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-muted-foreground-custom hover:text-foreground-custom transition-colors inline-flex items-center gap-1"
                        >
                          <span>Live</span>
                          <span className="text-[10px] opacity-60" aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* View All Projects link on homepage */}
        {showArchiveLink && (
          <div className="mt-7 pt-1">
            <a
              href="/projects"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground-custom hover:text-foreground-custom transition-colors bryl-link"
            >
              <span>All Projects</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
