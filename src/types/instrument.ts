export type GaugeCategoryId =
  | 'user_saved'
  | 'primary_flight'
  | 'twin_multi_engine'
  | 'engine_systems'
  | 'utility_hydraulic'
  | 'optional_model'
  | 'custom_templates';

export type GaugePresetType =
  // Primary Flight Instruments
  | 'asi'
  | 'asi_c402'
  | 'altimeter'
  | 'vsi'
  | 'vsi_3000'
  | 'turn_coordinator'
  | 'attitude'
  | 'attitude_ball'
  | 'attitude_fd'
  | 'attitude_vintage'
  | 'heading'
  // Twin / Multi-Engine Combined Gauges (Cessna 402 Style)
  | 'c402_dual_egt'
  | 'c402_tri_oil_cht'
  | 'c402_dual_cht'
  | 'twin_manifold_press'
  | 'twin_rpm_dual'
  | 'twin_fuel_flow'
  | 'c402_dual_amps'
  | 'dual_fuel_qty'
  // Single Engine and System Gauges
  | 'rpm'
  | 'prop_rpm'
  | 'oil_press'
  | 'oil_temp'
  | 'fuel_press'
  | 'fuel_qty_half'
  | 'cowl_flap'
  | 'fire_ext_press'
  // Other Useful / Hydraulic & Utility Gauges
  | 'hyd_press'
  | 'fluid_sight'
  | 'cabin_press_warn'
  | 'cabin_heat'
  // Optional or Model-Specific Gauges
  | 'cabin_temp'
  | 'ice_detector'
  | 'cabin_alt'
  // Custom / Blank
  | 'engine_arc'
  | 'custom'
  | 'custom_sub';

export type SpecialOverlayType =
  | 'none'
  | 'attitude_horizon'
  | 'turn_coordinator'
  | 'dual_opposed'
  | 'vertical_sight'
  | 'annunciator_panel';

export type HorizonStyleType =
  | 'football_mask'
  | 'gyro_ball'
  | 'flight_director'
  | 'vintage_black'
  | 'uv_pitch_map';

export type HorizonSymbolType =
  | 'gull_wing'
  | 'delta_wedge'
  | 'v_bar_director';

export type CenterMaskType =
  | 'none'
  | 'tri_bridge'
  | 'dual_side_caps';

export type RenderPassMode = 'albedo' | 'emission' | 'uv_guide';

export interface GaugeArc {
  id: string;
  label: string;
  enabled: boolean;
  startValue: number;
  endValue: number;
  radiusPct: number;
  thicknessPct: number;
  color: string;
  opacity: number;
  isRadialLine: boolean;
  radialLengthPct: number;
}

export interface TickTierConfig {
  enabled: boolean;
  step: number;
  startAtValue: number | null;
  endAtValue: number | null;
  radiusOuterPct: number;
  lengthPct: number;
  widthPct: number;
  color: string;
  shape: 'butt' | 'round' | 'pointed';
  emissive: boolean;
  emissiveColor: string;
}

export interface ScaleNumbersConfig {
  enabled: boolean;
  step: number;
  startAtValue: number | null;
  endAtValue: number | null;
  displayMultiplier: number;
  decimals: number;
  radiusPct: number;
  orientation: 'upright' | 'radial_in' | 'radial_out';
  fontFamily: string;
  fontSizePct: number;
  fontWeight: '400' | '500' | '600' | '700' | '800' | '900';
  italic: boolean;
  color: string;
  emissive: boolean;
  emissiveColor: string;
  customOverrides: string;
}

export interface GaugeCutout {
  id: string;
  label: string;
  enabled: boolean;
  type: 'rect_window' | 'crosshatch_box';
  xPct: number;
  yPct: number;
  widthPct: number;
  heightPct: number;
  cornerRadiusPct: number;
  punchAlpha: boolean;
  fillColor: string;
  borderColor: string;
  borderWidthPct: number;
}

export interface ManualTextItem {
  id: string;
  text: string;
  enabled: boolean;
  xPct: number;
  yPct: number;
  curved: boolean;
  curveRadiusPct: number;
  curveCenterAngleDeg: number;
  curveInvert: boolean;
  rotationDeg: number;
  fontFamily: string;
  fontSizePct: number;
  fontWeight: '300' | '400' | '500' | '600' | '700' | '800' | '900';
  italic: boolean;
  letterSpacingPct: number;
  color: string;
  opacity: number;
  emissive: boolean;
  emissiveColor: string;
}

export type NeedleRenderMode = 'off' | 'preview_only' | 'bake_on_sheet';

export type NeedleStyle =
  | 'aviation_pointer'
  | 'altimeter_hundreds'
  | 'sword'
  | 'slim_baton';

export interface GaugeNeedleConfig {
  renderMode: NeedleRenderMode;
  includeInNeedleSheet: boolean;
  style: NeedleStyle;
  testValue: number;
  dualConcentric?: boolean; // True for L / R dual concentric needles in 1 center pivot (Dual MP, Dual RPM)
  secondTestValue?: number;
  secondTipColor?: string;
  lengthPct: number;
  tailLengthPct: number;
  widthPct: number;
  bodyColor: string;
  baseColor: string;
  tipColor: string;
  centerCapRadiusPct: number;
  centerCapColor: string;
  dropShadow: boolean;
  emissive: boolean;
  emissiveColor: string;
}

/**
 * Independent Sub-Dial inside a multi-scale circular gauge:
 * - Offset pivots on far left / far right create inward-curving back-to-back `)(` scales (C402 Dual EGT / CHT / Fuel).
 * - Offset pivots at Top + Bottom-Left + Bottom-Right create 3-in-1 cluster gauges (C402 Oil PSI + CYL °F + Oil Temp).
 */
export interface SubDialConfig {
  id: string;
  name: string;
  enabled: boolean;
  pivotXPct: number; // -100..+100 (% of main gauge radius from center)
  pivotYPct: number; // -100..+100 (% of main gauge radius from center)
  radiusPct: number; // Sub-dial radius as % of main gauge radius (e.g. 62%)
  circleHeightPct?: number; // Vertical height stretch % of sub-dial circle (default 100%)
  gradRingEnabled: boolean;
  gradRingRadiusPct: number;
  gradRingWidthPct: number;
  gradRingColor: string;
  gradRingEmissive: boolean;
  tickDirection: 'inward' | 'outward'; // 'inward' points toward sub-pivot; 'outward' points away from sub-pivot
  scale: GaugeScaleConfig;
  arcs: GaugeArc[];
  ticks: {
    major: TickTierConfig;
    medium: TickTierConfig;
  };
  numbers: ScaleNumbersConfig;
  needle: {
    enabled: boolean;
    testValue: number;
    lengthPct: number;
    tailLengthPct: number;
    widthPct: number;
    bodyColor: string;
    tipColor: string;
    capRadiusPct: number;
    capColor: string;
  };
}

export interface GaugeFaceConfig {
  shape: 'circle' | 'rounded_rect';
  cornerRadiusPct: number;
  backgroundColor: string;
  transparentFace: boolean;
  innerVignette: boolean;
  outerRingEnabled: boolean;
  outerRingColor: string;
  outerRingWidthPct: number;
  gradRingEnabled: boolean;
  gradRingRadiusPct: number;
  gradRingWidthPct: number;
  gradRingColor: string;
  centerPivotGuide: 'none' | 'dot' | 'crosshair';
  centerPivotColor: string;
  overlayType?: SpecialOverlayType;
  overlayPrimaryColor?: string;
  overlaySecondaryColor?: string;
  horizonStyle?: HorizonStyleType;
  horizonGroundLines?: boolean;
  horizonAircraftSymbol?: HorizonSymbolType;
  horizonPunchFootballAlpha?: boolean;
  hidePrimaryScale?: boolean; // True when gauge is driven purely by subDials (e.g. C402 Dual EGT or 3-in-1 Cluster)
  centerMask?: CenterMaskType; // Optional raised central mask plate over multi-dial needle hubs
  centerMaskColor?: string;
}

export interface GaugeScaleConfig {
  minValue: number;
  maxValue: number;
  startAngleDeg: number; // 0 = 12 o'clock, 90 = 3 o'clock
  sweepAngleDeg: number; // Positive = clockwise, Negative = counter-clockwise
  mirrorSymmetric: boolean;
  scaleRadiusPct?: number; // Overall scale circle radius % relative to dial face (default 100)
  circleHeightPct?: number; // Vertical height stretch % of the arc circle (default 100)
  offsetXPct?: number; // Horizontal shift of scale pivot % (default 0)
  offsetYPct?: number; // Vertical shift of scale pivot % (default 0, e.g. +24 for half-circle dome)
}

export interface GaugeItem {
  id: string;
  name: string;
  presetType: GaugePresetType;
  x: number;
  y: number;
  size: number;
  visible: boolean;
  locked: boolean;
  face: GaugeFaceConfig;
  scale: GaugeScaleConfig;
  arcs: GaugeArc[];
  ticks: {
    major: TickTierConfig;
    medium: TickTierConfig;
    minor: TickTierConfig;
  };
  numbers: ScaleNumbersConfig;
  subDials?: SubDialConfig[];
  cutouts: GaugeCutout[];
  texts: ManualTextItem[];
  needle: GaugeNeedleConfig;
}

export interface SheetTextItem {
  id: string;
  text: string;
  enabled: boolean;
  x: number;
  y: number;
  rotationDeg: number;
  fontFamily: string;
  fontSizePx: number;
  fontWeight: '300' | '400' | '500' | '600' | '700' | '800' | '900';
  italic: boolean;
  letterSpacingPx: number;
  color: string;
  backgroundColor: string;
  backgroundPaddingPx: number;
  showBackground: boolean;
  borderColor: string;
  borderWidthPx: number;
  opacity: number;
  emissive: boolean;
  emissiveColor: string;
}

export interface TextureSheetConfig {
  projectName: string;
  width: number;
  height: number;
  backgroundColor: string;
  transparentBackground: boolean;
  showGrid: boolean;
  gridSize: number;
  snapToGrid: boolean;
  showUvOverlay: boolean;
  sheetTexts: SheetTextItem[];
}

export interface ProjectFile {
  version: string;
  sheet: TextureSheetConfig;
  gauges: GaugeItem[];
}

export interface UserGaugePreset {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  createdAt: string;
  gaugeTemplate: GaugeItem;
}

export interface UserSheetPreset {
  id: string;
  label: string;
  description: string;
  createdAt: string;
  sheet: TextureSheetConfig;
  gauges: GaugeItem[];
}

export interface UserPresetsStore {
  gaugePresets: UserGaugePreset[];
  sheetPresets: UserSheetPreset[];
}

export interface ElectronMldxApi {
  getSystemFonts: () => Promise<string[]>;
  savePng: (payload: {
    defaultName: string;
    dataUrl: string;
  }) => Promise<{ canceled: boolean; filePath?: string }>;
  exportBundle: (payload: {
    baseName: string;
    files: Array<{ suffix: string; ext: 'png' | 'json'; content: string }>;
  }) => Promise<{ canceled: boolean; directory?: string; files?: string[] }>;
  saveProject: (payload: {
    defaultName: string;
    json: string;
  }) => Promise<{ canceled: boolean; filePath?: string }>;
  openProject: () => Promise<{
    canceled: boolean;
    filePath?: string;
    json?: string;
  }>;
  loadUserPresets?: () => Promise<UserPresetsStore>;
  saveUserPresets?: (
    data: UserPresetsStore
  ) => Promise<{ ok: boolean; filePath?: string }>;
  platform: string;
}

declare global {
  interface Window {
    mldxApi?: ElectronMldxApi;
    queryLocalFonts?: () => Promise<Array<{ family: string; fullName: string }>>;
  }
}
