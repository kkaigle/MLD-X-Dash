import React, { useState } from 'react';
import { GaugeItem, TextureSheetConfig } from '../types/instrument';
import {
  generateUvManifest,
  renderNeedleSpriteSheetCanvas,
  renderTextureSheet,
} from '../engine/gaugeRenderer';

interface ExportModalProps {
  sheet: TextureSheetConfig;
  gauges: GaugeItem[];
  onClose: () => void;
  onNotify: (msg: string) => void;
}

function renderSheetOffscreenDataUrl(
  sheet: TextureSheetConfig,
  gauges: GaugeItem[],
  mode: 'albedo' | 'emission' | 'uv_guide'
): string {
  const canvas = document.createElement('canvas');
  canvas.width = sheet.width;
  canvas.height = sheet.height;
  const ctx = canvas.getContext('2d')!;
  renderTextureSheet(ctx, sheet, gauges, mode);
  return canvas.toDataURL('image/png');
}

function triggerBrowserDownload(filename: string, href: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export const ExportModal: React.FC<ExportModalProps> = ({
  sheet,
  gauges,
  onClose,
  onNotify,
}) => {
  const [baseName, setBaseName] = useState(
    sheet.projectName || 'Aircraft_Instruments'
  );
  const [incAlbedo, setIncAlbedo] = useState(true);
  const [incEmission, setIncEmission] = useState(true);
  const [incNeedles, setIncNeedles] = useState(true);
  const [incUvGuide, setIncUvGuide] = useState(true);
  const [incUvJson, setIncUvJson] = useState(true);
  const [busy, setBusy] = useState(false);

  const handleExportBundle = async () => {
    setBusy(true);
    try {
      const files: Array<{
        suffix: string;
        ext: 'png' | 'json';
        content: string;
      }> = [];

      if (incAlbedo) {
        files.push({
          suffix: '_Albedo',
          ext: 'png',
          content: renderSheetOffscreenDataUrl(sheet, gauges, 'albedo'),
        });
      }
      if (incEmission) {
        files.push({
          suffix: '_Emission',
          ext: 'png',
          content: renderSheetOffscreenDataUrl(sheet, gauges, 'emission'),
        });
      }
      if (incNeedles) {
        const needleAlbedo = renderNeedleSpriteSheetCanvas(gauges, 'albedo');
        files.push({
          suffix: '_Needles',
          ext: 'png',
          content: needleAlbedo.toDataURL('image/png'),
        });
        const needleEmissive = renderNeedleSpriteSheetCanvas(
          gauges,
          'emission'
        );
        files.push({
          suffix: '_Needles_Emission',
          ext: 'png',
          content: needleEmissive.toDataURL('image/png'),
        });
      }
      if (incUvGuide) {
        files.push({
          suffix: '_UV_Guide',
          ext: 'png',
          content: renderSheetOffscreenDataUrl(sheet, gauges, 'uv_guide'),
        });
      }
      if (incUvJson) {
        files.push({
          suffix: '_UV_Layout',
          ext: 'json',
          content: generateUvManifest(sheet, gauges),
        });
      }

      if (files.length === 0) {
        onNotify('Select at least one output layer.');
        setBusy(false);
        return;
      }

      if (window.mldxApi?.exportBundle) {
        const res = await window.mldxApi.exportBundle({ baseName, files });
        if (!res.canceled) {
          onNotify(`Exported ${files.length} files to ${res.directory}`);
          onClose();
        }
      } else {
        for (const f of files) {
          const fname = `${baseName}${f.suffix}.${f.ext}`;
          if (f.ext === 'png') {
            triggerBrowserDownload(fname, f.content);
          } else {
            const blob = new Blob([f.content], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            triggerBrowserDownload(fname, url);
            setTimeout(() => URL.revokeObjectURL(url), 3000);
          }
        }
        onNotify(`Exported ${files.length} files.`);
        onClose();
      }
    } catch (err) {
      onNotify(`Export error: ${String(err)}`);
    } finally {
      setBusy(false);
    }
  };

  const handleQuickSingleAlbedo = async () => {
    setBusy(true);
    try {
      const dataUrl = renderSheetOffscreenDataUrl(sheet, gauges, 'albedo');
      const defaultName = `${baseName}_Albedo_${sheet.width}x${sheet.height}.png`;
      if (window.mldxApi?.savePng) {
        const res = await window.mldxApi.savePng({ defaultName, dataUrl });
        if (!res.canceled) {
          onNotify(`Saved ${res.filePath}`);
          onClose();
        }
      } else {
        triggerBrowserDownload(defaultName, dataUrl);
        onNotify(`Saved ${defaultName}`);
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="win-dialog" onMouseDown={(e) => e.stopPropagation()}>
        <div className="win-titlebar">
          <span>Export Texture Layers</span>
          <button type="button" className="win-caption-btn" onClick={onClose}>
            X
          </button>
        </div>

        <div className="win-dialog-body">
          <div className="field-row">
            <span className="field-label">Base File Name:</span>
            <input
              type="text"
              className="input input-mono"
              value={baseName}
              onChange={(e) => setBaseName(e.target.value)}
            />
          </div>

          <fieldset className="win-groupbox">
            <legend>Output Summary</legend>
            <div>
              Dimensions: <b>{sheet.width} x {sheet.height}</b> pixels | Alpha:{' '}
              <b>
                {sheet.transparentBackground
                  ? '32-bit RGBA Transparent'
                  : `Solid (${sheet.backgroundColor})`}
              </b>{' '}
              | Instruments: <b>{gauges.filter((g) => g.visible).length}</b>
            </div>
          </fieldset>

          <fieldset className="win-groupbox">
            <legend>Layers to Write</legend>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={incAlbedo}
                onChange={(e) => setIncAlbedo(e.target.checked)}
              />
              <span>Albedo / Diffuse Sheet ({baseName}_Albedo.png)</span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={incEmission}
                onChange={(e) => setIncEmission(e.target.checked)}
              />
              <span>Night Backlight / Emission Mask ({baseName}_Emission.png)</span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={incNeedles}
                onChange={(e) => setIncNeedles(e.target.checked)}
              />
              <span>Isolated Needle Sprite Sheets ({baseName}_Needles.png)</span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={incUvGuide}
                onChange={(e) => setIncUvGuide(e.target.checked)}
              />
              <span>UV Wireframe &amp; Pivot Guide ({baseName}_UV_Guide.png)</span>
            </label>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={incUvJson}
                onChange={(e) => setIncUvJson(e.target.checked)}
              />
              <span>
                UV &amp; Needle Calibration Data ({baseName}_UV_Layout.json)
              </span>
            </label>
          </fieldset>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 2,
            }}
          >
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={handleQuickSingleAlbedo}
            >
              Save Single PNG...
            </button>

            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ minWidth: 88 }}
                disabled={busy}
                onClick={handleExportBundle}
              >
                {busy ? 'Working...' : 'Export Folder...'}
              </button>
              <button
                type="button"
                className="btn"
                style={{ minWidth: 75 }}
                disabled={busy}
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
