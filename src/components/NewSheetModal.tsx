import React, { useState } from 'react';
import {
  SHEET_TEMPLATES,
  SheetTemplateId,
} from '../presets/aircraftPresets';

interface NewSheetModalProps {
  onApplyTemplate: (
    templateId: SheetTemplateId,
    resolution: { width: number; height: number },
    transparentBackground: boolean
  ) => void;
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
  onApplyTemplate,
  onClose,
}) => {
  const [selectedId, setSelectedId] =
    useState<SheetTemplateId>('standard_six_pack');
  const [resWidth, setResWidth] = useState<number>(2048);
  const [resHeight, setResHeight] = useState<number>(2048);
  const [transparentBg, setTransparentBg] = useState<boolean>(false);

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
        style={{ width: 560 }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="win-titlebar">
          <span>New Sheet / Starter Panel Preset</span>
          <button type="button" className="win-caption-btn" onClick={onClose}>
            X
          </button>
        </div>

        <div className="win-dialog-body">
          <fieldset className="win-groupbox">
            <legend>Select Starter Panel Preset</legend>

            <div
              className="layer-listbox"
              style={{ height: 175, flex: 'none' }}
            >
              {SHEET_TEMPLATES.map((tpl) => {
                const active = tpl.id === selectedId;
                return (
                  <div
                    key={tpl.id}
                    className={`layer-row ${active ? 'selected' : ''}`}
                    onClick={() => handleSelectTemplate(tpl.id)}
                    onDoubleClick={() => {
                      onApplyTemplate(
                        tpl.id,
                        { width: tpl.defaultWidth, height: tpl.defaultHeight },
                        transparentBg
                      );
                    }}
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
                        {tpl.gaugeCountLabel} — Default {tpl.defaultWidth}x
                        {tpl.defaultHeight} px
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="sub-item-box">
              <div style={{ fontWeight: 700, fontSize: 12 }}>
                {selectedTemplate.label} ({selectedTemplate.gaugeCountLabel})
              </div>
              <div style={{ fontSize: 11.5 }}>{selectedTemplate.description}</div>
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

          <fieldset className="win-groupbox">
            <legend>Target Sheet Resolution &amp; Background</legend>

            <div className="field-row">
              <span className="field-label">Sheet Size:</span>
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
              Transparent Alpha Sheet Background (32-bit RGBA PNG)
            </label>
          </fieldset>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 6,
              paddingTop: 2,
            }}
          >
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
              Load Preset
            </button>
            <button
              type="button"
              className="btn"
              style={{ minWidth: 80 }}
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

