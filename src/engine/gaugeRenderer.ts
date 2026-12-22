import {
  GaugeArc,
  GaugeCutout,
  GaugeItem,
  GaugeNeedleConfig,
  GaugeScaleConfig,
  ManualTextItem,
  RenderPassMode,
  ScaleNumbersConfig,
  SheetTextItem,
  SubDialConfig,
  TextureSheetConfig,
  TickTierConfig,
} from '../types/instrument';

export interface GaugeRenderOptions {
  mode: RenderPassMode;
  isPreviewWindow?: boolean; // If true, renders 'preview_only' needles
  overrideNeedleValue?: number;
  previewSweepNormalized?: number; // Optional 0..1 sweep override for multi-dial preview
}

const DEG_TO_RAD = Math.PI / 180;

export function dialDegToCanvasRad(dialDeg: number): number {
  return (dialDeg - 90) * DEG_TO_RAD;
}

export function scaleValueToDialDeg(
  scale: GaugeScaleConfig,
  value: number,
  direction: 1 | -1 = 1
): number {
  const { minValue, maxValue, startAngleDeg, sweepAngleDeg, mirrorSymmetric } =
    scale;
  const span = maxValue - minValue;
  if (Math.abs(span) < 1e-9) return startAngleDeg;

  if (mirrorSymmetric) {
    const absVal = Math.abs(value);
    const t = (absVal - minValue) / span;
    const sign = value < 0 ? -1 : direction;
    return startAngleDeg + sign * t * sweepAngleDeg;
  }

  const t = (value - minValue) / span;
  return startAngleDeg + t * sweepAngleDeg;
}

export function valueToDialDeg(
  gauge: GaugeItem,
  value: number,
  direction: 1 | -1 = 1
): number {
  return scaleValueToDialDeg(gauge.scale, value, direction);
}

function buildFontString(
  italic: boolean,
  weight: string,
  sizePx: number,
  family: string
): string {
  const style = italic ? 'italic ' : '';
  const safeFamily =
    family.includes(' ') && !family.startsWith('"') ? `"${family}"` : family;
  return `${style}${weight} ${Math.max(1, sizePx).toFixed(2)}px ${safeFamily}, sans-serif`;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function parseOverrides(raw: string): Map<string, string> {
  const map = new Map<string, string>();
  if (!raw || !raw.trim()) return map;
  const pairs = raw.split(',');
  for (const p of pairs) {
    const idx = p.indexOf('=');
    if (idx > 0) {
      const k = p.slice(0, idx).trim();
      const v = p.slice(idx + 1).trim();
      const num = Number(k);
      if (!Number.isNaN(num)) {
        map.set(num.toFixed(4), v);
      }
    }
  }
  return map;
}

function generateStepValues(
  minVal: number,
  maxVal: number,
  step: number,
  startAt: number | null,
  endAt: number | null
): number[] {
  if (step <= 0 || maxVal <= minVal) return [];
  const lo = startAt !== null ? Math.max(minVal, startAt) : minVal;
  const hi = endAt !== null ? Math.min(maxVal, endAt) : maxVal;
  if (hi < lo) return [];

  const anchor = startAt !== null ? startAt : minVal;
  const firstIndex = Math.ceil((lo - anchor - 1e-7) / step);
  const values: number[] = [];
  const maxCount = 2000;
  for (let i = firstIndex; i < firstIndex + maxCount; i++) {
    const v = Number((anchor + i * step).toFixed(6));
    if (v > hi + 1e-6) break;
    if (v >= lo - 1e-6) {
      values.push(v);
    }
  }
  return values;
}

function drawArcOrRadialSingle(
  ctx: CanvasRenderingContext2D,
  arc: GaugeArc,
  cx: number,
  cy: number,
  radius: number,
  degStart: number,
  degEnd: number,
  heightRatio = 1
) {
  if (arc.isRadialLine) {
    const rad = dialDegToCanvasRad(degStart);
    const rOuter = (arc.radiusPct / 100) * radius;
    const rInner = rOuter - (arc.radialLengthPct / 100) * radius;
    ctx.strokeStyle = arc.color;
    ctx.lineWidth = Math.max(1, (arc.thicknessPct / 100) * radius);
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(
      cx + Math.cos(rad) * rInner,
      cy + Math.sin(rad) * rInner * heightRatio
    );
    ctx.lineTo(
      cx + Math.cos(rad) * rOuter,
      cy + Math.sin(rad) * rOuter * heightRatio
    );
    ctx.stroke();
  } else {
    const radStart = dialDegToCanvasRad(degStart);
    const radEnd = dialDegToCanvasRad(degEnd);
    const rMid = Math.max(
      1,
      ((arc.radiusPct - arc.thicknessPct * 0.5) / 100) * radius
    );
    const thickness = Math.max(1, (arc.thicknessPct / 100) * radius);
    const anticlockwise = degEnd < degStart;

    ctx.strokeStyle = arc.color;
    ctx.lineWidth = thickness;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy,
      rMid,
      Math.max(1, rMid * heightRatio),
      0,
      radStart,
      radEnd,
      anticlockwise
    );
    ctx.stroke();
  }
}

function drawArcOrRadial(
  ctx: CanvasRenderingContext2D,
  scale: GaugeScaleConfig,
  arc: GaugeArc,
  cx: number,
  cy: number,
  radius: number,
  mode: RenderPassMode,
  mirrorDualOpposed = false,
  heightRatio = 1
) {
  if (!arc.enabled || mode === 'emission') return;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, arc.opacity));

  const degStart = scaleValueToDialDeg(scale, arc.startValue, 1);
  const degEnd = scaleValueToDialDeg(scale, arc.endValue, 1);
  drawArcOrRadialSingle(
    ctx,
    arc,
    cx,
    cy,
    radius,
    degStart,
    degEnd,
    heightRatio
  );

  if (mirrorDualOpposed) {
    drawArcOrRadialSingle(
      ctx,
      arc,
      cx,
      cy,
      radius,
      360 - degStart,
      360 - degEnd,
      heightRatio
    );
  }

  ctx.restore();
}

function drawSingleTickAtDeg(
  ctx: CanvasRenderingContext2D,
  tier: TickTierConfig,
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  widthPx: number,
  deg: number,
  heightRatio = 1
) {
  const rad = dialDegToCanvasRad(deg);
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const xIn = cx + cos * rInner;
  const yIn = cy + sin * rInner * heightRatio;
  const xOut = cx + cos * rOuter;
  const yOut = cy + sin * rOuter * heightRatio;

  if (tier.shape === 'pointed') {
    const dx = xOut - xIn;
    const dy = yOut - yIn;
    const segLen = Math.hypot(dx, dy) || 1;
    const px = -dy / segLen;
    const py = dx / segLen;
    const halfW = widthPx * 0.55;
    const xMid = xIn + dx * 0.25;
    const yMid = yIn + dy * 0.25;
    ctx.beginPath();
    ctx.moveTo(xOut + px * halfW, yOut + py * halfW);
    ctx.lineTo(xOut - px * halfW, yOut - py * halfW);
    ctx.lineTo(xMid - px * halfW * 0.7, yMid - py * halfW * 0.7);
    ctx.lineTo(xIn, yIn);
    ctx.lineTo(xMid + px * halfW * 0.7, yMid + py * halfW * 0.7);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(xIn, yIn);
    ctx.lineTo(xOut, yOut);
    ctx.stroke();
  }
}

function drawTickTierForScale(
  ctx: CanvasRenderingContext2D,
  scale: GaugeScaleConfig,
  tier: TickTierConfig,
  cx: number,
  cy: number,
  radius: number,
  mode: RenderPassMode,
  occupiedValues?: Set<string>,
  mirrorDualOpposed = false,
  tickDirection: 'inward' | 'outward' = 'inward',
  heightRatio = 1
) {
  if (!tier.enabled) return;
  if (mode === 'emission' && !tier.emissive) return;

  const values = generateStepValues(
    scale.minValue,
    scale.maxValue,
    tier.step,
    tier.startAtValue,
    tier.endAtValue
  );

  const color = mode === 'emission' ? tier.emissiveColor : tier.color;
  const rBase = (tier.radiusOuterPct / 100) * radius;
  const lenPx = (tier.lengthPct / 100) * radius;
  const rOuter = tickDirection === 'outward' ? rBase + lenPx : rBase;
  const rInner = tickDirection === 'outward' ? rBase : rBase - lenPx;
  const widthPx = Math.max(0.75, (tier.widthPct / 100) * radius);

  const directions: Array<1 | -1> = scale.mirrorSymmetric ? [1, -1] : [1];

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = widthPx;
  ctx.lineCap = tier.shape === 'round' ? 'round' : 'butt';

  if (mode === 'emission') {
    ctx.shadowColor = color;
    ctx.shadowBlur = radius * 0.025;
  }

  for (const dir of directions) {
    for (const val of values) {
      if (dir === -1 && Math.abs(val - scale.minValue) < 1e-6) {
        continue;
      }
      const key = `${dir}:${val.toFixed(4)}`;
      if (occupiedValues?.has(key)) {
        continue;
      }
      occupiedValues?.add(key);

      const deg = scaleValueToDialDeg(scale, val, dir);
      drawSingleTickAtDeg(
        ctx,
        tier,
        cx,
        cy,
        rInner,
        rOuter,
        widthPx,
        deg,
        heightRatio
      );

      if (mirrorDualOpposed) {
        drawSingleTickAtDeg(
          ctx,
          tier,
          cx,
          cy,
          rInner,
          rOuter,
          widthPx,
          360 - deg,
          heightRatio
        );
      }
    }
  }

  ctx.restore();
}

function drawScaleNumbersForScale(
  ctx: CanvasRenderingContext2D,
  scale: GaugeScaleConfig,
  cfg: ScaleNumbersConfig,
  cx: number,
  cy: number,
  radius: number,
  mode: RenderPassMode,
  mirrorDualOpposed = false,
  heightRatio = 1
) {
  if (!cfg.enabled) return;
  if (mode === 'emission' && !cfg.emissive) return;

  const values = generateStepValues(
    scale.minValue,
    scale.maxValue,
    cfg.step,
    cfg.startAtValue,
    cfg.endAtValue
  );
  const overrides = parseOverrides(cfg.customOverrides);
  const color = mode === 'emission' ? cfg.emissiveColor : cfg.color;
  const fontSizePx = Math.max(4, (cfg.fontSizePct / 100) * radius);
  const rText = (cfg.radiusPct / 100) * radius;

  const directions: Array<1 | -1> = scale.mirrorSymmetric ? [1, -1] : [1];

  ctx.save();
  ctx.font = buildFontString(
    cfg.italic,
    cfg.fontWeight,
    fontSizePx,
    cfg.fontFamily
  );
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (mode === 'emission') {
    ctx.shadowColor = color;
    ctx.shadowBlur = radius * 0.03;
  }

  const drawnPositions: Array<{ x: number; y: number }> = [];

  const placeLabelAtDeg = (label: string, deg: number) => {
    const rad = dialDegToCanvasRad(deg);
    const tx = cx + Math.cos(rad) * rText;
    const ty = cy + Math.sin(rad) * rText * heightRatio;

    for (const prev of drawnPositions) {
      if (Math.hypot(tx - prev.x, ty - prev.y) < fontSizePx * 0.62) {
        return;
      }
    }
    drawnPositions.push({ x: tx, y: ty });

    ctx.save();
    ctx.translate(tx, ty);
    if (cfg.orientation === 'radial_in') {
      ctx.rotate(deg * DEG_TO_RAD);
    } else if (cfg.orientation === 'radial_out') {
      ctx.rotate((deg + 180) * DEG_TO_RAD);
    }
    ctx.fillText(label, 0, fontSizePx * 0.04);
    ctx.restore();
  };

  for (const dir of directions) {
    for (const val of values) {
      if (dir === -1 && Math.abs(val - scale.minValue) < 1e-6) {
        continue;
      }

      const override = overrides.get(val.toFixed(4));
      let label: string;
      if (override !== undefined) {
        if (override === '' || override === '-') continue;
        label = override;
      } else {
        const scaled = val * cfg.displayMultiplier;
        label = scaled.toFixed(cfg.decimals);
      }

      const deg = scaleValueToDialDeg(scale, val, dir);
      placeLabelAtDeg(label, deg);

      if (mirrorDualOpposed) {
        placeLabelAtDeg(label, 360 - deg);
      }
    }
  }

  ctx.restore();
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  letterSpacingPx: number
) {
  if (Math.abs(letterSpacingPx) < 0.05 || text.length <= 1) {
    ctx.fillText(text, 0, 0);
    return;
  }
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) +
    letterSpacingPx * (chars.length - 1);
  let cursor = -totalWidth / 2;
  for (let i = 0; i < chars.length; i++) {
    const half = widths[i] / 2;
    ctx.fillText(chars[i], cursor + half, 0);
    cursor += widths[i] + letterSpacingPx;
  }
}

function drawCurvedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  curveRadiusPx: number,
  centerAngleDeg: number,
  invertBottom: boolean,
  letterSpacingPx: number
) {
  if (!text || curveRadiusPx <= 2) return;
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalArcLen =
    widths.reduce((acc, w) => acc + w, 0) +
    letterSpacingPx * Math.max(0, chars.length - 1);
  const totalAngleRad = totalArcLen / curveRadiusPx;

  const centerRad = dialDegToCanvasRad(centerAngleDeg);

  if (!invertBottom) {
    let currentAngle = centerRad - totalAngleRad / 2;
    for (let i = 0; i < chars.length; i++) {
      const charHalfAngle = widths[i] / 2 / curveRadiusPx;
      currentAngle += charHalfAngle;
      ctx.save();
      ctx.translate(
        cx + Math.cos(currentAngle) * curveRadiusPx,
        cy + Math.sin(currentAngle) * curveRadiusPx
      );
      ctx.rotate(currentAngle + Math.PI / 2);
      ctx.fillText(chars[i], 0, 0);
      ctx.restore();
      currentAngle += charHalfAngle + letterSpacingPx / curveRadiusPx;
    }
  } else {
    let currentAngle = centerRad + totalAngleRad / 2;
    for (let i = 0; i < chars.length; i++) {
      const charHalfAngle = widths[i] / 2 / curveRadiusPx;
      currentAngle -= charHalfAngle;
      ctx.save();
      ctx.translate(
        cx + Math.cos(currentAngle) * curveRadiusPx,
        cy + Math.sin(currentAngle) * curveRadiusPx
      );
      ctx.rotate(currentAngle - Math.PI / 2);
      ctx.fillText(chars[i], 0, 0);
      ctx.restore();
      currentAngle -= charHalfAngle + letterSpacingPx / curveRadiusPx;
    }
  }
}

function drawManualTexts(
  ctx: CanvasRenderingContext2D,
  texts: ManualTextItem[],
  cx: number,
  cy: number,
  radius: number,
  mode: RenderPassMode
) {
  for (const item of texts) {
    if (!item.enabled || !item.text) continue;
    if (mode === 'emission' && !item.emissive) continue;

    const fontSizePx = Math.max(3, (item.fontSizePct / 100) * radius);
    const letterSpacingPx = (item.letterSpacingPct / 100) * radius;
    const color = mode === 'emission' ? item.emissiveColor : item.color;

    ctx.save();
    ctx.globalAlpha =
      mode === 'emission' ? 1 : Math.max(0, Math.min(1, item.opacity));
    ctx.font = buildFontString(
      item.italic,
      item.fontWeight,
      fontSizePx,
      item.fontFamily
    );
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (mode === 'emission') {
      ctx.shadowColor = color;
      ctx.shadowBlur = radius * 0.025;
    }

    if (item.curved) {
      drawCurvedText(
        ctx,
        item.text,
        cx,
        cy,
        (item.curveRadiusPct / 100) * radius,
        item.curveCenterAngleDeg,
        item.curveInvert,
        letterSpacingPx
      );
    } else {
      const tx = cx + (item.xPct / 100) * radius;
      const ty = cy + (item.yPct / 100) * radius;
      ctx.translate(tx, ty);
      if (item.rotationDeg !== 0) {
        ctx.rotate(item.rotationDeg * DEG_TO_RAD);
      }
      drawSpacedText(ctx, item.text, letterSpacingPx);
    }

    ctx.restore();
  }
}

function drawCutouts(
  ctx: CanvasRenderingContext2D,
  cutouts: GaugeCutout[],
  cx: number,
  cy: number,
  radius: number,
  mode: RenderPassMode
) {
  if (mode === 'emission') return;

  for (const cut of cutouts) {
    if (!cut.enabled) continue;
    const w = (cut.widthPct / 100) * radius;
    const h = (cut.heightPct / 100) * radius;
    const x = cx + (cut.xPct / 100) * radius - w / 2;
    const y = cy + (cut.yPct / 100) * radius - h / 2;
    const r = (cut.cornerRadiusPct / 100) * radius;

    ctx.save();
    if (cut.punchAlpha) {
      ctx.globalCompositeOperation = 'destination-out';
      drawRoundedRectPath(ctx, x, y, w, h, r);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.restore();

      if (cut.borderWidthPct > 0) {
        ctx.save();
        drawRoundedRectPath(ctx, x, y, w, h, r);
        ctx.strokeStyle = cut.borderColor;
        ctx.lineWidth = Math.max(1, (cut.borderWidthPct / 100) * radius);
        ctx.stroke();
        ctx.restore();
      }
      continue;
    }

    drawRoundedRectPath(ctx, x, y, w, h, r);
    ctx.fillStyle = cut.fillColor;
    ctx.fill();

    if (cut.type === 'crosshatch_box') {
      ctx.save();
      ctx.clip();
      const stripeW = Math.max(3, radius * 0.035);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = stripeW * 0.52;
      const diag = w + h;
      for (let offset = -h; offset < diag; offset += stripeW * 1.25) {
        ctx.beginPath();
        ctx.moveTo(x + offset, y + h);
        ctx.lineTo(x + offset + h, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (cut.borderWidthPct > 0) {
      drawRoundedRectPath(ctx, x, y, w, h, r);
      ctx.strokeStyle = cut.borderColor;
      ctx.lineWidth = Math.max(1, (cut.borderWidthPct / 100) * radius);
      ctx.stroke();
    }

    ctx.restore();
  }
}

function traceFootballPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number
) {
  // Exact quadratic biconvex "football" (Vesica Piscis) lens passing through (-halfW, 0), (0, -halfH), (+halfW, 0), (0, +halfH)
  ctx.beginPath();
  ctx.moveTo(cx - halfW, cy);
  ctx.quadraticCurveTo(cx, cy - halfH * 2, cx + halfW, cy);
  ctx.quadraticCurveTo(cx, cy + halfH * 2, cx - halfW, cy);
  ctx.closePath();
}

function shadeHex(hex: string, factor: number): string {
  if (!hex.startsWith('#') || hex.length !== 7) return hex;
  const r = Math.max(
    0,
    Math.min(255, Math.round(parseInt(hex.slice(1, 3), 16) * factor))
  );
  const g = Math.max(
    0,
    Math.min(255, Math.round(parseInt(hex.slice(3, 5), 16) * factor))
  );
  const b = Math.max(
    0,
    Math.min(255, Math.round(parseInt(hex.slice(5, 7), 16) * factor))
  );
  return `rgb(${r}, ${g}, ${b})`;
}

function drawHorizonAircraftSymbol(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rollDeg: number,
  symbolStyle: 'gull_wing' | 'delta_wedge' | 'v_bar_director',
  mode: RenderPassMode,
  glowCol: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rollDeg * DEG_TO_RAD);

  const mainCol = mode === 'emission' ? glowCol : '#fb923c';
  const fdCol = mode === 'emission' ? glowCol : '#facc15';

  if (mode === 'emission') {
    ctx.shadowColor = glowCol;
    ctx.shadowBlur = radius * 0.03;
  }

  if (symbolStyle === 'delta_wedge' || symbolStyle === 'v_bar_director') {
    // Flight Director Command V-Bars (above wedge) when v_bar_director is active
    if (symbolStyle === 'v_bar_director') {
      ctx.fillStyle = fdCol;
      ctx.strokeStyle = '#111317';
      ctx.lineWidth = Math.max(1, radius * 0.008);

      // Left & Right Flight Director V-Bar wings
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * radius * 0.04, -radius * 0.02);
        ctx.lineTo(side * radius * 0.48, +radius * 0.16);
        ctx.lineTo(side * radius * 0.48, +radius * 0.23);
        ctx.lineTo(side * radius * 0.04, +radius * 0.04);
        ctx.closePath();
        ctx.fill();
        if (mode === 'albedo') ctx.stroke();
      }
    }

    // Symbolic Delta Aircraft Wedge + Outer Horizon Reference Wings
    ctx.fillStyle = mainCol;
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = Math.max(1, radius * 0.008);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-radius * 0.24, radius * 0.19);
    ctx.lineTo(-radius * 0.13, radius * 0.19);
    ctx.lineTo(0, radius * 0.08);
    ctx.lineTo(radius * 0.13, radius * 0.19);
    ctx.lineTo(radius * 0.24, radius * 0.19);
    ctx.closePath();
    ctx.fill();
    if (mode === 'albedo') ctx.stroke();

    // Fixed outer horizontal wing reference bars
    const barH = Math.max(2, radius * 0.028);
    for (const side of [-1, 1]) {
      ctx.fillRect(
        side > 0 ? radius * 0.44 : -radius * 0.62,
        -barH / 2,
        radius * 0.18,
        barH
      );
    }
  } else {
    // Classic Gull-Wing Cessna / Sperry Miniature Airplane
    ctx.strokeStyle = mainCol;
    ctx.fillStyle = mainCol;
    ctx.lineWidth = Math.max(2.5, radius * 0.032);
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.03, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-radius * 0.46, 0);
    ctx.lineTo(-radius * 0.14, 0);
    ctx.lineTo(-radius * 0.14, radius * 0.075);
    ctx.moveTo(radius * 0.46, 0);
    ctx.lineTo(radius * 0.14, 0);
    ctx.lineTo(radius * 0.14, radius * 0.075);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSpecialOverlay(
  ctx: CanvasRenderingContext2D,
  gauge: GaugeItem,
  cx: number,
  cy: number,
  radius: number,
  mode: RenderPassMode,
  showPreviewNeedle: boolean,
  needleVal: number
) {
  const overlay = gauge.face.overlayType || 'none';
  if (overlay === 'none') return;

  const colA = gauge.face.overlayPrimaryColor || '#1e5b99';
  const colB = gauge.face.overlaySecondaryColor || '#5c3c24';
  const glowCol = gauge.ticks.major.emissiveColor || '#ffe7ba';

  if (overlay === 'attitude_horizon') {
    const hStyle = gauge.face.horizonStyle || 'football_mask';
    const showGroundLines = gauge.face.horizonGroundLines ?? true;
    const symStyle =
      gauge.face.horizonAircraftSymbol ||
      (hStyle === 'flight_director'
        ? 'v_bar_director'
        : hStyle === 'football_mask'
        ? 'delta_wedge'
        : 'gull_wing');
    const isVintage = hStyle === 'vintage_black';
    const skyCol = isVintage ? '#15171c' : colA;
    const earthCol = isVintage ? '#0d0f12' : colB;
    const lineCol = mode === 'emission' ? glowCol : '#f8fafc';

    // STYLE 5: Pure Unmasked 3D Pitch Ball / Drum UV Texture Map
    if (hStyle === 'uv_pitch_map') {
      ctx.save();
      if (mode === 'albedo') {
        ctx.fillStyle = skyCol;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius);
        ctx.fillStyle = earthCol;
        ctx.fillRect(cx - radius, cy, radius * 2, radius);

        if (showGroundLines) {
          ctx.strokeStyle = 'rgba(255,255,255,0.24)';
          ctx.lineWidth = Math.max(1, radius * 0.008);
          for (const ang of [-55, -35, -18, 18, 35, 55]) {
            const rad = (ang + 90) * DEG_TO_RAD;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(
              cx + Math.cos(rad) * radius * 1.4,
              cy + Math.sin(rad) * radius * 1.4
            );
            ctx.stroke();
          }
        }
      }

      ctx.strokeStyle = lineCol;
      ctx.fillStyle = lineCol;
      ctx.lineWidth = Math.max(2, radius * 0.022);
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.stroke();

      const fSize = Math.max(7, radius * 0.085);
      ctx.font = buildFontString(
        false,
        '700',
        fSize,
        gauge.numbers.fontFamily || 'Bahnschrift'
      );
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const degStepPx = radius * 0.021;
      for (const pitch of [
        -40, -35, -30, -25, -20, -15, -10, -5, 5, 10, 15, 20, 25, 30, 35, 40,
      ]) {
        const py = cy - pitch * degStepPx;
        const isTen = Math.abs(pitch) % 10 === 0;
        const halfSpan = isTen ? radius * 0.32 : radius * 0.15;
        ctx.lineWidth = Math.max(1.2, radius * (isTen ? 0.014 : 0.01));
        ctx.beginPath();
        ctx.moveTo(cx - halfSpan, py);
        ctx.lineTo(cx + halfSpan, py);
        ctx.stroke();
        if (isTen) {
          const lbl = String(Math.abs(pitch));
          ctx.fillText(lbl, cx - halfSpan - fSize * 0.85, py);
          ctx.fillText(lbl, cx + halfSpan + fSize * 0.85, py);
        }
      }
      ctx.restore();
      return;
    }

    // Outer roll scale sky/earth split collar on GA Football Mask style
    if (hStyle === 'football_mask' && mode === 'albedo') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.96, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = shadeHex(skyCol, 0.84);
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius);
      ctx.fillStyle = shadeHex(earthCol, 0.78);
      ctx.fillRect(cx - radius, cy, radius * 2, radius);
      ctx.restore();
    }

    const rCard =
      hStyle === 'gyro_ball'
        ? radius * 0.8
        : hStyle === 'flight_director'
        ? radius * 0.79
        : radius * 0.77;

    // Draw Inner Horizon Card / Ball / Stadium Window
    ctx.save();
    if (hStyle === 'flight_director') {
      drawRoundedRectPath(
        ctx,
        cx - rCard * 0.98,
        cy - rCard * 0.92,
        rCard * 1.96,
        rCard * 1.84,
        rCard * 0.34
      );
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, rCard, 0, Math.PI * 2);
    }
    ctx.clip();

    // Inner Pitch Card / Sphere Background
    if (mode === 'albedo') {
      ctx.fillStyle = skyCol;
      ctx.fillRect(cx - rCard, cy - rCard, rCard * 2, rCard);
      ctx.fillStyle = earthCol;
      ctx.fillRect(cx - rCard, cy, rCard * 2, rCard);

      if (showGroundLines && !isVintage) {
        ctx.strokeStyle = 'rgba(255,255,255,0.26)';
        ctx.lineWidth = Math.max(1, radius * 0.009);
        const angles =
          hStyle === 'flight_director'
            ? [-58, -38, -18, 18, 38, 58]
            : [-38, -20, 20, 38];
        for (const angle of angles) {
          const rad = (angle + 90) * DEG_TO_RAD;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(
            cx + Math.cos(rad) * rCard * 1.2,
            cy + Math.sin(rad) * rCard * 1.2
          );
          ctx.stroke();
        }
      }
    }

    // Main Horizon Line & Pitch Ladder
    ctx.strokeStyle = lineCol;
    ctx.fillStyle = lineCol;
    if (mode === 'emission') {
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = radius * 0.025;
    }

    ctx.lineWidth = Math.max(
      2,
      radius * (isVintage ? 0.036 : 0.022)
    );
    ctx.beginPath();
    ctx.moveTo(cx - rCard, cy);
    ctx.lineTo(cx + rCard, cy);
    ctx.stroke();

    const fSize = Math.max(7, radius * 0.082);
    ctx.font = buildFontString(
      false,
      '700',
      fSize,
      gauge.numbers.fontFamily || 'Bahnschrift'
    );
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const pitches =
      hStyle === 'gyro_ball'
        ? [-30, -20, -15, -10, -5, 5, 10, 15, 20, 30]
        : isVintage
        ? [-20, -10, 10, 20]
        : [-20, -15, -10, -5, 5, 10, 15, 20];
    const degStepPx = rCard * (hStyle === 'gyro_ball' ? 0.023 : 0.026);

    for (const pitch of pitches) {
      const py = cy - pitch * degStepPx;
      const isTen = Math.abs(pitch) % 10 === 0;
      const halfSpan = isTen ? rCard * 0.33 : rCard * 0.15;
      ctx.lineWidth = Math.max(1.2, radius * (isTen ? 0.015 : 0.011));

      if (hStyle === 'gyro_ball') {
        // Subtle 3D spherical latitude curvature on "Just a Ball" style!
        const bow = (pitch / 30) * (rCard * 0.055);
        ctx.beginPath();
        ctx.moveTo(cx - halfSpan, py);
        ctx.quadraticCurveTo(cx, py - bow, cx + halfSpan, py);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(cx - halfSpan, py);
        ctx.lineTo(cx + halfSpan, py);
        ctx.stroke();
      }

      if (isTen && !isVintage) {
        const lbl = String(Math.abs(pitch));
        ctx.fillText(lbl, cx - halfSpan - fSize * 0.85, py);
        ctx.fillText(lbl, cx + halfSpan + fSize * 0.85, py);
      }
    }

    // 3D Spherical Ball Shading ("Just a Ball" style!)
    if (hStyle === 'gyro_ball' && mode === 'albedo') {
      // Soft upper-left 3D sphere specular highlight
      const spec = ctx.createRadialGradient(
        cx - rCard * 0.32,
        cy - rCard * 0.34,
        rCard * 0.04,
        cx - rCard * 0.2,
        cy - rCard * 0.2,
        rCard * 0.85
      );
      spec.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
      spec.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
      spec.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = spec;
      ctx.fillRect(cx - rCard, cy - rCard, rCard * 2, rCard * 2);

      // 3D Spherical limb-darkening rim shadow so the sphere pops in 3D!
      const limb = ctx.createRadialGradient(
        cx,
        cy,
        rCard * 0.52,
        cx,
        cy,
        rCard
      );
      limb.addColorStop(0, 'rgba(0, 0, 0, 0)');
      limb.addColorStop(0.76, 'rgba(0, 0, 0, 0.22)');
      limb.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
      ctx.fillStyle = limb;
      ctx.fillRect(cx - rCard, cy - rCard, rCard * 2, rCard * 2);
    }

    // "FOOTBALL PIECE STYLE" Roll Mask Crescent Cutout (Sigma-Tek / RCA / Cessna GA)
    if (hStyle === 'football_mask') {
      const footW = rCard * 0.94;
      const footH = rCard * 0.53;

      if (gauge.face.horizonPunchFootballAlpha && mode === 'albedo') {
        // Punch transparent RGBA hole inside the football aperture for 3D sliding pitch card behind!
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        traceFootballPath(ctx, cx, cy, footW, footH);
        ctx.fillStyle = '#000000';
        ctx.fill();
        ctx.restore();
      }

      if (mode === 'albedo') {
        // Draw Upper & Lower Roll-Mask Crescents outside the Football Cutout
        // Upper Mask Crescent (above football curve)
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - rCard - 2, cy - rCard - 2, rCard * 2 + 4, rCard + 2);
        // Subtract football interior using evenodd winding!
        ctx.moveTo(cx - footW, cy);
        ctx.quadraticCurveTo(cx, cy - footH * 2, cx + footW, cy);
        ctx.quadraticCurveTo(cx, cy + footH * 2, cx - footW, cy);
        ctx.closePath();
        ctx.fillStyle = shadeHex(skyCol, 0.74);
        ctx.fill('evenodd');
        ctx.restore();

        // Lower Mask Crescent (below football curve)
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - rCard - 2, cy, rCard * 2 + 4, rCard + 2);
        ctx.moveTo(cx - footW, cy);
        ctx.quadraticCurveTo(cx, cy - footH * 2, cx + footW, cy);
        ctx.quadraticCurveTo(cx, cy + footH * 2, cx - footW, cy);
        ctx.closePath();
        ctx.fillStyle = shadeHex(earthCol, 0.68);
        ctx.fill('evenodd');
        ctx.restore();

        // Recessed 3D mechanical shadow & rim along the Football Cutout lip!
        ctx.save();
        traceFootballPath(ctx, cx, cy, footW, footH);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.62)';
        ctx.lineWidth = Math.max(2, radius * 0.024);
        ctx.stroke();

        traceFootballPath(ctx, cx, cy, footW, footH);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.lineWidth = Math.max(1, radius * 0.01);
        ctx.stroke();
        ctx.restore();
      } else if (mode === 'emission') {
        // Subtle outline of football aperture in night glow
        ctx.save();
        traceFootballPath(ctx, cx, cy, footW, footH);
        ctx.strokeStyle = glowCol;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = Math.max(1, radius * 0.01);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Left Glideslope Deviation Strip on Flight Director KI-256 style
    if (hStyle === 'flight_director') {
      const gsX = cx - rCard * 0.82;
      ctx.save();
      if (mode === 'albedo') {
        ctx.fillStyle = 'rgba(12, 15, 20, 0.78)';
        ctx.fillRect(cx - rCard, cy - rCard * 0.55, rCard * 0.3, rCard * 1.1);
      }
      ctx.fillStyle = lineCol;
      ctx.strokeStyle = lineCol;
      for (const dotIdx of [-2, -1, 1, 2]) {
        ctx.beginPath();
        ctx.arc(
          gsX,
          cy + dotIdx * rCard * 0.19,
          Math.max(1.5, radius * 0.018),
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      // Center glideslope lubber bar
      ctx.lineWidth = Math.max(1.5, radius * 0.015);
      ctx.beginPath();
      ctx.moveTo(gsX - radius * 0.05, cy);
      ctx.lineTo(gsX + radius * 0.05, cy);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Outer Aperture Bezel Ring & Top Sky Pointer Triangle
    ctx.save();
    ctx.strokeStyle = mode === 'emission' ? glowCol : '#e2e8f0';
    ctx.fillStyle =
      mode === 'emission' ? glowCol : isVintage ? '#f8fafc' : '#f97316';
    ctx.lineWidth = Math.max(1.5, radius * 0.016);

    if (hStyle === 'flight_director') {
      drawRoundedRectPath(
        ctx,
        cx - rCard * 0.98,
        cy - rCard * 0.92,
        rCard * 1.96,
        rCard * 1.84,
        rCard * 0.34
      );
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, rCard, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Top 0-deg Sky Pointer Triangle
    const triY =
      hStyle === 'flight_director' ? cy - rCard * 0.92 : cy - rCard;
    const triS = radius * 0.068;
    ctx.beginPath();
    ctx.moveTo(cx, triY + 2);
    ctx.lineTo(cx - triS * 0.72, triY + triS * 1.28);
    ctx.lineTo(cx + triS * 0.72, triY + triS * 1.28);
    ctx.closePath();
    ctx.fill();

    // Optional Miniature Aircraft Reference Symbol (Gull-Wing, Delta Wedge, or KI-256 Flight Director V-Bars)
    if (showPreviewNeedle) {
      drawHorizonAircraftSymbol(
        ctx,
        cx,
        cy,
        radius,
        needleVal,
        symStyle,
        mode,
        glowCol
      );
    }
    ctx.restore();
    return;
  }

  if (overlay === 'turn_coordinator') {
    const markCol = mode === 'emission' ? glowCol : '#f8fafc';
    ctx.save();
    ctx.fillStyle = markCol;
    ctx.strokeStyle = markCol;
    if (mode === 'emission') {
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = radius * 0.025;
    }

    const indexAngles = [270, 90, 250, 110];
    for (const ang of indexAngles) {
      const rad = dialDegToCanvasRad(ang);
      const rIn = radius * 0.68;
      const rOut = radius * 0.84;
      ctx.lineWidth = Math.max(3, radius * 0.042);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * rIn, cy + Math.sin(rad) * rIn);
      ctx.lineTo(cx + Math.cos(rad) * rOut, cy + Math.sin(rad) * rOut);
      ctx.stroke();
    }

    const tubeR = radius * 0.62;
    const tubeY = cy - radius * 0.12;
    const tubeW = radius * 0.125;
    const a1 = (67 * Math.PI) / 180;
    const a2 = (113 * Math.PI) / 180;

    if (mode === 'albedo') {
      ctx.strokeStyle = colA || '#d9e2ec';
      ctx.lineWidth = tubeW;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, tubeY, tubeR, a1, a2, false);
      ctx.stroke();

      ctx.fillStyle = '#111317';
      ctx.beginPath();
      ctx.arc(cx, tubeY + tubeR, tubeW * 0.42, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#111317';
      ctx.lineWidth = Math.max(1.5, radius * 0.014);
      const wireGap = tubeW * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx - wireGap, tubeY + tubeR - tubeW * 0.52);
      ctx.lineTo(cx - wireGap, tubeY + tubeR + tubeW * 0.52);
      ctx.moveTo(cx + wireGap, tubeY + tubeR - tubeW * 0.52);
      ctx.lineTo(cx + wireGap, tubeY + tubeR + tubeW * 0.52);
      ctx.stroke();
    }

    if (showPreviewNeedle) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(needleVal * DEG_TO_RAD);
      const planeCol = mode === 'emission' ? glowCol : '#f8fafc';
      ctx.strokeStyle = planeCol;
      ctx.fillStyle = planeCol;
      ctx.lineWidth = Math.max(2.5, radius * 0.032);
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(-radius * 0.62, 0);
      ctx.lineTo(radius * 0.62, 0);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -radius * 0.2);
      ctx.moveTo(-radius * 0.18, -radius * 0.11);
      ctx.lineTo(radius * 0.18, -radius * 0.11);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  if (overlay === 'dual_opposed') {
    if (mode === 'albedo') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = Math.max(1, radius * 0.012);
      ctx.beginPath();
      ctx.moveTo(cx, cy - radius * 0.52);
      ctx.lineTo(cx, cy + radius * 0.52);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (overlay === 'vertical_sight') {
    const tubeW = radius * 0.22;
    const tubeH = radius * 1.24;
    const tx = cx - tubeW / 2;
    const ty = cy - tubeH / 2;

    ctx.save();
    if (mode === 'albedo') {
      drawRoundedRectPath(ctx, tx, ty, tubeW, tubeH, tubeW * 0.35);
      ctx.fillStyle = '#090b0e';
      ctx.fill();

      if (showPreviewNeedle) {
        const span = Math.max(
          1e-6,
          gauge.scale.maxValue - gauge.scale.minValue
        );
        const frac = Math.max(
          0,
          Math.min(1, (needleVal - gauge.scale.minValue) / span)
        );
        ctx.save();
        ctx.clip();
        const fillH = tubeH * frac;
        ctx.fillStyle = colA || '#c92a2a';
        ctx.fillRect(tx, ty + tubeH - fillH, tubeW, fillH);
        ctx.restore();
      }

      drawRoundedRectPath(ctx, tx, ty, tubeW, tubeH, tubeW * 0.35);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = Math.max(1.5, radius * 0.02);
      ctx.stroke();
    }

    const span = Math.max(1e-6, gauge.scale.maxValue - gauge.scale.minValue);
    const drawLinearTier = (tier: TickTierConfig) => {
      if (!tier.enabled) return;
      if (mode === 'emission' && !tier.emissive) return;
      const vals = generateStepValues(
        gauge.scale.minValue,
        gauge.scale.maxValue,
        tier.step,
        tier.startAtValue,
        tier.endAtValue
      );
      const col = mode === 'emission' ? tier.emissiveColor : tier.color;
      const len = (tier.lengthPct / 100) * radius;
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, (tier.widthPct / 100) * radius);
      for (const v of vals) {
        const frac = (v - gauge.scale.minValue) / span;
        const py = ty + tubeH - frac * tubeH;
        ctx.beginPath();
        ctx.moveTo(tx - 4, py);
        ctx.lineTo(tx - 4 - len, py);
        ctx.moveTo(tx + tubeW + 4, py);
        ctx.lineTo(tx + tubeW + 4 + len, py);
        ctx.stroke();
      }
    };

    drawLinearTier(gauge.ticks.minor);
    drawLinearTier(gauge.ticks.medium);
    drawLinearTier(gauge.ticks.major);

    if (
      gauge.numbers.enabled &&
      (mode === 'albedo' || gauge.numbers.emissive)
    ) {
      const vals = generateStepValues(
        gauge.scale.minValue,
        gauge.scale.maxValue,
        gauge.numbers.step,
        gauge.numbers.startAtValue,
        gauge.numbers.endAtValue
      );
      const overrides = parseOverrides(gauge.numbers.customOverrides);
      const fSize = Math.max(5, (gauge.numbers.fontSizePct / 100) * radius);
      const col =
        mode === 'emission'
          ? gauge.numbers.emissiveColor
          : gauge.numbers.color;
      ctx.font = buildFontString(
        gauge.numbers.italic,
        gauge.numbers.fontWeight,
        fSize,
        gauge.numbers.fontFamily
      );
      ctx.fillStyle = col;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const labelX =
        tx + tubeW + 8 + (gauge.ticks.major.lengthPct / 100) * radius;

      for (const v of vals) {
        const frac = (v - gauge.scale.minValue) / span;
        const py = ty + tubeH - frac * tubeH;
        const ov = overrides.get(v.toFixed(4));
        const txt =
          ov !== undefined
            ? ov
            : (v * gauge.numbers.displayMultiplier).toFixed(
                gauge.numbers.decimals
              );
        if (txt && txt !== '-') {
          ctx.fillText(txt, labelX, py);
        }
      }
    }

    ctx.restore();
    return;
  }

  if (overlay === 'annunciator_panel') {
    const pad = radius * 0.14;
    const lx = cx - radius + pad;
    const ly = cy - radius * 0.52;
    const lw = (radius - pad) * 2;
    const lh = radius * 1.04;

    ctx.save();
    drawRoundedRectPath(ctx, lx, ly, lw, lh, radius * 0.08);
    if (mode === 'emission') {
      ctx.fillStyle = colA || '#ef4444';
      ctx.shadowColor = colA || '#ef4444';
      ctx.shadowBlur = radius * 0.12;
      ctx.fill();
    } else {
      ctx.fillStyle = colB || '#3b0d0c';
      ctx.fill();
      ctx.strokeStyle = colA || '#dc2626';
      ctx.lineWidth = Math.max(2, radius * 0.03);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawNeedleGeometry(
  ctx: CanvasRenderingContext2D,
  needle: GaugeNeedleConfig,
  cx: number,
  cy: number,
  radius: number,
  dialAngleDeg: number,
  mode: RenderPassMode
) {
  if (mode === 'emission' && !needle.emissive) return;

  const tipLen = (needle.lengthPct / 100) * radius;
  const tailLen = (needle.tailLengthPct / 100) * radius;
  const halfW = Math.max(1.5, ((needle.widthPct / 100) * radius) / 2);
  const capR = (needle.centerCapRadiusPct / 100) * radius;

  const bodyCol = mode === 'emission' ? needle.emissiveColor : needle.bodyColor;
  const tipCol = mode === 'emission' ? needle.emissiveColor : needle.tipColor;
  const baseCol = mode === 'emission' ? '#000000' : needle.baseColor;
  const capCol = mode === 'emission' ? '#000000' : needle.centerCapColor;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(dialAngleDeg * DEG_TO_RAD);

  if (needle.dropShadow && mode === 'albedo') {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = radius * 0.03;
    ctx.shadowOffsetY = radius * 0.015;
  } else if (mode === 'emission') {
    ctx.shadowColor = bodyCol;
    ctx.shadowBlur = radius * 0.03;
  }

  if (needle.style === 'aviation_pointer') {
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.moveTo(-halfW * 1.15, tailLen);
    ctx.lineTo(halfW * 1.15, tailLen);
    ctx.lineTo(halfW * 0.85, -tipLen * 0.14);
    ctx.lineTo(-halfW * 0.85, -tipLen * 0.14);
    ctx.closePath();
    ctx.fill();

    const shoulderY = -tipLen * 0.78;
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.82, -tipLen * 0.14);
    ctx.lineTo(halfW * 0.82, -tipLen * 0.14);
    ctx.lineTo(halfW * 0.52, shoulderY);
    ctx.lineTo(0, -tipLen);
    ctx.lineTo(-halfW * 0.52, shoulderY);
    ctx.closePath();
    ctx.fill();

    if (tipCol !== bodyCol) {
      ctx.fillStyle = tipCol;
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.52, shoulderY);
      ctx.lineTo(halfW * 0.52, shoulderY);
      ctx.lineTo(0, -tipLen);
      ctx.closePath();
      ctx.fill();
    }
  } else if (needle.style === 'altimeter_hundreds') {
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.arc(0, tailLen * 0.85, halfW * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-halfW * 0.65, -tipLen * 0.12, halfW * 1.3, tailLen * 0.95);

    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.65, -tipLen * 0.12);
    ctx.lineTo(halfW * 0.65, -tipLen * 0.12);
    ctx.lineTo(halfW * 0.65, -tipLen * 0.68);
    ctx.lineTo(halfW * 1.35, -tipLen * 0.78);
    ctx.lineTo(0, -tipLen);
    ctx.lineTo(-halfW * 1.35, -tipLen * 0.78);
    ctx.lineTo(-halfW * 0.65, -tipLen * 0.68);
    ctx.closePath();
    ctx.fill();
  } else if (needle.style === 'sword') {
    ctx.fillStyle = baseCol;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.9, tailLen);
    ctx.lineTo(halfW * 0.9, tailLen);
    ctx.lineTo(halfW * 0.9, 0);
    ctx.lineTo(-halfW * 0.9, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.7, 0);
    ctx.lineTo(halfW * 0.7, 0);
    ctx.lineTo(halfW * 1.45, -tipLen * 0.45);
    ctx.lineTo(0, -tipLen);
    ctx.lineTo(-halfW * 1.45, -tipLen * 0.45);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = baseCol;
    ctx.fillRect(-halfW * 0.7, 0, halfW * 1.4, tailLen);
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-halfW * 0.55, -tipLen * 0.78, halfW * 1.1, tipLen * 0.78);
    ctx.fillStyle = tipCol;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.55, -tipLen * 0.78);
    ctx.lineTo(halfW * 0.55, -tipLen * 0.78);
    ctx.lineTo(halfW * 0.25, -tipLen);
    ctx.lineTo(-halfW * 0.25, -tipLen);
    ctx.closePath();
    ctx.fill();
  }

  if (capR > 0.5) {
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = capCol;
    ctx.beginPath();
    ctx.arc(0, 0, capR, 0, Math.PI * 2);
    ctx.fill();

    if (mode === 'albedo') {
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = Math.max(1, radius * 0.008);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function mapEllipticalNeedleAngleAndReach(
  parametricDialDeg: number,
  heightRatio: number
): { trueDialDeg: number; reachScale: number } {
  if (Math.abs(heightRatio - 1) < 1e-4) {
    return { trueDialDeg: parametricDialDeg, reachScale: 1 };
  }
  const rad = dialDegToCanvasRad(parametricDialDeg);
  const dx = Math.cos(rad);
  const dy = Math.sin(rad) * heightRatio;
  const trueRad = Math.atan2(dy, dx);
  return {
    trueDialDeg: trueRad / DEG_TO_RAD + 90,
    reachScale: Math.hypot(dx, dy),
  };
}

/**
 * Renders an individual offset-pivot SubDial (scale markings + arcs + numerals).
 */
function renderSubDialMarkings(
  ctx: CanvasRenderingContext2D,
  sub: SubDialConfig,
  mainCx: number,
  mainCy: number,
  mainRadius: number,
  mode: RenderPassMode
) {
  if (!sub.enabled) return;

  const subCx = mainCx + (sub.pivotXPct / 100) * mainRadius;
  const subCy = mainCy + (sub.pivotYPct / 100) * mainRadius;
  const subR = Math.max(4, (sub.radiusPct / 100) * mainRadius);
  const hRatio = Math.max(0.25, (sub.circleHeightPct ?? 100) / 100);

  // 1. Color operating arcs & radial limits
  for (const arc of sub.arcs) {
    drawArcOrRadial(
      ctx,
      sub.scale,
      arc,
      subCx,
      subCy,
      subR,
      mode,
      false,
      hRatio
    );
  }

  // 2. Graduation baseline spine arc (used e.g. on C402 inward-curving `)(` EGT & Fuel scales!)
  if (
    sub.gradRingEnabled &&
    (mode === 'albedo' || (mode === 'emission' && sub.gradRingEmissive))
  ) {
    ctx.save();
    const col =
      mode === 'emission'
        ? sub.ticks.major.emissiveColor || '#ffe7ba'
        : sub.gradRingColor;
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(1, (sub.gradRingWidthPct / 100) * subR);
    if (mode === 'emission') {
      ctx.shadowColor = col;
      ctx.shadowBlur = subR * 0.03;
    }
    const rGrad = Math.max(1, (sub.gradRingRadiusPct / 100) * subR);
    const startRad = dialDegToCanvasRad(sub.scale.startAngleDeg);
    const endRad = dialDegToCanvasRad(
      sub.scale.startAngleDeg + sub.scale.sweepAngleDeg
    );
    ctx.beginPath();
    ctx.ellipse(
      subCx,
      subCy,
      rGrad,
      Math.max(1, rGrad * hRatio),
      0,
      startRad,
      endRad,
      sub.scale.sweepAngleDeg < 0
    );
    ctx.stroke();
    ctx.restore();
  }

  // 3. Major & Medium Ticks (inward or outward from baseline)
  const occupied = new Set<string>();
  drawTickTierForScale(
    ctx,
    sub.scale,
    sub.ticks.major,
    subCx,
    subCy,
    subR,
    mode,
    occupied,
    false,
    sub.tickDirection,
    hRatio
  );
  drawTickTierForScale(
    ctx,
    sub.scale,
    sub.ticks.medium,
    subCx,
    subCy,
    subR,
    mode,
    occupied,
    false,
    sub.tickDirection,
    hRatio
  );

  // 4. Sub-Dial Scale Numbers
  drawScaleNumbersForScale(
    ctx,
    sub.scale,
    sub.numbers,
    subCx,
    subCy,
    subR,
    mode,
    false,
    hRatio
  );
}

/**
 * Renders an individual SubDial's needle around its offset pivot.
 */
function renderSubDialNeedle(
  ctx: CanvasRenderingContext2D,
  gauge: GaugeItem,
  sub: SubDialConfig,
  mainCx: number,
  mainCy: number,
  mainRadius: number,
  mode: RenderPassMode,
  previewSweepNormalized?: number
) {
  if (!sub.enabled || !sub.needle.enabled) return;

  const subCx = mainCx + (sub.pivotXPct / 100) * mainRadius;
  const subCy = mainCy + (sub.pivotYPct / 100) * mainRadius;
  const subR = Math.max(4, (sub.radiusPct / 100) * mainRadius);
  const hRatio = Math.max(0.25, (sub.circleHeightPct ?? 100) / 100);

  const val =
    previewSweepNormalized !== undefined
      ? sub.scale.minValue +
        previewSweepNormalized * (sub.scale.maxValue - sub.scale.minValue)
      : sub.needle.testValue;

  const rawDeg = scaleValueToDialDeg(sub.scale, val, 1);
  const { trueDialDeg, reachScale } = mapEllipticalNeedleAngleAndReach(
    rawDeg,
    hRatio
  );

  const subNeedleCfg: GaugeNeedleConfig = {
    renderMode: gauge.needle.renderMode,
    includeInNeedleSheet: false,
    style: 'slim_baton',
    testValue: val,
    lengthPct: sub.needle.lengthPct * reachScale,
    tailLengthPct: sub.needle.tailLengthPct,
    widthPct: sub.needle.widthPct,
    bodyColor: sub.needle.bodyColor,
    baseColor: '#1a1d23',
    tipColor: sub.needle.tipColor,
    centerCapRadiusPct: sub.needle.capRadiusPct,
    centerCapColor: sub.needle.capColor,
    dropShadow: gauge.needle.dropShadow,
    emissive: gauge.needle.emissive,
    emissiveColor: gauge.needle.emissiveColor,
  };

  drawNeedleGeometry(ctx, subNeedleCfg, subCx, subCy, subR, trueDialDeg, mode);
}

/**
 * Draws the raised central mask / meter-hub cover plate found on Cessna 402
 * 3-in-1 cluster gauges (`tri_bridge`) and Dual Inward-Arc gauges (`dual_side_caps`).
 */
function drawCenterBridgeMask(
  ctx: CanvasRenderingContext2D,
  gauge: GaugeItem,
  cx: number,
  cy: number,
  radius: number,
  mode: RenderPassMode
) {
  const maskType = gauge.face.centerMask || 'none';
  if (maskType === 'none') return;

  const fillCol =
    mode === 'emission'
      ? '#000000'
      : gauge.face.centerMaskColor || '#191c22';

  ctx.save();
  if (maskType === 'tri_bridge') {
    // Classic Cessna 402 / Stewart-Warner T-trapezoid central hub mask covering the 3 needle hubs
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.54, cy - radius * 0.17);
    ctx.lineTo(cx + radius * 0.54, cy - radius * 0.17);
    ctx.lineTo(cx + radius * 0.58, cy + radius * 0.04);
    ctx.lineTo(cx + radius * 0.24, cy + radius * 0.64);
    ctx.lineTo(cx - radius * 0.24, cy + radius * 0.64);
    ctx.lineTo(cx - radius * 0.58, cy + radius * 0.04);
    ctx.closePath();

    if (mode === 'albedo') {
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = radius * 0.03;
      ctx.shadowOffsetY = radius * 0.012;
    }
    ctx.fillStyle = fillCol;
    ctx.fill();

    if (mode === 'albedo') {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = Math.max(1, radius * 0.012);
      ctx.stroke();
    }
  } else if (maskType === 'dual_side_caps') {
    // Left and right side D'Arsonval movement hub covers at outer edges
    const rHub = radius * 0.22;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + side * radius * 0.68, cy, rHub, 0, Math.PI * 2);
      ctx.fillStyle = fillCol;
      ctx.fill();
      if (mode === 'albedo') {
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = Math.max(1, radius * 0.01);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawPivotMarker(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  radius: number,
  style: 'dot' | 'crosshair',
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  if (style === 'dot') {
    ctx.beginPath();
    ctx.arc(px, py, Math.max(1.5, radius * 0.014), 0, Math.PI * 2);
    ctx.fill();
  } else {
    const arm = Math.max(4, radius * 0.03);
    ctx.lineWidth = Math.max(1, radius * 0.005);
    ctx.beginPath();
    ctx.moveTo(px - arm, py);
    ctx.lineTo(px + arm, py);
    ctx.moveTo(px, py - arm);
    ctx.lineTo(px, py + arm);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py, Math.max(2, radius * 0.014), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderGauge(
  ctx: CanvasRenderingContext2D,
  gauge: GaugeItem,
  options: GaugeRenderOptions,
  targetRect?: { x: number; y: number; size: number }
) {
  if (!gauge.visible && !options.isPreviewWindow) return;

  const x = targetRect ? targetRect.x : gauge.x;
  const y = targetRect ? targetRect.y : gauge.y;
  const size = targetRect ? targetRect.size : gauge.size;
  if (size <= 4) return;

  const cx = x + size / 2;
  const cy = y + size / 2;
  const radius = size / 2;
  const { mode } = options;

  const activeSubDials = (gauge.subDials ?? []).filter((s) => s.enabled);

  if (mode === 'uv_guide') {
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = Math.max(1.5, size * 0.004);
    ctx.strokeRect(x, y, size, size);

    ctx.beginPath();
    if (gauge.face.shape === 'circle') {
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    } else {
      const cr = (gauge.face.cornerRadiusPct / 100) * radius;
      drawRoundedRectPath(ctx, x, y, size, size, cr);
    }
    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.fill();
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = Math.max(2, size * 0.005);
    ctx.stroke();

    // Draw main pivot OR all Sub-Dial pivots in UV Wireframe mode!
    if (activeSubDials.length > 0 && gauge.face.hidePrimaryScale) {
      activeSubDials.forEach((sub, idx) => {
        const sx = cx + (sub.pivotXPct / 100) * radius;
        const sy = cy + (sub.pivotYPct / 100) * radius;
        const cross = radius * 0.07;
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = Math.max(1.5, size * 0.004);
        ctx.beginPath();
        ctx.moveTo(sx - cross, sy);
        ctx.lineTo(sx + cross, sy);
        ctx.moveTo(sx, sy - cross);
        ctx.lineTo(sx, sy + cross);
        ctx.stroke();

        ctx.font = `700 ${Math.max(10, radius * 0.06).toFixed(1)}px Consolas, monospace`;
        ctx.fillStyle = '#fda4af';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(
          `P${idx + 1}(${Math.round(sx)},${Math.round(sy)})`,
          sx,
          sy + cross + 3
        );
      });
    } else {
      const cross = radius * 0.1;
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = Math.max(1.5, size * 0.004);
      ctx.beginPath();
      ctx.moveTo(cx - cross, cy);
      ctx.lineTo(cx + cross, cy);
      ctx.moveTo(cx, cy - cross);
      ctx.lineTo(cx, cy + cross);
      ctx.stroke();
    }

    const fSize = Math.max(12, radius * 0.075);
    ctx.font = `700 ${fSize.toFixed(1)}px Consolas, monospace`;
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(gauge.name, cx, y + radius * 0.08);
    ctx.restore();
    return;
  }

  ctx.save();

  ctx.beginPath();
  if (gauge.face.shape === 'circle') {
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  } else {
    const cr = (gauge.face.cornerRadiusPct / 100) * radius;
    drawRoundedRectPath(ctx, x, y, size, size, cr);
  }
  ctx.clip();

  // 1. Face background
  if (mode === 'emission') {
    ctx.fillStyle = '#000000';
    ctx.fillRect(x, y, size, size);
  } else if (!gauge.face.transparentFace) {
    ctx.fillStyle = gauge.face.backgroundColor;
    ctx.fillRect(x, y, size, size);

    if (gauge.face.innerVignette) {
      const grad = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.55,
        cx,
        cy,
        radius
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.85, 'rgba(0,0,0,0.18)');
      grad.addColorStop(1, 'rgba(0,0,0,0.45)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, size, size);
    }
  }

  const shouldDrawNeedle =
    gauge.needle.renderMode === 'bake_on_sheet' ||
    Boolean(
      options.isPreviewWindow && gauge.needle.renderMode === 'preview_only'
    );

  const needleVal =
    options.overrideNeedleValue !== undefined
      ? options.overrideNeedleValue
      : gauge.needle.testValue;

  const overlay = gauge.face.overlayType || 'none';
  const isDualOpposed = overlay === 'dual_opposed';

  // 2. Special Aviation Dial Overlay
  drawSpecialOverlay(
    ctx,
    gauge,
    cx,
    cy,
    radius,
    mode,
    shouldDrawNeedle,
    needleVal
  );

  const scaleCx = cx + ((gauge.scale.offsetXPct ?? 0) / 100) * radius;
  const scaleCy = cy + ((gauge.scale.offsetYPct ?? 0) / 100) * radius;
  const scaleR = Math.max(
    4,
    radius * ((gauge.scale.scaleRadiusPct ?? 100) / 100)
  );
  const mainHeightRatio = Math.max(
    0.25,
    (gauge.scale.circleHeightPct ?? 100) / 100
  );

  // 3. Primary Scale (unless hidden for pure Multi-SubDial gauges like C402 Dual EGT / Dual Fuel or 3-in-1 Cluster)
  const usesRadialScale =
    !gauge.face.hidePrimaryScale &&
    overlay !== 'vertical_sight' &&
    overlay !== 'annunciator_panel' &&
    !(
      overlay === 'attitude_horizon' &&
      gauge.face.horizonStyle === 'uv_pitch_map'
    );

  if (usesRadialScale) {
    for (const arc of gauge.arcs) {
      drawArcOrRadial(
        ctx,
        gauge.scale,
        arc,
        scaleCx,
        scaleCy,
        scaleR,
        mode,
        isDualOpposed,
        mainHeightRatio
      );
    }

    if (gauge.face.gradRingEnabled && mode === 'albedo') {
      ctx.save();
      ctx.strokeStyle = gauge.face.gradRingColor;
      ctx.lineWidth = Math.max(
        1,
        (gauge.face.gradRingWidthPct / 100) * scaleR
      );
      const rGrad = Math.max(1, (gauge.face.gradRingRadiusPct / 100) * scaleR);
      const rGradY = Math.max(1, rGrad * mainHeightRatio);
      const startRad = dialDegToCanvasRad(gauge.scale.startAngleDeg);
      const endRad = dialDegToCanvasRad(
        gauge.scale.startAngleDeg + gauge.scale.sweepAngleDeg
      );
      ctx.beginPath();
      if (Math.abs(gauge.scale.sweepAngleDeg) >= 359.9) {
        ctx.ellipse(scaleCx, scaleCy, rGrad, rGradY, 0, 0, Math.PI * 2);
      } else if (gauge.scale.mirrorSymmetric) {
        const upEnd = dialDegToCanvasRad(
          gauge.scale.startAngleDeg + gauge.scale.sweepAngleDeg
        );
        const dnEnd = dialDegToCanvasRad(
          gauge.scale.startAngleDeg - gauge.scale.sweepAngleDeg
        );
        ctx.ellipse(scaleCx, scaleCy, rGrad, rGradY, 0, dnEnd, upEnd, false);
      } else {
        ctx.ellipse(
          scaleCx,
          scaleCy,
          rGrad,
          rGradY,
          0,
          startRad,
          endRad,
          gauge.scale.sweepAngleDeg < 0
        );
      }
      ctx.stroke();
      ctx.restore();
    }

    const occupiedTicks = new Set<string>();
    drawTickTierForScale(
      ctx,
      gauge.scale,
      gauge.ticks.major,
      scaleCx,
      scaleCy,
      scaleR,
      mode,
      occupiedTicks,
      isDualOpposed,
      'inward',
      mainHeightRatio
    );
    drawTickTierForScale(
      ctx,
      gauge.scale,
      gauge.ticks.medium,
      scaleCx,
      scaleCy,
      scaleR,
      mode,
      occupiedTicks,
      isDualOpposed,
      'inward',
      mainHeightRatio
    );
    drawTickTierForScale(
      ctx,
      gauge.scale,
      gauge.ticks.minor,
      scaleCx,
      scaleCy,
      scaleR,
      mode,
      occupiedTicks,
      isDualOpposed,
      'inward',
      mainHeightRatio
    );

    drawScaleNumbersForScale(
      ctx,
      gauge.scale,
      gauge.numbers,
      scaleCx,
      scaleCy,
      scaleR,
      mode,
      isDualOpposed,
      mainHeightRatio
    );
  }

  // 4. Multi-Scale Sub-Dials (C402 Inward `)(` EGT/CHT Arcs & 3-in-1 Oil PSI / CYL °F / Oil Temp Clusters)
  for (const sub of activeSubDials) {
    renderSubDialMarkings(ctx, sub, cx, cy, radius, mode);
  }

  // 5. Sub-Dial Needles (drawn BEFORE the Central Bridge Mask so needle hubs tuck authentically underneath!)
  if (shouldDrawNeedle && activeSubDials.length > 0) {
    for (const sub of activeSubDials) {
      renderSubDialNeedle(
        ctx,
        gauge,
        sub,
        cx,
        cy,
        radius,
        mode,
        options.previewSweepNormalized
      );
    }
  }

  // 6. Central Raised Bridge / Side Movement Hub Masks
  drawCenterBridgeMask(ctx, gauge, cx, cy, radius, mode);

  // 7. Cutouts / Kollsman Windows / Crosshatch Warning Boxes
  drawCutouts(ctx, gauge.cutouts, cx, cy, radius, mode);

  // 8. Manual Custom Text Items (drawn AFTER bridge mask so labels on top of center bridge are crisp!)
  if (overlay === 'annunciator_panel' && mode === 'emission') {
    for (const item of gauge.texts) {
      if (!item.enabled || !item.text) continue;
      const fontSizePx = Math.max(3, (item.fontSizePct / 100) * radius);
      const letterSpacingPx = (item.letterSpacingPct / 100) * radius;
      ctx.save();
      ctx.font = buildFontString(
        item.italic,
        item.fontWeight,
        fontSizePx,
        item.fontFamily
      );
      ctx.fillStyle = item.emissive ? item.emissiveColor : '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.translate(
        cx + (item.xPct / 100) * radius,
        cy + (item.yPct / 100) * radius
      );
      drawSpacedText(ctx, item.text, letterSpacingPx);
      ctx.restore();
    }
  } else {
    drawManualTexts(ctx, gauge.texts, cx, cy, radius, mode);
  }

  // 9. 3D Pivot Alignment Guides (Main scale pivot OR all Sub-Dial pivots!)
  if (mode === 'albedo' && gauge.face.centerPivotGuide !== 'none') {
    if (activeSubDials.length > 0 && gauge.face.hidePrimaryScale) {
      for (const sub of activeSubDials) {
        drawPivotMarker(
          ctx,
          cx + (sub.pivotXPct / 100) * radius,
          cy + (sub.pivotYPct / 100) * radius,
          radius,
          gauge.face.centerPivotGuide,
          gauge.face.centerPivotColor
        );
      }
    } else {
      drawPivotMarker(
        ctx,
        scaleCx,
        scaleCy,
        radius,
        gauge.face.centerPivotGuide,
        gauge.face.centerPivotColor
      );
    }
  }

  // 10. Primary Rotary Needle (Single, Dual Opposed, or Dual Concentric L/R Needles!)
  if (
    shouldDrawNeedle &&
    !gauge.face.hidePrimaryScale &&
    overlay !== 'attitude_horizon' &&
    overlay !== 'turn_coordinator' &&
    overlay !== 'vertical_sight' &&
    overlay !== 'annunciator_panel'
  ) {
    const rawDeg = valueToDialDeg(gauge, needleVal, needleVal < 0 ? -1 : 1);
    const { trueDialDeg, reachScale } = mapEllipticalNeedleAngleAndReach(
      rawDeg,
      mainHeightRatio
    );
    const mainNeedleScaled: GaugeNeedleConfig = {
      ...gauge.needle,
      lengthPct: gauge.needle.lengthPct * reachScale,
    };

    if (overlay === 'dual_opposed') {
      drawNeedleGeometry(
        ctx,
        mainNeedleScaled,
        scaleCx - scaleR * 0.16,
        scaleCy,
        scaleR * 0.88,
        trueDialDeg,
        mode
      );
      const { trueDialDeg: mirDeg, reachScale: mirReach } =
        mapEllipticalNeedleAngleAndReach(360 - rawDeg, mainHeightRatio);
      drawNeedleGeometry(
        ctx,
        { ...gauge.needle, lengthPct: gauge.needle.lengthPct * mirReach },
        scaleCx + scaleR * 0.16,
        scaleCy,
        scaleR * 0.88,
        mirDeg,
        mode
      );
    } else if (gauge.needle.dualConcentric) {
      const secondVal =
        gauge.needle.secondTestValue !== undefined
          ? gauge.needle.secondTestValue
          : needleVal * 0.94;
      const rawDeg2 = valueToDialDeg(gauge, secondVal, secondVal < 0 ? -1 : 1);
      const { trueDialDeg: deg2, reachScale: reach2 } =
        mapEllipticalNeedleAngleAndReach(rawDeg2, mainHeightRatio);
      const secondNeedle: GaugeNeedleConfig = {
        ...gauge.needle,
        lengthPct: gauge.needle.lengthPct * reach2,
        tipColor: gauge.needle.secondTipColor || '#38bdf8',
      };
      drawNeedleGeometry(ctx, secondNeedle, scaleCx, scaleCy, scaleR, deg2, mode);
      drawNeedleGeometry(
        ctx,
        mainNeedleScaled,
        scaleCx,
        scaleCy,
        scaleR,
        trueDialDeg,
        mode
      );
    } else {
      drawNeedleGeometry(
        ctx,
        mainNeedleScaled,
        scaleCx,
        scaleCy,
        scaleR,
        trueDialDeg,
        mode
      );
    }
  }

  // 11. Optional Outer Ring / Bezel Stroke
  if (gauge.face.outerRingEnabled && mode === 'albedo') {
    const ringW = Math.max(1, (gauge.face.outerRingWidthPct / 100) * radius);
    ctx.strokeStyle = gauge.face.outerRingColor;
    ctx.lineWidth = ringW * 2;
    ctx.beginPath();
    if (gauge.face.shape === 'circle') {
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    } else {
      const cr = (gauge.face.cornerRadiusPct / 100) * radius;
      drawRoundedRectPath(ctx, x, y, size, size, cr);
    }
    ctx.stroke();
  }

  ctx.restore();
}

function drawSheetTexts(
  ctx: CanvasRenderingContext2D,
  items: SheetTextItem[],
  mode: RenderPassMode
) {
  if (mode === 'uv_guide') return;

  for (const item of items) {
    if (!item.enabled || !item.text) continue;
    if (mode === 'emission' && !item.emissive) continue;

    ctx.save();
    ctx.translate(item.x, item.y);
    if (item.rotationDeg !== 0) {
      ctx.rotate(item.rotationDeg * DEG_TO_RAD);
    }
    ctx.globalAlpha =
      mode === 'emission' ? 1 : Math.max(0, Math.min(1, item.opacity));

    ctx.font = buildFontString(
      item.italic,
      item.fontWeight,
      item.fontSizePx,
      item.fontFamily
    );
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (item.showBackground && mode === 'albedo') {
      const chars = Array.from(item.text);
      const rawW =
        chars.reduce((acc, c) => acc + ctx.measureText(c).width, 0) +
        item.letterSpacingPx * Math.max(0, chars.length - 1);
      const pad = item.backgroundPaddingPx;
      const bw = rawW + pad * 2.4;
      const bh = item.fontSizePx * 1.25 + pad * 1.4;
      drawRoundedRectPath(ctx, -bw / 2, -bh / 2, bw, bh, Math.min(10, bh * 0.2));
      ctx.fillStyle = item.backgroundColor;
      ctx.fill();
      if (item.borderWidthPx > 0) {
        ctx.strokeStyle = item.borderColor;
        ctx.lineWidth = item.borderWidthPx;
        ctx.stroke();
      }
    }

    const color = mode === 'emission' ? item.emissiveColor : item.color;
    ctx.fillStyle = color;
    if (mode === 'emission') {
      ctx.shadowColor = color;
      ctx.shadowBlur = item.fontSizePx * 0.25;
    }

    drawSpacedText(ctx, item.text, item.letterSpacingPx);
    ctx.restore();
  }
}

export function renderTextureSheet(
  ctx: CanvasRenderingContext2D,
  sheet: TextureSheetConfig,
  gauges: GaugeItem[],
  mode: RenderPassMode = 'albedo'
) {
  ctx.clearRect(0, 0, sheet.width, sheet.height);

  if (mode === 'emission') {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, sheet.width, sheet.height);
  } else if (mode === 'uv_guide') {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = Math.max(1, sheet.width * 0.001);
    for (let i = 1; i < 8; i++) {
      const gx = (sheet.width / 8) * i;
      const gy = (sheet.height / 8) * i;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, sheet.height);
      ctx.moveTo(0, gy);
      ctx.lineTo(sheet.width, gy);
      ctx.stroke();
    }
  } else if (!sheet.transparentBackground) {
    ctx.fillStyle = sheet.backgroundColor;
    ctx.fillRect(0, 0, sheet.width, sheet.height);
  }

  for (const g of gauges) {
    if (!g.visible) continue;
    renderGauge(ctx, g, { mode, isPreviewWindow: false });
  }

  drawSheetTexts(ctx, sheet.sheetTexts, mode);
}

export function renderNeedleSpriteSheetCanvas(
  gauges: GaugeItem[],
  mode: 'albedo' | 'emission' = 'albedo'
): HTMLCanvasElement {
  const included = gauges.filter(
    (g) => g.visible && g.needle.includeInNeedleSheet
  );
  const cols = Math.max(1, Math.ceil(Math.sqrt(Math.max(1, included.length))));
  const cellSize = 512;
  const rows = Math.max(1, Math.ceil(Math.max(1, included.length) / cols));

  const canvas = document.createElement('canvas');
  canvas.width = cols * cellSize;
  canvas.height = rows * cellSize;
  const ctx = canvas.getContext('2d')!;

  if (mode === 'emission') {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  included.forEach((g, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = col * cellSize + cellSize / 2;
    const cy = row * cellSize + cellSize / 2;
    drawNeedleGeometry(ctx, g.needle, cx, cy, cellSize * 0.45, 0, mode);
  });

  return canvas;
}

export function generateUvManifest(
  sheet: TextureSheetConfig,
  gauges: GaugeItem[]
): string {
  const payload = {
    projectName: sheet.projectName,
    resolution: { width: sheet.width, height: sheet.height },
    generatedAt: new Date().toISOString(),
    instruments: gauges
      .filter((g) => g.visible)
      .map((g) => {
        const cx = g.x + g.size / 2;
        const cy = g.y + g.size / 2;
        const r = g.size / 2;
        const subDialPivots = (g.subDials ?? [])
          .filter((s) => s.enabled)
          .map((s) => {
            const px = cx + (s.pivotXPct / 100) * r;
            const py = cy + (s.pivotYPct / 100) * r;
            return {
              name: s.name,
              pivotPixel: { x: Number(px.toFixed(2)), y: Number(py.toFixed(2)) },
              uvDirectX: {
                u: Number((px / sheet.width).toFixed(6)),
                v: Number((py / sheet.height).toFixed(6)),
              },
              uvOpenGL_Blender: {
                u: Number((px / sheet.width).toFixed(6)),
                v: Number((1 - py / sheet.height).toFixed(6)),
              },
              calibration: {
                minValue: s.scale.minValue,
                maxValue: s.scale.maxValue,
                startAngleDeg_12oClockCW: s.scale.startAngleDeg,
                sweepAngleDeg: s.scale.sweepAngleDeg,
              },
            };
          });

        return {
          id: g.id,
          name: g.name,
          presetType: g.presetType,
          overlayType: g.face.overlayType || 'none',
          dualConcentricNeedles: Boolean(g.needle.dualConcentric),
          pixelBounds: {
            x: g.x,
            y: g.y,
            width: g.size,
            height: g.size,
            centerX: cx,
            centerY: cy,
            radius: r,
          },
          uvTopLeftOrigin_DirectX: {
            uMin: Number((g.x / sheet.width).toFixed(6)),
            vMin: Number((g.y / sheet.height).toFixed(6)),
            uMax: Number(((g.x + g.size) / sheet.width).toFixed(6)),
            vMax: Number(((g.y + g.size) / sheet.height).toFixed(6)),
            uCenter: Number((cx / sheet.width).toFixed(6)),
            vCenter: Number((cy / sheet.height).toFixed(6)),
          },
          uvBottomLeftOrigin_OpenGL_Blender: {
            uMin: Number((g.x / sheet.width).toFixed(6)),
            vMin: Number((1 - (g.y + g.size) / sheet.height).toFixed(6)),
            uMax: Number(((g.x + g.size) / sheet.width).toFixed(6)),
            vMax: Number((1 - g.y / sheet.height).toFixed(6)),
            uCenter: Number((cx / sheet.width).toFixed(6)),
            vCenter: Number((1 - cy / sheet.height).toFixed(6)),
          },
          animationCalibration: {
            minValue: g.scale.minValue,
            maxValue: g.scale.maxValue,
            startAngleDeg_12oClockCW: g.scale.startAngleDeg,
            sweepAngleDeg: g.scale.sweepAngleDeg,
            mirrorSymmetric: g.scale.mirrorSymmetric,
          },
          ...(subDialPivots.length > 0 ? { subDialPivots } : {}),
        };
      }),
  };

  return JSON.stringify(payload, null, 2);
}
