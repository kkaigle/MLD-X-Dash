import React, { useState } from 'react';
import {
  CenterMaskType,
  GaugeArc,
  GaugeCutout,
  GaugeItem,
  HorizonStyleType,
  HorizonSymbolType,
  ManualTextItem,
  NeedleRenderMode,
  NeedleStyle,
  SheetTextItem,
  SpecialOverlayType,
  SubDialConfig,
  TextureSheetConfig,
  TickTierConfig,
} from '../types/instrument';
import {
  SubDialSlotPreset,
  createSubDialSlot,
  uid,
} from '../presets/aircraftPresets';
import { FontPicker } from './FontPicker';

type InspectorTab = 'sheet' | 'face' | 'subdials' | 'ticks' | 'text' | 'needle';

interface GaugeInspectorProps {
  sheet: TextureSheetConfig;
  gauge: GaugeItem | null;
  selectedPlacardId?: string | null;
  systemFonts: string[];
  onUpdateSheet: (patch: Partial<TextureSheetConfig>) => void;
  onUpdateGauge: (updater: (g: GaugeItem) => GaugeItem) => void;
  onSaveGaugeAsPreset?: () => void;
}

const RESOLUTION_PRESETS: Array<{ label: string; w: number; h: number }> = [
  { label: '512 x 512', w: 512, h: 512 },
  { label: '1024 x 1024 (1K)', w: 1024, h: 1024 },
  { label: '2048 x 1024 (2K Wide)', w: 2048, h: 1024 },
  { label: '2048 x 2048 (2K)', w: 2048, h: 2048 },
  { label: '4096 x 2048 (4K Wide)', w: 4096, h: 2048 },
  { label: '4096 x 4096 (4K)', w: 4096, h: 4096 },
  { label: '8192 x 8192 (8K)', w: 8192, h: 8192 },
];

const ColorInput: React.FC<{
  value: string;
  onChange: (val: string) => void;
}> = ({ value, onChange }) => (
  <div className="color-field">
    <input
      type="color"
      className="color-swatch"
      value={value.startsWith('#') && value.length === 7 ? value : '#ffffff'}
      onChange={(e) => onChange(e.target.value)}
    />
    <input
      type="text"
      className="input input-mono"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

export const GaugeInspector: React.FC<GaugeInspectorProps> = ({
  sheet,
  gauge,
  selectedPlacardId,
  systemFonts,
  onUpdateSheet,
  onUpdateGauge,
  onSaveGaugeAsPreset,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('face');

  const renderTickTierEditor = (
    tierKey: 'major' | 'medium' | 'minor',
    title: string
  ) => {
    if (!gauge) return null;
    const tier = gauge.ticks[tierKey];
    const patchTier = (patch: Partial<TickTierConfig>) => {
      onUpdateGauge((g) => ({
        ...g,
        ticks: {
          ...g.ticks,
          [tierKey]: { ...g.ticks[tierKey], ...patch },
        },
      }));
    };

    return (
      <fieldset className="win-groupbox" key={tierKey}>
        <legend>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={tier.enabled}
              onChange={(e) => patchTier({ enabled: e.target.checked })}
            />
            {title} (Step: {tier.step})
          </label>
        </legend>

        {tier.enabled && (
          <>
            <div className="field-row-3col">
              <div className="field-stack">
                <span className="field-label">Step:</span>
                <input
                  type="number"
                  step="any"
                  min={0.01}
                  className="input input-mono"
                  value={tier.step}
                  onChange={(e) =>
                    patchTier({ step: Math.max(0.01, Number(e.target.value)) })
                  }
                />
              </div>
              <div className="field-stack">
                <span className="field-label">Start At:</span>
                <input
                  type="number"
                  step="any"
                  placeholder="Min"
                  className="input input-mono"
                  value={tier.startAtValue ?? ''}
                  onChange={(e) =>
                    patchTier({
                      startAtValue:
                        e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                />
              </div>
              <div className="field-stack">
                <span className="field-label">End At:</span>
                <input
                  type="number"
                  step="any"
                  placeholder="Max"
                  className="input input-mono"
                  value={tier.endAtValue ?? ''}
                  onChange={(e) =>
                    patchTier({
                      endAtValue:
                        e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <div className="field-row-3col">
              <div className="field-stack">
                <span className="field-label">Outer R %:</span>
                <input
                  type="number"
                  step={0.5}
                  className="input input-mono"
                  value={tier.radiusOuterPct}
                  onChange={(e) =>
                    patchTier({ radiusOuterPct: Number(e.target.value) })
                  }
                />
              </div>
              <div className="field-stack">
                <span className="field-label">Length %:</span>
                <input
                  type="number"
                  step={0.5}
                  className="input input-mono"
                  value={tier.lengthPct}
                  onChange={(e) =>
                    patchTier({ lengthPct: Number(e.target.value) })
                  }
                />
              </div>
              <div className="field-stack">
                <span className="field-label">Width %:</span>
                <input
                  type="number"
                  step={0.1}
                  className="input input-mono"
                  value={tier.widthPct}
                  onChange={(e) =>
                    patchTier({ widthPct: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className="field-row">
              <span className="field-label">Shape:</span>
              <select
                className="select"
                value={tier.shape}
                onChange={(e) =>
                  patchTier({
                    shape: e.target.value as TickTierConfig['shape'],
                  })
                }
              >
                <option value="butt">Square / Flat</option>
                <option value="round">Rounded Cap</option>
                <option value="pointed">Pointed Inward</option>
              </select>
            </div>

            <div className="field-row">
              <span className="field-label">Color:</span>
              <ColorInput
                value={tier.color}
                onChange={(c) => patchTier({ color: c })}
              />
            </div>

            <div className="field-row">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={tier.emissive}
                  onChange={(e) => patchTier({ emissive: e.target.checked })}
                />
                <span>Night Glow:</span>
              </label>
              {tier.emissive && (
                <ColorInput
                  value={tier.emissiveColor}
                  onChange={(c) => patchTier({ emissiveColor: c })}
                />
              )}
            </div>
          </>
        )}
      </fieldset>
    );
  };

  const tabToShow: InspectorTab =
    !gauge || selectedPlacardId ? 'sheet' : activeTab;

  return (
    <aside className="right-inspector">
      <div className="win-titlebar" style={{ marginBottom: 4 }}>
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          Properties{' '}
          {selectedPlacardId
            ? '- Selected Placard'
            : gauge
            ? `- ${gauge.name}`
            : '- Sheet'}
        </span>
        {gauge && !selectedPlacardId && onSaveGaugeAsPreset && (
          <button
            type="button"
            className="btn btn-sm"
            style={{ height: 17, fontSize: 10.5, padding: '0 5px' }}
            onClick={onSaveGaugeAsPreset}
            title="Save this customized instrument into your permanent User Presets catalog"
          >
            Save Preset...
          </button>
        )}
      </div>

      {/* Authentic Win32 SysTabControl32 Tabs */}
      <div className="win-tabs">
        {(
          [
            ['sheet', 'Sheet'],
            ['face', 'Face'],
            [
              'subdials',
              gauge && (gauge.subDials?.length ?? 0) > 0
                ? `Sub-Dials (${gauge.subDials!.length})`
                : 'Sub-Dials',
            ],
            ['ticks', 'Ticks/Arcs'],
            ['text', 'Text'],
            ['needle', 'Needle'],
          ] as Array<[InspectorTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`win-tab ${tabToShow === key ? 'active' : ''}`}
            style={{ padding: '0 6px', fontSize: 11.5 }}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="win-tab-page">
        {/* ==================== TAB 1: TEXTURE SHEET ==================== */}
        {tabToShow === 'sheet' && (
          <>
            <fieldset className="win-groupbox">
              <legend>Texture Sheet Dimensions</legend>

              <div className="field-row">
                <span className="field-label">Project Name:</span>
                <input
                  type="text"
                  className="input"
                  value={sheet.projectName}
                  onChange={(e) =>
                    onUpdateSheet({ projectName: e.target.value })
                  }
                />
              </div>

              <div className="field-row">
                <span className="field-label">Preset Size:</span>
                <select
                  className="select"
                  value={`${sheet.width}x${sheet.height}`}
                  onChange={(e) => {
                    const [w, h] = e.target.value.split('x').map(Number);
                    if (w && h) onUpdateSheet({ width: w, height: h });
                  }}
                >
                  {RESOLUTION_PRESETS.map((p) => (
                    <option key={`${p.w}x${p.h}`} value={`${p.w}x${p.h}`}>
                      {p.label}
                    </option>
                  ))}
                  {!RESOLUTION_PRESETS.some(
                    (p) => p.w === sheet.width && p.h === sheet.height
                  ) && (
                    <option value={`${sheet.width}x${sheet.height}`}>
                      Custom ({sheet.width} x {sheet.height})
                    </option>
                  )}
                </select>
              </div>

              <div className="field-row-2col">
                <div className="field-stack">
                  <span className="field-label">Width (px):</span>
                  <input
                    type="number"
                    min={128}
                    max={8192}
                    step={64}
                    className="input input-mono"
                    value={sheet.width}
                    onChange={(e) =>
                      onUpdateSheet({
                        width: Math.max(
                          128,
                          Math.min(8192, Number(e.target.value) || 1024)
                        ),
                      })
                    }
                  />
                </div>
                <div className="field-stack">
                  <span className="field-label">Height (px):</span>
                  <input
                    type="number"
                    min={128}
                    max={8192}
                    step={64}
                    className="input input-mono"
                    value={sheet.height}
                    onChange={(e) =>
                      onUpdateSheet({
                        height: Math.max(
                          128,
                          Math.min(8192, Number(e.target.value) || 1024)
                        ),
                      })
                    }
                  />
                </div>
              </div>
            </fieldset>

            <fieldset className="win-groupbox">
              <legend>Background &amp; Grid</legend>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={sheet.transparentBackground}
                  onChange={(e) =>
                    onUpdateSheet({ transparentBackground: e.target.checked })
                  }
                />
                Transparent Alpha Background (32-bit PNG)
              </label>

              {!sheet.transparentBackground && (
                <div className="field-row">
                  <span className="field-label">Sheet Color:</span>
                  <ColorInput
                    value={sheet.backgroundColor}
                    onChange={(c) => onUpdateSheet({ backgroundColor: c })}
                  />
                </div>
              )}

              <div className="field-row">
                <span className="field-label">Grid Step:</span>
                <select
                  className="select"
                  value={sheet.gridSize}
                  onChange={(e) =>
                    onUpdateSheet({ gridSize: Number(e.target.value) })
                  }
                >
                  <option value={16}>16 pixels</option>
                  <option value={32}>32 pixels</option>
                  <option value={64}>64 pixels</option>
                  <option value={128}>128 pixels</option>
                  <option value={256}>256 pixels</option>
                </select>
              </div>
            </fieldset>

            <fieldset className="win-groupbox">
              <legend>Global Sheet Placards &amp; Text</legend>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    const next: SheetTextItem = {
                      id: uid('stxt'),
                      text: 'COCKPIT PLACARD',
                      enabled: true,
                      x: Math.round(sheet.width / 2),
                      y: Math.round(sheet.height - 64),
                      rotationDeg: 0,
                      fontFamily: 'Bahnschrift',
                      fontSizePx: 32,
                      fontWeight: '700',
                      italic: false,
                      letterSpacingPx: 2,
                      color: '#f8fafc',
                      backgroundColor: '#181c24',
                      backgroundPaddingPx: 12,
                      showBackground: true,
                      borderColor: '#475569',
                      borderWidthPx: 2,
                      opacity: 1,
                      emissive: true,
                      emissiveColor: '#ffe7ba',
                    };
                    onUpdateSheet({
                      sheetTexts: [...sheet.sheetTexts, next],
                    });
                  }}
                >
                  New Placard...
                </button>
              </div>

              {sheet.sheetTexts.length === 0 && (
                <div style={{ color: 'var(--win-text-muted)' }}>
                  No global sheet text decals added.
                </div>
              )}

              {sheet.sheetTexts.map((st, idx) => {
                const patchSt = (p: Partial<SheetTextItem>) =>
                  onUpdateSheet({
                    sheetTexts: sheet.sheetTexts.map((item) =>
                      item.id === st.id ? { ...item, ...p } : item
                    ),
                  });
                return (
                  <div
                    className="sub-item-box"
                    key={st.id}
                    style={
                      selectedPlacardId === st.id
                        ? {
                            outline: '2px solid var(--win-focus-border)',
                          }
                        : undefined
                    }
                  >
                    <div className="sub-item-header">
                      <span className="sub-item-badge">Placard #{idx + 1}</span>
                      <label className="checkbox-row" style={{ flex: 1 }}>
                        <input
                          type="checkbox"
                          checked={st.enabled}
                          onChange={(e) =>
                            patchSt({ enabled: e.target.checked })
                          }
                        />
                        <input
                          type="text"
                          className="input"
                          value={st.text}
                          onChange={(e) => patchSt({ text: e.target.value })}
                        />
                      </label>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          onUpdateSheet({
                            sheetTexts: sheet.sheetTexts.filter(
                              (i) => i.id !== st.id
                            ),
                          })
                        }
                      >
                        Delete
                      </button>
                    </div>

                    <div className="field-row">
                      <span className="field-label">System Font:</span>
                      <FontPicker
                        value={st.fontFamily}
                        fonts={systemFonts}
                        onChange={(f) => patchSt({ fontFamily: f })}
                      />
                    </div>

                    <div className="field-row-3col">
                      <div className="field-stack">
                        <span className="field-label">X (px):</span>
                        <input
                          type="number"
                          className="input input-mono"
                          value={st.x}
                          onChange={(e) =>
                            patchSt({ x: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="field-stack">
                        <span className="field-label">Y (px):</span>
                        <input
                          type="number"
                          className="input input-mono"
                          value={st.y}
                          onChange={(e) =>
                            patchSt({ y: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="field-stack">
                        <span className="field-label">Size (px):</span>
                        <input
                          type="number"
                          min={6}
                          className="input input-mono"
                          value={st.fontSizePx}
                          onChange={(e) =>
                            patchSt({ fontSizePx: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>

                    <div className="field-row">
                      <span className="field-label">Text Color:</span>
                      <ColorInput
                        value={st.color}
                        onChange={(c) => patchSt({ color: c })}
                      />
                    </div>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={st.showBackground}
                        onChange={(e) =>
                          patchSt({ showBackground: e.target.checked })
                        }
                      />
                      Draw Placard Backing Plate
                    </label>

                    {st.showBackground && (
                      <div className="field-row">
                        <span className="field-label">Plate Color:</span>
                        <ColorInput
                          value={st.backgroundColor}
                          onChange={(c) => patchSt({ backgroundColor: c })}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </fieldset>
          </>
        )}

        {!gauge && tabToShow !== 'sheet' && (
          <fieldset className="win-groupbox">
            <legend>Notice</legend>
            <div>
              Select an instrument from the sheet or left list box to edit its
              properties.
            </div>
          </fieldset>
        )}

        {/* ==================== TAB: MULTI-ENGINE SUB-DIALS (C402) ==================== */}
        {gauge && tabToShow === 'subdials' && (
          <>
            <fieldset className="win-groupbox">
              <legend>Multi-Gauge / Combined Instrument Setup</legend>
              <div style={{ fontSize: 11.5, color: 'var(--win-text-muted)' }}>
                Combine 2 or 3 scales inside one circular dial (e.g. C402 inward
                curving <b>)(</b> Dual EGT/CHT or <b>3-in-1</b> Top +
                Bottom-Left + Bottom-Right clusters).
              </div>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(gauge.face.hidePrimaryScale)}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      face: {
                        ...g.face,
                        hidePrimaryScale: e.target.checked,
                      },
                    }))
                  }
                />
                Use Sub-Dials Only (Hide Outer Primary Scale)
              </label>

              <div className="field-row">
                <span className="field-label">Hub Cover Mask:</span>
                <select
                  className="select"
                  value={gauge.face.centerMask || 'none'}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      face: {
                        ...g.face,
                        centerMask: e.target.value as CenterMaskType,
                      },
                    }))
                  }
                >
                  <option value="none">None</option>
                  <option value="tri_bridge">
                    C402 3-in-1 Central Bridge Plate
                  </option>
                  <option value="dual_side_caps">
                    C402 Left/Right Movement Hub Caps
                  </option>
                </select>
              </div>

              {gauge.face.centerMask && gauge.face.centerMask !== 'none' && (
                <div className="field-row">
                  <span className="field-label">Mask Plate Color:</span>
                  <ColorInput
                    value={gauge.face.centerMaskColor || '#1b1e25'}
                    onChange={(c) =>
                      onUpdateGauge((g) => ({
                        ...g,
                        face: { ...g.face, centerMaskColor: c },
                      }))
                    }
                  />
                </div>
              )}

              <div className="field-stack">
                <span className="field-label">Quick Add Sub-Dial Slot:</span>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 4,
                  }}
                >
                  {(
                    [
                      ['left_inward', '+ Left Inward Arc )'],
                      ['right_inward', '+ Right Inward Arc ('],
                      ['top_center', '+ Top Sub-Dial'],
                      ['bottom_left', '+ Bottom-Left Arc'],
                      ['bottom_right', '+ Bottom-Right Arc'],
                    ] as Array<[SubDialSlotPreset, string]>
                  ).map(([slotKey, btnLabel]) => (
                    <button
                      key={slotKey}
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        onUpdateGauge((g) => ({
                          ...g,
                          face: { ...g.face, hidePrimaryScale: true },
                          subDials: [
                            ...(g.subDials ?? []),
                            createSubDialSlot(slotKey),
                          ],
                        }))
                      }
                    >
                      {btnLabel}
                    </button>
                  ))}
                </div>
              </div>
            </fieldset>

            {(gauge.subDials ?? []).map((sub, idx) => {
              const patchSub = (updater: (s: SubDialConfig) => SubDialConfig) =>
                onUpdateGauge((g) => ({
                  ...g,
                  subDials: (g.subDials ?? []).map((item) =>
                    item.id === sub.id ? updater(item) : item
                  ),
                }));

              return (
                <fieldset className="win-groupbox" key={sub.id}>
                  <legend>
                    Sub-Dial #{idx + 1}: {sub.name}
                  </legend>

                  <div className="sub-item-header">
                    <label className="checkbox-row" style={{ flex: 1 }}>
                      <input
                        type="checkbox"
                        checked={sub.enabled}
                        onChange={(e) =>
                          patchSub((s) => ({ ...s, enabled: e.target.checked }))
                        }
                      />
                      <input
                        type="text"
                        className="input"
                        value={sub.name}
                        onChange={(e) =>
                          patchSub((s) => ({ ...s, name: e.target.value }))
                        }
                      />
                    </label>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        onUpdateGauge((g) => ({
                          ...g,
                          subDials: (g.subDials ?? []).filter(
                            (item) => item.id !== sub.id
                          ),
                        }))
                      }
                    >
                      Delete
                    </button>
                  </div>

                  <div className="field-row-3col">
                    <div className="field-stack">
                      <span className="field-label">Pivot X %:</span>
                      <input
                        type="number"
                        step={1}
                        className="input input-mono"
                        value={sub.pivotXPct}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            pivotXPct: Number(e.target.value),
                          }))
                        }
                      />
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Pivot Y %:</span>
                      <input
                        type="number"
                        step={1}
                        className="input input-mono"
                        value={sub.pivotYPct}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            pivotYPct: Number(e.target.value),
                          }))
                        }
                      />
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Sub-Radius %:</span>
                      <input
                        type="number"
                        step={1}
                        min={10}
                        className="input input-mono"
                        value={sub.radiusPct}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            radiusPct: Number(e.target.value),
                          }))
                        }
                      />
                    </div>
                  </div>

                  {/* Per-Sub-Dial Centered Arc Length & Circle Height Sliders */}
                  <div className="field-row-2col">
                    <div className="field-stack">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span className="field-label">Arc Length:</span>
                        <span className="input-mono">
                          {Math.round(Math.abs(sub.scale.sweepAngleDeg))}°
                        </span>
                      </div>
                      <input
                        type="range"
                        className="win-trackbar"
                        min={25}
                        max={240}
                        step={1}
                        value={Math.round(Math.abs(sub.scale.sweepAngleDeg))}
                        onChange={(e) => {
                          const nextLen = Number(e.target.value);
                          patchSub((s) => {
                            const sign = s.scale.sweepAngleDeg < 0 ? -1 : 1;
                            const mid =
                              s.scale.startAngleDeg +
                              s.scale.sweepAngleDeg / 2;
                            const nextSweep = sign * nextLen;
                            return {
                              ...s,
                              scale: {
                                ...s.scale,
                                startAngleDeg: Number(
                                  (mid - nextSweep / 2).toFixed(1)
                                ),
                                sweepAngleDeg: nextSweep,
                              },
                            };
                          });
                        }}
                      />
                    </div>

                    <div className="field-stack">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span className="field-label">Circle Height:</span>
                        <span className="input-mono">
                          {Math.round(sub.circleHeightPct ?? 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        className="win-trackbar"
                        min={45}
                        max={165}
                        step={1}
                        value={Math.round(sub.circleHeightPct ?? 100)}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            circleHeightPct: Number(e.target.value),
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="field-row-2col">
                    <div className="field-stack">
                      <span className="field-label">Min Value:</span>
                      <input
                        type="number"
                        step="any"
                        className="input input-mono"
                        value={sub.scale.minValue}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            scale: {
                              ...s.scale,
                              minValue: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Max Value:</span>
                      <input
                        type="number"
                        step="any"
                        className="input input-mono"
                        value={sub.scale.maxValue}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            scale: {
                              ...s.scale,
                              maxValue: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="field-row-2col">
                    <div className="field-stack">
                      <span className="field-label">Start Angle (°):</span>
                      <input
                        type="number"
                        step={1}
                        className="input input-mono"
                        value={sub.scale.startAngleDeg}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            scale: {
                              ...s.scale,
                              startAngleDeg: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Sweep (° CW/-CCW):</span>
                      <input
                        type="number"
                        step={1}
                        className="input input-mono"
                        value={sub.scale.sweepAngleDeg}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            scale: {
                              ...s.scale,
                              sweepAngleDeg: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={sub.gradRingEnabled}
                      onChange={(e) =>
                        patchSub((s) => ({
                          ...s,
                          gradRingEnabled: e.target.checked,
                        }))
                      }
                    />
                    Draw Spine Baseline Arc (e.g. Inward EGT Curve)
                  </label>

                  <div className="field-row-3col">
                    <div className="field-stack">
                      <span className="field-label">Major Step:</span>
                      <input
                        type="number"
                        step="any"
                        className="input input-mono"
                        value={sub.ticks.major.step}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            ticks: {
                              ...s.ticks,
                              major: {
                                ...s.ticks.major,
                                step: Math.max(0.05, Number(e.target.value)),
                              },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Sub-Step:</span>
                      <input
                        type="number"
                        step="any"
                        className="input input-mono"
                        value={sub.ticks.medium.step}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            ticks: {
                              ...s.ticks,
                              medium: {
                                ...s.ticks.medium,
                                step: Math.max(0.05, Number(e.target.value)),
                              },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Tick Side:</span>
                      <select
                        className="select"
                        value={sub.tickDirection}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            tickDirection: e.target.value as
                              | 'inward'
                              | 'outward',
                          }))
                        }
                      >
                        <option value="inward">Toward Pivot</option>
                        <option value="outward">Away Pivot</option>
                      </select>
                    </div>
                  </div>

                  <div className="field-row">
                    <span className="field-label">Tick Color:</span>
                    <ColorInput
                      value={sub.ticks.major.color}
                      onChange={(c) =>
                        patchSub((s) => ({
                          ...s,
                          gradRingColor: c,
                          ticks: {
                            major: { ...s.ticks.major, color: c },
                            medium: { ...s.ticks.medium, color: c },
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="field-row-3col">
                    <div className="field-stack">
                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={sub.numbers.enabled}
                          onChange={(e) =>
                            patchSub((s) => ({
                              ...s,
                              numbers: {
                                ...s.numbers,
                                enabled: e.target.checked,
                              },
                            }))
                          }
                        />
                        <span>Nums</span>
                      </label>
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Num Step:</span>
                      <input
                        type="number"
                        step="any"
                        className="input input-mono"
                        value={sub.numbers.step}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            numbers: {
                              ...s.numbers,
                              step: Math.max(0.1, Number(e.target.value)),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Num R %:</span>
                      <input
                        type="number"
                        step={1}
                        className="input input-mono"
                        value={sub.numbers.radiusPct}
                        onChange={(e) =>
                          patchSub((s) => ({
                            ...s,
                            numbers: {
                              ...s.numbers,
                              radiusPct: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>

                  {sub.numbers.enabled && (
                    <div className="field-row">
                      <span className="field-label">System Font:</span>
                      <FontPicker
                        value={sub.numbers.fontFamily}
                        fonts={systemFonts}
                        onChange={(f) =>
                          patchSub((s) => ({
                            ...s,
                            numbers: { ...s.numbers, fontFamily: f },
                          }))
                        }
                      />
                    </div>
                  )}

                  {/* Sub-Dial Color Operating Arcs */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: 2,
                    }}
                  >
                    <span className="field-label">
                      Sub-Dial Color Arcs ({sub.arcs.length}):
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        patchSub((s) => ({
                          ...s,
                          arcs: [
                            ...s.arcs,
                            {
                              id: uid('arc'),
                              label: 'Green Range',
                              enabled: true,
                              startValue: s.scale.minValue,
                              endValue:
                                s.scale.minValue +
                                (s.scale.maxValue - s.scale.minValue) * 0.7,
                              radiusPct: 93,
                              thicknessPct: 6.5,
                              color: '#22a854',
                              opacity: 1,
                              isRadialLine: false,
                              radialLengthPct: 18,
                            },
                          ],
                        }))
                      }
                    >
                      + Add Arc
                    </button>
                  </div>

                  {sub.arcs.map((arc) => (
                    <div className="sub-item-box" key={arc.id}>
                      <div className="sub-item-header">
                        <label className="checkbox-row">
                          <input
                            type="checkbox"
                            checked={arc.isRadialLine}
                            onChange={(e) =>
                              patchSub((s) => ({
                                ...s,
                                arcs: s.arcs.map((a) =>
                                  a.id === arc.id
                                    ? { ...a, isRadialLine: e.target.checked }
                                    : a
                                ),
                              }))
                            }
                          />
                          <span>Redline Mark</span>
                        </label>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            patchSub((s) => ({
                              ...s,
                              arcs: s.arcs.filter((a) => a.id !== arc.id),
                            }))
                          }
                        >
                          Del
                        </button>
                      </div>
                      <div className="field-row-3col">
                        <div className="field-stack">
                          <span className="field-label">Start:</span>
                          <input
                            type="number"
                            step="any"
                            className="input input-mono"
                            value={arc.startValue}
                            onChange={(e) =>
                              patchSub((s) => ({
                                ...s,
                                arcs: s.arcs.map((a) =>
                                  a.id === arc.id
                                    ? {
                                        ...a,
                                        startValue: Number(e.target.value),
                                      }
                                    : a
                                ),
                              }))
                            }
                          />
                        </div>
                        {!arc.isRadialLine && (
                          <div className="field-stack">
                            <span className="field-label">End:</span>
                            <input
                              type="number"
                              step="any"
                              className="input input-mono"
                              value={arc.endValue}
                              onChange={(e) =>
                                patchSub((s) => ({
                                  ...s,
                                  arcs: s.arcs.map((a) =>
                                    a.id === arc.id
                                      ? {
                                          ...a,
                                          endValue: Number(e.target.value),
                                        }
                                      : a
                                  ),
                                }))
                              }
                            />
                          </div>
                        )}
                        <div className="field-stack">
                          <span className="field-label">Color:</span>
                          <input
                            type="color"
                            className="color-swatch"
                            style={{ width: '100%' }}
                            value={arc.color}
                            onChange={(e) =>
                              patchSub((s) => ({
                                ...s,
                                arcs: s.arcs.map((a) =>
                                  a.id === arc.id
                                    ? { ...a, color: e.target.value }
                                    : a
                                ),
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </fieldset>
              );
            })}
          </>
        )}

        {/* ==================== TAB 2: FACE, SCALE & CUTOUTS ==================== */}
        {gauge && tabToShow === 'face' && (
          <>
            <fieldset className="win-groupbox">
              <legend>Position &amp; Size on Sheet</legend>

              <div className="field-row">
                <span className="field-label">Label / Name:</span>
                <input
                  type="text"
                  className="input"
                  value={gauge.name}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({ ...g, name: e.target.value }))
                  }
                />
              </div>

              <div className="field-row-3col">
                <div className="field-stack">
                  <span className="field-label">Left X (px):</span>
                  <input
                    type="number"
                    className="input input-mono"
                    value={gauge.x}
                    onChange={(e) =>
                      onUpdateGauge((g) => ({
                        ...g,
                        x: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div className="field-stack">
                  <span className="field-label">Top Y (px):</span>
                  <input
                    type="number"
                    className="input input-mono"
                    value={gauge.y}
                    onChange={(e) =>
                      onUpdateGauge((g) => ({
                        ...g,
                        y: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div className="field-stack">
                  <span className="field-label">Diameter (px):</span>
                  <input
                    type="number"
                    min={64}
                    step={32}
                    className="input input-mono"
                    value={gauge.size}
                    onChange={(e) =>
                      onUpdateGauge((g) => ({
                        ...g,
                        size: Math.max(64, Number(e.target.value) || 256),
                      }))
                    }
                  />
                </div>
              </div>
            </fieldset>

            <fieldset className="win-groupbox">
              <legend>Dial Face &amp; Bezel</legend>

              <div className="field-row">
                <span className="field-label">Face Shape:</span>
                <select
                  className="select"
                  value={gauge.face.shape}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      face: {
                        ...g.face,
                        shape: e.target.value as 'circle' | 'rounded_rect',
                      },
                    }))
                  }
                >
                  <option value="circle">Circular Dial</option>
                  <option value="rounded_rect">Square / Sub-Gauge Frame</option>
                </select>
              </div>

              {gauge.face.shape === 'rounded_rect' && (
                <div className="field-row">
                  <span className="field-label">Corner R %:</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className="input input-mono"
                    value={gauge.face.cornerRadiusPct}
                    onChange={(e) =>
                      onUpdateGauge((g) => ({
                        ...g,
                        face: {
                          ...g.face,
                          cornerRadiusPct: Number(e.target.value),
                        },
                      }))
                    }
                  />
                </div>
              )}

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={gauge.face.transparentFace}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      face: { ...g.face, transparentFace: e.target.checked },
                    }))
                  }
                />
                Transparent Dial Face (Markings Only)
              </label>

              {!gauge.face.transparentFace && (
                <>
                  <div className="field-row">
                    <span className="field-label">Face Color:</span>
                    <ColorInput
                      value={gauge.face.backgroundColor}
                      onChange={(c) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          face: { ...g.face, backgroundColor: c },
                        }))
                      }
                    />
                  </div>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={gauge.face.innerVignette}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          face: { ...g.face, innerVignette: e.target.checked },
                        }))
                      }
                    />
                    Inner Bezel Shading
                  </label>
                </>
              )}

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={gauge.face.outerRingEnabled}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      face: { ...g.face, outerRingEnabled: e.target.checked },
                    }))
                  }
                />
                Outer Rim Border Ring
              </label>

              {gauge.face.outerRingEnabled && (
                <div className="field-row">
                  <span className="field-label">Rim Color:</span>
                  <ColorInput
                    value={gauge.face.outerRingColor}
                    onChange={(c) =>
                      onUpdateGauge((g) => ({
                        ...g,
                        face: { ...g.face, outerRingColor: c },
                      }))
                    }
                  />
                </div>
              )}

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={gauge.face.gradRingEnabled}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      face: { ...g.face, gradRingEnabled: e.target.checked },
                    }))
                  }
                />
                Graduation Baseline Arc
              </label>

              {gauge.face.gradRingEnabled && (
                <div className="field-row-2col">
                  <div className="field-stack">
                    <span className="field-label">Radius %:</span>
                    <input
                      type="number"
                      className="input input-mono"
                      value={gauge.face.gradRingRadiusPct}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          face: {
                            ...g.face,
                            gradRingRadiusPct: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="field-stack">
                    <span className="field-label">Ring Color:</span>
                    <ColorInput
                      value={gauge.face.gradRingColor}
                      onChange={(c) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          face: { ...g.face, gradRingColor: c },
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              <div className="field-row">
                <span className="field-label">3D Pivot Mark:</span>
                <select
                  className="select"
                  value={gauge.face.centerPivotGuide}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      face: {
                        ...g.face,
                        centerPivotGuide: e.target.value as
                          | 'none'
                          | 'dot'
                          | 'crosshair',
                      },
                    }))
                  }
                >
                  <option value="none">None</option>
                  <option value="dot">Center Dot</option>
                  <option value="crosshair">Crosshair Target</option>
                </select>
              </div>

              <div className="field-row">
                <span className="field-label">Special Dial:</span>
                <select
                  className="select"
                  value={gauge.face.overlayType || 'none'}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      face: {
                        ...g.face,
                        overlayType: e.target.value as SpecialOverlayType,
                      },
                    }))
                  }
                >
                  <option value="none">Standard Dial</option>
                  <option value="attitude_horizon">
                    Artificial Horizon (Sky/Earth)
                  </option>
                  <option value="turn_coordinator">
                    Turn Coordinator &amp; Ball Tube
                  </option>
                  <option value="dual_opposed">
                    Dual Opposed L/R (CM2696-1)
                  </option>
                  <option value="vertical_sight">
                    Vertical Fluid Sight Tube
                  </option>
                  <option value="annunciator_panel">
                    Warning Annunciator Lens
                  </option>
                </select>
              </div>

              {gauge.face.overlayType &&
                gauge.face.overlayType !== 'none' &&
                gauge.face.overlayType !== 'dual_opposed' && (
                  <div className="field-row">
                    <span className="field-label">
                      {gauge.face.overlayType === 'attitude_horizon'
                        ? 'Sky Color:'
                        : gauge.face.overlayType === 'turn_coordinator'
                        ? 'Tube Glass:'
                        : gauge.face.overlayType === 'vertical_sight'
                        ? 'Fluid Color:'
                        : 'Lens Glow:'}
                    </span>
                    <ColorInput
                      value={gauge.face.overlayPrimaryColor || '#1e5b99'}
                      onChange={(c) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          face: { ...g.face, overlayPrimaryColor: c },
                        }))
                      }
                    />
                  </div>
                )}

              {(gauge.face.overlayType === 'attitude_horizon' ||
                gauge.face.overlayType === 'annunciator_panel') && (
                <div className="field-row">
                  <span className="field-label">
                    {gauge.face.overlayType === 'attitude_horizon'
                      ? 'Earth Color:'
                      : 'Lens Backing:'}
                  </span>
                  <ColorInput
                    value={gauge.face.overlaySecondaryColor || '#5c3c24'}
                    onChange={(c) =>
                      onUpdateGauge((g) => ({
                        ...g,
                        face: { ...g.face, overlaySecondaryColor: c },
                      }))
                    }
                  />
                </div>
              )}

              {gauge.face.overlayType === 'attitude_horizon' && (
                <>
                  <div className="field-row">
                    <span className="field-label">Horizon Style:</span>
                    <select
                      className="select"
                      value={gauge.face.horizonStyle || 'football_mask'}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          face: {
                            ...g.face,
                            horizonStyle: e.target.value as HorizonStyleType,
                          },
                        }))
                      }
                    >
                      <option value="football_mask">
                        Football Cutout Mask (Sigma-Tek / Cessna GA)
                      </option>
                      <option value="gyro_ball">
                        Full 3D Spherical Gyro Ball (Sperry / Bendix)
                      </option>
                      <option value="flight_director">
                        Flight Director ADI + V-Bars (KI-256 / C402)
                      </option>
                      <option value="vintage_black">
                        Vintage All-Black Horizon Bar (AN-5736)
                      </option>
                      <option value="uv_pitch_map">
                        Unmasked 3D Pitch Sphere / Card UV Texture
                      </option>
                    </select>
                  </div>

                  <div className="field-row">
                    <span className="field-label">Aircraft Cue:</span>
                    <select
                      className="select"
                      value={
                        gauge.face.horizonAircraftSymbol || 'delta_wedge'
                      }
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          face: {
                            ...g.face,
                            horizonAircraftSymbol: e.target
                              .value as HorizonSymbolType,
                          },
                        }))
                      }
                    >
                      <option value="delta_wedge">
                        Symbolic Delta Wedge + Side Bars
                      </option>
                      <option value="gull_wing">
                        Classic Cessna / Sperry Gull-Wing
                      </option>
                      <option value="v_bar_director">
                        Flight Director Command V-Bars + Wedge
                      </option>
                    </select>
                  </div>

                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={gauge.face.horizonGroundLines ?? true}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          face: {
                            ...g.face,
                            horizonGroundLines: e.target.checked,
                          },
                        }))
                      }
                    />
                    Converging Perspective Ground Lines
                  </label>

                  {(gauge.face.horizonStyle || 'football_mask') ===
                    'football_mask' && (
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={Boolean(
                          gauge.face.horizonPunchFootballAlpha
                        )}
                        onChange={(e) =>
                          onUpdateGauge((g) => ({
                            ...g,
                            face: {
                              ...g.face,
                              horizonPunchFootballAlpha: e.target.checked,
                            },
                          }))
                        }
                      />
                      Punch Transparent Alpha Football Hole (For 3D Pitch Card)
                    </label>
                  )}
                </>
              )}
            </fieldset>

            {/* ==================== ARC LENGTH & CIRCLE HEIGHT (ALL GAUGES) ==================== */}
            {gauge.face.hidePrimaryScale &&
            (gauge.subDials?.length ?? 0) > 0 ? (
              <fieldset className="win-groupbox">
                <legend>Arc Length &amp; Circle Height (Multi-Scale)</legend>
                <div style={{ fontSize: 11, color: 'var(--win-text-muted)' }}>
                  Adjusts arc sweep length, vertical circle height, and radius
                  symmetrically across this instrument&apos;s sub-dials (or
                  fine-tune each individually in the <b>Sub-Dials</b> tab).
                </div>

                {(() => {
                  const firstSub = gauge.subDials![0];
                  const curArcLen = Math.round(
                    Math.abs(firstSub.scale.sweepAngleDeg)
                  );
                  const curHeight = Math.round(
                    firstSub.circleHeightPct ?? 100
                  );
                  const curRadius = Math.round(firstSub.radiusPct);
                  const isLeftRightPair =
                    gauge.subDials!.length === 2 &&
                    Math.sign(gauge.subDials![0].pivotXPct) ===
                      -Math.sign(gauge.subDials![1].pivotXPct) &&
                    Math.abs(gauge.subDials![0].pivotXPct) > 5;
                  const curSpread = Math.round(
                    Math.abs(firstSub.pivotXPct)
                  );

                  return (
                    <>
                      <div className="field-stack">
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span className="field-label">
                            Arc Length (Sweep):
                          </span>
                          <span className="input-mono">{curArcLen}°</span>
                        </div>
                        <input
                          type="range"
                          className="win-trackbar"
                          min={35}
                          max={215}
                          step={1}
                          value={curArcLen}
                          onChange={(e) => {
                            const nextLen = Number(e.target.value);
                            onUpdateGauge((g) => ({
                              ...g,
                              subDials: (g.subDials ?? []).map((sd) => {
                                const sign =
                                  sd.scale.sweepAngleDeg < 0 ? -1 : 1;
                                const mid =
                                  sd.scale.startAngleDeg +
                                  sd.scale.sweepAngleDeg / 2;
                                const nextSweep = sign * nextLen;
                                return {
                                  ...sd,
                                  scale: {
                                    ...sd.scale,
                                    startAngleDeg: Number(
                                      (mid - nextSweep / 2).toFixed(2)
                                    ),
                                    sweepAngleDeg: nextSweep,
                                  },
                                };
                              }),
                            }));
                          }}
                        />
                      </div>

                      <div className="field-stack">
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span className="field-label">
                            Circle Height (Vertical Stretch):
                          </span>
                          <span className="input-mono">{curHeight}%</span>
                        </div>
                        <input
                          type="range"
                          className="win-trackbar"
                          min={45}
                          max={165}
                          step={1}
                          value={curHeight}
                          onChange={(e) => {
                            const hVal = Number(e.target.value);
                            onUpdateGauge((g) => ({
                              ...g,
                              subDials: (g.subDials ?? []).map((sd) => ({
                                ...sd,
                                circleHeightPct: hVal,
                              })),
                            }));
                          }}
                        />
                      </div>

                      <div className="field-stack">
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span className="field-label">
                            Circle Radius / Size:
                          </span>
                          <span className="input-mono">{curRadius}%</span>
                        </div>
                        <input
                          type="range"
                          className="win-trackbar"
                          min={30}
                          max={100}
                          step={1}
                          value={curRadius}
                          onChange={(e) => {
                            const rVal = Number(e.target.value);
                            onUpdateGauge((g) => ({
                              ...g,
                              subDials: (g.subDials ?? []).map((sd) => ({
                                ...sd,
                                radiusPct: rVal,
                              })),
                            }));
                          }}
                        />
                      </div>

                      {isLeftRightPair && (
                        <div className="field-stack">
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                            }}
                          >
                            <span className="field-label">
                              Inward )( Center Gap / Spread:
                            </span>
                            <span className="input-mono">±{curSpread}%</span>
                          </div>
                          <input
                            type="range"
                            className="win-trackbar"
                            min={30}
                            max={95}
                            step={1}
                            value={curSpread}
                            onChange={(e) => {
                              const sp = Number(e.target.value);
                              onUpdateGauge((g) => ({
                                ...g,
                                subDials: (g.subDials ?? []).map((sd) => ({
                                  ...sd,
                                  pivotXPct:
                                    sd.pivotXPct < 0 ? -sp : sp,
                                })),
                              }));
                            }}
                          />
                        </div>
                      )}
                    </>
                  );
                })()}
              </fieldset>
            ) : (
              <fieldset className="win-groupbox">
                <legend>Scale Range, Arc Length &amp; Circle Height</legend>

                <div className="field-row-2col">
                  <div className="field-stack">
                    <span className="field-label">Min Value:</span>
                    <input
                      type="number"
                      step="any"
                      className="input input-mono"
                      value={gauge.scale.minValue}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          scale: {
                            ...g.scale,
                            minValue: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="field-stack">
                    <span className="field-label">Max Value:</span>
                    <input
                      type="number"
                      step="any"
                      className="input input-mono"
                      value={gauge.scale.maxValue}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          scale: {
                            ...g.scale,
                            maxValue: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </div>
                </div>

                {/* Centered Arc Length Slider (keeps midpoint centered so half-circles expand evenly!) */}
                <div className="field-stack">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span className="field-label">Arc Length (Sweep °):</span>
                    <span className="input-mono">
                      {Math.round(Math.abs(gauge.scale.sweepAngleDeg))}°
                    </span>
                  </div>
                  <input
                    type="range"
                    className="win-trackbar"
                    min={25}
                    max={360}
                    step={1}
                    value={Math.round(Math.abs(gauge.scale.sweepAngleDeg))}
                    onChange={(e) => {
                      const nextLen = Number(e.target.value);
                      onUpdateGauge((g) => {
                        if (g.scale.mirrorSymmetric) {
                          return {
                            ...g,
                            scale: {
                              ...g.scale,
                              sweepAngleDeg: Math.min(180, nextLen),
                            },
                          };
                        }
                        const sign = g.scale.sweepAngleDeg < 0 ? -1 : 1;
                        const mid =
                          g.scale.startAngleDeg + g.scale.sweepAngleDeg / 2;
                        const nextSweep = sign * nextLen;
                        return {
                          ...g,
                          scale: {
                            ...g.scale,
                            startAngleDeg: Number(
                              (mid - nextSweep / 2).toFixed(1)
                            ),
                            sweepAngleDeg: nextSweep,
                          },
                        };
                      });
                    }}
                  />
                  <div
                    style={{
                      display: 'flex',
                      gap: 3,
                      flexWrap: 'wrap',
                      paddingTop: 2,
                    }}
                  >
                    {(
                      [
                        ['1/3 Arc', 295, 130, 18],
                        ['1/2 Circle', 275, 170, 22],
                        ['3/4 Dial', 225, 270, 0],
                        ['Full 320°', 20, 320, 0],
                        ['360°', 0, 360, 0],
                      ] as Array<[string, number, number, number]>
                    ).map(([lbl, stDeg, swDeg, offY]) => (
                      <button
                        key={lbl}
                        type="button"
                        className="btn btn-sm"
                        style={{ padding: '0 5px', height: 19, fontSize: 10.5 }}
                        onClick={() =>
                          onUpdateGauge((g) => ({
                            ...g,
                            scale: {
                              ...g.scale,
                              mirrorSymmetric: false,
                              startAngleDeg: stDeg,
                              sweepAngleDeg: swDeg,
                              offsetYPct: offY,
                            },
                          }))
                        }
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Circle Height & Radius Sliders */}
                <div className="field-row-2col">
                  <div className="field-stack">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span className="field-label">Circle Height:</span>
                      <span className="input-mono">
                        {Math.round(gauge.scale.circleHeightPct ?? 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      className="win-trackbar"
                      min={40}
                      max={160}
                      step={1}
                      value={Math.round(gauge.scale.circleHeightPct ?? 100)}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          scale: {
                            ...g.scale,
                            circleHeightPct: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="field-stack">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span className="field-label">Circle Size:</span>
                      <span className="input-mono">
                        {Math.round(gauge.scale.scaleRadiusPct ?? 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      className="win-trackbar"
                      min={35}
                      max={125}
                      step={1}
                      value={Math.round(gauge.scale.scaleRadiusPct ?? 100)}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          scale: {
                            ...g.scale,
                            scaleRadiusPct: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="field-row-2col">
                  <div className="field-stack">
                    <span className="field-label">Start Angle (0=Top):</span>
                    <input
                      type="number"
                      step={1}
                      className="input input-mono"
                      value={gauge.scale.startAngleDeg}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          scale: {
                            ...g.scale,
                            startAngleDeg: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="field-stack">
                    <span className="field-label">Sweep Angle (deg):</span>
                    <input
                      type="number"
                      step={1}
                      className="input input-mono"
                      value={gauge.scale.sweepAngleDeg}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          scale: {
                            ...g.scale,
                            sweepAngleDeg: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="field-row-2col">
                  <div className="field-stack">
                    <span className="field-label">Center Offset X %:</span>
                    <input
                      type="number"
                      step={1}
                      className="input input-mono"
                      value={gauge.scale.offsetXPct ?? 0}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          scale: {
                            ...g.scale,
                            offsetXPct: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="field-stack">
                    <span className="field-label">Center Offset Y %:</span>
                    <input
                      type="number"
                      step={1}
                      className="input input-mono"
                      value={gauge.scale.offsetYPct ?? 0}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          scale: {
                            ...g.scale,
                            offsetYPct: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </div>
                </div>

                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={gauge.scale.mirrorSymmetric}
                    onChange={(e) =>
                      onUpdateGauge((g) => ({
                        ...g,
                        scale: {
                          ...g.scale,
                          mirrorSymmetric: e.target.checked,
                        },
                      }))
                    }
                  />
                  Bidirectional Symmetric Scale (VSI Up/Down)
                </label>
              </fieldset>
            )}

            <fieldset className="win-groupbox">
              <legend>Sub-Windows &amp; Drum Cutouts</legend>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    const next: GaugeCutout = {
                      id: uid('cut'),
                      label: 'Drum Window',
                      enabled: true,
                      type: 'rect_window',
                      xPct: 0,
                      yPct: 35,
                      widthPct: 32,
                      heightPct: 14,
                      cornerRadiusPct: 2,
                      punchAlpha: false,
                      fillColor: '#07090c',
                      borderColor: '#cbd5e1',
                      borderWidthPct: 1.0,
                    };
                    onUpdateGauge((g) => ({
                      ...g,
                      cutouts: [...g.cutouts, next],
                    }));
                  }}
                >
                  Add Cutout...
                </button>
              </div>

              {gauge.cutouts.map((cut, idx) => {
                const patchCut = (p: Partial<GaugeCutout>) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    cutouts: g.cutouts.map((c) =>
                      c.id === cut.id ? { ...c, ...p } : c
                    ),
                  }));
                return (
                  <div className="sub-item-box" key={cut.id}>
                    <div className="sub-item-header">
                      <span className="sub-item-badge">Window #{idx + 1}</span>
                      <label className="checkbox-row" style={{ flex: 1 }}>
                        <input
                          type="checkbox"
                          checked={cut.enabled}
                          onChange={(e) =>
                            patchCut({ enabled: e.target.checked })
                          }
                        />
                        <input
                          type="text"
                          className="input"
                          value={cut.label}
                          onChange={(e) => patchCut({ label: e.target.value })}
                        />
                      </label>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          onUpdateGauge((g) => ({
                            ...g,
                            cutouts: g.cutouts.filter((c) => c.id !== cut.id),
                          }))
                        }
                      >
                        Delete
                      </button>
                    </div>

                    <div className="field-row">
                      <span className="field-label">Window Type:</span>
                      <select
                        className="select"
                        value={cut.type}
                        onChange={(e) =>
                          patchCut({
                            type: e.target.value as GaugeCutout['type'],
                          })
                        }
                      >
                        <option value="rect_window">
                          Kollsman / Drum Window
                        </option>
                        <option value="crosshatch_box">
                          Striped Hatch Warning Box
                        </option>
                      </select>
                    </div>

                    <div className="field-row-2col">
                      <div className="field-stack">
                        <span className="field-label">Offset X %:</span>
                        <input
                          type="number"
                          className="input input-mono"
                          value={cut.xPct}
                          onChange={(e) =>
                            patchCut({ xPct: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="field-stack">
                        <span className="field-label">Offset Y %:</span>
                        <input
                          type="number"
                          className="input input-mono"
                          value={cut.yPct}
                          onChange={(e) =>
                            patchCut({ yPct: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>

                    <div className="field-row-2col">
                      <div className="field-stack">
                        <span className="field-label">Width %:</span>
                        <input
                          type="number"
                          className="input input-mono"
                          value={cut.widthPct}
                          onChange={(e) =>
                            patchCut({ widthPct: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="field-stack">
                        <span className="field-label">Height %:</span>
                        <input
                          type="number"
                          className="input input-mono"
                          value={cut.heightPct}
                          onChange={(e) =>
                            patchCut({ heightPct: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={cut.punchAlpha}
                        onChange={(e) =>
                          patchCut({ punchAlpha: e.target.checked })
                        }
                      />
                      Punch Transparent Alpha Cutout
                    </label>
                  </div>
                );
              })}
            </fieldset>
          </>
        )}

        {/* ==================== TAB 3: TICKS & COLOR ARCS ==================== */}
        {gauge && tabToShow === 'ticks' && (
          <>
            {renderTickTierEditor('major', 'Major Ticks')}
            {renderTickTierEditor('medium', 'Medium Ticks')}
            {renderTickTierEditor('minor', 'Minor Ticks')}

            <fieldset className="win-groupbox">
              <legend>Color Operating Arcs &amp; Radials</legend>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    const next: GaugeArc = {
                      id: uid('arc'),
                      label: 'Range Arc',
                      enabled: true,
                      startValue: gauge.scale.minValue,
                      endValue:
                        gauge.scale.minValue +
                        (gauge.scale.maxValue - gauge.scale.minValue) * 0.4,
                      radiusPct: 87.5,
                      thicknessPct: 4.5,
                      color: '#22a854',
                      opacity: 1,
                      isRadialLine: false,
                      radialLengthPct: 16,
                    };
                    onUpdateGauge((g) => ({
                      ...g,
                      arcs: [...g.arcs, next],
                    }));
                  }}
                >
                  Add Arc / Radial...
                </button>
              </div>

              {gauge.arcs.length === 0 && (
                <div style={{ color: 'var(--win-text-muted)' }}>
                  No operating range arcs defined.
                </div>
              )}

              {gauge.arcs.map((arc, idx) => {
                const patchArc = (p: Partial<GaugeArc>) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    arcs: g.arcs.map((a) =>
                      a.id === arc.id ? { ...a, ...p } : a
                    ),
                  }));

                return (
                  <div className="sub-item-box" key={arc.id}>
                    <div className="sub-item-header">
                      <span className="sub-item-badge">
                        {arc.isRadialLine ? `Radial #${idx + 1}` : `Arc #${idx + 1}`}
                      </span>
                      <label className="checkbox-row" style={{ flex: 1 }}>
                        <input
                          type="checkbox"
                          checked={arc.enabled}
                          onChange={(e) =>
                            patchArc({ enabled: e.target.checked })
                          }
                        />
                        <input
                          type="text"
                          className="input"
                          value={arc.label}
                          onChange={(e) => patchArc({ label: e.target.value })}
                        />
                      </label>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          onUpdateGauge((g) => ({
                            ...g,
                            arcs: g.arcs.filter((a) => a.id !== arc.id),
                          }))
                        }
                      >
                        Delete
                      </button>
                    </div>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={arc.isRadialLine}
                        onChange={(e) =>
                          patchArc({ isRadialLine: e.target.checked })
                        }
                      />
                      Radial Redline / Limit Mark
                    </label>

                    <div className="field-row-2col">
                      <div className="field-stack">
                        <span className="field-label">
                          {arc.isRadialLine ? 'Limit Value:' : 'Start Value:'}
                        </span>
                        <input
                          type="number"
                          step="any"
                          className="input input-mono"
                          value={arc.startValue}
                          onChange={(e) =>
                            patchArc({ startValue: Number(e.target.value) })
                          }
                        />
                      </div>
                      {!arc.isRadialLine ? (
                        <div className="field-stack">
                          <span className="field-label">End Value:</span>
                          <input
                            type="number"
                            step="any"
                            className="input input-mono"
                            value={arc.endValue}
                            onChange={(e) =>
                              patchArc({ endValue: Number(e.target.value) })
                            }
                          />
                        </div>
                      ) : (
                        <div className="field-stack">
                          <span className="field-label">Radial Len %:</span>
                          <input
                            type="number"
                            step={0.5}
                            className="input input-mono"
                            value={arc.radialLengthPct}
                            onChange={(e) =>
                              patchArc({
                                radialLengthPct: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                      )}
                    </div>

                    <div className="field-row-2col">
                      <div className="field-stack">
                        <span className="field-label">Outer R %:</span>
                        <input
                          type="number"
                          step={0.5}
                          className="input input-mono"
                          value={arc.radiusPct}
                          onChange={(e) =>
                            patchArc({ radiusPct: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="field-stack">
                        <span className="field-label">Thickness %:</span>
                        <input
                          type="number"
                          step={0.2}
                          className="input input-mono"
                          value={arc.thicknessPct}
                          onChange={(e) =>
                            patchArc({ thicknessPct: Number(e.target.value) })
                          }
                        />
                      </div>
                    </div>

                    <div className="field-row">
                      <span className="field-label">Color:</span>
                      <ColorInput
                        value={arc.color}
                        onChange={(c) => patchArc({ color: c })}
                      />
                    </div>
                  </div>
                );
              })}
            </fieldset>
          </>
        )}

        {/* ==================== TAB 4: SCALE NUMBERS & MANUAL TEXT ==================== */}
        {gauge && tabToShow === 'text' && (
          <>
            <fieldset className="win-groupbox">
              <legend>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={gauge.numbers.enabled}
                    onChange={(e) =>
                      onUpdateGauge((g) => ({
                        ...g,
                        numbers: { ...g.numbers, enabled: e.target.checked },
                      }))
                    }
                  />
                  Scale Numerals
                </label>
              </legend>

              {gauge.numbers.enabled && (
                <>
                  <div className="field-row">
                    <span className="field-label">System Font:</span>
                    <FontPicker
                      value={gauge.numbers.fontFamily}
                      fonts={systemFonts}
                      onChange={(f) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          numbers: { ...g.numbers, fontFamily: f },
                        }))
                      }
                    />
                  </div>

                  <div className="field-row-3col">
                    <div className="field-stack">
                      <span className="field-label">Step:</span>
                      <input
                        type="number"
                        step="any"
                        min={0.1}
                        className="input input-mono"
                        value={gauge.numbers.step}
                        onChange={(e) =>
                          onUpdateGauge((g) => ({
                            ...g,
                            numbers: {
                              ...g.numbers,
                              step: Math.max(0.1, Number(e.target.value)),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Start At:</span>
                      <input
                        type="number"
                        step="any"
                        placeholder="Min"
                        className="input input-mono"
                        value={gauge.numbers.startAtValue ?? ''}
                        onChange={(e) =>
                          onUpdateGauge((g) => ({
                            ...g,
                            numbers: {
                              ...g.numbers,
                              startAtValue:
                                e.target.value === ''
                                  ? null
                                  : Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="field-stack">
                      <span className="field-label">End At:</span>
                      <input
                        type="number"
                        step="any"
                        placeholder="Max"
                        className="input input-mono"
                        value={gauge.numbers.endAtValue ?? ''}
                        onChange={(e) =>
                          onUpdateGauge((g) => ({
                            ...g,
                            numbers: {
                              ...g.numbers,
                              endAtValue:
                                e.target.value === ''
                                  ? null
                                  : Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="field-row-3col">
                    <div className="field-stack">
                      <span className="field-label">Radius %:</span>
                      <input
                        type="number"
                        step={0.5}
                        className="input input-mono"
                        value={gauge.numbers.radiusPct}
                        onChange={(e) =>
                          onUpdateGauge((g) => ({
                            ...g,
                            numbers: {
                              ...g.numbers,
                              radiusPct: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Size %:</span>
                      <input
                        type="number"
                        step={0.5}
                        className="input input-mono"
                        value={gauge.numbers.fontSizePct}
                        onChange={(e) =>
                          onUpdateGauge((g) => ({
                            ...g,
                            numbers: {
                              ...g.numbers,
                              fontSizePct: Number(e.target.value),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Multiplier:</span>
                      <input
                        type="number"
                        step="any"
                        className="input input-mono"
                        value={gauge.numbers.displayMultiplier}
                        onChange={(e) =>
                          onUpdateGauge((g) => ({
                            ...g,
                            numbers: {
                              ...g.numbers,
                              displayMultiplier: Number(e.target.value) || 1,
                            },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="field-row-2col">
                    <div className="field-stack">
                      <span className="field-label">Weight:</span>
                      <select
                        className="select"
                        value={gauge.numbers.fontWeight}
                        onChange={(e) =>
                          onUpdateGauge((g) => ({
                            ...g,
                            numbers: {
                              ...g.numbers,
                              fontWeight: e.target
                                .value as typeof g.numbers.fontWeight,
                            },
                          }))
                        }
                      >
                        <option value="400">Normal (400)</option>
                        <option value="600">DemiBold (600)</option>
                        <option value="700">Bold (700)</option>
                        <option value="800">Heavy (800)</option>
                      </select>
                    </div>
                    <div className="field-stack">
                      <span className="field-label">Rotation:</span>
                      <select
                        className="select"
                        value={gauge.numbers.orientation}
                        onChange={(e) =>
                          onUpdateGauge((g) => ({
                            ...g,
                            numbers: {
                              ...g.numbers,
                              orientation: e.target
                                .value as typeof g.numbers.orientation,
                            },
                          }))
                        }
                      >
                        <option value="upright">Upright Horizontal</option>
                        <option value="radial_in">Radial Inward</option>
                        <option value="radial_out">Radial Outward</option>
                      </select>
                    </div>
                  </div>

                  <div className="field-row">
                    <span className="field-label">Color:</span>
                    <ColorInput
                      value={gauge.numbers.color}
                      onChange={(c) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          numbers: { ...g.numbers, color: c },
                        }))
                      }
                    />
                  </div>

                  <div className="field-row">
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={gauge.numbers.emissive}
                        onChange={(e) =>
                          onUpdateGauge((g) => ({
                            ...g,
                            numbers: {
                              ...g.numbers,
                              emissive: e.target.checked,
                            },
                          }))
                        }
                      />
                      <span>Night Glow:</span>
                    </label>
                    {gauge.numbers.emissive && (
                      <ColorInput
                        value={gauge.numbers.emissiveColor}
                        onChange={(c) =>
                          onUpdateGauge((g) => ({
                            ...g,
                            numbers: { ...g.numbers, emissiveColor: c },
                          }))
                        }
                      />
                    )}
                  </div>

                  <div className="field-stack">
                    <span className="field-label">
                      Label Overrides (e.g. 0=N, 90=E, 180=S, 270=W):
                    </span>
                    <input
                      type="text"
                      className="input input-mono"
                      placeholder="0=N, 90=E, 180=S, 270=W"
                      value={gauge.numbers.customOverrides}
                      onChange={(e) =>
                        onUpdateGauge((g) => ({
                          ...g,
                          numbers: {
                            ...g.numbers,
                            customOverrides: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                </>
              )}
            </fieldset>

            <fieldset className="win-groupbox">
              <legend>Manual Dial Text Items</legend>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    const next: ManualTextItem = {
                      id: uid('txt'),
                      text: 'LABEL',
                      enabled: true,
                      xPct: 0,
                      yPct: 0,
                      curved: false,
                      curveRadiusPct: 42,
                      curveCenterAngleDeg: 0,
                      curveInvert: false,
                      rotationDeg: 0,
                      fontFamily: gauge.numbers.fontFamily || 'Bahnschrift',
                      fontSizePct: 7.5,
                      fontWeight: '700',
                      italic: false,
                      letterSpacingPct: 0.6,
                      color: '#f1f5f9',
                      opacity: 1,
                      emissive: true,
                      emissiveColor: '#ffe7ba',
                    };
                    onUpdateGauge((g) => ({
                      ...g,
                      texts: [...g.texts, next],
                    }));
                  }}
                >
                  Add Text...
                </button>
              </div>

              {gauge.texts.map((txt, idx) => {
                const patchTxt = (p: Partial<ManualTextItem>) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    texts: g.texts.map((t) =>
                      t.id === txt.id ? { ...t, ...p } : t
                    ),
                  }));

                return (
                  <div className="sub-item-box" key={txt.id}>
                    <div className="sub-item-header">
                      <span className="sub-item-badge">Text #{idx + 1}</span>
                      <label className="checkbox-row" style={{ flex: 1 }}>
                        <input
                          type="checkbox"
                          checked={txt.enabled}
                          onChange={(e) =>
                            patchTxt({ enabled: e.target.checked })
                          }
                        />
                        <input
                          type="text"
                          className="input"
                          value={txt.text}
                          onChange={(e) => patchTxt({ text: e.target.value })}
                        />
                      </label>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          onUpdateGauge((g) => ({
                            ...g,
                            texts: [
                              ...g.texts,
                              { ...txt, id: uid('txt'), yPct: txt.yPct + 10 },
                            ],
                          }))
                        }
                      >
                        Copy
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          onUpdateGauge((g) => ({
                            ...g,
                            texts: g.texts.filter((t) => t.id !== txt.id),
                          }))
                        }
                      >
                        Del
                      </button>
                    </div>

                    <div className="field-row">
                      <span className="field-label">System Font:</span>
                      <FontPicker
                        value={txt.fontFamily}
                        fonts={systemFonts}
                        onChange={(f) => patchTxt({ fontFamily: f })}
                      />
                    </div>

                    <div className="field-row-3col">
                      <div className="field-stack">
                        <span className="field-label">Size %:</span>
                        <input
                          type="number"
                          step={0.3}
                          min={1}
                          className="input input-mono"
                          value={txt.fontSizePct}
                          onChange={(e) =>
                            patchTxt({ fontSizePct: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="field-stack">
                        <span className="field-label">Weight:</span>
                        <select
                          className="select"
                          value={txt.fontWeight}
                          onChange={(e) =>
                            patchTxt({
                              fontWeight: e.target
                                .value as ManualTextItem['fontWeight'],
                            })
                          }
                        >
                          <option value="400">Normal</option>
                          <option value="600">DemiBold</option>
                          <option value="700">Bold</option>
                          <option value="800">Heavy</option>
                        </select>
                      </div>
                      <div className="field-stack">
                        <span className="field-label">Tracking %:</span>
                        <input
                          type="number"
                          step={0.2}
                          className="input input-mono"
                          value={txt.letterSpacingPct}
                          onChange={(e) =>
                            patchTxt({
                              letterSpacingPct: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 10 }}>
                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={txt.italic}
                          onChange={(e) =>
                            patchTxt({ italic: e.target.checked })
                          }
                        />
                        Italic
                      </label>
                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={txt.curved}
                          onChange={(e) =>
                            patchTxt({ curved: e.target.checked })
                          }
                        />
                        Curved Circular Arc
                      </label>
                    </div>

                    {!txt.curved ? (
                      <div className="field-row-3col">
                        <div className="field-stack">
                          <span className="field-label">X %:</span>
                          <input
                            type="number"
                            step={1}
                            className="input input-mono"
                            value={txt.xPct}
                            onChange={(e) =>
                              patchTxt({ xPct: Number(e.target.value) })
                            }
                          />
                        </div>
                        <div className="field-stack">
                          <span className="field-label">Y %:</span>
                          <input
                            type="number"
                            step={1}
                            className="input input-mono"
                            value={txt.yPct}
                            onChange={(e) =>
                              patchTxt({ yPct: Number(e.target.value) })
                            }
                          />
                        </div>
                        <div className="field-stack">
                          <span className="field-label">Angle:</span>
                          <input
                            type="number"
                            step={5}
                            className="input input-mono"
                            value={txt.rotationDeg}
                            onChange={(e) =>
                              patchTxt({ rotationDeg: Number(e.target.value) })
                            }
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="field-row-3col">
                        <div className="field-stack">
                          <span className="field-label">Arc R %:</span>
                          <input
                            type="number"
                            step={1}
                            className="input input-mono"
                            value={txt.curveRadiusPct}
                            onChange={(e) =>
                              patchTxt({
                                curveRadiusPct: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div className="field-stack">
                          <span className="field-label">Deg:</span>
                          <input
                            type="number"
                            step={5}
                            className="input input-mono"
                            value={txt.curveCenterAngleDeg}
                            onChange={(e) =>
                              patchTxt({
                                curveCenterAngleDeg: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div className="field-stack">
                          <span className="field-label">Side:</span>
                          <select
                            className="select"
                            value={txt.curveInvert ? 'bottom' : 'top'}
                            onChange={(e) =>
                              patchTxt({
                                curveInvert: e.target.value === 'bottom',
                              })
                            }
                          >
                            <option value="top">Top</option>
                            <option value="bottom">Bottom</option>
                          </select>
                        </div>
                      </div>
                    )}

                    <div className="field-row">
                      <span className="field-label">Color:</span>
                      <ColorInput
                        value={txt.color}
                        onChange={(c) => patchTxt({ color: c })}
                      />
                    </div>

                    <div className="field-row">
                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={txt.emissive}
                          onChange={(e) =>
                            patchTxt({ emissive: e.target.checked })
                          }
                        />
                        <span>Night Glow:</span>
                      </label>
                      {txt.emissive && (
                        <ColorInput
                          value={txt.emissiveColor}
                          onChange={(c) => patchTxt({ emissiveColor: c })}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </fieldset>
          </>
        )}

        {/* ==================== TAB 5: OPTIONAL NEEDLE ==================== */}
        {gauge && tabToShow === 'needle' && (
          <fieldset className="win-groupbox">
            <legend>Optional Needle Output</legend>
            <div style={{ color: 'var(--win-text-muted)' }}>
              For 3D cockpit needles, select <b>Preview Only</b> to test tick
              alignment in the preview window without baking the pointer onto
              the texture sheet.
            </div>

            <div className="field-row">
              <span className="field-label">Render Mode:</span>
              <select
                className="select"
                value={gauge.needle.renderMode}
                onChange={(e) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    needle: {
                      ...g.needle,
                      renderMode: e.target.value as NeedleRenderMode,
                    },
                  }))
                }
              >
                <option value="off">Off (3D Needle Mesh)</option>
                <option value="preview_only">
                  Preview Window Only (Omit on Sheet)
                </option>
                <option value="bake_on_sheet">Bake onto Texture Sheet</option>
              </select>
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={gauge.needle.includeInNeedleSheet}
                onChange={(e) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    needle: {
                      ...g.needle,
                      includeInNeedleSheet: e.target.checked,
                    },
                  }))
                }
              />
              Include in Separate Needle Sprite Sheet
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={Boolean(gauge.needle.dualConcentric)}
                onChange={(e) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    needle: {
                      ...g.needle,
                      dualConcentric: e.target.checked,
                    },
                  }))
                }
              />
              Dual Concentric L &amp; R Needles (1 Center Pivot)
            </label>

            {gauge.needle.dualConcentric && (
              <div className="field-row-2col">
                <div className="field-stack">
                  <span className="field-label">2nd Needle Value:</span>
                  <input
                    type="number"
                    step="any"
                    className="input input-mono"
                    value={
                      gauge.needle.secondTestValue ??
                      gauge.needle.testValue * 0.95
                    }
                    onChange={(e) =>
                      onUpdateGauge((g) => ({
                        ...g,
                        needle: {
                          ...g.needle,
                          secondTestValue: Number(e.target.value),
                        },
                      }))
                    }
                  />
                </div>
                <div className="field-stack">
                  <span className="field-label">2nd Tip Color:</span>
                  <ColorInput
                    value={gauge.needle.secondTipColor || '#60a5fa'}
                    onChange={(c) =>
                      onUpdateGauge((g) => ({
                        ...g,
                        needle: { ...g.needle, secondTipColor: c },
                      }))
                    }
                  />
                </div>
              </div>
            )}

            <div className="field-row">
              <span className="field-label">Pointer Style:</span>
              <select
                className="select"
                value={gauge.needle.style}
                onChange={(e) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    needle: {
                      ...g.needle,
                      style: e.target.value as NeedleStyle,
                    },
                  }))
                }
              >
                <option value="aviation_pointer">Standard Aviation</option>
                <option value="altimeter_hundreds">Altimeter Spade</option>
                <option value="sword">Tapered Sword</option>
                <option value="slim_baton">Slim Sub-Gauge Baton</option>
              </select>
            </div>

            <div className="field-row-3col">
              <div className="field-stack">
                <span className="field-label">Tip Len %:</span>
                <input
                  type="number"
                  step={1}
                  className="input input-mono"
                  value={gauge.needle.lengthPct}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      needle: {
                        ...g.needle,
                        lengthPct: Number(e.target.value),
                      },
                    }))
                  }
                />
              </div>
              <div className="field-stack">
                <span className="field-label">Tail Len %:</span>
                <input
                  type="number"
                  step={1}
                  className="input input-mono"
                  value={gauge.needle.tailLengthPct}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      needle: {
                        ...g.needle,
                        tailLengthPct: Number(e.target.value),
                      },
                    }))
                  }
                />
              </div>
              <div className="field-stack">
                <span className="field-label">Width %:</span>
                <input
                  type="number"
                  step={0.3}
                  className="input input-mono"
                  value={gauge.needle.widthPct}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      needle: {
                        ...g.needle,
                        widthPct: Number(e.target.value),
                      },
                    }))
                  }
                />
              </div>
            </div>

            <div className="field-row">
              <span className="field-label">Shaft Color:</span>
              <ColorInput
                value={gauge.needle.bodyColor}
                onChange={(c) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    needle: { ...g.needle, bodyColor: c },
                  }))
                }
              />
            </div>

            <div className="field-row">
              <span className="field-label">Tip Color:</span>
              <ColorInput
                value={gauge.needle.tipColor}
                onChange={(c) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    needle: { ...g.needle, tipColor: c },
                  }))
                }
              />
            </div>

            <div className="field-row">
              <span className="field-label">Tail / Hub:</span>
              <ColorInput
                value={gauge.needle.baseColor}
                onChange={(c) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    needle: { ...g.needle, baseColor: c },
                  }))
                }
              />
            </div>

            <div className="field-row">
              <span className="field-label">Center Cap:</span>
              <ColorInput
                value={gauge.needle.centerCapColor}
                onChange={(c) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    needle: { ...g.needle, centerCapColor: c },
                  }))
                }
              />
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={gauge.needle.dropShadow}
                onChange={(e) =>
                  onUpdateGauge((g) => ({
                    ...g,
                    needle: { ...g.needle, dropShadow: e.target.checked },
                  }))
                }
              />
              Render Drop Shadow
            </label>

            <div className="field-row">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={gauge.needle.emissive}
                  onChange={(e) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      needle: { ...g.needle, emissive: e.target.checked },
                    }))
                  }
                />
                <span>Night Glow:</span>
              </label>
              {gauge.needle.emissive && (
                <ColorInput
                  value={gauge.needle.emissiveColor}
                  onChange={(c) =>
                    onUpdateGauge((g) => ({
                      ...g,
                      needle: { ...g.needle, emissiveColor: c },
                    }))
                  }
                />
              )}
            </div>
          </fieldset>
        )}
      </div>
    </aside>
  );
};
