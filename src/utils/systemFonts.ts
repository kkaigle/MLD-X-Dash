const DEFAULT_AVIATION_FONTS = [
  'Bahnschrift',
  'Franklin Gothic Medium',
  'Segoe UI',
  'Arial',
  'Arial Narrow',
  'Consolas',
  'Tahoma',
  'Trebuchet MS',
  'Verdana',
  'Impact',
  'Microsoft Sans Serif',
  'Lucida Sans Unicode',
  'Lucida Console',
  'Courier New',
  'Calibri',
  'Cambria',
  'Georgia',
  'Times New Roman',
];

export async function loadAvailableSystemFonts(): Promise<string[]> {
  const discovered = new Set<string>(DEFAULT_AVIATION_FONTS);

  // 1. Query Electron main process OS font enumerator (Windows InstalledFontCollection / macOS SPFontsDataType)
  if (window.mldxApi?.getSystemFonts) {
    try {
      const osFonts = await window.mldxApi.getSystemFonts();
      for (const f of osFonts) {
        if (f && !f.startsWith('@')) {
          discovered.add(f.trim());
        }
      }
    } catch {
      // Ignore fallback error
    }
  }

  // 2. Query Chromium Local Font Access API (enumerates user-installed + system fonts on Windows & macOS)
  if (typeof window.queryLocalFonts === 'function') {
    try {
      const localFonts = await window.queryLocalFonts();
      for (const item of localFonts) {
        if (item.family && !item.family.startsWith('@')) {
          discovered.add(item.family.trim());
        }
      }
    } catch {
      // Ignore permission or browser fallback error
    }
  }

  return Array.from(discovered).sort((a, b) => a.localeCompare(b));
}

