import React, { useState } from 'react';
import {
  AIRCRAFT_PROFILES,
  AircraftProfileId,
  ComposablePanelOptions,
  SHEET_TEMPLATES,
  SheetTemplateId,
} from '../presets/aircraftPresets';
import { UserSheetPreset } from '../types/instrument';

type ModalTab = 'compose' | 'templates' | 'saved';

interface NewSheetModalProps {
  initialTab?: ModalTab;
  savedSheetPresets: UserSheetPreset[];
  currentProjectName: string;
  onComposeSheet: (
    opts: ComposablePanelOptions,
    resolution: { width: number; height: number },
    transparentBackground: boolean,
    equalSizePacking: boolean,
    appendToCurrent: boolean
  ) => void;
  onApplyTemplate: (
    templateId: SheetTemplateId,
    resolution: { width: number; height: number },
    transparentBackground: boolean
  ) => void;
  onLoadSavedSheetPreset: (preset: UserSheetPreset) => void;
  onSaveCurrentSheetAsPreset: (label: string, description: string) => void;
  onDeleteSavedSheetPreset: (id: string) => void;
  onClose: () => void;
}

const SHEET_RESOLUTIONS: Array<{ label: string; w: number; h: number }> = [
  { label: '1024 x 1024 (1K Square)', w: 1024, h: 1024 },
  { label: '2048 x 1024 (2K Wide 2:1)', w: 2048, h: 1024 },
  { label: '2048 x 2048 (2K Standard)', w: 2048, h: 2048 },
  { label: '4096 x 2048 (4K Wide 2:1)', w: 4096, h: 2048 },
  { label: '4096 x 4096 (4K Master)', w: 4096, h: 4096 },
  { label: '8192 x 8192 (8K Ultra)', w: 8192, h: 8192 },
];

export const NewSheetModal: React.FC<NewSheetModalProps> = ({
  initialTab = 'compose',
  savedSheetPresets,
  currentProjectName,
  onComposeSheet,
  onApplyTemplate,
  onLoadSavedSheetPreset,
  onSaveCurrentSheetAsPreset,
  onDeleteSavedSheetPreset,
  onClose,
}) => {
  const [tab, setTab] = useState<ModalTab>(initialTab);

  // Tab 1: Composable Aircraft Panel Builder state
  const [aircraft, setAircraft] = useState<AircraftProfileId>('c402c');
  const [includeSixPack, setIncludeSixPack] = useState<boolean>(true);
  const [includeEngines, setIncludeEngines] = useState<boolean>(true);
  const [includeSystems, setIncludeSystems] = useState<boolean>(false);
  const [includePlacard, setIncludePlacard] = useState<boolean>(false);
  const [equalSizePacking, setEqualSizePacking] = useState<boolean>(false);

  // Tab 2: Quick Starter Templates state
  const [selectedId, setSelectedId] = useState<SheetTemplateId>(
    'c402_full_sixpack_engines'
  );

  // Tab 3: Saved User Sheet Presets state
  const [newPresetName, setNewPresetName] = useState(
    currentProjectName || 'My Custom Sheet Preset'
  );
  const [newPresetDesc, setNewPresetDesc] = useState(
    'Saved full instrument texture sheet preset'
  );
  const [selectedSavedId, setSelectedSavedId] = useState<string | null>(
    savedSheetPresets[0]?.id ?? null
  );

  // Shared Sheet Resolution & Alpha
  const [resWidth, setResWidth] = useState<number>(2048);
  const [resHeight, setResHeight] = useState<number>(2048);
  const [transparentBg, setTransparentBg] = useState<boolean>(false);

  const activeProfile =
    AIRCRAFT_PROFILES.find((p) => p.id === aircraft) ?? AIRCRAFT_PROFILES[0];
  const selectedTemplate =
    SHEET_TEMPLATES.find((t) => t.id === selectedId) ?? SHEET_TEMPLATES[0];

  const handleSelectTemplate = (id: SheetTemplateId) => {
    setSelectedId(id);
    const meta = SHEET_TEMPLATES.find((t) => t.id === id);
    if (meta) {
      setResWidth(meta.defaultWidth);
      setResHeight(meta.defaultHeight);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="win-dialog"
        style={{ width: 620 }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="win-titlebar">
          <span>Sheet Presets &amp; Aircraft Panel Builder</span>
          <button type="button" className="win-caption-btn" onClick={onClose}>
            X
          </button>
        </div>

        <div className="win-dialog-body" style={{ gap: 8 }}>
          {/* Win32 Tabs */}
          <div>
            <div className="win-tabs">
              <button
                type="button"
                className={`win-tab ${tab === 'compose' ? 'active' : ''}`}
                onClick={() => setTab('compose')}
              >
                Build Aircraft Panel (6-Pack + Engines)
              </button>
              <button
                type="button"
                className={`win-tab ${tab === 'templates' ? 'active' : ''}`}
                onClick={() => setTab('templates')}
              >
                Quick Templates
              </button>
              <button
                type="button"
                className={`win-tab ${tab === 'saved' ? 'active' : ''}`}
                onClick={() => setTab('saved')}
              >
                Saved Sheet Presets ({savedSheetPresets.length})
              </button>
            </div>

            <div className="win-tab-page" style={{ maxHeight: 430 }}>
              {/* ==================== TAB 1: COMPOSABLE AIRCRAFT PANEL ==================== */}
              {tab === 'compose' && (
                <>
                  <fieldset className="win-groupbox">
                    <legend>1. Select Airplane Calibration Profile</legend>
                    <select
                      className="select"
                      value={aircraft}
                      onChange={(e) =>
                        setAircraft(e.target.value as AircraftProfileId)
                      }
                    >
                      {AIRCRAFT_PROFILES.map((prof) => (
                        <option key={prof.id} value={prof.id}>
                          {prof.label}
                        </option>
                      ))}
                    </select>
                  </fieldset>

                  <fieldset className="win-groupbox">
                    <legend>
                      2. Choose Instrument Clusters to Combine on ONE Sheet
                    </legend>

                    <div className="sub-item-box">
                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={includeSixPack}
                          onChange={(e) => setIncludeSixPack(e.target.checked)}
                        />
                        <strong>Primary Flight "Six-Pack" (POH Calibrated)</strong>
                      </label>
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--win-text-muted)',
                          paddingLeft: 20,
                        }}
                      >
                        {activeProfile.sixPackSummary}
                      </div>
                    </div>

                    <div className="sub-item-box">
                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={includeEngines}
                          onChange={(e) => setIncludeEngines(e.target.checked)}
                        />
                        <strong>
                          Engine &amp; Fuel Indications (For Selected Airplane)
                        </strong>
                      </label>
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--win-text-muted)',
                          paddingLeft: 20,
                        }}
                      >
                        {activeProfile.engineSummary}
                      </div>
                    </div>

                    <div className="sub-item-box">
                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={includeSystems}
                          onChange={(e) => setIncludeSystems(e.target.checked)}
                        />
                        <strong>
                          Auxiliary Systems (Electrical, Cabin, De-Ice, Flaps)
                        </strong>
                      </label>
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--win-text-muted)',
                          paddingLeft: 20,
                        }}
                      >
                        {activeProfile.systemsSummary}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 8,
                        paddingTop: 2,
                      }}
                    >
                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={includePlacard}
                          onChange={(e) => setIncludePlacard(e.target.checked)}
                        />
                        Include Cockpit Speed Placard
                      </label>

                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={equalSizePacking}
                          onChange={(e) =>
                            setEqualSizePacking(e.target.checked)
                          }
                        />
                        Force Equal Diameter for All Gauges
                      </label>
                    </div>
                  </fieldset>
                </>
              )}

              {/* ==================== TAB 2: QUICK STARTER TEMPLATES ==================== */}
              {tab === 'templates' && (
                <fieldset className="win-groupbox">
                  <legend>Built-In Starter Sheet Layouts</legend>
                  <div
                    className="layer-listbox"
                    style={{ height: 185, flex: 'none' }}
                  >
                    {SHEET_TEMPLATES.map((tpl) => {
                      const active = tpl.id === selectedId;
                      return (
                        <div
                          key={tpl.id}
                          className={`layer-row ${active ? 'selected' : ''}`}
                          onClick={() => handleSelectTemplate(tpl.id)}
                          onDoubleClick={() =>
                            onApplyTemplate(
                              tpl.id,
                              {
                                width: tpl.defaultWidth,
                                height: tpl.defaultHeight,
                              },
                              transparentBg
                            )
                          }
                        >
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              minWidth: 0,
                              flex: 1,
                            }}
                          >
                            <span className="layer-row-title">{tpl.label}</span>
                            <span className="layer-row-meta">
                              {tpl.gaugeCountLabel} — Default {tpl.defaultWidth}
                              x{tpl.defaultHeight} px
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="sub-item-box">
                    <div style={{ fontWeight: 700 }}>
                      {selectedTemplate.label}
                    </div>
                    <div style={{ fontSize: 11.5 }}>
                      {selectedTemplate.description}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: 'var(--win-text-muted)',
                        fontFamily: 'Consolas, monospace',
                      }}
                    >
                      Includes: {selectedTemplate.includedSummary}
                    </div>
                  </div>
                </fieldset>
              )}

              {/* ==================== TAB 3: SAVED USER SHEET PRESETS ==================== */}
              {tab === 'saved' && (
                <>
                  <fieldset className="win-groupbox">
                    <legend>Save Current Open Sheet as Reusable Preset</legend>
                    <div className="field-row">
                      <span className="field-label">Preset Name:</span>
                      <input
                        type="text"
                        className="input"
                        value={newPresetName}
                        onChange={(e) => setNewPresetName(e.target.value)}
                      />
                    </div>
                    <div className="field-row">
                      <span className="field-label">Description:</span>
                      <input
                        type="text"
                        className="input"
                        value={newPresetDesc}
                        onChange={(e) => setNewPresetDesc(e.target.value)}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => {
                          if (!newPresetName.trim()) return;
                          onSaveCurrentSheetAsPreset(
                            newPresetName.trim(),
                            newPresetDesc.trim()
                          );
                        }}
                      >
                        Save Current Sheet to Presets
                      </button>
                    </div>
                  </fieldset>

                  <fieldset className="win-groupbox">
                    <legend>
                      Your Saved Sheet Presets ({savedSheetPresets.length})
                    </legend>
                    {savedSheetPresets.length === 0 ? (
                      <div style={{ color: 'var(--win-text-muted)' }}>
                        No custom sheet presets saved yet. Arrange any sheet and
                        click "Save Current Sheet to Presets" above.
                      </div>
                    ) : (
                      <div
                        className="layer-listbox"
                        style={{ height: 155, flex: 'none' }}
                      >
                        {savedSheetPresets.map((sp) => {
                          const active = sp.id === selectedSavedId;
                          return (
                            <div
                              key={sp.id}
                              className={`layer-row ${
                                active ? 'selected' : ''
                              }`}
                              onClick={() => setSelectedSavedId(sp.id)}
                              onDoubleClick={() => onLoadSavedSheetPreset(sp)}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  minWidth: 0,
                                  flex: 1,
                                }}
                              >
                                <span className="layer-row-title">
                                  ★ {sp.label}
                                </span>
                                <span className="layer-row-meta">
                                  {sp.gauges.length} Gauges • {sp.sheet.width}x
                                  {sp.sheet.height} px • {sp.description}
                                </span>
                              </div>
                              <button
                                type="button"
                                className="btn btn-sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteSavedSheetPreset(sp.id);
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </fieldset>
                </>
              )}
            </div>
          </div>

          {/* Shared Resolution & Alpha Bar (for Compose & Quick Templates) */}
          {tab !== 'saved' && (
            <fieldset className="win-groupbox">
              <legend>Target Sheet Resolution &amp; Alpha</legend>
              <div className="field-row-2col">
                <div className="field-row" style={{ gridTemplateColumns: '78px 1fr' }}>
                  <span className="field-label">Resolution:</span>
                  <select
                    className="select"
                    value={`${resWidth}x${resHeight}`}
                    onChange={(e) => {
                      const [w, h] = e.target.value.split('x').map(Number);
                      if (w && h) {
                        setResWidth(w);
                        setResHeight(h);
                      }
                    }}
                  >
                    {SHEET_RESOLUTIONS.map((r) => (
                      <option key={`${r.w}x${r.h}`} value={`${r.w}x${r.h}`}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={transparentBg}
                    onChange={(e) => setTransparentBg(e.target.checked)}
                  />
                  Transparent 32-bit RGBA Sheet
                </label>
              </div>
            </fieldset>
          )}

          {/* Action Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <div>
              {tab === 'compose' && (
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    onComposeSheet(
                      {
                        aircraft,
                        includeSixPack,
                        includeEngines,
                        includeSystems,
                        includePlacard,
                      },
                      { width: resWidth, height: resHeight },
                      transparentBg,
                      equalSizePacking,
                      true
                    )
                  }
                  title="Append the checked instrument clusters onto your currently open sheet and pack tightly"
                >
                  + Add Checked to Current Sheet
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              {tab === 'compose' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ minWidth: 135 }}
                  onClick={() =>
                    onComposeSheet(
                      {
                        aircraft,
                        includeSixPack,
                        includeEngines,
                        includeSystems,
                        includePlacard,
                      },
                      { width: resWidth, height: resHeight },
                      transparentBg,
                      equalSizePacking,
                      false
                    )
                  }
                >
                  Create Full Sheet
                </button>
              )}

              {tab === 'templates' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ minWidth: 115 }}
                  onClick={() =>
                    onApplyTemplate(
                      selectedId,
                      { width: resWidth, height: resHeight },
                      transparentBg
                    )
                  }
                >
                  Load Template
                </button>
              )}

              {tab === 'saved' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!selectedSavedId}
                  onClick={() => {
                    const found = savedSheetPresets.find(
                      (s) => s.id === selectedSavedId
                    );
                    if (found) onLoadSavedSheetPreset(found);
                  }}
                >
                  Load Saved Sheet
                </button>
              )}

              <button
                type="button"
                className="btn"
                style={{ minWidth: 75 }}
                onClick={onClose}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
