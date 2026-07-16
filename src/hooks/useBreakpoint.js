import { useEffect, useState } from 'react';

/**
 * Returns current breakpoint info.
 * isMobile  < 768px
 * isTablet  768–1023px
 * isDesktop ≥ 1024px
 */
export function useBreakpoint() {
  const [w, setW] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  useEffect(() => {
    const handle = () => setW(window.innerWidth);
    window.addEventListener('resize', handle, { passive: true });
    return () => window.removeEventListener('resize', handle);
  }, []);

  return {
    w,
    isMobile:  w < 768,
    isTablet:  w >= 768 && w < 1024,
    isDesktop: w >= 1024,
  };
}
