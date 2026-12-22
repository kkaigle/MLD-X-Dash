import React, { useState } from 'react';
import { GaugeItem } from '../types/instrument';

interface SaveGaugePresetModalProps {
  gauge: GaugeItem;
  onSave: (label: string, shortLabel: string, description: string) => void;
  onClose: () => void;
}

export const SaveGaugePresetModal: React.FC<SaveGaugePresetModalProps> = ({
  gauge,
  onSave,
  onClose,
}) => {
  const [label, setLabel] = useState(gauge.name);
  const [shortLabel, setShortLabel] = useState(gauge.name.slice(0, 22));
  const [description, setDescription] = useState(
    `Custom saved ${gauge.presetType} instrument preset`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    onSave(
      label.trim(),
      (shortLabel.trim() || label.trim()).slice(0, 24),
      description.trim() || 'User saved instrument preset'
    );
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="win-dialog"
        style={{ width: 440 }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="win-titlebar">
          <span>Save Instrument as Reusable Preset</span>
          <button type="button" className="win-caption-btn" onClick={onClose}>
            X
          </button>
        </div>

        <form className="win-dialog-body" onSubmit={handleSubmit}>
          <fieldset className="win-groupbox">
            <legend>Custom Instrument Preset Details</legend>

            <div className="field-row">
              <span className="field-label">Full Name:</span>
              <input
                autoFocus
                type="text"
                className="input"
                value={label}
                onChange={(e) => {
                  setLabel(e.target.value);
                  setShortLabel(e.target.value.slice(0, 22));
                }}
              />
            </div>

            <div className="field-row">
              <span className="field-label">Catalog Label:</span>
              <input
                type="text"
                className="input"
                maxLength={24}
                value={shortLabel}
                onChange={(e) => setShortLabel(e.target.value)}
              />
            </div>

            <div className="field-stack">
              <span className="field-label">Description / Notes:</span>
              <input
                type="text"
                className="input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </fieldset>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 6,
            }}
          >
            <button
              type="submit"
              className="btn btn-primary"
              style={{ minWidth: 95 }}
            >
              Save Preset
            </button>
            <button
              type="button"
              className="btn"
              style={{ minWidth: 75 }}
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
