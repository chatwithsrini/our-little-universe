import { useEffect, useState } from 'react';

const resolved = new Map<string, Promise<boolean>>();

export function imageExists(src: string): Promise<boolean> {
  let p = resolved.get(src);
  if (!p) {
    p = new Promise<boolean>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img.naturalWidth > 0);
      img.onerror = () => resolve(false);
      img.src = src;
    });
    resolved.set(src, p);
  }
  return p;
}

/**
 * Resolves to `src` if it loads, otherwise to `fallback`. Returns null while
 * checking so callers can show a soft shimmer instead of a broken image.
 */
export function useImageSrc(src: string | null | undefined, fallback: string | null = null): string | null {
  const [result, setResult] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    setResult(null);
    if (!src) {
      setResult(fallback);
      return;
    }
    void imageExists(src).then((ok) => {
      if (alive) setResult(ok ? src : fallback);
    });
    return () => {
      alive = false;
    };
  }, [src, fallback]);
  return result;
}

export function preloadImages(srcs: (string | null | undefined)[]) {
  srcs.forEach((s) => {
    if (s) void imageExists(s);
  });
}
