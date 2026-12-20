# MLD-X-Dash — Aircraft Instrument Texture Studio

Desktop studio for designing and exporting high-resolution aircraft instrument texture atlases (Airspeed Indicators, Altimeters, Vertical Speed Indicators, Tachometers, Compass Cards, Engine Sub-Gauges, and cockpit placards).

Built with **Electron + React + TypeScript** so it compiles cleanly into a standalone **Windows `.exe`** today and compiles directly to **macOS `.dmg` / `.app`** when migrating later.

## Key Features
- **Custom Sheet Resolution & Packing**: Choose standard power-of-two resolutions (`512×512` up to `8192×8192` or non-square `2048×1024`, `4096×2048`, plus custom sizes), drag-and-resize instruments with grid snapping, or click **Auto-Pack**.
- **Deep Parametric Gauge Editing**:
  - **Dial Face & Cutouts**: Custom background color or transparent alpha face, outer bezel ring, graduation baseline ring, 3D center pivot crosshairs, and Kollsman/Hobbs drum window cutouts (with optional **Transparent Alpha Hole Punch** for 3D rotating drums behind the face).
  - **Tick Marks**: Independent Major, Medium, and Minor tick tiers with custom step intervals, start/end value limits, length, thickness, shape (crisp square, round, pointed), color, and night-emission glow color.
  - **Color Operating Arcs & Radial Limits**: Add White flap arcs ($V_{SO}$–$V_{FE}$), Green normal operating arcs, Yellow caution ranges, and Red $V_{NE}$ radial limit lines.
  - **Scale Numerals & Manual Text with System Fonts**: Automatically discovers all installed **Windows system fonts** (and macOS fonts on Mac). Supports upright or radially rotated numbers, custom overrides (`0=N, 90=E, 180=S, 270=W`), arbitrary custom text labels, **curved circular arc text**, and global cockpit placards.
  - **3D-Friendly Optional Needles**: Set needles to **Off**, **Preview Window Only** (test sweep accuracy without baking the needle onto your 3D dial texture), or **Bake onto Texture Sheet**, plus optional separate **Needle Sprite Sheet** export.
- **Live Gauge Preview Window**: Docked high-DPI preview with Day/Night lighting toggle, interactive needle calibration slider, live 3D needle angle readout, and a **Pop Out Window** mode for dual-monitor setups.
- **Multi-Layer Exports & Project Save/Load**:
  - `_Albedo.png` — Main instrument diffuse/albedo texture sheet
  - `_Emission.png` — Night backlighting / emissive mask
  - `_Needles.png` & `_Needles_Emission.png` — Transparent upright needle sprite sheets
  - `_UV_Guide.png` — Wireframe UV & pivot alignment overlay
  - `_UV_Layout.json` — Exact DirectX & OpenGL/Blender normalized UVs and needle animation angles
  - `.mldx.json` — Full editable project save/open

## Commands

### Run Desktop App Locally
```powershell
npm.cmd start
```

### Compile Standalone Windows Executable (`.exe`)
```powershell
npm.cmd run dist:win
```
Outputs both a standalone portable executable (`release\MLD-X-Dash 1.0.0.exe`) and an unpacked desktop build (`release\win-unpacked\MLD-X-Dash.exe`).

### Compile macOS Application (`.dmg` / `.zip` on Mac)
```bash
npm run dist:mac
```

