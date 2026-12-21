'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface InfoTooltipProps {
  text: string;
  label?: string;
}

export default function InfoTooltip({ text, label = 'Info' }: InfoTooltipProps) {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<'center' | 'left' | 'right'>('center');
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const tooltipId = useId();

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const computeAlignmentAndToggle = () => {
    if (!open && containerRef.current && typeof window !== 'undefined') {
      const rect = containerRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      if (rect.left < 130) {
        setAlign('left');
      } else if (vw - rect.right < 130) {
        setAlign('right');
      } else {
        setAlign('center');
      }
    }
    setOpen((prev) => !prev);
  };

  const posClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
      ? 'right-0'
      : 'left-1/2 -translate-x-1/2';

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center align-middle"
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          computeAlignmentAndToggle();
        }}
        onMouseEnter={() => {
          if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
            if (containerRef.current) {
              const rect = containerRef.current.getBoundingClientRect();
              const vw = window.innerWidth;
              if (rect.left < 130) setAlign('left');
              else if (vw - rect.right < 130) setAlign('right');
              else setAlign('center');
            }
            setOpen(true);
          }
        }}
        onMouseLeave={() => {
          if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
            setOpen(false);
          }
        }}
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        className="inline-flex items-center justify-center w-6 h-6 -my-1 rounded-full text-[#8E8E93] hover:text-[#007AFF] hover:bg-[#007AFF]/10 active:bg-[#007AFF]/15 transition-colors focus:outline-none focus:ring-2 focus:ring-[#007AFF]/40"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`absolute bottom-full mb-2 z-40 w-60 max-w-[calc(100vw-2rem)] p-3 rounded-2xl bg-[#1C1C1E]/95 backdrop-blur-md text-white text-[11px] font-normal leading-relaxed shadow-xl pointer-events-auto ${posClass}`}
        >
          {text}
        </span>
      )}
    </span>
  );
}
