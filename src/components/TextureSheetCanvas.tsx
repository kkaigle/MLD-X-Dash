import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  GaugeItem,
  RenderPassMode,
  SheetTextItem,
  TextureSheetConfig,
} from '../types/instrument';
import { renderTextureSheet } from '../engine/gaugeRenderer';

interface TextureSheetCanvasProps {
  sheet: TextureSheetConfig;
  gauges: GaugeItem[];
  selectedGaugeId: string | null;
  selectedPlacardId: string | null;
  packGapPx: number;
  onChangePackGap: (gap: number) => void;
  onSelectGauge: (id: string | null) => void;
  onSelectPlacard: (id: string | null) => void;
  onMoveOrResizeGauge: (id: string, x: number, y: number, size: number) => void;
  onMovePlacard: (id: string, x: number, y: number) => void;
  onUpdateSheet: (patch: Partial<TextureSheetConfig>) => void;
  onAutoPackUniform: () => void;
  onAutoPackProportional: () => void;
}

function estimatePlacardBounds(st: SheetTextItem): {
  left: number;
  top: number;
  width: number;
  height: number;
} {
  const charLen = Math.max(1, st.text.length);
  const rawW =
    charLen * st.fontSizePx * 0.58 + st.letterSpacingPx * Math.max(0, charLen - 1);
  const pad = st.showBackground ? st.backgroundPaddingPx : 6;
  const width = Math.max(48, rawW + pad * 2.4);
  const height = Math.max(24, st.fontSizePx * 1.3 + pad * 1.4);
  return {
    left: st.x - width / 2,
    top: st.y - height / 2,
    width,
    height,
  };
}

type DragState =
  | {
      kind: 'pan';
      startClientX: number;
      startClientY: number;
      origPanX: number;
      origPanY: number;
    }
  | {
      kind: 'move_gauge';
      gaugeId: string;
      startSheetX: number;
      startSheetY: number;
      origX: number;
      origY: number;
      size: number;
    }
  | {
      kind: 'resize_gauge';
      gaugeId: string;
      startSheetX: number;
      startSheetY: number;
      origX: number;
      origY: number;
      origSize: number;
    }
  | {
      kind: 'move_placard';
      placardId: string;
      startSheetX: number;
      startSheetY: number;
      origX: number;
      origY: number;
    };

export const TextureSheetCanvas: React.FC<TextureSheetCanvasProps> = ({
  sheet,
  gauges,
  selectedGaugeId,
  selectedPlacardId,
  packGapPx,
  onChangePackGap,
  onSelectGauge,
  onSelectPlacard,
  onMoveOrResizeGauge,
  onMovePlacard,
  onUpdateSheet,
  onAutoPackUniform,
  onAutoPackProportional,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [zoom, setZoom] = useState(0.26);
  const [pan, setPan] = useState({ x: 32, y: 20 });
  const [viewPass, setViewPass] = useState<RenderPassMode>('albedo');
  const [dragState, setDragState] = useState<DragState | null>(null);

  const fitToViewport = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const pad = 36;
    const availW = Math.max(100, vp.clientWidth - pad);
    const availH = Math.max(100, vp.clientHeight - pad);
    const scale = Math.min(availW / sheet.width, availH / sheet.height);
    setZoom(scale);
    setPan({
      x: Math.round((vp.clientWidth - sheet.width * scale) / 2),
      y: Math.round((vp.clientHeight - sheet.height * scale) / 2),
    });
  }, [sheet.width, sheet.height]);

  useEffect(() => {
    fitToViewport();
  }, [fitToViewport]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = sheet.width;
    canvas.height = sheet.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderTextureSheet(ctx, sheet, gauges, viewPass);

    if (sheet.showGrid && viewPass !== 'uv_guide') {
      ctx.save();
      ctx.strokeStyle = 'rgba(128, 128, 128, 0.25)';
      ctx.lineWidth = Math.max(1, 1 / zoom);
      const step = Math.max(16, sheet.gridSize);
      for (let gx = step; gx < sheet.width; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, sheet.height);
        ctx.stroke();
      }
      for (let gy = step; gy < sheet.height; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(sheet.width, gy);
        ctx.stroke();
      }
      ctx.restore();
    }
  }, [sheet, gauges, viewPass, zoom]);

  const clientToSheetCoords = (clientX: number, clientY: number) => {
    const vp = viewportRef.current;
    if (!vp) return { sx: 0, sy: 0 };
    const rect = vp.getBoundingClientRect();
    const sx = (clientX - rect.left - pan.x) / zoom;
    const sy = (clientY - rect.top - pan.y) / zoom;
    return { sx, sy };
  };

  const snapVal = (v: number) => {
    if (!sheet.snapToGrid) return Math.round(v);
    const g = Math.max(8, sheet.gridSize);
    return Math.round(v / g) * g;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      setDragState({
        kind: 'pan',
        startClientX: e.clientX,
        startClientY: e.clientY,
        origPanX: pan.x,
        origPanY: pan.y,
      });
      return;
    }

    if (e.button !== 0) return;

    const { sx, sy } = clientToSheetCoords(e.clientX, e.clientY);

    if (selectedGaugeId) {
      const sel = gauges.find((g) => g.id === selectedGaugeId && g.visible);
      if (sel && !sel.locked) {
        const handleRadius = 12 / zoom;
        const hx = sel.x + sel.size;
        const hy = sel.y + sel.size;
        if (Math.hypot(sx - hx, sy - hy) <= handleRadius) {
          setDragState({
            kind: 'resize_gauge',
            gaugeId: sel.id,
            startSheetX: sx,
            startSheetY: sy,
            origX: sel.x,
            origY: sel.y,
            origSize: sel.size,
          });
          return;
        }
      }
    }

    // Hit-test topmost Sheet Placard first (since placards render above gauges)
    for (let i = sheet.sheetTexts.length - 1; i >= 0; i--) {
      const st = sheet.sheetTexts[i];
      if (!st.enabled) continue;
      const b = estimatePlacardBounds(st);
      if (
        sx >= b.left &&
        sx <= b.left + b.width &&
        sy >= b.top &&
        sy <= b.top + b.height
      ) {
        onSelectGauge(null);
        onSelectPlacard(st.id);
        setDragState({
          kind: 'move_placard',
          placardId: st.id,
          startSheetX: sx,
          startSheetY: sy,
          origX: st.x,
          origY: st.y,
        });
        return;
      }
    }

    for (let i = gauges.length - 1; i >= 0; i--) {
      const g = gauges[i];
      if (!g.visible) continue;
      if (sx >= g.x && sx <= g.x + g.size && sy >= g.y && sy <= g.y + g.size) {
        onSelectPlacard(null);
        onSelectGauge(g.id);
        if (!g.locked) {
          setDragState({
            kind: 'move_gauge',
            gaugeId: g.id,
            startSheetX: sx,
            startSheetY: sy,
            origX: g.x,
            origY: g.y,
            size: g.size,
          });
        }
        return;
      }
    }

    onSelectGauge(null);
    onSelectPlacard(null);
    setDragState({
      kind: 'pan',
      startClientX: e.clientX,
      startClientY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    });
  };

  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: MouseEvent) => {
      if (dragState.kind === 'pan') {
        setPan({
          x: dragState.origPanX + (e.clientX - dragState.startClientX),
          y: dragState.origPanY + (e.clientY - dragState.startClientY),
        });
        return;
      }

      const { sx, sy } = clientToSheetCoords(e.clientX, e.clientY);

      if (dragState.kind === 'move_gauge') {
        const dx = sx - dragState.startSheetX;
        const dy = sy - dragState.startSheetY;
        const nx = snapVal(dragState.origX + dx);
        const ny = snapVal(dragState.origY + dy);
        onMoveOrResizeGauge(dragState.gaugeId, nx, ny, dragState.size);
      } else if (dragState.kind === 'resize_gauge') {
        const delta = Math.max(
          sx - dragState.startSheetX,
          sy - dragState.startSheetY
        );
        const rawSize = Math.max(64, dragState.origSize + delta);
        const snappedSize = Math.max(64, snapVal(rawSize));
        onMoveOrResizeGauge(
          dragState.gaugeId,
          dragState.origX,
          dragState.origY,
          snappedSize
        );
      } else if (dragState.kind === 'move_placard') {
        const dx = sx - dragState.startSheetX;
        const dy = sy - dragState.startSheetY;
        const nx = Math.round(dragState.origX + dx);
        const ny = Math.round(dragState.origY + dy);
        onMovePlacard(dragState.placardId, nx, ny);
      }
    };

    const handleUp = () => setDragState(null);

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  });

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const vp = viewportRef.current;
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const factor = e.deltaY < 0 ? 1.13 : 1 / 1.13;
    const nextZoom = Math.max(0.05, Math.min(3.5, zoom * factor));

    const nextPanX = mouseX - ((mouseX - pan.x) / zoom) * nextZoom;
    const nextPanY = mouseY - ((mouseY - pan.y) / zoom) * nextZoom;

    setZoom(nextZoom);
    setPan({ x: nextPanX, y: nextPanY });
  };

  const selectedGauge = gauges.find(
    (g) => g.id === selectedGaugeId && g.visible
  );
  const selectedPlacard = sheet.sheetTexts.find(
    (st) => st.id === selectedPlacardId && st.enabled
  );
  const selectedPlacardBox = selectedPlacard
    ? estimatePlacardBounds(selectedPlacard)
    : null;

  return (
    <div className="canvas-frame">
      {/* Win2000 MDI Document Titlebar */}
      <div className="win-titlebar">
        <span>
          Texture Sheet - [{sheet.projectName} ({sheet.width}x{sheet.height} px)]
        </span>
        <span style={{ fontWeight: 400, fontSize: 10 }}>
          Zoom: {Math.round(zoom * 100)}%
        </span>
      </div>

      {/* Sub-toolbar for Sheet View & Packing */}
      <div className="canvas-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <span style={{ marginRight: 3 }}>Layer:</span>
          <button
            type="button"
            className={`tbtn ${viewPass === 'albedo' ? 'active' : ''}`}
            onClick={() => setViewPass('albedo')}
          >
            Albedo
          </button>
          <button
            type="button"
            className={`tbtn ${viewPass === 'emission' ? 'active' : ''}`}
            onClick={() => setViewPass('emission')}
          >
            Emission
          </button>
          <button
            type="button"
            className={`tbtn ${viewPass === 'uv_guide' ? 'active' : ''}`}
            onClick={() => setViewPass('uv_guide')}
          >
            UV Wireframe
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <button
            type="button"
            className={`tbtn ${sheet.showGrid ? 'active' : ''}`}
            onClick={() => onUpdateSheet({ showGrid: !sheet.showGrid })}
          >
            Grid
          </button>
          <button
            type="button"
            className={`tbtn ${sheet.snapToGrid ? 'active' : ''}`}
            onClick={() => onUpdateSheet({ snapToGrid: !sheet.snapToGrid })}
          >
            Snap ({sheet.gridSize}px)
          </button>
          <div className="win-vsep" />
          <span style={{ fontSize: 11, fontWeight: 600 }}>Gap:</span>
          <select
            className="select"
            style={{ width: 58, height: 21, padding: '0 2px' }}
            value={packGapPx}
            onChange={(e) => onChangePackGap(Number(e.target.value))}
            title="Border spacing between instruments when Auto-Packing"
          >
            <option value={0}>0 px</option>
            <option value={2}>2 px</option>
            <option value={4}>4 px</option>
            <option value={8}>8 px</option>
          </select>
          <button
            type="button"
            className="btn btn-sm"
            onClick={onAutoPackUniform}
            title="Resize all instruments to maximum equal size with borders tightly packed"
          >
            Auto-Pack
          </button>
          <button
            type="button"
            className="tbtn"
            onClick={onAutoPackProportional}
            title="Scale mixed large/small instruments up tightly while keeping relative size ratios"
          >
            Pack Ratios
          </button>
          <div className="win-vsep" />
          <button
            type="button"
            className="tbtn"
            onClick={() => setZoom((z) => Math.max(0.05, z / 1.2))}
          >
            -
          </button>
          <button
            type="button"
            className="tbtn"
            onClick={() => setZoom((z) => Math.min(3.5, z * 1.2))}
          >
            +
          </button>
          <button type="button" className="tbtn" onClick={fitToViewport}>
            Fit View
          </button>
          <button type="button" className="tbtn" onClick={() => setZoom(1)}>
            1:1
          </button>
        </div>
      </div>

      {/* Sunken Win2000 Gray MDI Workspace Well */}
      <div
        ref={viewportRef}
        className={`sheet-viewport ${dragState ? 'dragging' : ''}`}
        onMouseDown={handleMouseDown}
        onWheel={handleWheel}
      >
        <div
          className="checkerboard-bg"
          style={{
            position: 'absolute',
            left: pan.x,
            top: pan.y,
            width: sheet.width * zoom,
            height: sheet.height * zoom,
            border: '1px solid #000000',
            boxShadow: '2px 2px 0 rgba(0, 0, 0, 0.4)',
          }}
        >
          <canvas
            ref={canvasRef}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
            }}
          />

          {/* Classic Win32 Dotted/Inverted Selection Marquee + Square Grips */}
          {selectedGauge && (
            <div
              style={{
                position: 'absolute',
                left: selectedGauge.x * zoom,
                top: selectedGauge.y * zoom,
                width: selectedGauge.size * zoom,
                height: selectedGauge.size * zoom,
                border: '1px dashed #ffffff',
                outline: '1px dashed #000000',
                outlineOffset: -1,
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: -17,
                  left: -1,
                  background: '#ffffe1',
                  color: '#000000',
                  border: '1px solid #000000',
                  fontSize: 10,
                  fontFamily: 'Tahoma, sans-serif',
                  padding: '0 4px',
                  whiteSpace: 'nowrap',
                }}
              >
                {selectedGauge.name} [{selectedGauge.x},{selectedGauge.y}{' '}
                {selectedGauge.size}x{selectedGauge.size}]
              </div>

              {/* Classic Win32 6x6 white-with-black-border corner grab handles */}
              <div
                style={{
                  position: 'absolute',
                  left: -3,
                  top: -3,
                  width: 6,
                  height: 6,
                  background: '#ffffff',
                  border: '1px solid #000000',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  right: -3,
                  top: -3,
                  width: 6,
                  height: 6,
                  background: '#ffffff',
                  border: '1px solid #000000',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: -3,
                  bottom: -3,
                  width: 6,
                  height: 6,
                  background: '#ffffff',
                  border: '1px solid #000000',
                }}
              />
              {!selectedGauge.locked && (
                <div
                  style={{
                    position: 'absolute',
                    right: -4,
                    bottom: -4,
                    width: 8,
                    height: 8,
                    background: '#0a246a',
                    border: '1px solid #ffffff',
                  }}
                />
              )}
            </div>
          )}

          {/* Selection Marquee for Selected Global Sheet Placard */}
          {selectedPlacard && selectedPlacardBox && (
            <div
              style={{
                position: 'absolute',
                left: selectedPlacardBox.left * zoom,
                top: selectedPlacardBox.top * zoom,
                width: selectedPlacardBox.width * zoom,
                height: selectedPlacardBox.height * zoom,
                border: '1px dashed #ffffff',
                outline: '1px dashed #000000',
                outlineOffset: -1,
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: -17,
                  left: -1,
                  background: '#ffffe1',
                  color: '#000000',
                  border: '1px solid #000000',
                  fontSize: 10,
                  fontFamily: 'Tahoma, sans-serif',
                  padding: '0 4px',
                  whiteSpace: 'nowrap',
                }}
              >
                [Placard] {selectedPlacard.text} ({selectedPlacard.x},
                {selectedPlacard.y})
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
