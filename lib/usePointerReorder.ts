'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';

interface UsePointerReorderOptions {
  groupId: string;
  enabled: boolean;
  onReorder: (fromIndex: number, toIndex: number) => void;
}

export function usePointerReorder({
  groupId,
  enabled,
  onReorder,
}: UsePointerReorderOptions) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const dragIndexRef = useRef<number | null>(null);
  const hoverIndexRef = useRef<number | null>(null);
  const onReorderRef = useRef(onReorder);

  useEffect(() => {
    onReorderRef.current = onReorder;
  }, [onReorder]);

  const startDrag = useCallback(
    (index: number, e: React.PointerEvent) => {
      if (!enabled) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      dragIndexRef.current = index;
      hoverIndexRef.current = index;
      setDragIndex(index);
      setHoverIndex(index);
    },
    [enabled]
  );

  useEffect(() => {
    if (dragIndex === null) return;

    const prevCursor = document.body.style.cursor;
    document.body.style.cursor = 'grabbing';

    const handlePointerMove = (ev: PointerEvent) => {
      const elements = document.elementsFromPoint(ev.clientX, ev.clientY);
      for (const el of elements) {
        if (!(el instanceof HTMLElement)) continue;
        const targetEl = el.closest<HTMLElement>(
          `[data-reorder-group="${groupId}"]`
        );
        if (targetEl) {
          const rawIdx = targetEl.getAttribute('data-reorder-index');
          const parsedIdx = rawIdx !== null ? parseInt(rawIdx, 10) : NaN;
          if (!Number.isNaN(parsedIdx) && parsedIdx >= 0) {
            if (hoverIndexRef.current !== parsedIdx) {
              hoverIndexRef.current = parsedIdx;
              setHoverIndex(parsedIdx);
            }
          }
          break;
        }
      }
    };

    const finishDrag = () => {
      const from = dragIndexRef.current;
      const to = hoverIndexRef.current;
      dragIndexRef.current = null;
      hoverIndexRef.current = null;
      setDragIndex(null);
      setHoverIndex(null);
      if (from !== null && to !== null && from !== to) {
        onReorderRef.current(from, to);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    return () => {
      document.body.style.cursor = prevCursor;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, [dragIndex, groupId]);

  return {
    dragIndex,
    hoverIndex,
    isDragging: dragIndex !== null,
    startDrag,
  };
}
