import { contextBridge, ipcRenderer } from 'electron';

export interface ExportBundleItem {
  suffix: string;
  ext: 'png' | 'json';
  content: string;
}

const api = {
  getSystemFonts: (): Promise<string[]> => ipcRenderer.invoke('system:get-fonts'),
  savePng: (payload: {
    defaultName: string;
    dataUrl: string;
  }): Promise<{ canceled: boolean; filePath?: string }> =>
    ipcRenderer.invoke('dialog:save-png', payload),
  exportBundle: (payload: {
    baseName: string;
    files: ExportBundleItem[];
  }): Promise<{ canceled: boolean; directory?: string; files?: string[] }> =>
    ipcRenderer.invoke('dialog:export-bundle', payload),
  saveProject: (payload: {
    defaultName: string;
    json: string;
  }): Promise<{ canceled: boolean; filePath?: string }> =>
    ipcRenderer.invoke('dialog:save-project', payload),
  openProject: (): Promise<{ canceled: boolean; filePath?: string; json?: string }> =>
    ipcRenderer.invoke('dialog:open-project'),
  loadUserPresets: (): Promise<{ gaugePresets: unknown[]; sheetPresets: unknown[] }> =>
    ipcRenderer.invoke('presets:load'),
  saveUserPresets: (data: {
    gaugePresets: unknown[];
    sheetPresets: unknown[];
  }): Promise<{ ok: boolean; filePath?: string }> =>
    ipcRenderer.invoke('presets:save', data),
  platform: process.platform,
};

contextBridge.exposeInMainWorld('mldxApi', api);

