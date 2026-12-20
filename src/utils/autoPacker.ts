import { GaugeItem } from '../types/instrument';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Uniform Tight Grid Auto-Pack:
 * Resizes all unlocked visible gauges to the mathematically maximum possible square diameter
 * on a W x H sheet with `gap` pixels between borders (default 2px, or 0px for touching),
 * placing them flush from (0, 0) with zero wasted inter-row or inter-column padding.
 */
export function autoPackUniformTight(
  gauges: GaugeItem[],
  sheetWidth: number,
  sheetHeight: number,
  gapPx = 2
): GaugeItem[] {
  const gap = Math.max(0, Math.round(gapPx));
  const packable = gauges.filter((g) => g.visible && !g.locked);
  const n = packable.length;
  if (n === 0) return gauges;

  let bestCols = 1;
  let bestDiameter = 0;

  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const availW = sheetWidth - gap * (cols - 1);
    const availH = sheetHeight - gap * (rows - 1);
    if (availW <= 0 || availH <= 0) continue;

    const d = Math.floor(Math.min(availW / cols, availH / rows));
    // Prefer larger diameter; on ties, prefer wider horizontal rows (e.g. 3x2 over 2x3 for Six-Pack)
    if (d > bestDiameter || (d === bestDiameter && cols > bestCols)) {
      bestDiameter = d;
      bestCols = cols;
    }
  }

  const finalSize = Math.max(32, bestDiameter);
  let idx = 0;

  return gauges.map((g) => {
    if (!g.visible || g.locked) return g;
    const col = idx % bestCols;
    const row = Math.floor(idx / bestCols);
    idx += 1;
    return {
      ...g,
      x: col * (finalSize + gap),
      y: row * (finalSize + gap),
      size: finalSize,
    };
  });
}

/**
 * MaxRects (Best Short Side Fit / Top-Left) 2D square packer for a candidate scale factor.
 */
function tryPackScaledSquares(
  items: Array<{ id: string; baseSize: number }>,
  scale: number,
  sheetW: number,
  sheetH: number,
  gap: number
): Map<string, { x: number; y: number; size: number }> | null {
  // Expand sheet virtually by `gap` on right/bottom so each item of size `s` reserves `s + gap`
  const binW = sheetW + gap;
  const binH = sheetH + gap;
  let freeRects: Rect[] = [{ x: 0, y: 0, w: binW, h: binH }];

  // Sort largest first for optimal tight packing, preserving original order on ties
  const sorted = items
    .map((item, origIdx) => ({
      id: item.id,
      origIdx,
      size: Math.max(32, Math.floor(item.baseSize * scale)),
    }))
    .sort((a, b) => b.size - a.size || a.origIdx - b.origIdx);

  const placements = new Map<string, { x: number; y: number; size: number }>();

  for (const item of sorted) {
    const req = item.size + gap;
    let bestNode: Rect | null = null;
    let bestY = Infinity;
    let bestX = Infinity;
    let bestShortSide = Infinity;

    for (const fr of freeRects) {
      if (fr.w >= req && fr.h >= req) {
        const leftoverHoriz = fr.w - req;
        const leftoverVert = fr.h - req;
        const shortSide = Math.min(leftoverHoriz, leftoverVert);

        // Top-left tight packing priority with Best-Short-Side-Fit tie-breaking
        if (
          fr.y < bestY ||
          (fr.y === bestY && fr.x < bestX) ||
          (fr.y === bestY && fr.x === bestX && shortSide < bestShortSide)
        ) {
          bestNode = { x: fr.x, y: fr.y, w: req, h: req };
          bestY = fr.y;
          bestX = fr.x;
          bestShortSide = shortSide;
        }
      }
    }

    if (!bestNode) {
      return null;
    }

    placements.set(item.id, {
      x: bestNode.x,
      y: bestNode.y,
      size: item.size,
    });

    // Split intersecting free rectangles (MaxRects split)
    const nextFree: Rect[] = [];
    for (const fr of freeRects) {
      if (
        bestNode.x >= fr.x + fr.w ||
        bestNode.x + bestNode.w <= fr.x ||
        bestNode.y >= fr.y + fr.h ||
        bestNode.y + bestNode.h <= fr.y
      ) {
        nextFree.push(fr);
        continue;
      }

      if (bestNode.x > fr.x) {
        nextFree.push({
          x: fr.x,
          y: fr.y,
          w: bestNode.x - fr.x,
          h: fr.h,
        });
      }
      if (bestNode.x + bestNode.w < fr.x + fr.w) {
        nextFree.push({
          x: bestNode.x + bestNode.w,
          y: fr.y,
          w: fr.x + fr.w - (bestNode.x + bestNode.w),
          h: fr.h,
        });
      }
      if (bestNode.y > fr.y) {
        nextFree.push({
          x: fr.x,
          y: fr.y,
          w: fr.w,
          h: bestNode.y - fr.y,
        });
      }
      if (bestNode.y + bestNode.h < fr.y + fr.h) {
        nextFree.push({
          x: fr.x,
          y: bestNode.y + bestNode.h,
          w: fr.w,
          h: fr.y + fr.h - (bestNode.y + bestNode.h),
        });
      }
    }

    // Prune redundant contained free rectangles
    freeRects = nextFree.filter((a, i) => {
      for (let j = 0; j < nextFree.length; j++) {
        if (i === j) continue;
        const b = nextFree[j];
        if (
          a.x >= b.x &&
          a.y >= b.y &&
          a.x + a.w <= b.x + b.w &&
          a.y + a.h <= b.y + b.h
        ) {
          return false;
        }
      }
      return true;
    });
  }

  return placements;
}

/**
 * Proportional Multi-Size Tight Auto-Pack:
 * Preserves relative size ratios between larger primary gauges and smaller sub-gauges,
 * while scaling ALL gauges UP to the maximum factor that fits tightly edge-to-edge (`gapPx` apart).
 */
export function autoPackProportionalTight(
  gauges: GaugeItem[],
  sheetWidth: number,
  sheetHeight: number,
  gapPx = 2
): GaugeItem[] {
  const gap = Math.max(0, Math.round(gapPx));
  const packable = gauges.filter((g) => g.visible && !g.locked);
  if (packable.length === 0) return gauges;

  // Check if all gauges are already basically the same size -> use exact optimal uniform solver
  const sizes = packable.map((g) => g.size);
  const minS = Math.min(...sizes);
  const maxS = Math.max(...sizes);
  if (maxS - minS <= 4) {
    return autoPackUniformTight(gauges, sheetWidth, sheetHeight, gap);
  }

  const items = packable.map((g) => ({ id: g.id, baseSize: g.size }));

  // Binary search maximum scale factor that fits on sheet
  let lo = 0.05;
  let hi = 8.0;
  let bestMap: Map<string, { x: number; y: number; size: number }> | null =
    null;

  for (let iter = 0; iter < 28; iter++) {
    const mid = (lo + hi) / 2;
    const res = tryPackScaledSquares(items, mid, sheetWidth, sheetHeight, gap);
    if (res) {
      bestMap = res;
      lo = mid;
    } else {
      hi = mid;
    }
  }

  if (!bestMap) {
    return autoPackUniformTight(gauges, sheetWidth, sheetHeight, gap);
  }

  return gauges.map((g) => {
    const placed = bestMap!.get(g.id);
    if (!placed) return g;
    return {
      ...g,
      x: placed.x,
      y: placed.y,
      size: placed.size,
    };
  });
}
