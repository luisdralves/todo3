import { useEffect, useMemo, useState } from 'react';

export function useWidth() {
  const [widthPx, setWidthPx] = useState(Math.min(1280, window.innerWidth));
  const widthCh = useMemo(() => Math.floor(widthPx / 12), [widthPx]);
  const columns = useMemo(() => Math.round(widthCh / (1280 / (12 * 3))), [widthCh]);

  useEffect(() => {
    const handleResize = () => {
      setWidthPx(Math.min(1280, window.innerWidth));
    };

    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return { widthPx, widthCh, columns };
}
