import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GaugeCategoryId,
  GaugeItem,
  GaugePresetType,
  ProjectFile,
  TextureSheetConfig,
} from './types/instrument';
import {
  PRESET_CATALOG,
  PRESET_CATEGORIES,
  SHEET_TEMPLATES,
  SheetTemplateId,
  createGaugeFromPreset,
  createProjectFromSheetTemplate,
  createStarterProject,
  uid,
} from './presets/aircraftPresets';
import { loadAvailableSystemFonts } from './utils/systemFonts';
import { TextureSheetCanvas } from './components/TextureSheetCanvas';
import { LivePreviewPanel } from './components/LivePreviewPanel';
import { GaugeInspector } from './components/GaugeInspector';
import { ExportModal } from './components/ExportModal';
import { NewSheetModal } from './components/NewSheetModal';
import { renderTextureSheet } from './engine/gaugeRenderer';
import {
  autoPackProportionalTight,
  autoPackUniformTight,
} from './utils/autoPacker';

type OpenMenuId = 'file' | 'insert' | 'layout' | 'view' | null;

const COMPACT_SUBGAUGE_TYPES = new Set<GaugePresetType>([
  'oil_press',
  'oil_temp',
  'fuel_press',
  'cowl_flap',
  'fire_ext_press',
  'fluid_sight',
  'cabin_press_warn',
  'cabin_heat',
  'cabin_temp',
  'ice_detector',
  'engine_arc',
  'custom_sub',
]);

export const App: React.FC = () => {
  const initial = useRef(createStarterProject());
  const [sheet, setSheet] = useState<TextureSheetConfig>(initial.current.sheet);
  const [gauges, setGauges] = useState<GaugeItem[]>(initial.current.gauges);
  const [selectedGaugeId, setSelectedGaugeId] = useState<string | null>(
    initial.current.gauges[0]?.id ?? null
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('mldx_win2k_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [openMenu, setOpenMenu] = useState<OpenMenuId>(null);

  // Categorized Instrument Browser State
  const [categoryFilter, setCategoryFilter] = useState<GaugeCategoryId | 'all'>(
    'all'
  );
  const [presetSearch, setPresetSearch] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<
    Record<GaugeCategoryId, boolean>
  >({
    primary_flight: true,
    twin_multi_engine: true,
    engine_systems: false,
    utility_hydraulic: false,
    optional_model: false,
    custom_templates: false,
  });
  const [highlightedPreset, setHighlightedPreset] =
    useState<GaugePresetType>('asi');

  const [systemFonts, setSystemFonts] = useState<string[]>([
    'Bahnschrift',
    'Tahoma',
    'Segoe UI',
    'Arial',
    'Consolas',
    'Franklin Gothic Medium',
    'Verdana',
  ]);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showNewSheetModal, setShowNewSheetModal] = useState(false);
  const [packGapPx, setPackGapPx] = useState<number>(2);
  const [statusText, setStatusText] = useState<string>(
    'Ready — Loaded Standard Flight Six-Pack'
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menubarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('mldx_win2k_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!openMenu) return;
    const handleOut = (e: MouseEvent) => {
      if (menubarRef.current && !menubarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('mousedown', handleOut);
    return () => window.removeEventListener('mousedown', handleOut);
  }, [openMenu]);

  const notify = (msg: string) => {
    setStatusText(msg);
  };

  useEffect(() => {
    loadAvailableSystemFonts().then((fonts) => {
      if (fonts.length > 0) {
        setSystemFonts(fonts);
      }
    });
  }, []);

  const selectedGauge = gauges.find((g) => g.id === selectedGaugeId) ?? null;

  const updateSheet = (patch: Partial<TextureSheetConfig>) => {
    setSheet((prev) => ({ ...prev, ...patch }));
  };

  const updateSelectedGauge = (updater: (g: GaugeItem) => GaugeItem) => {
    if (!selectedGaugeId) return;
    setGauges((prev) =>
      prev.map((g) => (g.id === selectedGaugeId ? updater(g) : g))
    );
  };

  const handleAddPreset = (preset: GaugePresetType) => {
    const isSub = COMPACT_SUBGAUGE_TYPES.has(preset);
    const minDim = Math.min(sheet.width, sheet.height);
    const defaultSize = isSub
      ? Math.min(448, Math.max(192, Math.floor(minDim * 0.24)))
      : Math.min(640, Math.max(256, Math.floor(minDim * 0.32)));

    const offset = (gauges.length % 7) * 48;
    const x = Math.min(sheet.width - defaultSize, 64 + offset);
    const y = Math.min(sheet.height - defaultSize, 64 + offset);

    const created = createGaugeFromPreset(
      preset,
      Math.max(0, x),
      Math.max(0, y),
      defaultSize
    );
    setGauges((prev) => [...prev, created]);
    setSelectedGaugeId(created.id);
    setHighlightedPreset(preset);
    notify(`Inserted ${created.name}`);
  };

  const handleDuplicateGauge = (id: string) => {
    const target = gauges.find((g) => g.id === id);
    if (!target) return;
    const copy: GaugeItem = {
      ...structuredClone(target),
      id: uid('gauge'),
      name: `${target.name} (2)`,
      x: Math.min(sheet.width - target.size, target.x + 64),
      y: Math.min(sheet.height - target.size, target.y + 64),
    };
    setGauges((prev) => [...prev, copy]);
    setSelectedGaugeId(copy.id);
    notify(`Duplicated ${target.name}`);
  };

  const handleDeleteGauge = (id: string) => {
    setGauges((prev) => {
      const remaining = prev.filter((g) => g.id !== id);
      if (selectedGaugeId === id) {
        setSelectedGaugeId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
    notify('Deleted instrument');
  };

  const handleAutoPackUniform = () => {
    const visible = gauges.filter((g) => g.visible && !g.locked);
    if (visible.length === 0) return;

    const packed = autoPackUniformTight(
      gauges,
      sheet.width,
      sheet.height,
      packGapPx
    );
    setGauges(packed);
    const newSize = packed.find((g) => g.visible && !g.locked)?.size ?? 0;
    notify(
      `Tight-packed ${visible.length} instruments at ${newSize}x${newSize} px (${packGapPx}px border gap)`
    );
  };

  const handleAutoPackProportional = () => {
    const visible = gauges.filter((g) => g.visible && !g.locked);
    if (visible.length === 0) return;

    const packed = autoPackProportionalTight(
      gauges,
      sheet.width,
      sheet.height,
      packGapPx
    );
    setGauges(packed);
    notify(
      `Tight-packed ${visible.length} mixed-size instruments (${packGapPx}px border gap)`
    );
  };

  const handleApplySheetTemplate = (
    templateId: SheetTemplateId,
    resolution?: { width: number; height: number },
    transparentBg = false
  ) => {
    const built = createProjectFromSheetTemplate(
      templateId,
      resolution,
      transparentBg
    );
    setSheet(built.sheet);
    setGauges(built.gauges);
    setSelectedGaugeId(built.gauges[0]?.id ?? null);
    setShowNewSheetModal(false);
    const meta = SHEET_TEMPLATES.find((t) => t.id === templateId);
    notify(
      `Loaded starter preset: ${meta?.label ?? templateId} (${built.sheet.width}x${built.sheet.height})`
    );
  };

  const handleSaveProject = async () => {
    const payload: ProjectFile = {
      version: '1.1.0',
      sheet,
      gauges,
    };
    const json = JSON.stringify(payload, null, 2);
    const defaultName = `${sheet.projectName || 'Instrument_Sheet'}.mldx.json`;

    if (window.mldxApi?.saveProject) {
      const res = await window.mldxApi.saveProject({ defaultName, json });
      if (!res.canceled) {
        notify(`Saved ${res.filePath}`);
      }
    } else {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = defaultName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      notify(`Saved ${defaultName}`);
    }
  };

  const loadProjectJsonString = (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as ProjectFile;
      if (!parsed.sheet || !Array.isArray(parsed.gauges)) {
        notify('Invalid project file.');
        return;
      }
      setSheet(parsed.sheet);
      setGauges(parsed.gauges);
      setSelectedGaugeId(parsed.gauges[0]?.id ?? null);
      notify(`Opened project "${parsed.sheet.projectName}"`);
    } catch (err) {
      notify(`Error reading file: ${String(err)}`);
    }
  };

  const handleOpenProject = async () => {
    if (window.mldxApi?.openProject) {
      const res = await window.mldxApi.openProject();
      if (!res.canceled && res.json) {
        loadProjectJsonString(res.json);
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleQuickExportPng = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = sheet.width;
    canvas.height = sheet.height;
    const ctx = canvas.getContext('2d')!;
    renderTextureSheet(ctx, sheet, gauges, 'albedo');
    const dataUrl = canvas.toDataURL('image/png');
    const defaultName = `${sheet.projectName || 'Instruments'}_${sheet.width}x${sheet.height}.png`;

    if (window.mldxApi?.savePng) {
      const res = await window.mldxApi.savePng({ defaultName, dataUrl });
      if (!res.canceled) {
        notify(`Exported ${res.filePath}`);
      }
    } else {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = defaultName;
      a.click();
      notify(`Exported ${defaultName}`);
    }
  };

  // Group presets by category for both Menu Bar flyouts and Left Toolbox Tree
  const groupedPresets = useMemo(() => {
    const q = presetSearch.trim().toLowerCase();
    return PRESET_CATEGORIES.filter(
      (cat) => categoryFilter === 'all' || cat.id === categoryFilter
    )
      .map((cat) => {
        const items = PRESET_CATALOG.filter((item) => {
          if (item.category !== cat.id) return false;
          if (!q) return true;
          return (
            item.label.toLowerCase().includes(q) ||
            item.shortLabel.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q)
          );
        });
        return { category: cat, items };
      })
      .filter((group) => group.items.length > 0);
  }, [categoryFilter, presetSearch]);

  const highlightedMeta =
    PRESET_CATALOG.find((p) => p.type === highlightedPreset) ??
    PRESET_CATALOG[0];

  const toggleCategoryExpand = (catId: GaugeCategoryId) => {
    setExpandedCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  return (
    <div className="app-shell">
      {/* ==================== Win2000 Classic Menu Bar ==================== */}
      <nav className="win-menubar" ref={menubarRef}>
        <div className="win-menu-trigger">
          <button
            type="button"
            className={`win-menu-btn ${openMenu === 'file' ? 'open' : ''}`}
            onClick={() => setOpenMenu(openMenu === 'file' ? null : 'file')}
            onMouseEnter={() => openMenu && setOpenMenu('file')}
          >
            <u>F</u>ile
          </button>
          {openMenu === 'file' && (
            <div className="win-menu-popup" style={{ minWidth: 235 }}>
              <button
                type="button"
                className="win-menu-item"
                onClick={() => {
                  setOpenMenu(null);
                  setShowNewSheetModal(true);
                }}
              >
                <span>New Sheet / Panel Preset...</span>
                <span>Ctrl+N</span>
              </button>
              <div className="win-menu-subwrap">
                <button type="button" className="win-menu-item">
                  <span style={{ fontWeight: 600 }}>Quick Load Sheet Preset</span>
                  <span style={{ marginLeft: 10 }}>▸</span>
                </button>
                <div className="win-menu-flyout">
                  {SHEET_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      className="win-menu-item"
                      onClick={() => {
                        setOpenMenu(null);
                        handleApplySheetTemplate(tpl.id);
                      }}
                    >
                      <span>{tpl.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="win-menu-sep" />
              <button
                type="button"
                className="win-menu-item"
                onClick={() => {
                  setOpenMenu(null);
                  handleOpenProject();
                }}
              >
                <span>Open Project...</span>
                <span>Ctrl+O</span>
              </button>
              <button
                type="button"
                className="win-menu-item"
                onClick={() => {
                  setOpenMenu(null);
                  handleSaveProject();
                }}
              >
                <span>Save Project As...</span>
                <span>Ctrl+S</span>
              </button>
              <div className="win-menu-sep" />
              <button
                type="button"
                className="win-menu-item"
                onClick={() => {
                  setOpenMenu(null);
                  handleQuickExportPng();
                }}
              >
                <span>Quick Export Albedo PNG...</span>
              </button>
              <button
                type="button"
                className="win-menu-item"
                onClick={() => {
                  setOpenMenu(null);
                  setShowExportModal(true);
                }}
              >
                <span>Export Texture Layers...</span>
                <span>Ctrl+E</span>
              </button>
            </div>
          )}
        </div>

        {/* Categorized Cascading Win2000 Insert Menu */}
        <div className="win-menu-trigger">
          <button
            type="button"
            className={`win-menu-btn ${openMenu === 'insert' ? 'open' : ''}`}
            onClick={() => setOpenMenu(openMenu === 'insert' ? null : 'insert')}
            onMouseEnter={() => openMenu && setOpenMenu('insert')}
          >
            <u>I</u>nsert
          </button>
          {openMenu === 'insert' && (
            <div className="win-menu-popup" style={{ minWidth: 250 }}>
              {PRESET_CATEGORIES.map((cat, idx) => {
                const catItems = PRESET_CATALOG.filter(
                  (p) => p.category === cat.id
                );
                return (
                  <React.Fragment key={cat.id}>
                    {idx === PRESET_CATEGORIES.length - 1 && (
                      <div className="win-menu-sep" />
                    )}
                    <div className="win-menu-subwrap">
                      <button type="button" className="win-menu-item">
                        <span style={{ fontWeight: 600 }}>{cat.label}</span>
                        <span style={{ marginLeft: 10 }}>▸</span>
                      </button>
                      <div className="win-menu-flyout">
                        {catItems.map((item) => (
                          <button
                            key={item.type}
                            type="button"
                            className="win-menu-item"
                            onClick={() => {
                              setOpenMenu(null);
                              handleAddPreset(item.type);
                            }}
                          >
                            <span>{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        <div className="win-menu-trigger">
          <button
            type="button"
            className={`win-menu-btn ${openMenu === 'layout' ? 'open' : ''}`}
            onClick={() => setOpenMenu(openMenu === 'layout' ? null : 'layout')}
            onMouseEnter={() => openMenu && setOpenMenu('layout')}
          >
            <u>L</u>ayout
          </button>
          {openMenu === 'layout' && (
            <div className="win-menu-popup" style={{ minWidth: 255 }}>
              <button
                type="button"
                className="win-menu-item"
                onClick={() => {
                  setOpenMenu(null);
                  handleAutoPackUniform();
                }}
              >
                <span>Auto-Pack Tight (Max Equal Size)</span>
              </button>
              <button
                type="button"
                className="win-menu-item"
                onClick={() => {
                  setOpenMenu(null);
                  handleAutoPackProportional();
                }}
              >
                <span>Auto-Pack Tight (Keep Size Ratios)</span>
              </button>
              {selectedGauge && (
                <>
                  <div className="win-menu-sep" />
                  <button
                    type="button"
                    className="win-menu-item"
                    onClick={() => {
                      setOpenMenu(null);
                      handleDuplicateGauge(selectedGauge.id);
                    }}
                  >
                    <span>Duplicate Selected Instrument</span>
                  </button>
                  <button
                    type="button"
                    className="win-menu-item"
                    onClick={() => {
                      setOpenMenu(null);
                      handleDeleteGauge(selectedGauge.id);
                    }}
                  >
                    <span>Delete Selected Instrument</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="win-menu-trigger">
          <button
            type="button"
            className={`win-menu-btn ${openMenu === 'view' ? 'open' : ''}`}
            onClick={() => setOpenMenu(openMenu === 'view' ? null : 'view')}
            onMouseEnter={() => openMenu && setOpenMenu('view')}
          >
            <u>V</u>iew
          </button>
          {openMenu === 'view' && (
            <div className="win-menu-popup">
              <button
                type="button"
                className="win-menu-item"
                onClick={() => {
                  setTheme('light');
                  setOpenMenu(null);
                }}
              >
                {theme === 'light' && <span className="win-menu-check">✓</span>}
                <span>Windows 2000 Standard (Light)</span>
              </button>
              <button
                type="button"
                className="win-menu-item"
                onClick={() => {
                  setTheme('dark');
                  setOpenMenu(null);
                }}
              >
                {theme === 'dark' && <span className="win-menu-check">✓</span>}
                <span>Windows 2000 Dark Mode</span>
              </button>
              <div className="win-menu-sep" />
              <button
                type="button"
                className="win-menu-item"
                onClick={() => {
                  updateSheet({ showGrid: !sheet.showGrid });
                  setOpenMenu(null);
                }}
              >
                {sheet.showGrid && <span className="win-menu-check">✓</span>}
                <span>Show Pixel Alignment Grid</span>
              </button>
              <button
                type="button"
                className="win-menu-item"
                onClick={() => {
                  updateSheet({ snapToGrid: !sheet.snapToGrid });
                  setOpenMenu(null);
                }}
              >
                {sheet.snapToGrid && <span className="win-menu-check">✓</span>}
                <span>Snap to Grid</span>
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* ==================== Win2000 Rebar Toolbar ==================== */}
      <div className="win-toolbar">
        <div className="win-toolbar-group">
          <div className="win-toolbar-grip" />
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setShowNewSheetModal(true)}
            title="Start a new sheet from Standard 6-Pack, Twin Engine, Hydraulics/Cabin, or Blank presets"
          >
            Sheet Presets / New...
          </button>
          <div className="win-vsep" />
          <button type="button" className="tbtn" onClick={handleOpenProject}>
            Open...
          </button>
          <button type="button" className="tbtn" onClick={handleSaveProject}>
            Save...
          </button>
          <div className="win-vsep" />
          <button type="button" className="tbtn" onClick={handleQuickExportPng}>
            Save PNG...
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setShowExportModal(true)}
          >
            Export Layers...
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              file.text().then(loadProjectJsonString);
              e.target.value = '';
            }}
          />
        </div>

        <div className="win-toolbar-group">
          <span style={{ marginRight: 4, fontWeight: 600 }}>Color Scheme:</span>
          <button
            type="button"
            className={`btn btn-sm ${theme === 'light' ? 'btn-active' : ''}`}
            onClick={() => setTheme('light')}
          >
            Win2000 Light
          </button>
          <button
            type="button"
            className={`btn btn-sm ${theme === 'dark' ? 'btn-active' : ''}`}
            onClick={() => setTheme('dark')}
          >
            Win2000 Dark
          </button>
        </div>
      </div>

      {/* ==================== Main 3-Column Win32 Workspace ==================== */}
      <div className="workspace-grid">
        {/* Left Toolbox: Categorized Instrument Tree + Active Sheet ListBox */}
        <aside className="left-sidebar">
          <div className="win-titlebar">
            <span>Instrument Catalog &amp; Sheet</span>
          </div>

          <fieldset className="win-groupbox">
            <legend>Insert Instrument</legend>

            <div className="field-stack" style={{ padding: 0 }}>
              <span className="field-label">Category Filter:</span>
              <select
                className="select"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as GaugeCategoryId | 'all')
                }
              >
                <option value="all">
                  All Categories ({PRESET_CATALOG.length} Gauges)
                </option>
                {PRESET_CATEGORIES.map((cat) => {
                  const count = PRESET_CATALOG.filter(
                    (p) => p.category === cat.id
                  ).length;
                  return (
                    <option key={cat.id} value={cat.id}>
                      {cat.shortLabel} ({count})
                    </option>
                  );
                })}
              </select>
            </div>

            <input
              type="text"
              className="input"
              placeholder="Search (e.g. fuel, cabin, oil, horizon)..."
              value={presetSearch}
              onChange={(e) => setPresetSearch(e.target.value)}
            />

            {/* Win2000 Collapsible Category TreeView */}
            <div className="preset-tree-box">
              {groupedPresets.map(({ category, items }) => {
                const isExpanded =
                  categoryFilter !== 'all' ||
                  presetSearch.trim().length > 0 ||
                  expandedCategories[category.id];
                return (
                  <div key={category.id}>
                    <button
                      type="button"
                      className="tree-cat-header"
                      onClick={() => toggleCategoryExpand(category.id)}
                    >
                      <span className="tree-cat-sign">
                        {isExpanded ? '-' : '+'}
                      </span>
                      <span>
                        {category.shortLabel} ({items.length})
                      </span>
                    </button>

                    {isExpanded &&
                      items.map((item) => {
                        const isHi = highlightedPreset === item.type;
                        return (
                          <div
                            key={item.type}
                            className={`tree-preset-row ${
                              isHi ? 'active' : ''
                            }`}
                            onClick={() => setHighlightedPreset(item.type)}
                            onDoubleClick={() => handleAddPreset(item.type)}
                            title={`${item.label}\nDouble-click to insert onto sheet`}
                          >
                            <span
                              style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {item.shortLabel}
                            </span>
                            <button
                              type="button"
                              className="mini-icon-btn"
                              style={{ width: 34, fontSize: 10.5 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddPreset(item.type);
                              }}
                              title={`Insert ${item.label}`}
                            >
                              +Add
                            </button>
                          </div>
                        );
                      })}
                  </div>
                );
              })}
            </div>

            {/* Selected Catalog Item Info & Primary Insert Button */}
            <div
              className="sub-item-box"
              style={{ padding: '5px 6px', gap: 3 }}
            >
              <div style={{ fontWeight: 700, fontSize: 11.5 }}>
                {highlightedMeta.label}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--win-text-muted)',
                  lineHeight: 1.25,
                }}
              >
                {highlightedMeta.description}
              </div>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                style={{ marginTop: 2, width: '100%' }}
                onClick={() => handleAddPreset(highlightedMeta.type)}
              >
                + Insert "{highlightedMeta.shortLabel}" onto Sheet
              </button>
            </div>
          </fieldset>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '2px 2px 0',
            }}
          >
            <strong
              style={{ color: 'var(--win-section-title)', fontSize: 12.5 }}
            >
              Sheet Instruments ({gauges.length})
            </strong>
            {selectedGauge && (
              <div style={{ display: 'flex', gap: 2 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => handleDuplicateGauge(selectedGauge.id)}
                >
                  Dup
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => handleDeleteGauge(selectedGauge.id)}
                >
                  Del
                </button>
              </div>
            )}
          </div>

          <div className="layer-listbox">
            {gauges.map((g) => {
              const isSelected = g.id === selectedGaugeId;
              return (
                <div
                  key={g.id}
                  className={`layer-row ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedGaugeId(g.id)}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      minWidth: 0,
                      flex: 1,
                    }}
                  >
                    <span
                      className="layer-row-title"
                      style={{ opacity: g.visible ? 1 : 0.5 }}
                    >
                      {g.name}
                    </span>
                    <span className="layer-row-meta">
                      X:{g.x} Y:{g.y} D:{g.size}px
                    </span>
                  </div>

                  <div
                    style={{ display: 'flex', gap: 2 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="mini-icon-btn"
                      title={g.visible ? 'Visible (Click to Hide)' : 'Hidden'}
                      onClick={() =>
                        setGauges((prev) =>
                          prev.map((item) =>
                            item.id === g.id
                              ? { ...item, visible: !item.visible }
                              : item
                          )
                        )
                      }
                    >
                      {g.visible ? 'V' : '-'}
                    </button>
                    <button
                      type="button"
                      className="mini-icon-btn"
                      title={g.locked ? 'Locked' : 'Unlocked'}
                      onClick={() =>
                        setGauges((prev) =>
                          prev.map((item) =>
                            item.id === g.id
                              ? { ...item, locked: !item.locked }
                              : item
                          )
                        )
                      }
                    >
                      {g.locked ? 'L' : 'U'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Center MDI Sheet Canvas + Child Gauge Preview Window */}
        <main className="center-area">
          <TextureSheetCanvas
            sheet={sheet}
            gauges={gauges}
            selectedGaugeId={selectedGaugeId}
            packGapPx={packGapPx}
            onChangePackGap={setPackGapPx}
            onSelectGauge={setSelectedGaugeId}
            onMoveOrResizeGauge={(id, x, y, size) =>
              setGauges((prev) =>
                prev.map((g) => (g.id === id ? { ...g, x, y, size } : g))
              )
            }
            onUpdateSheet={updateSheet}
            onAutoPackUniform={handleAutoPackUniform}
            onAutoPackProportional={handleAutoPackProportional}
          />

          <LivePreviewPanel
            gauge={selectedGauge}
            theme={theme}
            onUpdateNeedleValue={(val) =>
              updateSelectedGauge((g) => ({
                ...g,
                needle: { ...g.needle, testValue: val },
              }))
            }
            onUpdateSubDialNeedleValue={(subId, val) =>
              updateSelectedGauge((g) => ({
                ...g,
                subDials: (g.subDials ?? []).map((s) =>
                  s.id === subId
                    ? { ...s, needle: { ...s.needle, testValue: val } }
                    : s
                ),
              }))
            }
            onUpdateNeedleMode={(mode) =>
              updateSelectedGauge((g) => ({
                ...g,
                needle: { ...g.needle, renderMode: mode },
              }))
            }
          />
        </main>

        {/* Right Win32 Property Sheet Inspector */}
        <GaugeInspector
          sheet={sheet}
          gauge={selectedGauge}
          systemFonts={systemFonts}
          onUpdateSheet={updateSheet}
          onUpdateGauge={updateSelectedGauge}
        />
      </div>

      {/* ==================== Win2000 Sunken Multi-Pane Status Bar ==================== */}
      <footer className="win-statusbar">
        <div className="win-status-pane">{statusText}</div>
        <div className="win-status-pane">
          Sheet: {sheet.width} x {sheet.height} px (
          {sheet.transparentBackground ? 'RGBA' : 'RGB'})
        </div>
        <div className="win-status-pane">
          {selectedGauge
            ? `${selectedGauge.name} [${selectedGauge.x},${selectedGauge.y} ${selectedGauge.size}px]`
            : 'No Selection'}
        </div>
        <div className="win-status-pane">
          System Fonts: {systemFonts.length}
        </div>
        <div className="win-status-pane">
          NT 5.0 ({theme === 'light' ? 'Classic' : 'Dark'})
        </div>
      </footer>

      {showExportModal && (
        <ExportModal
          sheet={sheet}
          gauges={gauges}
          onClose={() => setShowExportModal(false)}
          onNotify={notify}
        />
      )}

      {showNewSheetModal && (
        <NewSheetModal
          onApplyTemplate={handleApplySheetTemplate}
          onClose={() => setShowNewSheetModal(false)}
        />
      )}
    </div>
  );
};
