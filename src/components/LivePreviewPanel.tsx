import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  GaugeItem,
  NeedleRenderMode,
  RenderPassMode,
} from '../types/instrument';
import {
  renderGauge,
  scaleValueToDialDeg,
  valueToDialDeg,
} from '../engine/gaugeRenderer';

interface LivePreviewPanelProps {
  gauge: GaugeItem | null;
  theme: 'light' | 'dark';
  onUpdateNeedleValue: (val: number) => void;
  onUpdateSubDialNeedleValue?: (subId: string, val: number) => void;
  onUpdateNeedleMode: (mode: NeedleRenderMode) => void;
}

export const LivePreviewPanel: React.FC<LivePreviewPanelProps> = ({
  gauge,
  theme,
  onUpdateNeedleValue,
  onUpdateSubDialNeedleValue,
  onUpdateNeedleMode,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [previewPass, setPreviewPass] = useState<'albedo' | 'emission'>(
    'albedo'
  );
  const [popoutWin, setPopoutWin] = useState<Window | null>(null);
  const [popoutContainer, setPopoutContainer] = useState<HTMLElement | null>(
    null
  );

  const dockedCanvasRef = useRef<HTMLCanvasElement>(null);
  const popoutCanvasRef = useRef<HTMLCanvasElement>(null);

  const paintPreview = (canvas: HTMLCanvasElement | null, sizePx: number) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = sizePx;
    canvas.height = sizePx;
    ctx.clearRect(0, 0, sizePx, sizePx);

    if (!gauge) {
      ctx.fillStyle = theme === 'dark' ? '#141517' : '#808080';
      ctx.fillRect(0, 0, sizePx, sizePx);
      ctx.fillStyle = '#ffffff';
      ctx.font = '11px Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('No instrument selected.', sizePx / 2, sizePx / 2);
      return;
    }

    const pass: RenderPassMode = previewPass;
    renderGauge(
      ctx,
      gauge,
      {
        mode: pass,
        isPreviewWindow: true,
        overrideNeedleValue: gauge.needle.testValue,
      },
      { x: 6, y: 6, size: sizePx - 12 }
    );
  };

  useEffect(() => {
    if (!collapsed) {
      paintPreview(dockedCanvasRef.current, 512);
    }
    if (popoutWin && !popoutWin.closed) {
      popoutWin.document.documentElement.setAttribute('data-theme', theme);
      popoutWin.document.body.style.background =
        theme === 'dark' ? '#2b2d30' : '#d4d0c8';
      popoutWin.document.body.style.color =
        theme === 'dark' ? '#e6e6e6' : '#000000';
      paintPreview(popoutCanvasRef.current, 700);
    }
  });

  useEffect(() => {
    return () => {
      if (popoutWin && !popoutWin.closed) {
        popoutWin.close();
      }
    };
  }, [popoutWin]);

  const handleOpenPopout = () => {
    if (popoutWin && !popoutWin.closed) {
      popoutWin.focus();
      return;
    }
    const child = window.open('about:blank', 'MLDX_GaugePreview');
    if (!child) return;

    child.document.title = gauge
      ? `Instrument Preview - ${gauge.name}`
      : 'Instrument Preview';

    const styles = document.querySelectorAll('style, link[rel="stylesheet"]');
    styles.forEach((node) => {
      child.document.head.appendChild(node.cloneNode(true));
    });

    child.document.documentElement.setAttribute('data-theme', theme);
    child.document.body.style.margin = '0';
    child.document.body.style.height = '100vh';
    child.document.body.style.overflow = 'hidden';

    const rootDiv = child.document.createElement('div');
    rootDiv.style.height = '100%';
    child.document.body.appendChild(rootDiv);

    child.addEventListener('beforeunload', () => {
      setPopoutWin(null);
      setPopoutContainer(null);
    });

    setPopoutWin(child);
    setPopoutContainer(rootDiv);
  };

  const activeSubDials = (gauge?.subDials ?? []).filter((s) => s.enabled);
  const isMultiSubDialOnly = Boolean(
    gauge && gauge.face.hidePrimaryScale && activeSubDials.length > 0
  );

  const minSlider = gauge
    ? gauge.scale.mirrorSymmetric
      ? -gauge.scale.maxValue
      : gauge.scale.minValue
    : 0;
  const maxSlider = gauge ? gauge.scale.maxValue : 100;
  const currentAngle = gauge
    ? valueToDialDeg(
        gauge,
        gauge.needle.testValue,
        gauge.needle.testValue < 0 ? -1 : 1
      )
    : 0;

  return (
    <>
      <div className={`preview-dock ${collapsed ? 'collapsed' : ''}`}>
        <div className="win-titlebar">
          <div
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            Gauge Preview{' '}
            {gauge
              ? `- [${gauge.name} (${gauge.size}x${gauge.size} px)]`
              : '- [None]'}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <button
              type="button"
              className="win-caption-btn"
              title="Open Floating Preview Window"
              onClick={handleOpenPopout}
            >
              ❐
            </button>
            <button
              type="button"
              className="win-caption-btn"
              title={collapsed ? 'Restore Preview Pane' : 'Minimize Preview Pane'}
              onClick={() => setCollapsed((c) => !c)}
            >
              {collapsed ? '□' : '_'}
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="preview-body">
            <div className="preview-canvas-wrap checkerboard-bg">
              <canvas
                ref={dockedCanvasRef}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                }}
              />
            </div>

            {gauge ? (
              <div className="preview-controls" style={{ overflowY: 'auto' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 4,
                  }}
                >
                  <div style={{ display: 'flex', gap: 3 }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        previewPass === 'albedo' ? 'btn-active' : ''
                      }`}
                      onClick={() => setPreviewPass('albedo')}
                    >
                      Daylight (Albedo)
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        previewPass === 'emission' ? 'btn-active' : ''
                      }`}
                      onClick={() => setPreviewPass('emission')}
                    >
                      Night Backlight
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={handleOpenPopout}
                  >
                    Detach Window...
                  </button>
                </div>

                {isMultiSubDialOnly ? (
                  <fieldset className="win-groupbox" style={{ gap: 4 }}>
                    <legend>
                      Multi-Dial Sweep &amp; 3D Pivots ({activeSubDials.length}{' '}
                      Needles)
                    </legend>
                    {activeSubDials.map((sub) => {
                      const cx = gauge.x + gauge.size / 2;
                      const cy = gauge.y + gauge.size / 2;
                      const r = gauge.size / 2;
                      const px = Math.round(cx + (sub.pivotXPct / 100) * r);
                      const py = Math.round(cy + (sub.pivotYPct / 100) * r);
                      const ang = scaleValueToDialDeg(
                        sub.scale,
                        sub.needle.testValue,
                        1
                      );
                      return (
                        <div
                          key={sub.id}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '140px 1fr 125px',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          <span
                            className="field-label"
                            style={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            title={sub.name}
                          >
                            {sub.name}:
                          </span>
                          <input
                            type="range"
                            className="win-trackbar"
                            min={sub.scale.minValue}
                            max={sub.scale.maxValue}
                            step={
                              (sub.scale.maxValue - sub.scale.minValue) / 200 ||
                              0.1
                            }
                            value={sub.needle.testValue}
                            onChange={(e) =>
                              onUpdateSubDialNeedleValue?.(
                                sub.id,
                                Number(e.target.value)
                              )
                            }
                          />
                          <span
                            className="input-mono"
                            style={{ fontSize: 10.5 }}
                            title={`Sheet Pivot (${px}, ${py}) • Angle ${ang.toFixed(1)}°`}
                          >
                            {sub.needle.testValue.toFixed(1)} | P({px},{py})
                          </span>
                        </div>
                      );
                    })}
                  </fieldset>
                ) : (
                  <fieldset className="win-groupbox">
                    <legend>Calibration &amp; Needle Readout</legend>
                    <div className="field-row-3col">
                      <div className="field-stack">
                        <span className="field-label">Test Value:</span>
                        <div
                          className="win-sunken input-mono"
                          style={{ padding: '2px 5px' }}
                        >
                          {gauge.needle.testValue.toFixed(1)}
                        </div>
                      </div>
                      <div className="field-stack">
                        <span className="field-label">3D Angle (CW):</span>
                        <div
                          className="win-sunken input-mono"
                          style={{ padding: '2px 5px' }}
                        >
                          {currentAngle.toFixed(1)} deg
                        </div>
                      </div>
                      <div className="field-stack">
                        <span className="field-label">Center Pivot:</span>
                        <div
                          className="win-sunken input-mono"
                          style={{ padding: '2px 5px' }}
                        >
                          {Math.round(gauge.x + gauge.size / 2)},
                          {Math.round(gauge.y + gauge.size / 2)}
                        </div>
                      </div>
                    </div>

                    <div className="field-stack">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span className="field-label">
                          Test Sweep ({minSlider} .. {maxSlider}):
                        </span>
                        <span
                          style={{
                            fontSize: 10.5,
                            color: 'var(--win-text-muted)',
                          }}
                        >
                          {gauge.needle.renderMode === 'off'
                            ? 'Needle Off (3D)'
                            : gauge.needle.renderMode === 'preview_only'
                            ? 'Preview Only (Omitted on Sheet)'
                            : 'Baked onto Sheet'}
                        </span>
                      </div>
                      <input
                        type="range"
                        className="win-trackbar"
                        min={minSlider}
                        max={maxSlider}
                        step={(maxSlider - minSlider) / 400 || 0.1}
                        value={gauge.needle.testValue}
                        onChange={(e) =>
                          onUpdateNeedleValue(Number(e.target.value))
                        }
                      />
                    </div>
                  </fieldset>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className="field-label">Needle Output:</span>
                  {(
                    [
                      ['off', 'Off (3D Mesh)'],
                      ['preview_only', 'Preview Only'],
                      ['bake_on_sheet', 'Bake on Sheet'],
                    ] as Array<[NeedleRenderMode, string]>
                  ).map(([modeKey, label]) => (
                    <button
                      key={modeKey}
                      type="button"
                      className={`btn btn-sm ${
                        gauge.needle.renderMode === modeKey ? 'btn-active' : ''
                      }`}
                      onClick={() => onUpdateNeedleMode(modeKey)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ padding: 8, color: 'var(--win-text-muted)' }}>
                Select an instrument on the sheet or insert one from the left
                toolbox to inspect it here.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Native Win2000 Child OS Window */}
      {popoutContainer &&
        createPortal(
          <div
            className="win-raised"
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              height: '100%',
              padding: 4,
              gap: 4,
            }}
          >
            <div className="win-toolbar">
              <div className="win-toolbar-group">
                <button
                  type="button"
                  className={`btn btn-sm ${
                    previewPass === 'albedo' ? 'btn-active' : ''
                  }`}
                  onClick={() => setPreviewPass('albedo')}
                >
                  Daylight (Albedo)
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${
                    previewPass === 'emission' ? 'btn-active' : ''
                  }`}
                  onClick={() => setPreviewPass('emission')}
                >
                  Night Backlight
                </button>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => popoutWin?.close()}
              >
                Close Window
              </button>
            </div>

            <div
              className="win-sunken checkerboard-bg"
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 10,
                minHeight: 0,
              }}
            >
              <canvas
                ref={popoutCanvasRef}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  aspectRatio: '1 / 1',
                }}
              />
            </div>

            {gauge && !isMultiSubDialOnly && (
              <fieldset className="win-groupbox">
                <legend>{gauge.name} - Sweep Test</legend>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>Value: {gauge.needle.testValue.toFixed(1)}</span>
                  <span>Angle: {currentAngle.toFixed(1)} deg</span>
                </div>
                <input
                  type="range"
                  className="win-trackbar"
                  min={minSlider}
                  max={maxSlider}
                  step={(maxSlider - minSlider) / 400 || 0.1}
                  value={gauge.needle.testValue}
                  onChange={(e) => onUpdateNeedleValue(Number(e.target.value))}
                />
              </fieldset>
            )}
          </div>,
          popoutContainer
        )}
    </>
  );
};
