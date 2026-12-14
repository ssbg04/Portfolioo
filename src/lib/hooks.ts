import { useState, useEffect, useRef } from 'react';

export function useBackToClose(isOpen: boolean, onClose: () => void, key: string) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    let pushed = false;
    let closedByPop = false;

    if (window.history.state?.__modalKey !== key) {
      window.history.pushState({ ...(window.history.state || {}), __modalKey: key }, '');
      pushed = true;
    }

    const handlePopState = () => {
      if (pushed && window.history.state?.__modalKey !== key) {
        pushed = false;
        closedByPop = true;
        onCloseRef.current();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (pushed && !closedByPop && window.history.state?.__modalKey === key) {
        window.history.back();
      }
    };
  }, [isOpen, key]);
}

export function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Only run on client
    if (typeof window === 'undefined') return;

    const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    
    // Set initial value
    setIsMobile(mql.matches);

    // Event listener for changes
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    
    // Support for older browsers that don't have addEventListener on MediaQueryList
    if (mql.addEventListener) {
      mql.addEventListener('change', handler);
    } else {
      mql.addListener(handler);
    }

    return () => {
      if (mql.removeEventListener) {
        mql.removeEventListener('change', handler);
      } else {
        mql.removeListener(handler);
      }
    };
  }, [breakpoint]);

  return isMobile;
}
