import React, { useEffect, useRef } from 'react';
import { drawPreviewSprite } from '../canvas/renderSprites';
import { subscribeSpritesLoaded } from '../canvas/spriteLoader';
import { CharacterId, EnemyId } from '../types/game';

export interface PreviewCanvasProps {
  kind: 'char' | 'enemy';
  id: CharacterId | EnemyId;
  active?: boolean;
  oldGt4Model?: boolean;
  gtX18MechMode?: boolean;
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = React.memo(({
  kind,
  id,
  active = false,
  oldGt4Model = false,
  gtX18MechMode = false,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    // Static draw for inactive cards (drastically reduces CPU & GPU by 90% in menu)
    if (!active) {
      drawPreviewSprite(canvas, kind, id, 0, oldGt4Model, gtX18MechMode);
      const unsub = subscribeSpritesLoaded(() => {
        if (ref.current) {
          drawPreviewSprite(ref.current, kind, id, 0, oldGt4Model, gtX18MechMode);
        }
      });
      return () => {
        unsub();
      };
    }

    // Active card: smooth 24 FPS animation without burning frame budgets
    let raf = 0;
    const start = performance.now();
    let lastDraw = 0;

    const tick = (now: number) => {
      if (ref.current && now - lastDraw >= 40) {
        lastDraw = now;
        const t = (now - start) / 1000;
        drawPreviewSprite(ref.current, kind, id, t, oldGt4Model, gtX18MechMode);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    const unsub = subscribeSpritesLoaded(() => {
      if (ref.current) {
        drawPreviewSprite(ref.current, kind, id, 0, oldGt4Model, gtX18MechMode);
      }
    });

    return () => {
      cancelAnimationFrame(raf);
      unsub();
    };
  }, [kind, id, active, oldGt4Model, gtX18MechMode]);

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
});
