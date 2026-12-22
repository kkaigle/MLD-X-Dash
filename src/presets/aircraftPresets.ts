import {
  GaugeCategoryId,
  GaugeItem,
  GaugePresetType,
  SubDialConfig,
  TextureSheetConfig,
} from '../types/instrument';
import {
  autoPackProportionalTight,
  autoPackUniformTight,
} from '../utils/autoPacker';

let idCounter = 1;
export function uid(prefix = 'id'): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter}`;
}

export interface PresetCategoryMeta {
  id: GaugeCategoryId;
  label: string;
  shortLabel: string;
}

export interface PresetCatalogEntry {
  type: GaugePresetType;
  category: GaugeCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export const PRESET_CATEGORIES: PresetCategoryMeta[] = [
  {
    id: 'primary_flight',
    label: 'Primary Flight Instruments',
    shortLabel: 'Primary Flight',
  },
  {
    id: 'twin_multi_engine',
    label: 'Twin & Combined Multi-Gauges (C402)',
    shortLabel: 'Twin / Multi (C402)',
  },
  {
    id: 'engine_systems',
    label: 'Single-Scale Engine & Prop Gauges',
    shortLabel: 'Engine & Prop',
  },
  {
    id: 'utility_hydraulic',
    label: 'Hydraulic, Fluid & Cabin Utility',
    shortLabel: 'Hydraulic & Utility',
  },
  {
    id: 'optional_model',
    label: 'Optional & Model-Specific (402 / Icing)',
    shortLabel: 'Optional / 402',
  },
  {
    id: 'custom_templates',
    label: 'Blank & Custom Templates',
    shortLabel: 'Custom / Blank',
  },
];

export const PRESET_CATALOG: PresetCatalogEntry[] = [
  // 1. Primary Flight Instruments
  {
    type: 'asi_c402',
    category: 'primary_flight',
    label: 'Airspeed — Cessna 402C Twin (40–260 KIAS + Blue Line)',
    shortLabel: 'Airspeed (C402 Twin)',
    description:
      'C402C POH: 40–260 KIAS, Vmca 80 red, Vso–Vfe 71–149 white, Vs1–Vno 80–205 green, Vyse 104 blue, Vne 235 red',
  },
  {
    type: 'asi',
    category: 'primary_flight',
    label: 'Airspeed — Single-Engine GA / C172 (40–200 KIAS)',
    shortLabel: 'Airspeed (Single GA)',
    description:
      'Single-engine GA 40–200 KIAS with Vso–Vfe 40–85 white, 48–129 green, 129–163 yellow, Vne 163 red',
  },
  {
    type: 'altimeter',
    category: 'primary_flight',
    label: 'Sensitive Altimeter',
    shortLabel: 'Altimeter',
    description:
      '0–9 x100 ft dial, Kollsman barometric pressure window & low-alt hatch',
  },
  {
    type: 'vsi_3000',
    category: 'primary_flight',
    label: 'Vertical Speed — Twin / C402 (±3000 fpm)',
    shortLabel: 'VSI (±3000 Twin)',
    description:
      'Cabin-class twin symmetric ±3000 ft/min rate of climb and descent indicator',
  },
  {
    type: 'vsi',
    category: 'primary_flight',
    label: 'Vertical Speed — Standard GA (±2000 fpm)',
    shortLabel: 'VSI (±2000 GA)',
    description: 'Symmetric ±2000 ft/min rate of climb and descent indicator',
  },
  {
    type: 'turn_coordinator',
    category: 'primary_flight',
    label: 'Turn Coordinator (Turn & Bank)',
    shortLabel: 'Turn Coordinator',
    description:
      '2-min standard rate L/R turn marks, miniature airplane & slip/skid ball tube',
  },
  {
    type: 'attitude',
    category: 'primary_flight',
    label: 'Artificial Horizon — Football Mask (GA / Sigma-Tek)',
    shortLabel: 'Horizon (Football)',
    description:
      'Classic GA biconvex "football" roll-mask cutout over sliding pitch card (Sigma-Tek / RCA / Cessna)',
  },
  {
    type: 'attitude_ball',
    category: 'primary_flight',
    label: 'Artificial Horizon — 3D Gyro Sphere Ball (Sperry / Bendix)',
    shortLabel: 'Horizon (3D Ball)',
    description:
      'Full 3D shaded spherical gyro ball with curved latitude pitch lines and outer roll collar',
  },
  {
    type: 'attitude_fd',
    category: 'primary_flight',
    label: 'Artificial Horizon — Flight Director V-Bar (KI-256 / C402)',
    shortLabel: 'Horizon (Flight Dir)',
    description:
      'Autopilot Flight Command Indicator with runway ground grid, glideslope scale & V-Bar cues',
  },
  {
    type: 'attitude_vintage',
    category: 'primary_flight',
    label: 'Artificial Horizon — Vintage All-Black (Sperry AN-5736)',
    shortLabel: 'Horizon (Vintage)',
    description:
      'Classic matte-black gyro horizon with thick luminous white bar and gull-wing symbol',
  },
  {
    type: 'heading',
    category: 'primary_flight',
    label: 'Magnetic Compass / Heading Card',
    shortLabel: 'Magnetic Compass',
    description:
      '360° heading reference card with N/E/S/W & radial degree markings',
  },

  // 2. Twin & Combined Multi-Gauges (Cessna 402 Style)
  {
    type: 'c402_dual_egt',
    category: 'twin_multi_engine',
    label: 'C402 Dual EGT — Inward Arcs )( (L & R)',
    shortLabel: 'C402 Dual EGT )(',
    description:
      'Left & Right engine EGT in one gauge with inward-curving back-to-back )( scales',
  },
  {
    type: 'c402_tri_oil_cht',
    category: 'twin_multi_engine',
    label: 'C402 3-in-1 Cluster (Oil PSI / CYL °F / Oil Temp)',
    shortLabel: 'C402 3-in-1 Oil/CHT',
    description:
      '3 gauges in 1 circle: Oil PSI at top, Cylinder °F bottom-left, and Oil Temp bottom-right',
  },
  {
    type: 'c402_dual_cht',
    category: 'twin_multi_engine',
    label: 'C402 Dual CHT / TIT — Inward Arcs )( (L & R)',
    shortLabel: 'C402 Dual CHT )(',
    description:
      'Left & Right engine Cylinder/Turbine Temp with inward-curving )( green & red arcs',
  },
  {
    type: 'c402_dual_amps',
    category: 'twin_multi_engine',
    label: 'C402 Dual Alternator Amps — Inward )( (L & R)',
    shortLabel: 'C402 Dual Amps )(',
    description:
      'Left & Right alternator loadmeters arching inward )( toward center of dial',
  },
  {
    type: 'twin_manifold_press',
    category: 'twin_multi_engine',
    label: 'C402 Dual Manifold Pressure (10–45 inHg L & R)',
    shortLabel: 'C402 Dual MP (L/R)',
    description:
      'TSIO-520-VB POH: 10–45 inHg, 15.0–29.6 green arc, 39.0 inHg max takeoff redline, L/R pointers',
  },
  {
    type: 'twin_rpm_dual',
    category: 'twin_multi_engine',
    label: 'C402 Dual Tachometer RPM (L & R in 1 Dial)',
    shortLabel: 'C402 Dual RPM (L/R)',
    description:
      'TSIO-520-VB POH: 2100–2450 green, 2600–2700 yellow takeoff/OEI, 2700 redline, L/R needles',
  },
  {
    type: 'twin_fuel_flow',
    category: 'twin_multi_engine',
    label: 'C402 Dual Fuel Flow (0–240 PPH L & R)',
    shortLabel: 'C402 Fuel Flow (PPH)',
    description:
      'TSIO-520-VB POH: 0–240 LBS/HR opposed L/R scales, 27–210 PPH green operating arc & redlines',
  },
  {
    type: 'dual_fuel_qty',
    category: 'twin_multi_engine',
    label: 'C402 Dual Fuel Quantity — Inward Half-Circles )( (L/R)',
    shortLabel: 'C402 Fuel Qty )(',
    description:
      'Inward-facing )( almost-half-circle Left & Right tank fuel quantity scales (0–103 U.S. Gal)',
  },

  // 3. Single-Scale Engine and System Gauges
  {
    type: 'rpm',
    category: 'engine_systems',
    label: 'Engine Tachometer (Single RPM)',
    shortLabel: 'Tachometer (RPM)',
    description:
      '0–35 x100 Engine RPM with green operating arc, redline & Hobbs window',
  },
  {
    type: 'prop_rpm',
    category: 'engine_systems',
    label: 'Propeller RPM (Constant-Speed)',
    shortLabel: 'Propeller RPM',
    description: '0–30 x100 constant-speed propeller governed RPM dial',
  },
  {
    type: 'oil_press',
    category: 'engine_systems',
    label: 'Oil Pressure Gauge',
    shortLabel: 'Oil Pressure',
    description:
      '0–100 PSI engine oil pressure with low/high redlines & green normal arc',
  },
  {
    type: 'oil_temp',
    category: 'engine_systems',
    label: 'Oil Temperature Gauge',
    shortLabel: 'Oil Temperature',
    description:
      '75–250 °F engine oil temperature sub-gauge with green & red limits',
  },
  {
    type: 'fuel_press',
    category: 'engine_systems',
    label: 'Fuel Pressure Gauge',
    shortLabel: 'Fuel Pressure',
    description:
      '0–25 PSI engine fuel pressure dial with min/max red radial limits',
  },
  {
    type: 'fuel_qty_half',
    category: 'engine_systems',
    label: 'Fuel Level Indicator (Half-Circle Arc Style)',
    shortLabel: 'Fuel Level (1/2 Cir)',
    description:
      '166° almost-half-circle fuel quantity gauge (E – 1/4 – 1/2 – 3/4 – F) with adjustable arc & height',
  },
  {
    type: 'cowl_flap',
    category: 'engine_systems',
    label: 'Cowl Flap Position Indicator',
    shortLabel: 'Cowl Flap Pos',
    description:
      'Engine cowl flap position scale (CLOSED, 1/4, 1/2, 3/4, OPEN)',
  },
  {
    type: 'fire_ext_press',
    category: 'engine_systems',
    label: 'Fire Extinguisher Agent Pressure',
    shortLabel: 'Fire Ext Pressure',
    description:
      '0–1000 PSI fire suppression bottle charge pressure indicator',
  },

  // 4. Hydraulic, Fluid & Cabin Utility
  {
    type: 'hyd_press',
    category: 'utility_hydraulic',
    label: 'Hydraulic System Pressure',
    shortLabel: 'Hydraulic Press',
    description:
      '0–2500 PSI landing gear / flap hydraulic pack pressure gauge',
  },
  {
    type: 'fluid_sight',
    category: 'utility_hydraulic',
    label: 'Hydraulic Fluid Sight Gauge',
    shortLabel: 'Fluid Sight Tube',
    description:
      'Linear vertical hydraulic reservoir fluid level sight glass gauge',
  },
  {
    type: 'cabin_press_warn',
    category: 'utility_hydraulic',
    label: 'Cabin Pressure Warning Annunciator',
    shortLabel: 'Cabin Press Warn',
    description:
      'Illuminated red cockpit warning lens for cabin pressurization alert',
  },
  {
    type: 'cabin_heat',
    category: 'utility_hydraulic',
    label: 'Cabin Heat / Defrost Indicator',
    shortLabel: 'Cabin Heat / Def',
    description:
      'Cabin heater & windshield defrost output / valve position gauge',
  },

  // 5. Optional or Model-Specific Gauges
  {
    type: 'cabin_temp',
    category: 'optional_model',
    label: 'Cabin Temperature Gauge',
    shortLabel: 'Cabin Temp (°F)',
    description:
      '20–120 °F cabin air temperature indicator with green comfort zone',
  },
  {
    type: 'ice_detector',
    category: 'optional_model',
    label: 'Ice Detector / De-Ice Pressure',
    shortLabel: 'Ice / De-Ice Press',
    description:
      '0–30 PSI known-icing pneumatic boot / ice detector indicator',
  },
  {
    type: 'cabin_alt',
    category: 'optional_model',
    label: 'Cabin Altitude Indicator',
    shortLabel: 'Cabin Altitude',
    description:
      '0–25 x1000 ft cabin altitude gauge with 10,000 ft red warning arc',
  },

  // 6. Custom / Blank Templates
  {
    type: 'custom',
    category: 'custom_templates',
    label: 'Blank Circular Dial',
    shortLabel: 'Blank Circle',
    description:
      'Clean circular instrument face ready for custom scale or multi-dial setup',
  },
  {
    type: 'custom_sub',
    category: 'custom_templates',
    label: 'Blank Square Sub-Gauge',
    shortLabel: 'Blank Sub-Gauge',
    description: 'Compact 120° rounded-square sub-gauge template',
  },
];

export type SubDialSlotPreset =
  | 'left_inward'
  | 'right_inward'
  | 'top_center'
  | 'bottom_left'
  | 'bottom_right';

/**
 * Helper used both by C402 presets and the Inspector "+ Add Sub-Dial" quick slot buttons!
 */
export function createSubDialSlot(slot: SubDialSlotPreset): SubDialConfig {
  const baseFont = 'Bahnschrift';

  if (slot === 'left_inward') {
    return {
      id: uid('sub'),
      name: 'Left Inward Arc )',
      enabled: true,
      pivotXPct: -63,
      pivotYPct: 0,
      radiusPct: 60,
      gradRingEnabled: true,
      gradRingRadiusPct: 96,
      gradRingWidthPct: 2.8,
      gradRingColor: '#f3f5f7',
      gradRingEmissive: true,
      tickDirection: 'inward',
      scale: {
        minValue: 0.5,
        maxValue: 5.5,
        startAngleDeg: 142,
        sweepAngleDeg: -104,
        mirrorSymmetric: false,
      },
      arcs: [],
      ticks: {
        major: {
          enabled: true,
          step: 1,
          startAtValue: 1,
          endAtValue: 5,
          radiusOuterPct: 96,
          lengthPct: 16,
          widthPct: 2.8,
          color: '#f3f5f7',
          shape: 'butt',
          emissive: true,
          emissiveColor: '#ffe7ba',
        },
        medium: {
          enabled: true,
          step: 0.5,
          startAtValue: 0.5,
          endAtValue: 5.5,
          radiusOuterPct: 96,
          lengthPct: 9.5,
          widthPct: 1.8,
          color: '#e5e9f0',
          shape: 'butt',
          emissive: true,
          emissiveColor: '#ffe7ba',
        },
      },
      numbers: {
        enabled: true,
        step: 1,
        startAtValue: 1,
        endAtValue: 5,
        displayMultiplier: 1,
        decimals: 0,
        radiusPct: 65,
        orientation: 'upright',
        fontFamily: baseFont,
        fontSizePct: 16.5,
        fontWeight: '700',
        italic: false,
        color: '#f5f7fa',
        emissive: true,
        emissiveColor: '#ffe7ba',
        customOverrides: '',
      },
      needle: {
        enabled: true,
        testValue: 3.2,
        lengthPct: 92,
        tailLengthPct: 10,
        widthPct: 5.2,
        bodyColor: '#f8fafc',
        tipColor: '#f8fafc',
        capRadiusPct: 9,
        capColor: '#1b1f26',
      },
    };
  }

  if (slot === 'right_inward') {
    return {
      id: uid('sub'),
      name: 'Right Inward Arc (',
      enabled: true,
      pivotXPct: 63,
      pivotYPct: 0,
      radiusPct: 60,
      gradRingEnabled: true,
      gradRingRadiusPct: 96,
      gradRingWidthPct: 2.8,
      gradRingColor: '#f3f5f7',
      gradRingEmissive: true,
      tickDirection: 'inward',
      scale: {
        minValue: 0.5,
        maxValue: 5.5,
        startAngleDeg: 218,
        sweepAngleDeg: 104,
        mirrorSymmetric: false,
      },
      arcs: [],
      ticks: {
        major: {
          enabled: true,
          step: 1,
          startAtValue: 1,
          endAtValue: 5,
          radiusOuterPct: 96,
          lengthPct: 16,
          widthPct: 2.8,
          color: '#f3f5f7',
          shape: 'butt',
          emissive: true,
          emissiveColor: '#ffe7ba',
        },
        medium: {
          enabled: true,
          step: 0.5,
          startAtValue: 0.5,
          endAtValue: 5.5,
          radiusOuterPct: 96,
          lengthPct: 9.5,
          widthPct: 1.8,
          color: '#e5e9f0',
          shape: 'butt',
          emissive: true,
          emissiveColor: '#ffe7ba',
        },
      },
      numbers: {
        enabled: true,
        step: 1,
        startAtValue: 1,
        endAtValue: 5,
        displayMultiplier: 1,
        decimals: 0,
        radiusPct: 65,
        orientation: 'upright',
        fontFamily: baseFont,
        fontSizePct: 16.5,
        fontWeight: '700',
        italic: false,
        color: '#f5f7fa',
        emissive: true,
        emissiveColor: '#ffe7ba',
        customOverrides: '',
      },
      needle: {
        enabled: true,
        testValue: 3.1,
        lengthPct: 92,
        tailLengthPct: 10,
        widthPct: 5.2,
        bodyColor: '#f8fafc',
        tipColor: '#f8fafc',
        capRadiusPct: 9,
        capColor: '#1b1f26',
      },
    };
  }

  if (slot === 'top_center') {
    return {
      id: uid('sub'),
      name: 'Top Sub-Dial (Oil PSI)',
      enabled: true,
      pivotXPct: 0,
      pivotYPct: -19,
      radiusPct: 58,
      gradRingEnabled: false,
      gradRingRadiusPct: 93,
      gradRingWidthPct: 1.5,
      gradRingColor: '#f3f5f7',
      gradRingEmissive: false,
      tickDirection: 'inward',
      scale: {
        minValue: 0,
        maxValue: 100,
        startAngleDeg: 282,
        sweepAngleDeg: 156,
        mirrorSymmetric: false,
      },
      // Authentic C402C POH: 10 PSI min redline, 30–60 PSI green normal arc, 100 PSI max redline
      arcs: [
        {
          id: uid('arc'),
          label: 'Min Idle Redline (10 PSI)',
          enabled: true,
          startValue: 10,
          endValue: 10,
          radiusPct: 95,
          thicknessPct: 4.2,
          color: '#ef3b2d',
          opacity: 1,
          isRadialLine: true,
          radialLengthPct: 20,
        },
        {
          id: uid('arc'),
          label: 'Normal Operating Green (30–60 PSI)',
          enabled: true,
          startValue: 30,
          endValue: 60,
          radiusPct: 93,
          thicknessPct: 7.0,
          color: '#22a854',
          opacity: 1,
          isRadialLine: false,
          radialLengthPct: 16,
        },
        {
          id: uid('arc'),
          label: 'Max Allowable Redline (100 PSI)',
          enabled: true,
          startValue: 100,
          endValue: 100,
          radiusPct: 95,
          thicknessPct: 4.2,
          color: '#ef3b2d',
          opacity: 1,
          isRadialLine: true,
          radialLengthPct: 20,
        },
      ],
      ticks: {
        major: {
          enabled: true,
          step: 25,
          startAtValue: 0,
          endAtValue: 100,
          radiusOuterPct: 93,
          lengthPct: 17,
          widthPct: 3.0,
          color: '#f3f5f7',
          shape: 'butt',
          emissive: true,
          emissiveColor: '#ffe7ba',
        },
        medium: {
          enabled: true,
          step: 12.5,
          startAtValue: 0,
          endAtValue: 100,
          radiusOuterPct: 93,
          lengthPct: 10.5,
          widthPct: 1.9,
          color: '#e5e9f0',
          shape: 'butt',
          emissive: true,
          emissiveColor: '#ffe7ba',
        },
      },
      numbers: {
        enabled: true,
        step: 50,
        startAtValue: 0,
        endAtValue: 100,
        displayMultiplier: 1,
        decimals: 0,
        radiusPct: 62,
        orientation: 'upright',
        fontFamily: baseFont,
        fontSizePct: 14.5,
        fontWeight: '700',
        italic: false,
        color: '#f5f7fa',
        emissive: true,
        emissiveColor: '#ffe7ba',
        customOverrides: '',
      },
      needle: {
        enabled: true,
        testValue: 52,
        lengthPct: 86,
        tailLengthPct: 12,
        widthPct: 5.8,
        bodyColor: '#f8fafc',
        tipColor: '#f8fafc',
        capRadiusPct: 9,
        capColor: '#1b1f26',
      },
    };
  }

  if (slot === 'bottom_left') {
    return {
      id: uid('sub'),
      name: 'Bottom-Left Sub-Dial (CYL °F)',
      enabled: true,
      pivotXPct: -24,
      pivotYPct: 18,
      radiusPct: 58,
      gradRingEnabled: false,
      gradRingRadiusPct: 93,
      gradRingWidthPct: 1.5,
      gradRingColor: '#f3f5f7',
      gradRingEmissive: false,
      tickDirection: 'inward',
      scale: {
        minValue: 200,
        maxValue: 460,
        startAngleDeg: 194,
        sweepAngleDeg: 68,
        mirrorSymmetric: false,
      },
      // Authentic C402C POH: CHT 200–460 °F green arc, 460 °F redline
      arcs: [
        {
          id: uid('arc'),
          label: 'Normal CHT Green (200–460 °F)',
          enabled: true,
          startValue: 200,
          endValue: 460,
          radiusPct: 93,
          thicknessPct: 7.0,
          color: '#22a854',
          opacity: 1,
          isRadialLine: false,
          radialLengthPct: 16,
        },
        {
          id: uid('arc'),
          label: 'Max CHT Redline (460 °F)',
          enabled: true,
          startValue: 460,
          endValue: 460,
          radiusPct: 96,
          thicknessPct: 4.2,
          color: '#ef3b2d',
          opacity: 1,
          isRadialLine: true,
          radialLengthPct: 20,
        },
      ],
      ticks: {
        major: {
          enabled: true,
          step: 130,
          startAtValue: 200,
          endAtValue: 460,
          radiusOuterPct: 93,
          lengthPct: 16,
          widthPct: 2.8,
          color: '#f3f5f7',
          shape: 'butt',
          emissive: true,
          emissiveColor: '#ffe7ba',
        },
        medium: {
          enabled: true,
          step: 65,
          startAtValue: 200,
          endAtValue: 460,
          radiusOuterPct: 93,
          lengthPct: 10,
          widthPct: 1.8,
          color: '#e5e9f0',
          shape: 'butt',
          emissive: true,
          emissiveColor: '#ffe7ba',
        },
      },
      numbers: {
        enabled: true,
        step: 260,
        startAtValue: 200,
        endAtValue: 460,
        displayMultiplier: 1,
        decimals: 0,
        radiusPct: 64,
        orientation: 'upright',
        fontFamily: baseFont,
        fontSizePct: 12.0,
        fontWeight: '700',
        italic: false,
        color: '#f5f7fa',
        emissive: true,
        emissiveColor: '#ffe7ba',
        customOverrides: '',
      },
      needle: {
        enabled: true,
        testValue: 335,
        lengthPct: 86,
        tailLengthPct: 12,
        widthPct: 5.5,
        bodyColor: '#f8fafc',
        tipColor: '#f8fafc',
        capRadiusPct: 8,
        capColor: '#1b1f26',
      },
    };
  }

  // bottom_right
  return {
    id: uid('sub'),
    name: 'Bottom-Right Sub-Dial (Oil Temp)',
    enabled: true,
    pivotXPct: 24,
    pivotYPct: 18,
    radiusPct: 58,
    gradRingEnabled: false,
    gradRingRadiusPct: 93,
    gradRingWidthPct: 1.5,
    gradRingColor: '#f3f5f7',
    gradRingEmissive: false,
    tickDirection: 'inward',
    scale: {
      minValue: 75,
      maxValue: 250,
      startAngleDeg: 166,
      sweepAngleDeg: -68,
      mirrorSymmetric: false,
    },
    // Authentic C402C POH: Oil Temp 75–240 °F green arc, 240 °F redline
    arcs: [
      {
        id: uid('arc'),
        label: 'Normal Oil Temp Green (75–240 °F)',
        enabled: true,
        startValue: 75,
        endValue: 240,
        radiusPct: 93,
        thicknessPct: 7.0,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 16,
      },
      {
        id: uid('arc'),
        label: 'Max Oil Temp Redline (240 °F)',
        enabled: true,
        startValue: 240,
        endValue: 240,
        radiusPct: 96,
        thicknessPct: 4.2,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 20,
      },
    ],
    ticks: {
      major: {
        enabled: true,
        step: 175,
        startAtValue: 75,
        endAtValue: 250,
        radiusOuterPct: 93,
        lengthPct: 16,
        widthPct: 2.8,
        color: '#f3f5f7',
        shape: 'butt',
        emissive: true,
        emissiveColor: '#ffe7ba',
      },
      medium: {
        enabled: true,
        step: 43.75,
        startAtValue: 75,
        endAtValue: 250,
        radiusOuterPct: 93,
        lengthPct: 10,
        widthPct: 1.8,
        color: '#e5e9f0',
        shape: 'butt',
        emissive: true,
        emissiveColor: '#ffe7ba',
      },
    },
    numbers: {
      enabled: true,
      step: 175,
      startAtValue: 75,
      endAtValue: 250,
      displayMultiplier: 1,
      decimals: 0,
      radiusPct: 64,
      orientation: 'upright',
      fontFamily: baseFont,
      fontSizePct: 12.0,
      fontWeight: '700',
      italic: false,
      color: '#f5f7fa',
      emissive: true,
      emissiveColor: '#ffe7ba',
      customOverrides: '',
    },
    needle: {
      enabled: true,
      testValue: 180,
      lengthPct: 86,
      tailLengthPct: 12,
      widthPct: 5.5,
      bodyColor: '#f8fafc',
      tipColor: '#f8fafc',
      capRadiusPct: 8,
      capColor: '#1b1f26',
    },
  };
}

function makeBaseCircularGauge(
  presetType: GaugePresetType,
  name: string,
  x: number,
  y: number,
  size: number
): GaugeItem {
  const baseFont = 'Bahnschrift';
  return {
    id: uid('gauge'),
    name,
    presetType,
    x,
    y,
    size,
    visible: true,
    locked: false,
    face: {
      shape: 'circle',
      cornerRadiusPct: 18,
      backgroundColor: '#131519',
      transparentFace: false,
      innerVignette: true,
      outerRingEnabled: true,
      outerRingColor: '#262b33',
      outerRingWidthPct: 2.2,
      gradRingEnabled: false,
      gradRingRadiusPct: 90,
      gradRingWidthPct: 0.6,
      gradRingColor: '#e9edf2',
      centerPivotGuide: 'crosshair',
      centerPivotColor: '#4b5563',
      overlayType: 'none',
      overlayPrimaryColor: '#1e5b99',
      overlaySecondaryColor: '#5c3c24',
      hidePrimaryScale: false,
      centerMask: 'none',
      centerMaskColor: '#1a1d24',
    },
    scale: {
      minValue: 0,
      maxValue: 100,
      startAngleDeg: 225,
      sweepAngleDeg: 270,
      mirrorSymmetric: false,
    },
    arcs: [],
    ticks: {
      major: {
        enabled: true,
        step: 20,
        startAtValue: null,
        endAtValue: null,
        radiusOuterPct: 90,
        lengthPct: 15,
        widthPct: 2.4,
        color: '#f3f5f7',
        shape: 'butt',
        emissive: true,
        emissiveColor: '#ffe7ba',
      },
      medium: {
        enabled: true,
        step: 10,
        startAtValue: null,
        endAtValue: null,
        radiusOuterPct: 90,
        lengthPct: 10,
        widthPct: 1.5,
        color: '#e5e9f0',
        shape: 'butt',
        emissive: true,
        emissiveColor: '#ffe7ba',
      },
      minor: {
        enabled: true,
        step: 5,
        startAtValue: null,
        endAtValue: null,
        radiusOuterPct: 90,
        lengthPct: 6,
        widthPct: 0.9,
        color: '#cbd2dc',
        shape: 'butt',
        emissive: true,
        emissiveColor: '#ffe7ba',
      },
    },
    numbers: {
      enabled: true,
      step: 20,
      startAtValue: null,
      endAtValue: null,
      displayMultiplier: 1,
      decimals: 0,
      radiusPct: 61,
      orientation: 'upright',
      fontFamily: baseFont,
      fontSizePct: 13.5,
      fontWeight: '700',
      italic: false,
      color: '#f5f7fa',
      emissive: true,
      emissiveColor: '#ffe7ba',
      customOverrides: '',
    },
    subDials: [],
    cutouts: [],
    texts: [],
    needle: {
      renderMode: 'preview_only',
      includeInNeedleSheet: true,
      style: 'aviation_pointer',
      testValue: 50,
      dualConcentric: false,
      secondTestValue: 46,
      secondTipColor: '#38bdf8',
      lengthPct: 81,
      tailLengthPct: 20,
      widthPct: 5.2,
      bodyColor: '#f8fafc',
      baseColor: '#1f242c',
      tipColor: '#f8fafc',
      centerCapRadiusPct: 8.5,
      centerCapColor: '#1b1f26',
      dropShadow: true,
      emissive: true,
      emissiveColor: '#ffe7ba',
    },
  };
}

function addLabel(
  text: string,
  xPct: number,
  yPct: number,
  fontSizePct = 7.6,
  color = '#e5e9f0',
  emissive = true
) {
  return {
    id: uid('txt'),
    text,
    enabled: true,
    xPct,
    yPct,
    curved: false,
    curveRadiusPct: 38,
    curveCenterAngleDeg: 0,
    curveInvert: false,
    rotationDeg: 0,
    fontFamily: 'Bahnschrift',
    fontSizePct,
    fontWeight: '700' as const,
    italic: false,
    letterSpacingPct: 0.7,
    color,
    opacity: 1,
    emissive,
    emissiveColor: '#ffe7ba',
  };
}

export function createGaugeFromPreset(
  preset: GaugePresetType,
  x = 64,
  y = 64,
  size = 896
): GaugeItem {
  // ==================== 1. PRIMARY FLIGHT INSTRUMENTS ====================
  if (preset === 'asi_c402') {
    const g = makeBaseCircularGauge(
      'asi_c402',
      'C402C Airspeed (40–260 KIAS)',
      x,
      y,
      size
    );
    // Authentic Cessna 402C POH Section 2 Airspeed Markings (40–260 KIAS):
    // Vso–Vfe(45°): 71–149 White | Vs1–Vno: 80–205 Green | Vno–Vne: 205–235 Yellow
    // Vmca: 80 Red Radial | Vyse: 104 Blue Radial | Vfe(15°): 180 White Radial | Vne: 235 Red Radial
    g.scale = {
      minValue: 35,
      maxValue: 260,
      startAngleDeg: 18,
      sweepAngleDeg: 324,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'White Flap Arc Vso–Vfe 45° (71–149 KIAS)',
        enabled: true,
        startValue: 71,
        endValue: 149,
        radiusPct: 83.5,
        thicknessPct: 3.4,
        color: '#f4f6f8',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Green Normal Arc Vs1–Vno (80–205 KIAS)',
        enabled: true,
        startValue: 80,
        endValue: 205,
        radiusPct: 87.5,
        thicknessPct: 4.6,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Yellow Caution Arc Vno–Vne (205–235 KIAS)',
        enabled: true,
        startValue: 205,
        endValue: 235,
        radiusPct: 87.5,
        thicknessPct: 4.6,
        color: '#f2c230',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Red Radial Vmca Min Control (80 KIAS)',
        enabled: true,
        startValue: 80,
        endValue: 80,
        radiusPct: 92,
        thicknessPct: 2.8,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 18,
      },
      {
        id: uid('arc'),
        label: 'Blue Radial Vyse Single-Engine Climb (104 KIAS)',
        enabled: true,
        startValue: 104,
        endValue: 104,
        radiusPct: 92,
        thicknessPct: 2.8,
        color: '#2563eb',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 18,
      },
      {
        id: uid('arc'),
        label: 'White Index Flap 15° Approach (180 KIAS)',
        enabled: true,
        startValue: 180,
        endValue: 180,
        radiusPct: 91,
        thicknessPct: 1.8,
        color: '#f8fafc',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 13,
      },
      {
        id: uid('arc'),
        label: 'Red Radial Vne Never Exceed (235 KIAS)',
        enabled: true,
        startValue: 235,
        endValue: 235,
        radiusPct: 92,
        thicknessPct: 2.8,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 18,
      },
    ];
    g.ticks.major = {
      ...g.ticks.major,
      step: 20,
      startAtValue: 40,
      endAtValue: 260,
    };
    g.ticks.medium = {
      ...g.ticks.medium,
      step: 10,
      startAtValue: 40,
      endAtValue: 260,
    };
    g.ticks.minor = {
      ...g.ticks.minor,
      step: 5,
      startAtValue: 40,
      endAtValue: 260,
    };
    g.numbers = {
      ...g.numbers,
      step: 20,
      startAtValue: 40,
      endAtValue: 260,
      radiusPct: 59,
      fontSizePct: 12.2,
    };
    g.cutouts = [
      {
        id: uid('cut'),
        label: 'TAS Sub-Window',
        enabled: true,
        type: 'rect_window',
        xPct: 0,
        yPct: -36,
        widthPct: 26,
        heightPct: 11,
        cornerRadiusPct: 2,
        punchAlpha: false,
        fillColor: '#08090c',
        borderColor: '#94a3b8',
        borderWidthPct: 0.8,
      },
    ];
    g.texts = [
      addLabel('TRUE AIRSPEED', 0, -46.5, 4.1, '#94a3b8', false),
      addLabel('AIRSPEED', 0, -20, 7.8),
      addLabel('KNOTS', 0, 26, 7.2, '#cbd2dc'),
    ];
    g.needle.testValue = 175;
    return g;
  }

  if (preset === 'asi') {
    const g = makeBaseCircularGauge(
      'asi',
      'Airspeed Indicator (IAS/CAS/Mach)',
      x,
      y,
      size
    );
    g.scale = {
      minValue: 25,
      maxValue: 200,
      startAngleDeg: 18,
      sweepAngleDeg: 318,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'White Flap Arc (Vso–Vfe)',
        enabled: true,
        startValue: 40,
        endValue: 85,
        radiusPct: 83.5,
        thicknessPct: 3.4,
        color: '#f4f6f8',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Green Normal Arc (Vs1–Vno)',
        enabled: true,
        startValue: 48,
        endValue: 129,
        radiusPct: 87.5,
        thicknessPct: 4.5,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Yellow Caution Arc (Vno–Vne)',
        enabled: true,
        startValue: 129,
        endValue: 163,
        radiusPct: 87.5,
        thicknessPct: 4.5,
        color: '#f2c230',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Red Radial Line (Vne)',
        enabled: true,
        startValue: 163,
        endValue: 163,
        radiusPct: 92,
        thicknessPct: 2.8,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
    ];
    g.ticks.major = {
      ...g.ticks.major,
      step: 20,
      startAtValue: 40,
      endAtValue: 200,
    };
    g.ticks.medium = {
      ...g.ticks.medium,
      step: 10,
      startAtValue: 40,
      endAtValue: 200,
    };
    g.ticks.minor = {
      ...g.ticks.minor,
      step: 5,
      startAtValue: 40,
      endAtValue: 160,
    };
    g.numbers = {
      ...g.numbers,
      step: 20,
      startAtValue: 40,
      endAtValue: 200,
      radiusPct: 60,
    };
    g.cutouts = [
      {
        id: uid('cut'),
        label: 'TAS / Mach Sub-Window',
        enabled: true,
        type: 'rect_window',
        xPct: 0,
        yPct: -37,
        widthPct: 26,
        heightPct: 11,
        cornerRadiusPct: 2,
        punchAlpha: false,
        fillColor: '#08090c',
        borderColor: '#94a3b8',
        borderWidthPct: 0.8,
      },
    ];
    g.texts = [
      addLabel('TAS / MACH', 0, -47.5, 4.3, '#94a3b8', false),
      addLabel('AIRSPEED', 0, -21, 8.0),
      addLabel('KNOTS', 0, 26, 7.2, '#cbd2dc'),
    ];
    g.needle.testValue = 115;
    return g;
  }

  if (preset === 'altimeter') {
    const g = makeBaseCircularGauge(
      'altimeter',
      'Sensitive Altimeter',
      x,
      y,
      size
    );
    g.scale = {
      minValue: 0,
      maxValue: 10,
      startAngleDeg: 0,
      sweepAngleDeg: 360,
      mirrorSymmetric: false,
    };
    g.ticks.major = {
      ...g.ticks.major,
      step: 1,
      startAtValue: 0,
      endAtValue: 9.9,
      radiusOuterPct: 91,
    };
    g.ticks.medium = {
      ...g.ticks.medium,
      step: 0.5,
      startAtValue: 0,
      endAtValue: 9.9,
      radiusOuterPct: 91,
    };
    g.ticks.minor = {
      ...g.ticks.minor,
      step: 0.2,
      startAtValue: 0,
      endAtValue: 9.99,
      radiusOuterPct: 91,
    };
    g.numbers = {
      ...g.numbers,
      step: 1,
      startAtValue: 0,
      endAtValue: 9,
      radiusPct: 63,
      fontSizePct: 16.5,
    };
    g.cutouts = [
      {
        id: uid('cut'),
        label: 'Kollsman Baro Window (inHg)',
        enabled: true,
        type: 'rect_window',
        xPct: 40,
        yPct: 0,
        widthPct: 26,
        heightPct: 14,
        cornerRadiusPct: 2,
        punchAlpha: false,
        fillColor: '#08090b',
        borderColor: '#d0d7e2',
        borderWidthPct: 1.0,
      },
      {
        id: uid('cut'),
        label: 'Low Altitude Hatch Warning',
        enabled: true,
        type: 'crosshatch_box',
        xPct: 0,
        yPct: 33,
        widthPct: 28,
        heightPct: 12,
        cornerRadiusPct: 2,
        punchAlpha: false,
        fillColor: '#111317',
        borderColor: '#cbd2dc',
        borderWidthPct: 0.9,
      },
    ];
    g.texts = [
      addLabel('ALT', -22, 0, 10.0),
      addLabel('100 FEET', 0, -26, 6.5, '#cbd2dc'),
      addLabel('IN HG', 40, -11.5, 4.8, '#cbd2dc'),
      {
        ...addLabel('CALIBRATED TO 20,000 FEET', 0, 0, 4.4, '#9aa4b2', false),
        curved: true,
        curveRadiusPct: 44,
        curveCenterAngleDeg: 180,
        curveInvert: true,
      },
    ];
    g.needle.style = 'altimeter_hundreds';
    g.needle.testValue = 3.4;
    return g;
  }

  if (preset === 'vsi_3000') {
    const g = makeBaseCircularGauge(
      'vsi_3000',
      'Vertical Speed (±3000 fpm)',
      x,
      y,
      size
    );
    g.scale = {
      minValue: 0,
      maxValue: 30,
      startAngleDeg: 270,
      sweepAngleDeg: 172,
      mirrorSymmetric: true,
    };
    g.ticks.major = {
      ...g.ticks.major,
      step: 5,
      startAtValue: 0,
      endAtValue: 30,
    };
    g.ticks.medium = {
      ...g.ticks.medium,
      step: 1,
      startAtValue: 0,
      endAtValue: 10,
    };
    g.ticks.minor = {
      ...g.ticks.minor,
      step: 0.5,
      startAtValue: 0,
      endAtValue: 5,
    };
    g.numbers = {
      ...g.numbers,
      step: 5,
      startAtValue: 0,
      endAtValue: 30,
      fontSizePct: 13.0,
      customOverrides: '15=-, 25=-',
    };
    g.texts = [
      addLabel('VERTICAL SPEED', 8, -18, 7.2),
      addLabel('100 FT PER MIN', 8, 20, 5.8, '#cbd2dc'),
      addLabel('UP', -34, -22, 6.5),
      addLabel('DN', -34, 22, 6.5),
    ];
    g.needle.testValue = 8;
    return g;
  }

  if (preset === 'vsi') {
    const g = makeBaseCircularGauge('vsi', 'Vertical Speed (VSI)', x, y, size);
    g.scale = {
      minValue: 0,
      maxValue: 20,
      startAngleDeg: 270,
      sweepAngleDeg: 172,
      mirrorSymmetric: true,
    };
    g.ticks.major = {
      ...g.ticks.major,
      step: 5,
      startAtValue: 0,
      endAtValue: 20,
    };
    g.ticks.medium = {
      ...g.ticks.medium,
      step: 1,
      startAtValue: 0,
      endAtValue: 10,
    };
    g.ticks.minor = {
      ...g.ticks.minor,
      step: 0.5,
      startAtValue: 0,
      endAtValue: 5,
    };
    g.numbers = {
      ...g.numbers,
      step: 5,
      startAtValue: 0,
      endAtValue: 20,
      fontSizePct: 14.5,
    };
    g.texts = [
      addLabel('VERTICAL SPEED', 8, -18, 7.4),
      addLabel('100 FT PER MIN', 8, 20, 6.0, '#cbd2dc'),
      addLabel('UP', -34, -22, 6.5),
      addLabel('DN', -34, 22, 6.5),
    ];
    g.needle.testValue = 5;
    return g;
  }

  if (preset === 'turn_coordinator') {
    const g = makeBaseCircularGauge(
      'turn_coordinator',
      'Turn Coordinator (Turn & Bank)',
      x,
      y,
      size
    );
    g.face.overlayType = 'turn_coordinator';
    g.face.overlayPrimaryColor = '#d9e2ec';
    g.scale = {
      minValue: -30,
      maxValue: 30,
      startAngleDeg: -30,
      sweepAngleDeg: 60,
      mirrorSymmetric: false,
    };
    g.ticks.major.enabled = false;
    g.ticks.medium.enabled = false;
    g.ticks.minor.enabled = false;
    g.numbers.enabled = false;
    g.texts = [
      addLabel('D.C. ELEC.', 0, -58, 5.5, '#cbd2dc'),
      addLabel('TURN COORDINATOR', 0, -34, 6.8),
      addLabel('L', -76, 30, 11.5),
      addLabel('R', 76, 30, 11.5),
      addLabel('2 MIN', 0, 26, 6.2),
      addLabel('NO PITCH INFORMATION', 0, 76, 4.7, '#cbd2dc'),
    ];
    g.needle.testValue = 0;
    g.needle.includeInNeedleSheet = false;
    return g;
  }

  if (
    preset === 'attitude' ||
    preset === 'attitude_ball' ||
    preset === 'attitude_fd' ||
    preset === 'attitude_vintage'
  ) {
    const titleMap: Record<string, string> = {
      attitude: 'Artificial Horizon (Football Mask)',
      attitude_ball: 'Artificial Horizon (3D Gyro Ball)',
      attitude_fd: 'Flight Director Horizon (KI-256)',
      attitude_vintage: 'Artificial Horizon (Vintage Black)',
    };
    const g = makeBaseCircularGauge(preset, titleMap[preset], x, y, size);
    g.face.overlayType = 'attitude_horizon';
    g.face.overlayPrimaryColor =
      preset === 'attitude_fd' ? '#1a6eb5' : '#2160a3';
    g.face.overlaySecondaryColor =
      preset === 'attitude_fd' ? '#6b4226' : '#5c3c24';
    g.face.horizonStyle =
      preset === 'attitude_ball'
        ? 'gyro_ball'
        : preset === 'attitude_fd'
        ? 'flight_director'
        : preset === 'attitude_vintage'
        ? 'vintage_black'
        : 'football_mask';
    g.face.horizonGroundLines = preset !== 'attitude_vintage';
    g.face.horizonAircraftSymbol =
      preset === 'attitude_fd'
        ? 'v_bar_director'
        : preset === 'attitude'
        ? 'delta_wedge'
        : 'gull_wing';
    g.face.horizonPunchFootballAlpha = false;
    g.face.centerPivotGuide = 'none';

    g.scale = {
      minValue: -90,
      maxValue: 90,
      startAngleDeg: 270,
      sweepAngleDeg: 180,
      mirrorSymmetric: false,
    };
    g.ticks.major = {
      ...g.ticks.major,
      enabled: true,
      step: 30,
      startAtValue: -90,
      endAtValue: 90,
      radiusOuterPct: preset === 'attitude_fd' ? 94 : 92,
      lengthPct: 12,
      widthPct: 2.2,
    };
    g.ticks.medium = {
      ...g.ticks.medium,
      enabled: true,
      step: 10,
      startAtValue: -30,
      endAtValue: 30,
      radiusOuterPct: preset === 'attitude_fd' ? 90 : 88,
      lengthPct: 8,
      widthPct: 1.5,
    };
    g.ticks.minor.enabled = false;
    g.numbers.enabled = false;
    g.needle.testValue = 0;
    g.needle.includeInNeedleSheet = false;
    return g;
  }

  if (preset === 'heading') {
    const g = makeBaseCircularGauge(
      'heading',
      'Magnetic Compass / Heading',
      x,
      y,
      size
    );
    g.face.innerVignette = false;
    g.scale = {
      minValue: 0,
      maxValue: 360,
      startAngleDeg: 0,
      sweepAngleDeg: 360,
      mirrorSymmetric: false,
    };
    g.ticks.major = {
      ...g.ticks.major,
      step: 30,
      startAtValue: 0,
      endAtValue: 359,
      radiusOuterPct: 93,
      lengthPct: 13,
    };
    g.ticks.medium = {
      ...g.ticks.medium,
      step: 10,
      startAtValue: 0,
      endAtValue: 359,
      radiusOuterPct: 93,
      lengthPct: 9,
    };
    g.ticks.minor = {
      ...g.ticks.minor,
      step: 5,
      startAtValue: 0,
      endAtValue: 359,
      radiusOuterPct: 93,
      lengthPct: 5.5,
    };
    g.numbers = {
      ...g.numbers,
      step: 30,
      startAtValue: 0,
      endAtValue: 330,
      displayMultiplier: 0.1,
      radiusPct: 68,
      orientation: 'radial_in',
      customOverrides: '0=N, 90=E, 180=S, 270=W',
    };
    g.needle.renderMode = 'off';
    g.needle.includeInNeedleSheet = false;
    return g;
  }

  // ==================== 2. TWIN & COMBINED MULTI-GAUGES (C402 STYLE) ====================
  if (preset === 'c402_dual_egt') {
    const g = makeBaseCircularGauge(
      'c402_dual_egt',
      'C402 Dual EGT — Inward )( (L/R)',
      x,
      y,
      size
    );
    g.face.hidePrimaryScale = true;
    g.face.centerMask = 'dual_side_caps';
    g.face.centerMaskColor = '#1a1d23';

    const leftSub = createSubDialSlot('left_inward');
    leftSub.name = 'Left Engine EGT )';
    const rightSub = createSubDialSlot('right_inward');
    rightSub.name = 'Right Engine EGT (';

    g.subDials = [leftSub, rightSub];
    g.texts = [
      addLabel('EGT', 0, -68, 10.5),
      addLabel('L', -68, 0, 10.5),
      addLabel('R', 68, 0, 10.5, '#60a5fa'),
      addLabel('25°F / DIV', 0, 74, 5.2, '#94a3b8', false),
    ];
    return g;
  }

  if (preset === 'c402_tri_oil_cht') {
    const g = makeBaseCircularGauge(
      'c402_tri_oil_cht',
      'C402 3-in-1 (Oil PSI / CYL °F / Oil Temp)',
      x,
      y,
      size
    );
    g.face.hidePrimaryScale = true;
    g.face.centerMask = 'tri_bridge';
    g.face.centerMaskColor = '#1b1e25';

    const topOilPsi = createSubDialSlot('top_center');
    const blCylTemp = createSubDialSlot('bottom_left');
    const brOilTemp = createSubDialSlot('bottom_right');

    g.subDials = [topOilPsi, blCylTemp, brOilTemp];
    g.texts = [
      addLabel('OIL PSI', 0, -4, 7.6),
      addLabel('CYL', -33, 8, 6.8),
      addLabel('°F', -33, 19, 6.4, '#cbd2dc'),
      addLabel('OIL', 33, 12, 6.8),
      addLabel('TEMP', 0, 50, 7.2),
    ];
    return g;
  }

  if (preset === 'c402_dual_cht') {
    const g = makeBaseCircularGauge(
      'c402_dual_cht',
      'C402 Dual CHT — Inward )( (L/R)',
      x,
      y,
      size
    );
    g.face.hidePrimaryScale = true;
    g.face.centerMask = 'dual_side_caps';

    const leftSub = createSubDialSlot('left_inward');
    leftSub.name = 'Left Engine CHT )';
    leftSub.scale = {
      minValue: 200,
      maxValue: 500,
      startAngleDeg: 142,
      sweepAngleDeg: -104,
      mirrorSymmetric: false,
    };
    // C402C POH: Normal Operating 200–460 °F Green Arc, 460 °F Max Redline
    leftSub.arcs = [
      {
        id: uid('arc'),
        label: 'Normal CHT Green (200–460 °F)',
        enabled: true,
        startValue: 200,
        endValue: 460,
        radiusPct: 95,
        thicknessPct: 6.5,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 16,
      },
      {
        id: uid('arc'),
        label: 'Max CHT Redline (460 °F)',
        enabled: true,
        startValue: 460,
        endValue: 460,
        radiusPct: 98,
        thicknessPct: 4.2,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 20,
      },
    ];
    leftSub.ticks.major = {
      ...leftSub.ticks.major,
      step: 100,
      startAtValue: 200,
      endAtValue: 500,
    };
    leftSub.ticks.medium = {
      ...leftSub.ticks.medium,
      step: 50,
      startAtValue: 200,
      endAtValue: 500,
    };
    leftSub.numbers = {
      ...leftSub.numbers,
      step: 100,
      startAtValue: 200,
      endAtValue: 500,
      displayMultiplier: 0.01,
      radiusPct: 64,
      fontSizePct: 15,
    };
    leftSub.needle.testValue = 365;

    const rightSub = createSubDialSlot('right_inward');
    rightSub.name = 'Right Engine CHT (';
    rightSub.scale = {
      minValue: 200,
      maxValue: 500,
      startAngleDeg: 218,
      sweepAngleDeg: 104,
      mirrorSymmetric: false,
    };
    rightSub.arcs = structuredClone(leftSub.arcs);
    rightSub.ticks = structuredClone(leftSub.ticks);
    rightSub.numbers = structuredClone(leftSub.numbers);
    rightSub.needle.testValue = 360;

    g.subDials = [leftSub, rightSub];
    g.texts = [
      addLabel('CYL TEMP', 0, -68, 9.2),
      addLabel('L', -68, 0, 10.5),
      addLabel('R', 68, 0, 10.5),
      addLabel('°F X 100', 0, 72, 6.0, '#cbd2dc'),
    ];
    return g;
  }

  if (preset === 'c402_dual_amps') {
    const g = makeBaseCircularGauge(
      'c402_dual_amps',
      'C402 Dual Alternator Amps — )(',
      x,
      y,
      size
    );
    g.face.hidePrimaryScale = true;
    g.face.centerMask = 'dual_side_caps';

    const leftSub = createSubDialSlot('left_inward');
    leftSub.name = 'Left Alternator Amps )';
    leftSub.scale = {
      minValue: 0,
      maxValue: 100,
      startAngleDeg: 142,
      sweepAngleDeg: -104,
      mirrorSymmetric: false,
    };
    leftSub.ticks.major = {
      ...leftSub.ticks.major,
      step: 25,
      startAtValue: 0,
      endAtValue: 100,
    };
    leftSub.ticks.medium = {
      ...leftSub.ticks.medium,
      step: 12.5,
      startAtValue: 0,
      endAtValue: 100,
    };
    leftSub.numbers = {
      ...leftSub.numbers,
      step: 50,
      startAtValue: 0,
      endAtValue: 100,
      radiusPct: 62,
      fontSizePct: 14,
    };
    leftSub.needle.testValue = 42;

    const rightSub = createSubDialSlot('right_inward');
    rightSub.name = 'Right Alternator Amps (';
    rightSub.scale = {
      minValue: 0,
      maxValue: 100,
      startAngleDeg: 218,
      sweepAngleDeg: 104,
      mirrorSymmetric: false,
    };
    rightSub.ticks = structuredClone(leftSub.ticks);
    rightSub.numbers = structuredClone(leftSub.numbers);
    rightSub.needle.testValue = 44;

    g.subDials = [leftSub, rightSub];
    g.texts = [
      addLabel('AMPS', 0, -68, 10.0),
      addLabel('L', -68, 0, 10.5),
      addLabel('R', 68, 0, 10.5),
      addLabel('ALT LOAD', 0, 72, 6.0, '#cbd2dc'),
    ];
    return g;
  }

  if (preset === 'twin_manifold_press') {
    const g = makeBaseCircularGauge(
      'twin_manifold_press',
      'C402C Dual Manifold Pressure (L & R)',
      x,
      y,
      size
    );
    // Authentic C402C TSIO-520-VB POH: 10–45 inHg, 15.0–29.6 inHg Green Arc, 39.0 inHg Redline
    g.scale = {
      minValue: 10,
      maxValue: 45,
      startAngleDeg: 215,
      sweepAngleDeg: 290,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Normal Operating Green (15.0–29.6 inHg)',
        enabled: true,
        startValue: 15,
        endValue: 29.6,
        radiusPct: 87.5,
        thicknessPct: 4.8,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Max Takeoff Boost Redline (39.0 inHg)',
        enabled: true,
        startValue: 39.0,
        endValue: 39.0,
        radiusPct: 92,
        thicknessPct: 3.0,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 5 };
    g.ticks.medium = { ...g.ticks.medium, step: 1 };
    g.ticks.minor.enabled = false;
    g.numbers = { ...g.numbers, step: 5, fontSizePct: 13 };
    g.texts = [
      addLabel('MANIFOLD', 0, -24, 8.2),
      addLabel('PRESSURE', 0, -13, 6.8),
      addLabel('IN. HG.', 0, 25, 7.2, '#cbd2dc'),
      addLabel('L / R', 0, 38, 6.0, '#93c5fd'),
    ];
    g.needle.dualConcentric = true;
    g.needle.testValue = 28.5;
    g.needle.secondTestValue = 28.0;
    g.needle.secondTipColor = '#60a5fa';
    return g;
  }

  if (preset === 'twin_rpm_dual') {
    const g = makeBaseCircularGauge(
      'twin_rpm_dual',
      'C402C Dual Tachometer (L & R RPM)',
      x,
      y,
      size
    );
    // Authentic C402C TSIO-520-VB POH:
    // 2100–2450 RPM Green Arc | 2600–2700 RPM Yellow Takeoff/OEI Arc | 2700 RPM Redline
    g.scale = {
      minValue: 0,
      maxValue: 35,
      startAngleDeg: 225,
      sweepAngleDeg: 270,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Normal Cruise Green (2100–2450 RPM)',
        enabled: true,
        startValue: 21.0,
        endValue: 24.5,
        radiusPct: 87.5,
        thicknessPct: 4.8,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Takeoff / Engine Inop Yellow (2600–2700 RPM)',
        enabled: true,
        startValue: 26.0,
        endValue: 27.0,
        radiusPct: 87.5,
        thicknessPct: 4.8,
        color: '#f2c230',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Max RPM Redline (2700 RPM)',
        enabled: true,
        startValue: 27.0,
        endValue: 27.0,
        radiusPct: 92,
        thicknessPct: 3.0,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 5 };
    g.ticks.medium = { ...g.ticks.medium, step: 1, startAtValue: 5 };
    g.ticks.minor.enabled = false;
    g.numbers = { ...g.numbers, step: 5 };
    g.texts = [
      addLabel('RPM', 0, -24, 10.0),
      addLabel('HUNDREDS', 0, -13, 6.0, '#cbd2dc'),
      addLabel('L & R', 0, 28, 7.2, '#93c5fd'),
    ];
    g.needle.dualConcentric = true;
    g.needle.testValue = 23.5;
    g.needle.secondTestValue = 23.2;
    g.needle.secondTipColor = '#60a5fa';
    return g;
  }

  if (preset === 'twin_fuel_flow') {
    const g = makeBaseCircularGauge(
      'twin_fuel_flow',
      'C402C Dual Fuel Flow (0–240 PPH L/R)',
      x,
      y,
      size
    );
    // Authentic C402C TSIO-520-VB POH: 0–240 LBS/HR (PPH), 27–210 PPH Green Operating Arc, 210 Redline
    g.face.overlayType = 'dual_opposed';
    g.scale = {
      minValue: 0,
      maxValue: 240,
      startAngleDeg: 212,
      sweepAngleDeg: 116,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Normal Operating Flow Green (27–210 PPH)',
        enabled: true,
        startValue: 27,
        endValue: 210,
        radiusPct: 88,
        thicknessPct: 4.8,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Max Takeoff Flow Redline (210 PPH)',
        enabled: true,
        startValue: 210,
        endValue: 210,
        radiusPct: 92,
        thicknessPct: 3.0,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 40, radiusOuterPct: 89 };
    g.ticks.medium = { ...g.ticks.medium, step: 20, radiusOuterPct: 89 };
    g.ticks.minor.enabled = false;
    g.numbers = {
      ...g.numbers,
      step: 40,
      radiusPct: 60,
      fontSizePct: 10.2,
    };
    g.texts = [
      addLabel('FUEL FLOW', 0, -64, 8.2),
      addLabel('L', -19, 0, 8.5, '#cbd2dc'),
      addLabel('R', 19, 0, 8.5, '#cbd2dc'),
      addLabel('LBS / HR', 0, 64, 6.6, '#cbd2dc'),
    ];
    g.needle.style = 'slim_baton';
    g.needle.lengthPct = 70;
    g.needle.testValue = 112;
    return g;
  }

  if (preset === 'dual_fuel_qty') {
    const g = makeBaseCircularGauge(
      'dual_fuel_qty',
      'C402C Dual Fuel Qty — Inward )( (L/R)',
      x,
      y,
      size
    );
    // Inward-facing back-to-back almost-half-circle `)(` scales (156° sweep per side!)
    g.face.hidePrimaryScale = true;
    g.face.centerMask = 'dual_side_caps';
    g.face.centerMaskColor = '#1a1d23';

    const leftTank = createSubDialSlot('left_inward');
    leftTank.name = 'Left Fuel Tank )';
    leftTank.pivotXPct = -68;
    leftTank.pivotYPct = 0;
    leftTank.radiusPct = 62;
    leftTank.circleHeightPct = 100;
    leftTank.scale = {
      minValue: 0,
      maxValue: 100,
      startAngleDeg: 168, // 90° + 78° (bottom)
      sweepAngleDeg: -156, // 156° almost-half-circle sweeping CCW up to 12° (top)
      mirrorSymmetric: false,
    };
    leftTank.arcs = [
      {
        id: uid('arc'),
        label: 'Low Fuel Red Warning (0–12 Gal)',
        enabled: true,
        startValue: 0,
        endValue: 12,
        radiusPct: 96,
        thicknessPct: 6.5,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 16,
      },
      {
        id: uid('arc'),
        label: 'Usable Fuel Green (12–100 Gal)',
        enabled: true,
        startValue: 12,
        endValue: 100,
        radiusPct: 96,
        thicknessPct: 4.5,
        color: '#22a854',
        opacity: 0.9,
        isRadialLine: false,
        radialLengthPct: 16,
      },
    ];
    leftTank.ticks.major = {
      ...leftTank.ticks.major,
      step: 25,
      startAtValue: 0,
      endAtValue: 100,
      radiusOuterPct: 96,
      lengthPct: 16,
      widthPct: 2.6,
    };
    leftTank.ticks.medium = {
      ...leftTank.ticks.medium,
      step: 12.5,
      startAtValue: 0,
      endAtValue: 100,
      radiusOuterPct: 96,
      lengthPct: 10,
      widthPct: 1.7,
    };
    leftTank.numbers = {
      ...leftTank.numbers,
      step: 25,
      startAtValue: 0,
      endAtValue: 100,
      radiusPct: 63,
      fontSizePct: 13.5,
      customOverrides: '0=E, 100=F',
    };
    leftTank.needle.testValue = 75;

    const rightTank = createSubDialSlot('right_inward');
    rightTank.name = 'Right Fuel Tank (';
    rightTank.pivotXPct = 68;
    rightTank.pivotYPct = 0;
    rightTank.radiusPct = 62;
    rightTank.circleHeightPct = 100;
    rightTank.scale = {
      minValue: 0,
      maxValue: 100,
      startAngleDeg: 192, // 270° - 78° (bottom)
      sweepAngleDeg: 156, // 156° almost-half-circle sweeping CW up to 348° (top)
      mirrorSymmetric: false,
    };
    rightTank.arcs = structuredClone(leftTank.arcs);
    rightTank.ticks = structuredClone(leftTank.ticks);
    rightTank.numbers = structuredClone(leftTank.numbers);
    rightTank.needle.testValue = 72;

    g.subDials = [leftTank, rightTank];
    g.texts = [
      addLabel('FUEL', 0, -75, 8.8),
      addLabel('QTY', 0, -63, 7.2, '#cbd2dc'),
      addLabel('L', -76, 0, 10.0),
      addLabel('R', 76, 0, 10.0),
      addLabel('U.S. GAL', 0, 75, 6.4, '#cbd2dc'),
    ];
    return g;
  }

  // ==================== 3. SINGLE-SCALE ENGINE & SYSTEM GAUGES ====================
  if (preset === 'rpm') {
    const g = makeBaseCircularGauge(
      'rpm',
      'Tachometer (Engine RPM)',
      x,
      y,
      size
    );
    g.scale = {
      minValue: 0,
      maxValue: 35,
      startAngleDeg: 225,
      sweepAngleDeg: 270,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Normal Cruise Green Arc',
        enabled: true,
        startValue: 20,
        endValue: 27,
        radiusPct: 87.5,
        thicknessPct: 4.6,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Max RPM Redline',
        enabled: true,
        startValue: 27,
        endValue: 27,
        radiusPct: 92,
        thicknessPct: 2.8,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 5 };
    g.ticks.medium = { ...g.ticks.medium, step: 1, startAtValue: 5 };
    g.ticks.minor.enabled = false;
    g.numbers = { ...g.numbers, step: 5 };
    g.cutouts = [
      {
        id: uid('cut'),
        label: 'Hobbs Engine Hours Window',
        enabled: true,
        type: 'rect_window',
        xPct: 0,
        yPct: 38,
        widthPct: 42,
        heightPct: 13,
        cornerRadiusPct: 2,
        punchAlpha: false,
        fillColor: '#08090b',
        borderColor: '#9aa4b2',
        borderWidthPct: 0.9,
      },
    ];
    g.texts = [
      addLabel('RPM', 0, -24, 10.0),
      addLabel('X 100', 0, -13, 6.2, '#cbd2dc'),
      addLabel('HOURS', 0, 51, 5.2, '#9aa4b2', false),
    ];
    g.needle.testValue = 24.5;
    return g;
  }

  if (preset === 'prop_rpm') {
    const g = makeBaseCircularGauge(
      'prop_rpm',
      'Propeller RPM (Constant-Speed)',
      x,
      y,
      size
    );
    g.scale = {
      minValue: 0,
      maxValue: 30,
      startAngleDeg: 225,
      sweepAngleDeg: 270,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Governed Prop Green Arc',
        enabled: true,
        startValue: 21,
        endValue: 25.5,
        radiusPct: 87.5,
        thicknessPct: 4.6,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Prop Overspeed Redline',
        enabled: true,
        startValue: 27,
        endValue: 27,
        radiusPct: 92,
        thicknessPct: 2.8,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 5 };
    g.ticks.medium = { ...g.ticks.medium, step: 1 };
    g.ticks.minor.enabled = false;
    g.numbers = { ...g.numbers, step: 5 };
    g.texts = [
      addLabel('PROP RPM', 0, -22, 8.5),
      addLabel('HUNDREDS', 0, 26, 6.2, '#cbd2dc'),
    ];
    g.needle.testValue = 23.5;
    return g;
  }

  if (preset === 'oil_press') {
    const subSize = Math.min(size, 576);
    const g = makeBaseCircularGauge(
      'oil_press',
      'Oil Pressure (PSI)',
      x,
      y,
      subSize
    );
    g.scale = {
      minValue: 0,
      maxValue: 100,
      startAngleDeg: 240,
      sweepAngleDeg: 240,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Min Oil Press Redline',
        enabled: true,
        startValue: 10,
        endValue: 10,
        radiusPct: 91,
        thicknessPct: 3.0,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
      {
        id: uid('arc'),
        label: 'Normal Green Range (30–60)',
        enabled: true,
        startValue: 30,
        endValue: 60,
        radiusPct: 87,
        thicknessPct: 5.0,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Yellow Caution Range (60–90)',
        enabled: true,
        startValue: 60,
        endValue: 90,
        radiusPct: 87,
        thicknessPct: 5.0,
        color: '#f2c230',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Max Press Redline (100)',
        enabled: true,
        startValue: 100,
        endValue: 100,
        radiusPct: 91,
        thicknessPct: 3.0,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 20 };
    g.ticks.medium = { ...g.ticks.medium, step: 10 };
    g.ticks.minor.enabled = false;
    g.numbers = { ...g.numbers, step: 20, fontSizePct: 13 };
    g.texts = [
      addLabel('OIL', 0, -24, 9.5),
      addLabel('PRESS', 0, -12, 7.5),
      addLabel('PSI', 0, 32, 7.5, '#cbd2dc'),
    ];
    g.needle.style = 'slim_baton';
    g.needle.tipColor = '#ff6b35';
    g.needle.testValue = 52;
    return g;
  }

  if (preset === 'oil_temp' || preset === 'engine_arc') {
    const subSize = Math.min(size, 576);
    const g = makeBaseCircularGauge(
      'oil_temp',
      'Oil Temperature (°F)',
      x,
      y,
      subSize
    );
    g.face.shape = 'rounded_rect';
    g.face.cornerRadiusPct = 22;
    g.scale = {
      minValue: 75,
      maxValue: 250,
      startAngleDeg: 300,
      sweepAngleDeg: 120,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Normal Green Range (100–240)',
        enabled: true,
        startValue: 100,
        endValue: 240,
        radiusPct: 81,
        thicknessPct: 5.5,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Max Oil Temp Redline (245)',
        enabled: true,
        startValue: 245,
        endValue: 245,
        radiusPct: 86,
        thicknessPct: 3.5,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 18,
      },
    ];
    g.ticks.major = {
      ...g.ticks.major,
      step: 50,
      startAtValue: 100,
      endAtValue: 250,
      radiusOuterPct: 83,
    };
    g.ticks.medium = {
      ...g.ticks.medium,
      step: 25,
      startAtValue: 75,
      endAtValue: 250,
      radiusOuterPct: 83,
    };
    g.ticks.minor.enabled = false;
    g.numbers = {
      ...g.numbers,
      step: 50,
      startAtValue: 100,
      endAtValue: 250,
      radiusPct: 54,
      fontSizePct: 12.5,
    };
    g.texts = [addLabel('OIL TEMP °F', 0, 34, 9.5)];
    g.needle.style = 'slim_baton';
    g.needle.tipColor = '#ff6b35';
    g.needle.testValue = 185;
    return g;
  }

  if (preset === 'fuel_qty_half') {
    const subSize = Math.min(size, 576);
    const g = makeBaseCircularGauge(
      'fuel_qty_half',
      'Fuel Level (Half-Circle Style)',
      x,
      y,
      subSize
    );
    g.face.gradRingEnabled = true;
    g.face.gradRingRadiusPct = 88;
    g.face.gradRingWidthPct = 1.6;
    // 166° almost-half-circle centered at 12 o'clock (277° -> +166° -> 83°), dropped down slightly so half-circle fills dial
    g.scale = {
      minValue: 0,
      maxValue: 100,
      startAngleDeg: 277,
      sweepAngleDeg: 166,
      mirrorSymmetric: false,
      scaleRadiusPct: 88,
      circleHeightPct: 100,
      offsetXPct: 0,
      offsetYPct: 24,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Empty Red Warning (0–12%)',
        enabled: true,
        startValue: 0,
        endValue: 12,
        radiusPct: 88,
        thicknessPct: 5.5,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Normal Fuel Green (12–100%)',
        enabled: true,
        startValue: 12,
        endValue: 100,
        radiusPct: 88,
        thicknessPct: 4.5,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 25, radiusOuterPct: 88 };
    g.ticks.medium = { ...g.ticks.medium, step: 12.5, radiusOuterPct: 88 };
    g.ticks.minor.enabled = false;
    g.numbers = {
      ...g.numbers,
      step: 25,
      radiusPct: 60,
      fontSizePct: 12.0,
      customOverrides: '0=E, 25=1/4, 50=1/2, 75=3/4, 100=F',
    };
    g.texts = [
      addLabel('FUEL', 0, -2, 9.5),
      addLabel('QUANTITY', 0, 52, 7.6, '#cbd2dc'),
    ];
    g.needle.style = 'slim_baton';
    g.needle.lengthPct = 82;
    g.needle.testValue = 65;
    return g;
  }

  if (preset === 'fuel_press') {
    const subSize = Math.min(size, 576);
    const g = makeBaseCircularGauge(
      'fuel_press',
      'Fuel Pressure (PSI)',
      x,
      y,
      subSize
    );
    g.scale = {
      minValue: 0,
      maxValue: 25,
      startAngleDeg: 235,
      sweepAngleDeg: 250,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Min Fuel Press Redline',
        enabled: true,
        startValue: 3.5,
        endValue: 3.5,
        radiusPct: 91,
        thicknessPct: 3.0,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
      {
        id: uid('arc'),
        label: 'Normal Fuel Press Green Arc',
        enabled: true,
        startValue: 4.5,
        endValue: 17.5,
        radiusPct: 87,
        thicknessPct: 5.0,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Max Fuel Press Redline',
        enabled: true,
        startValue: 19.5,
        endValue: 19.5,
        radiusPct: 91,
        thicknessPct: 3.0,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 5 };
    g.ticks.medium = { ...g.ticks.medium, step: 1 };
    g.ticks.minor.enabled = false;
    g.numbers = { ...g.numbers, step: 5, fontSizePct: 13 };
    g.texts = [
      addLabel('FUEL', 0, -24, 9.2),
      addLabel('PRESS', 0, -12, 7.4),
      addLabel('PSI', 0, 32, 7.5, '#cbd2dc'),
    ];
    g.needle.style = 'slim_baton';
    g.needle.testValue = 11.5;
    return g;
  }

  if (preset === 'cowl_flap') {
    const subSize = Math.min(size, 512);
    const g = makeBaseCircularGauge(
      'cowl_flap',
      'Cowl Flap Position',
      x,
      y,
      subSize
    );
    g.face.shape = 'rounded_rect';
    g.face.cornerRadiusPct = 20;
    g.scale = {
      minValue: 0,
      maxValue: 4,
      startAngleDeg: 300,
      sweepAngleDeg: 120,
      mirrorSymmetric: false,
    };
    g.ticks.major = { ...g.ticks.major, step: 1, radiusOuterPct: 84 };
    g.ticks.medium = { ...g.ticks.medium, step: 0.5, radiusOuterPct: 84 };
    g.ticks.minor.enabled = false;
    g.numbers = {
      ...g.numbers,
      step: 1,
      radiusPct: 54,
      fontSizePct: 10.0,
      customOverrides: '0=CLSD, 1=1/4, 2=1/2, 3=3/4, 4=OPEN',
    };
    g.texts = [addLabel('COWL FLAPS', 0, 36, 9.2)];
    g.needle.style = 'slim_baton';
    g.needle.testValue = 1;
    return g;
  }

  if (preset === 'fire_ext_press') {
    const subSize = Math.min(size, 512);
    const g = makeBaseCircularGauge(
      'fire_ext_press',
      'Fire Extinguisher Agent Pressure',
      x,
      y,
      subSize
    );
    g.scale = {
      minValue: 0,
      maxValue: 1000,
      startAngleDeg: 230,
      sweepAngleDeg: 260,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Discharged / Low Red Arc',
        enabled: true,
        startValue: 0,
        endValue: 450,
        radiusPct: 87.5,
        thicknessPct: 5.2,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Charged Normal Green Arc (500–700)',
        enabled: true,
        startValue: 500,
        endValue: 700,
        radiusPct: 87.5,
        thicknessPct: 5.2,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Overpressure Red Arc',
        enabled: true,
        startValue: 800,
        endValue: 1000,
        radiusPct: 87.5,
        thicknessPct: 5.2,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 200 };
    g.ticks.medium = { ...g.ticks.medium, step: 100 };
    g.ticks.minor.enabled = false;
    g.numbers = {
      ...g.numbers,
      step: 200,
      displayMultiplier: 0.01,
      radiusPct: 58,
      fontSizePct: 12.5,
    };
    g.texts = [
      addLabel('FIRE EXT', 0, -22, 8.8, '#fca5a5'),
      addLabel('AGENT PRESS', 0, 24, 6.6),
      addLabel('PSI X 100', 0, 37, 5.8, '#cbd2dc'),
    ];
    g.needle.style = 'slim_baton';
    g.needle.testValue = 600;
    return g;
  }

  // ==================== 4. HYDRAULIC, FLUID & CABIN UTILITY ====================
  if (preset === 'hyd_press') {
    const subSize = Math.min(size, 640);
    const g = makeBaseCircularGauge(
      'hyd_press',
      'Hydraulic System Pressure',
      x,
      y,
      subSize
    );
    g.scale = {
      minValue: 0,
      maxValue: 25,
      startAngleDeg: 225,
      sweepAngleDeg: 270,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Normal System Green (1200–1800 PSI)',
        enabled: true,
        startValue: 12,
        endValue: 18,
        radiusPct: 87.5,
        thicknessPct: 5.0,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Caution Yellow (1800–2100 PSI)',
        enabled: true,
        startValue: 18,
        endValue: 21,
        radiusPct: 87.5,
        thicknessPct: 5.0,
        color: '#f2c230',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Relief Max Redline (2200 PSI)',
        enabled: true,
        startValue: 22,
        endValue: 22,
        radiusPct: 92,
        thicknessPct: 3.0,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 5 };
    g.ticks.medium = { ...g.ticks.medium, step: 1 };
    g.ticks.minor.enabled = false;
    g.numbers = { ...g.numbers, step: 5, fontSizePct: 13 };
    g.texts = [
      addLabel('HYDRAULIC', 0, -23, 8.2),
      addLabel('PRESSURE', 0, -11, 6.8),
      addLabel('PSI X 100', 0, 29, 6.6, '#cbd2dc'),
    ];
    g.needle.testValue = 15.5;
    return g;
  }

  if (preset === 'fluid_sight') {
    const subSize = Math.min(size, 512);
    const g = makeBaseCircularGauge(
      'fluid_sight',
      'Hydraulic Fluid Sight Gauge',
      x,
      y,
      subSize
    );
    g.face.shape = 'rounded_rect';
    g.face.cornerRadiusPct = 14;
    g.face.overlayType = 'vertical_sight';
    g.face.overlayPrimaryColor = '#c92a2a';
    g.face.centerPivotGuide = 'none';
    g.scale = {
      minValue: 0,
      maxValue: 100,
      startAngleDeg: 0,
      sweepAngleDeg: 100,
      mirrorSymmetric: false,
    };
    g.ticks.major = {
      ...g.ticks.major,
      step: 25,
      lengthPct: 12,
      widthPct: 2.2,
    };
    g.ticks.medium = {
      ...g.ticks.medium,
      step: 12.5,
      lengthPct: 7,
      widthPct: 1.3,
    };
    g.ticks.minor.enabled = false;
    g.numbers = {
      ...g.numbers,
      step: 25,
      fontSizePct: 9.0,
      customOverrides: '0=EMPTY, 25=ADD, 50=1/2, 75=3/4, 100=FULL',
    };
    g.texts = [
      addLabel('HYD FLUID', 0, -78, 8.8),
      addLabel('MIL-H-5606', 0, 79, 6.2, '#fca5a5'),
    ];
    g.needle.testValue = 75;
    g.needle.includeInNeedleSheet = false;
    return g;
  }

  if (preset === 'cabin_press_warn') {
    const subSize = Math.min(size, 448);
    const g = makeBaseCircularGauge(
      'cabin_press_warn',
      'Cabin Pressure Warning Annunciator',
      x,
      y,
      subSize
    );
    g.face.shape = 'rounded_rect';
    g.face.cornerRadiusPct = 14;
    g.face.overlayType = 'annunciator_panel';
    g.face.overlayPrimaryColor = '#ef4444';
    g.face.overlaySecondaryColor = '#3f0e0e';
    g.face.centerPivotGuide = 'none';
    g.ticks.major.enabled = false;
    g.ticks.medium.enabled = false;
    g.ticks.minor.enabled = false;
    g.numbers.enabled = false;
    g.texts = [
      addLabel('CABIN ALT', 0, -14, 14.5, '#fecaca', true),
      addLabel('PRESS WARN', 0, 15, 12.5, '#fecaca', true),
    ];
    g.needle.renderMode = 'off';
    g.needle.includeInNeedleSheet = false;
    return g;
  }

  if (preset === 'cabin_heat') {
    const subSize = Math.min(size, 512);
    const g = makeBaseCircularGauge(
      'cabin_heat',
      'Cabin Heat / Defrost Indicator',
      x,
      y,
      subSize
    );
    g.face.shape = 'rounded_rect';
    g.face.cornerRadiusPct = 20;
    g.scale = {
      minValue: 0,
      maxValue: 10,
      startAngleDeg: 295,
      sweepAngleDeg: 130,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Normal Cabin Heat Green',
        enabled: true,
        startValue: 2,
        endValue: 7,
        radiusPct: 83,
        thicknessPct: 5.0,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'High Defrost Output Amber',
        enabled: true,
        startValue: 7,
        endValue: 10,
        radiusPct: 83,
        thicknessPct: 5.0,
        color: '#f97316',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 5, radiusOuterPct: 84 };
    g.ticks.medium = { ...g.ticks.medium, step: 1, radiusOuterPct: 84 };
    g.ticks.minor.enabled = false;
    g.numbers = {
      ...g.numbers,
      step: 5,
      radiusPct: 54,
      fontSizePct: 10.0,
      customOverrides: '0=OFF, 5=HEAT, 10=DEFR',
    };
    g.texts = [addLabel('CABIN HEAT / DEF', 0, 36, 8.8)];
    g.needle.style = 'slim_baton';
    g.needle.testValue = 5;
    return g;
  }

  // ==================== 5. OPTIONAL / MODEL-SPECIFIC GAUGES ====================
  if (preset === 'cabin_temp') {
    const subSize = Math.min(size, 512);
    const g = makeBaseCircularGauge(
      'cabin_temp',
      'Cabin Temperature (°F)',
      x,
      y,
      subSize
    );
    g.scale = {
      minValue: 20,
      maxValue: 120,
      startAngleDeg: 240,
      sweepAngleDeg: 240,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Cold Blue Zone',
        enabled: true,
        startValue: 20,
        endValue: 60,
        radiusPct: 87.5,
        thicknessPct: 4.5,
        color: '#38bdf8',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Cabin Comfort Green (65–80 °F)',
        enabled: true,
        startValue: 65,
        endValue: 80,
        radiusPct: 87.5,
        thicknessPct: 4.5,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Warm Amber Zone',
        enabled: true,
        startValue: 80,
        endValue: 120,
        radiusPct: 87.5,
        thicknessPct: 4.5,
        color: '#f59e0b',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 20 };
    g.ticks.medium = { ...g.ticks.medium, step: 10 };
    g.ticks.minor.enabled = false;
    g.numbers = { ...g.numbers, step: 20, fontSizePct: 12.5 };
    g.texts = [
      addLabel('CABIN', 0, -23, 8.8),
      addLabel('TEMP', 0, -11, 7.6),
      addLabel('DEG F', 0, 32, 7.2, '#cbd2dc'),
    ];
    g.needle.style = 'slim_baton';
    g.needle.testValue = 72;
    return g;
  }

  if (preset === 'ice_detector') {
    const subSize = Math.min(size, 576);
    const g = makeBaseCircularGauge(
      'ice_detector',
      'De-Ice Boot / Ice Detector Pressure',
      x,
      y,
      subSize
    );
    g.scale = {
      minValue: 0,
      maxValue: 30,
      startAngleDeg: 230,
      sweepAngleDeg: 260,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Vacuum Suction Zone',
        enabled: true,
        startValue: 3,
        endValue: 7,
        radiusPct: 87.5,
        thicknessPct: 4.8,
        color: '#38bdf8',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Boot Inflation Green Pulse (15–20 PSI)',
        enabled: true,
        startValue: 15,
        endValue: 20,
        radiusPct: 87.5,
        thicknessPct: 5.0,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Max Boot Pressure Redline (22 PSI)',
        enabled: true,
        startValue: 22,
        endValue: 22,
        radiusPct: 92,
        thicknessPct: 3.0,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: true,
        radialLengthPct: 17,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 5 };
    g.ticks.medium = { ...g.ticks.medium, step: 1 };
    g.ticks.minor.enabled = false;
    g.numbers = { ...g.numbers, step: 5, fontSizePct: 13 };
    g.texts = [
      addLabel('DE-ICE', 0, -23, 8.8),
      addLabel('ICE DET', 0, -11, 7.2, '#7dd3fc'),
      addLabel('PSI', 0, 31, 7.4, '#cbd2dc'),
    ];
    g.needle.style = 'slim_baton';
    g.needle.testValue = 17.5;
    return g;
  }

  if (preset === 'cabin_alt') {
    const subSize = Math.min(size, 640);
    const g = makeBaseCircularGauge(
      'cabin_alt',
      'Cabin Altitude Indicator',
      x,
      y,
      subSize
    );
    g.scale = {
      minValue: 0,
      maxValue: 25,
      startAngleDeg: 215,
      sweepAngleDeg: 290,
      mirrorSymmetric: false,
    };
    g.arcs = [
      {
        id: uid('arc'),
        label: 'Normal Pressurized Cabin (0–8,000 ft)',
        enabled: true,
        startValue: 0,
        endValue: 8,
        radiusPct: 87.5,
        thicknessPct: 4.6,
        color: '#22a854',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Caution Cabin Alt (8–10,000 ft)',
        enabled: true,
        startValue: 8,
        endValue: 10,
        radiusPct: 87.5,
        thicknessPct: 4.6,
        color: '#f2c230',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
      {
        id: uid('arc'),
        label: 'Oxygen / Cabin Alt Warning (>10,000 ft)',
        enabled: true,
        startValue: 10,
        endValue: 25,
        radiusPct: 87.5,
        thicknessPct: 4.6,
        color: '#ef3b2d',
        opacity: 1,
        isRadialLine: false,
        radialLengthPct: 14,
      },
    ];
    g.ticks.major = { ...g.ticks.major, step: 5 };
    g.ticks.medium = { ...g.ticks.medium, step: 1 };
    g.ticks.minor.enabled = false;
    g.numbers = { ...g.numbers, step: 5, fontSizePct: 13 };
    g.texts = [
      addLabel('CABIN ALT', 0, -22, 8.2),
      addLabel('1000 FEET', 0, 27, 6.6, '#cbd2dc'),
    ];
    g.needle.testValue = 6.5;
    return g;
  }

  // ==================== 6. CUSTOM / BLANK TEMPLATES ====================
  if (preset === 'custom_sub') {
    const subSize = Math.min(size, 512);
    const g = makeBaseCircularGauge(
      'custom_sub',
      'Custom Sub-Gauge',
      x,
      y,
      subSize
    );
    g.face.shape = 'rounded_rect';
    g.face.cornerRadiusPct = 20;
    g.face.gradRingEnabled = true;
    g.scale = {
      minValue: 0,
      maxValue: 100,
      startAngleDeg: 300,
      sweepAngleDeg: 120,
      mirrorSymmetric: false,
    };
    g.ticks.major = { ...g.ticks.major, step: 25, radiusOuterPct: 84 };
    g.ticks.medium = { ...g.ticks.medium, step: 5, radiusOuterPct: 84 };
    g.ticks.minor.enabled = false;
    g.numbers = { ...g.numbers, step: 25, radiusPct: 55, fontSizePct: 11 };
    g.texts = [addLabel('SUB-GAUGE', 0, 35, 9.0)];
    g.needle.style = 'slim_baton';
    return g;
  }

  const g = makeBaseCircularGauge('custom', 'Custom Instrument', x, y, size);
  g.face.gradRingEnabled = true;
  g.ticks.major.step = 10;
  g.ticks.medium.step = 5;
  g.ticks.minor.step = 1;
  g.numbers.step = 10;
  g.texts = [addLabel('CUSTOM', 0, 26, 8.5)];
  return g;
}

export type AircraftProfileId = 'c402c' | 'c172s' | 'pressurized_twin';

export interface AircraftProfileMeta {
  id: AircraftProfileId;
  label: string;
  sixPackSummary: string;
  engineSummary: string;
  systemsSummary: string;
  placardText: string;
}

export const AIRCRAFT_PROFILES: AircraftProfileMeta[] = [
  {
    id: 'c402c',
    label: 'Cessna 402C Businessliner / Utililiner (TSIO-520-VB Twin)',
    sixPackSummary:
      'C402C ASI (40–260 KIAS, Vmca 80 red, Vyse 104 blue, Vne 235 red) • KI-256 Flight Director • Altimeter • Turn Coord • Compass • ±3000 fpm VSI',
    engineSummary:
      'C402 Dual EGT )( • Left & Right 3-in-1 (Oil PSI / CYL °F / Oil Temp) • Dual MP (15–29.6 / 39 redline) • Dual RPM (2100–2450 / 2700) • Dual Fuel Flow (0–240 PPH) • Dual Fuel Qty (0–100 Gal)',
    systemsSummary:
      'C402 Dual Amps )( • De-Ice Boot Press • L & R Cowl Flaps • Fire Ext Press • Cabin Temp • Cabin Heat/Defrost',
    placardText: 'MANEUVERING SPEED 148 KIAS  •  NO SMOKING',
  },
  {
    id: 'c172s',
    label: 'Cessna 172S Skyhawk (Single-Engine IO-360)',
    sixPackSummary:
      'GA ASI (40–200 KIAS, Vso–Vfe 40–85, Vne 163) • Football Mask Horizon • Altimeter • Turn Coord • Compass • ±2000 fpm VSI',
    engineSummary:
      'Single RPM Tachometer (Hobbs) • Dual L/R Fuel Qty • Oil Pressure • Oil Temperature • Fuel Pressure/Flow',
    systemsSummary:
      'Cabin Heat / Defrost • Cabin Temp (°F) • Fire Ext Press',
    placardText: 'MANEUVERING SPEED 105 KIAS  •  NO SMOKING',
  },
  {
    id: 'pressurized_twin',
    label: 'Pressurized Cabin Twin / Light Turboprop',
    sixPackSummary:
      'Twin ASI (40–260 KIAS + Blue Line) • 3D Gyro Ball Horizon • Altimeter • Turn Coord • Compass • ±3000 fpm VSI',
    engineSummary:
      'Dual EGT/TIT )( • L & R 3-in-1 Oil/Temp • Dual RPM • Dual MP • Dual Fuel Flow • Dual Fuel Qty',
    systemsSummary:
      'Cabin Altitude (0–25k ft) • Cabin Press Warning Lens • Hydraulic Press • Fluid Sight Tube • De-Ice Press • Dual Amps )(',
    placardText: 'MAX DIFF PRESS 5.0 PSI  •  FASTEN SEAT BELTS',
  },
];

function makeNamedPreset(
  preset: GaugePresetType,
  customName: string | null,
  x: number,
  y: number,
  size: number
): GaugeItem {
  const g = createGaugeFromPreset(preset, x, y, size);
  if (customName) {
    g.name = customName;
  }
  return g;
}

export interface ComposablePanelOptions {
  aircraft: AircraftProfileId;
  includeSixPack: boolean;
  includeEngines: boolean;
  includeSystems: boolean;
  includePlacard: boolean;
}

export function buildComposableAircraftGauges(
  opts: ComposablePanelOptions
): GaugeItem[] {
  const list: GaugeItem[] = [];
  const dPrimary = 680;
  const dEngine = 580;
  const dSub = 440;

  if (opts.aircraft === 'c402c') {
    if (opts.includeSixPack) {
      list.push(
        createGaugeFromPreset('asi_c402', 0, 0, dPrimary),
        createGaugeFromPreset('attitude_fd', 0, 0, dPrimary),
        createGaugeFromPreset('altimeter', 0, 0, dPrimary),
        createGaugeFromPreset('turn_coordinator', 0, 0, dPrimary),
        createGaugeFromPreset('heading', 0, 0, dPrimary),
        createGaugeFromPreset('vsi_3000', 0, 0, dPrimary)
      );
    }
    if (opts.includeEngines) {
      list.push(
        createGaugeFromPreset('twin_manifold_press', 0, 0, dEngine),
        createGaugeFromPreset('twin_rpm_dual', 0, 0, dEngine),
        createGaugeFromPreset('twin_fuel_flow', 0, 0, dEngine),
        createGaugeFromPreset('c402_dual_egt', 0, 0, dEngine),
        makeNamedPreset(
          'c402_tri_oil_cht',
          'Left 3-in-1 (Oil PSI / CYL / Temp)',
          0,
          0,
          dEngine
        ),
        makeNamedPreset(
          'c402_tri_oil_cht',
          'Right 3-in-1 (Oil PSI / CYL / Temp)',
          0,
          0,
          dEngine
        ),
        createGaugeFromPreset('dual_fuel_qty', 0, 0, dEngine)
      );
    }
    if (opts.includeSystems) {
      list.push(
        createGaugeFromPreset('c402_dual_amps', 0, 0, dSub),
        createGaugeFromPreset('ice_detector', 0, 0, dSub),
        makeNamedPreset('cowl_flap', 'Left Cowl Flap Pos', 0, 0, dSub),
        makeNamedPreset('cowl_flap', 'Right Cowl Flap Pos', 0, 0, dSub),
        createGaugeFromPreset('fire_ext_press', 0, 0, dSub),
        createGaugeFromPreset('cabin_temp', 0, 0, dSub),
        createGaugeFromPreset('cabin_heat', 0, 0, dSub)
      );
    }
  } else if (opts.aircraft === 'c172s') {
    if (opts.includeSixPack) {
      list.push(
        createGaugeFromPreset('asi', 0, 0, dPrimary),
        createGaugeFromPreset('attitude', 0, 0, dPrimary),
        createGaugeFromPreset('altimeter', 0, 0, dPrimary),
        createGaugeFromPreset('turn_coordinator', 0, 0, dPrimary),
        createGaugeFromPreset('heading', 0, 0, dPrimary),
        createGaugeFromPreset('vsi', 0, 0, dPrimary)
      );
    }
    if (opts.includeEngines) {
      const c172Fuel = createGaugeFromPreset('dual_fuel_qty', 0, 0, dEngine);
      c172Fuel.name = 'Dual Fuel Qty — Inward )( (0–26 Gal)';
      if (c172Fuel.subDials) {
        for (const sd of c172Fuel.subDials) {
          sd.scale.maxValue = 26;
          if (sd.arcs[0]) sd.arcs[0].endValue = 3.5;
          if (sd.arcs[1]) {
            sd.arcs[1].startValue = 3.5;
            sd.arcs[1].endValue = 26;
          }
          sd.ticks.major.step = 6.5;
          sd.ticks.major.endAtValue = 26;
          sd.ticks.medium.step = 3.25;
          sd.ticks.medium.endAtValue = 26;
          sd.numbers.step = 6.5;
          sd.numbers.endAtValue = 26;
          sd.numbers.customOverrides = '0=E, 6.5=1/4, 13=1/2, 19.5=3/4, 26=F';
          sd.needle.testValue = 19.5;
        }
      }

      list.push(
        createGaugeFromPreset('rpm', 0, 0, dEngine),
        c172Fuel,
        createGaugeFromPreset('oil_press', 0, 0, dSub),
        createGaugeFromPreset('oil_temp', 0, 0, dSub),
        createGaugeFromPreset('fuel_press', 0, 0, dSub)
      );
    }
    if (opts.includeSystems) {
      list.push(
        createGaugeFromPreset('cabin_heat', 0, 0, dSub),
        createGaugeFromPreset('cabin_temp', 0, 0, dSub),
        createGaugeFromPreset('fire_ext_press', 0, 0, dSub)
      );
    }
  } else {
    // pressurized_twin
    if (opts.includeSixPack) {
      list.push(
        createGaugeFromPreset('asi_c402', 0, 0, dPrimary),
        createGaugeFromPreset('attitude_ball', 0, 0, dPrimary),
        createGaugeFromPreset('altimeter', 0, 0, dPrimary),
        createGaugeFromPreset('turn_coordinator', 0, 0, dPrimary),
        createGaugeFromPreset('heading', 0, 0, dPrimary),
        createGaugeFromPreset('vsi_3000', 0, 0, dPrimary)
      );
    }
    if (opts.includeEngines) {
      list.push(
        createGaugeFromPreset('twin_manifold_press', 0, 0, dEngine),
        createGaugeFromPreset('twin_rpm_dual', 0, 0, dEngine),
        createGaugeFromPreset('twin_fuel_flow', 0, 0, dEngine),
        createGaugeFromPreset('c402_dual_egt', 0, 0, dEngine),
        makeNamedPreset(
          'c402_tri_oil_cht',
          'Left 3-in-1 (Oil / Temp)',
          0,
          0,
          dEngine
        ),
        makeNamedPreset(
          'c402_tri_oil_cht',
          'Right 3-in-1 (Oil / Temp)',
          0,
          0,
          dEngine
        ),
        createGaugeFromPreset('dual_fuel_qty', 0, 0, dEngine)
      );
    }
    if (opts.includeSystems) {
      list.push(
        createGaugeFromPreset('cabin_alt', 0, 0, dSub),
        createGaugeFromPreset('cabin_press_warn', 0, 0, dSub),
        createGaugeFromPreset('hyd_press', 0, 0, dSub),
        createGaugeFromPreset('fluid_sight', 0, 0, dSub),
        createGaugeFromPreset('ice_detector', 0, 0, dSub),
        createGaugeFromPreset('c402_dual_amps', 0, 0, dSub)
      );
    }
  }

  return list;
}

export function buildComposableAircraftSheet(
  opts: ComposablePanelOptions,
  resolution: { width: number; height: number },
  transparentBackground: boolean,
  equalSizePacking = false,
  gapPx = 2
): {
  sheet: TextureSheetConfig;
  gauges: GaugeItem[];
} {
  const profile =
    AIRCRAFT_PROFILES.find((p) => p.id === opts.aircraft) ??
    AIRCRAFT_PROFILES[0];
  let gauges = buildComposableAircraftGauges(opts);

  if (gauges.length > 0) {
    gauges = equalSizePacking
      ? autoPackUniformTight(gauges, resolution.width, resolution.height, gapPx)
      : autoPackProportionalTight(
          gauges,
          resolution.width,
          resolution.height,
          gapPx
        );
  }

  const parts: string[] = [opts.aircraft.toUpperCase()];
  if (opts.includeSixPack) parts.push('6Pack');
  if (opts.includeEngines) parts.push('Engines');
  if (opts.includeSystems) parts.push('Systems');

  const sheet: TextureSheetConfig = {
    projectName: parts.join('_'),
    width: resolution.width,
    height: resolution.height,
    backgroundColor: '#0b0d10',
    transparentBackground,
    showGrid: true,
    gridSize: resolution.width >= 4096 ? 128 : 64,
    snapToGrid: true,
    showUvOverlay: false,
    sheetTexts: opts.includePlacard
      ? [
          {
            id: uid('stxt'),
            text: profile.placardText,
            enabled: true,
            x: Math.round(resolution.width / 2),
            y: Math.round(
              resolution.height - Math.max(36, resolution.height * 0.026)
            ),
            rotationDeg: 0,
            fontFamily: 'Bahnschrift',
            fontSizePx: Math.max(18, Math.round(28 * (resolution.width / 2048))),
            fontWeight: '700',
            italic: false,
            letterSpacingPx: 2.5,
            color: '#f1f5f9',
            backgroundColor: '#181c22',
            backgroundPaddingPx: 12,
            showBackground: true,
            borderColor: '#475569',
            borderWidthPx: 2,
            opacity: 1,
            emissive: true,
            emissiveColor: '#ffe7ba',
          },
        ]
      : [],
  };

  return { sheet, gauges };
}

export type SheetTemplateId =
  | 'c402_full_sixpack_engines'
  | 'c402_six_pack'
  | 'c402_twin_cluster'
  | 'standard_six_pack'
  | 'single_engine_full'
  | 'master_4k_all'
  | 'blank_empty';

export interface SheetTemplateMeta {
  id: SheetTemplateId;
  label: string;
  defaultWidth: number;
  defaultHeight: number;
  gaugeCountLabel: string;
  description: string;
  includedSummary: string;
}

export const SHEET_TEMPLATES: SheetTemplateMeta[] = [
  {
    id: 'c402_full_sixpack_engines',
    label: 'Cessna 402C Full Panel (Six-Pack + All Twin Engines)',
    defaultWidth: 2048,
    defaultHeight: 2048,
    gaugeCountLabel: '13 C402C Instruments',
    description:
      'Complete C402C Flight Six-Pack (260 KIAS ASI with 104 kt Blue Line & 80 kt Vmca, KI-256 Flight Director, ±3000 VSI) PLUS all C402C Twin-Engine gauges on ONE sheet.',
    includedSummary:
      'C402 6-Pack + Dual MP • Dual RPM • Dual Fuel Flow (PPH) • Dual EGT )( • L & R 3-in-1 Oil/CHT/Temp • Dual Fuel Qty',
  },
  {
    id: 'c402_six_pack',
    label: 'Cessna 402C Flight "Six-Pack" Only (POH Calibrated)',
    defaultWidth: 2048,
    defaultHeight: 2048,
    gaugeCountLabel: '6 C402C Flight Gauges',
    description:
      'Primary Flight Six-Pack calibrated to Cessna 402C POH speeds (40–260 KIAS, 104 kt Blue Line, KI-256 Horizon, ±3000 fpm VSI).',
    includedSummary:
      'C402C ASI (260 kt) • KI-256 Horizon • Altimeter • Turn Coordinator • Compass • ±3000 VSI',
  },
  {
    id: 'c402_twin_cluster',
    label: 'Cessna 402C Twin-Engine Cluster Only',
    defaultWidth: 2048,
    defaultHeight: 2048,
    gaugeCountLabel: '9 Combined Twin Gauges',
    description:
      'C402C TSIO-520-VB powerplant instruments only: Dual EGT )(, L & R 3-in-1 Oil/CHT/Temp, Dual MP, Dual RPM, Dual Fuel Flow PPH, Dual Fuel Qty, Dual Amps )(, and De-Ice.',
    includedSummary:
      'Dual EGT )( • L & R 3-in-1 Oil/CHT/Temp • Dual MP • Dual RPM • Dual Fuel Flow • Dual Fuel Qty • Dual Amps )( • De-Ice',
  },
  {
    id: 'standard_six_pack',
    label: 'Standard Single-Engine GA "Six-Pack" (C172)',
    defaultWidth: 2048,
    defaultHeight: 2048,
    gaugeCountLabel: '6 GA Primary Gauges',
    description:
      'Classic 2×3 single-engine GA flight Six-Pack (40–200 KIAS ASI, Football Mask Horizon, Altimeter, Turn Coordinator, Compass, ±2000 VSI).',
    includedSummary:
      'GA ASI (200 kt) • Football Horizon • Altimeter • Turn Coordinator • Compass • ±2000 VSI',
  },
  {
    id: 'single_engine_full',
    label: 'Single-Engine GA Full Panel (6-Pack + Engine)',
    defaultWidth: 2048,
    defaultHeight: 2048,
    gaugeCountLabel: '11 GA Instruments',
    description:
      'Single-Engine GA Six-Pack combined with RPM Tachometer, Dual L/R Fuel Qty, Oil Pressure, Oil Temp, and Fuel Pressure on one sheet.',
    includedSummary:
      'GA 6-Pack + Tachometer • Dual Fuel Qty • Oil Press • Oil Temp • Fuel Press',
  },
  {
    id: 'master_4k_all',
    label: 'Cessna 402C Master Complete Atlas (4K — Flight + Engines + Systems)',
    defaultWidth: 4096,
    defaultHeight: 4096,
    gaugeCountLabel: '20 C402C Gauges',
    description:
      'Full 4096×4096 master sheet with C402C Six-Pack, all Twin-Engine gauges, Dual Amps )(, De-Ice Boot Pressure, L/R Cowl Flaps, Cabin Temp/Heat, and Fire Ext.',
    includedSummary:
      'C402C 6-Pack + All Twin Engine Gauges + De-Ice + Cowl Flaps + Cabin + Fire Ext',
  },
  {
    id: 'blank_empty',
    label: 'Blank Empty Sheet (Custom Layout)',
    defaultWidth: 2048,
    defaultHeight: 2048,
    gaugeCountLabel: '0 Instruments',
    description:
      'Start with a clean empty texture sheet and manually add only the specific instruments and placards your aircraft needs.',
    includedSummary: 'Empty canvas ready for custom gauge placement',
  },
];

export function createProjectFromSheetTemplate(
  templateId: SheetTemplateId,
  overrideResolution?: { width: number; height: number },
  transparentBackground = false
): {
  sheet: TextureSheetConfig;
  gauges: GaugeItem[];
} {
  const meta =
    SHEET_TEMPLATES.find((t) => t.id === templateId) ?? SHEET_TEMPLATES[0];
  const res = {
    width: overrideResolution?.width ?? meta.defaultWidth,
    height: overrideResolution?.height ?? meta.defaultHeight,
  };

  if (templateId === 'c402_full_sixpack_engines') {
    return buildComposableAircraftSheet(
      {
        aircraft: 'c402c',
        includeSixPack: true,
        includeEngines: true,
        includeSystems: false,
        includePlacard: false,
      },
      res,
      transparentBackground
    );
  }
  if (templateId === 'c402_six_pack') {
    return buildComposableAircraftSheet(
      {
        aircraft: 'c402c',
        includeSixPack: true,
        includeEngines: false,
        includeSystems: false,
        includePlacard: false,
      },
      res,
      transparentBackground,
      true
    );
  }
  if (templateId === 'c402_twin_cluster') {
    const built = buildComposableAircraftSheet(
      {
        aircraft: 'c402c',
        includeSixPack: false,
        includeEngines: true,
        includeSystems: false,
        includePlacard: false,
      },
      res,
      transparentBackground,
      true
    );
    const extra = [
      ...built.gauges,
      createGaugeFromPreset('c402_dual_amps', 0, 0, 580),
      createGaugeFromPreset('ice_detector', 0, 0, 580),
    ];
    return {
      sheet: { ...built.sheet, projectName: 'C402C_Twin_Engines' },
      gauges: autoPackUniformTight(extra, res.width, res.height, 2),
    };
  }
  if (templateId === 'standard_six_pack') {
    return buildComposableAircraftSheet(
      {
        aircraft: 'c172s',
        includeSixPack: true,
        includeEngines: false,
        includeSystems: false,
        includePlacard: false,
      },
      res,
      transparentBackground,
      true
    );
  }
  if (templateId === 'single_engine_full') {
    return buildComposableAircraftSheet(
      {
        aircraft: 'c172s',
        includeSixPack: true,
        includeEngines: true,
        includeSystems: false,
        includePlacard: false,
      },
      res,
      transparentBackground
    );
  }
  if (templateId === 'master_4k_all') {
    return buildComposableAircraftSheet(
      {
        aircraft: 'c402c',
        includeSixPack: true,
        includeEngines: true,
        includeSystems: true,
        includePlacard: false,
      },
      res,
      transparentBackground
    );
  }

  return {
    sheet: {
      projectName: 'Blank_Instrument_Sheet',
      width: res.width,
      height: res.height,
      backgroundColor: '#0b0d10',
      transparentBackground,
      showGrid: true,
      gridSize: res.width >= 4096 ? 128 : 64,
      snapToGrid: true,
      showUvOverlay: false,
      sheetTexts: [],
    },
    gauges: [],
  };
}

export function createStarterProject(): {
  sheet: TextureSheetConfig;
  gauges: GaugeItem[];
} {
  return createProjectFromSheetTemplate('c402_full_sixpack_engines');
}
