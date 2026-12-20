import { UserPresetsStore } from '../types/instrument';

const LOCAL_STORAGE_KEY = 'mldx_user_presets_v1';

export async function loadUserPresetsFromDisk(): Promise<UserPresetsStore> {
  if (window.mldxApi?.loadUserPresets) {
    try {
      const data = await window.mldxApi.loadUserPresets();
      return {
        gaugePresets: Array.isArray(data?.gaugePresets) ? data.gaugePresets : [],
        sheetPresets: Array.isArray(data?.sheetPresets) ? data.sheetPresets : [],
      };
    } catch {
      // Fallback to localStorage
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        gaugePresets: Array.isArray(parsed?.gaugePresets)
          ? parsed.gaugePresets
          : [],
        sheetPresets: Array.isArray(parsed?.sheetPresets)
          ? parsed.sheetPresets
          : [],
      };
    }
  } catch {
    // Ignore parse error
  }

  return { gaugePresets: [], sheetPresets: [] };
}

export async function saveUserPresetsToDisk(
  store: UserPresetsStore
): Promise<void> {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }

  if (window.mldxApi?.saveUserPresets) {
    await window.mldxApi.saveUserPresets(store);
  }
}
