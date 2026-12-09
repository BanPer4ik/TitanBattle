import React, { useEffect, useRef } from 'react';
import { drawPreviewSprite } from '../canvas/renderSprites';
import { subscribeSpritesLoaded } from '../canvas/spriteLoader';
import { CharacterId, EnemyId } from '../types/game';

export interface PreviewCanvasProps {
  kind: 'char' | 'enemy';
  id: CharacterId | EnemyId;
  active?: boolean;
  oldGt4Model?: boolean;
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = ({
  kind,
  id,
  active = false,
  oldGt4Model = false,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    let lastDraw = 0;

    const tick = (now: number) => {
      if (ref.current && now - lastDraw >= 32) {
        lastDraw = now;
        const t = (now - start) / 1000;
        drawPreviewSprite(ref.current, kind, id, t, oldGt4Model);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    const unsub = subscribeSpritesLoaded(() => {
      if (ref.current) {
        drawPreviewSprite(ref.current, kind, id, 0, oldGt4Model);
      }
    });

    return () => {
      cancelAnimationFrame(raf);
      unsub();
    };
  }, [kind, id, oldGt4Model]);

  return (
    <canvas
      ref={ref}
      width={76}
      height={76}
      className={`w-14 h-14 sm:w-16 sm:h-16 bg-slate-950 border-2 shrink-0 clip-chamfer-sm transition-transform duration-150 ${
        active ? 'border-white ring-2 ring-white/30 scale-105' : 'border-slate-800'
      }`}
    />
  );
};
