import { useEffect, useRef } from 'react';
import katex from 'katex';

interface KaTeXProps {
  math: string;
  display?: boolean;
  className?: string;
}

export function KaTeX({ math, display = false, className = '' }: KaTeXProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (ref.current) {
      try {
        katex.render(math, ref.current, {
          displayMode: display,
          throwOnError: false,
          trust: true,
        });
      } catch {
        ref.current.textContent = math;
      }
    }
  }, [math, display]);

  return <span ref={ref} className={className} />;
}
