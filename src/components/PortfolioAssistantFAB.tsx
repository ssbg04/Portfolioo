import React, { useState, lazy, Suspense } from 'react';
import haptic from '../lib/haptics';

const PortfolioAssistantPanel = lazy(() => import('./PortfolioAssistantPanel'));

export default function PortfolioAssistantFAB() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const handleToggle = () => {
    haptic.tap();
    if (!hasOpened) setHasOpened(true);
    setIsOpen((prev) => !prev);
  };

  return (
    <>
      <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:bottom-6 right-4 sm:right-7 z-40">
        <button
          type="button"
          onClick={handleToggle}
          aria-label={isOpen ? 'Close Portfolio Assistant' : 'Open Portfolio Assistant'}
          aria-expanded={isOpen}
          className="relative group p-3 sm:px-4 sm:py-3 rounded-full bg-foreground-custom text-background-custom shadow-lg hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 cursor-pointer border border-border-custom font-medium"
        >
          {!isOpen && (
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-background-custom animate-pulse" />
          )}

          {isOpen ? (
            <svg className="w-4 h-4 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <>
              <svg className="w-4 h-4 stroke-[2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a.75.75 0 0 1-1.154-.63 4.887 4.887 0 0 0 1.28-3.138A7.834 7.834 0 0 1 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
              </svg>
              <span className="hidden md:inline landscape:hidden lg:landscape:inline text-xs font-mono tracking-wide pr-0.5">
                Assistant
              </span>
            </>
          )}
        </button>
      </div>

      {hasOpened && (
        <Suspense fallback={null}>
          <PortfolioAssistantPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
