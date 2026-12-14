import React, { useMemo } from 'react';
import type { Skill } from '../lib/data';
import TechIcon from './TechIcon';

interface SkillsProps {
  skills: Skill[];
  limit?: number;
  showSeeAll?: boolean;
  seeAllHref?: string;
  hideBorderBottom?: boolean;
}

export default function Skills({
  skills,
  limit,
  showSeeAll = false,
  seeAllHref = '/about#skills',
  hideBorderBottom = false
}: SkillsProps) {
  if (!skills || skills.length === 0) {
    return null;
  }

  const groupedSkills = useMemo(() => {
    const map = new Map<string, Skill[]>();
    for (const s of skills) {
      const cat = s.category || 'General';
      if (!map.has(cat)) {
        map.set(cat, []);
      }
      map.get(cat)!.push(s);
    }

    return Array.from(map.entries()).map(([category, items]) => ({
      category,
      items: items.sort((a, b) => (a.order || 0) - (b.order || 0))
    }));
  }, [skills]);

  return (
    <section id="skills" className={`py-12 sm:py-16 ${hideBorderBottom ? '' : 'border-b border-border-custom'} bryl-entrance stagger-3 scroll-mt-14`}>
      <div className="max-w-[56rem] mx-auto px-4 sm:px-6">

        {/* Section Header */}
        <div className="pb-4 mb-6 sm:mb-8 border-b border-border-custom">
          <h2 className="font-display text-2xl sm:text-3xl tracking-tight text-foreground-custom">
            Technologies &amp; Tools
          </h2>
        </div>

        {/* 2-Column Hairline Grid */}
        <div className="bryl-card overflow-hidden grid grid-cols-1 md:grid-cols-2 bg-border-custom gap-px">
          {groupedSkills.map(({ category, items }, idx) => {
            const isLastOdd = groupedSkills.length % 2 === 1 && idx === groupedSkills.length - 1;
            return (
              <div
                key={category}
                className={`p-5 sm:p-6 bg-card-custom flex flex-col gap-3.5 ${isLastOdd ? 'md:col-span-2' : ''}`}
              >
                <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-muted-foreground-custom">
                  {category}
                </span>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {items.map((skill) => (
                    <div
                      key={skill.name}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-custom/70 bg-elevated-custom/70 text-foreground-custom hover:border-border-strong hover:bg-elevated-custom transition-colors group/item"
                    >
                      <span className="text-muted-foreground-custom group-hover/item:text-foreground-custom transition-colors shrink-0">
                        <TechIcon name={skill.name} icon={skill.icon} className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-xs font-mono font-medium leading-none">
                        {skill.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Optional See All link */}
        {(showSeeAll || limit) && skills.length > (limit || 0) && (
          <div className="mt-6 pt-2">
            <a
              href={seeAllHref}
              className="text-xs font-mono text-muted-foreground-custom hover:text-foreground-custom transition-colors inline-flex items-center gap-1 bryl-link"
            >
              <span>All Technologies</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        )}

      </div>
    </section>
  );
}
