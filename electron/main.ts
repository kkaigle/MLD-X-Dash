import { app, BrowserWindow, dialog, ipcMain, session } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { execFile } from 'child_process';

let mainWindow: BrowserWindow | null = null;
let cachedFonts: string[] | null = null;

function enumerateSystemFontsOS(): Promise<string[]> {
  if (cachedFonts && cachedFonts.length > 0) {
    return Promise.resolve(cachedFonts);
  }

  return new Promise((resolve) => {
    const fallbackFonts = [
      'Arial',
      'Arial Narrow',
      'Bahnschrift',
      'Calibri',
      'Cambria',
      'Candara',
      'Consolas',
      'Constantia',
      'Corbel',
      'Courier New',
      'Franklin Gothic Medium',
      'Georgia',
      'Impact',
      'Lucida Console',
      'Lucida Sans Unicode',
      'Microsoft Sans Serif',
      'Palatino Linotype',
      'Segoe UI',
      'Segoe UI Semibold',
      'Sitka Text',
      'Sylfaen',
      'Tahoma',
      'Times New Roman',
      'Trebuchet MS',
      'Verdana',
    ];

    if (process.platform === 'win32') {
      const psCommand =
        '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; Add-Type -AssemblyName System.Drawing; (New-Object System.Drawing.Text.InstalledFontCollection).Families | ForEach-Object { $_.Name }';
      execFile(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-Command', psCommand],
        { timeout: 8000, maxBuffer: 4 * 1024 * 1024 },
        (err, stdout) => {
          if (err || !stdout) {
            resolve(fallbackFonts);
            return;
          }
          const list = stdout
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter((s) => s.length > 0 && !s.startsWith('@'));
          const unique = Array.from(new Set([...list, ...fallbackFonts])).sort((a, b) =>
            a.localeCompare(b)
          );
          cachedFonts = unique;
          resolve(unique);
        }
      );
    } else if (process.platform === 'darwin') {
      // macOS font enumeration for future Mac build
      execFile(
        '/usr/sbin/system_profiler',
        ['SPFontsDataType', '-json'],
        { timeout: 10000, maxBuffer: 16 * 1024 * 1024 },
        (err, stdout) => {
          const macDefaults = [
            'Helvetica Neue',
            'Helvetica',
            'SF Pro Display',
            'Avenir Next',
            'DIN Alternate',
            'DIN Condensed',
            'Futura',
            'Gill Sans',
            'Menlo',
            'Monaco',
            'Arial',
            'Courier New',
            'Verdana',
          ];
          if (err || !stdout) {
            resolve(macDefaults);
            return;
          }
          try {
            const parsed = JSON.parse(stdout);
            const entries = parsed?.SPFontsDataType ?? [];
            const families: string[] = [];
            for (const entry of entries) {
              if (Array.isArray(entry?.typefaces)) {
                for (const tf of entry.typefaces) {
                  if (typeof tf?.family === 'string' && tf.family.trim()) {
                    families.push(tf.family.trim());
                  }
                }
              }
            }
            const unique = Array.from(new Set([...families, ...macDefaults])).sort((a, b) =>
              a.localeCompare(b)
            );
            cachedFonts = unique;
            resolve(unique);
          } catch {
            resolve(macDefaults);
          }
        }
      );
    } else {
      resolve(fallbackFonts);
    }
  });
}

function dataUrlToBuffer(dataUrl: string): Buffer {
  const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, '');
  return Buffer.from(base64, 'base64');
}

function createWindow() {
  // Automatically grant local-fonts permission so Chromium queryLocalFonts() works without prompts
  session.defaultSession.setPermissionCheckHandler((_webContents, permission) => {
    if ((permission as string) === 'local-fonts') return true;
    return false;
  });

  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    if ((permission as string) === 'local-fonts') {
      callback(true);
      return;
    }
    callback(false);
  });

  mainWindow = new BrowserWindow({
    width: 1480,
    height: 920,
    minWidth: 1120,
    minHeight: 720,
    backgroundColor: '#d4d0c8',
    title: 'MLD-X-Dash - Aircraft Instrument Texture Utility',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Allow popping out the live gauge preview window as a native floating OS window
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url === 'about:blank' || url === '') {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 580,
          height: 660,
          minWidth: 400,
          minHeight: 460,
          backgroundColor: '#d4d0c8',
          title: 'Gauge Preview',
          autoHideMenuBar: true,
        },
      };
    }
    return { action: 'deny' };
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function getUserPresetsFilePath(): string {
  return path.join(app.getPath('userData'), 'user-presets.json');
}

app.whenReady().then(() => {
  // Pre-warm system font cache in background
  enumerateSystemFontsOS().catch(() => {});

  ipcMain.handle('system:get-fonts', async () => {
    return enumerateSystemFontsOS();
  });

  ipcMain.handle('presets:load', async () => {
    try {
      const p = getUserPresetsFilePath();
      if (!fs.existsSync(p)) {
        return { gaugePresets: [], sheetPresets: [] };
      }
      const raw = await fs.promises.readFile(p, 'utf-8');
      return JSON.parse(raw);
    } catch {
      return { gaugePresets: [], sheetPresets: [] };
    }
  });

  ipcMain.handle('presets:save', async (_event, data: unknown) => {
    const p = getUserPresetsFilePath();
    await fs.promises.mkdir(path.dirname(p), { recursive: true });
    await fs.promises.writeFile(p, JSON.stringify(data, null, 2), 'utf-8');
    return { ok: true, filePath: p };
  });

  ipcMain.handle(
    'dialog:save-png',
    async (_event, payload: { defaultName: string; dataUrl: string }) => {
      if (!mainWindow) return { canceled: true };
      const result = await dialog.showSaveDialog(mainWindow, {
        title: 'Export Instrument Texture PNG',
        defaultPath: payload.defaultName || 'Instrument_Sheet.png',
        filters: [{ name: 'PNG Image', extensions: ['png'] }],
      });
      if (result.canceled || !result.filePath) {
        return { canceled: true };
      }
      await fs.promises.writeFile(result.filePath, dataUrlToBuffer(payload.dataUrl));
      return { canceled: false, filePath: result.filePath };
    }
  );

  ipcMain.handle(
    'dialog:export-bundle',
    async (
      _event,
      payload: {
        baseName: string;
        files: Array<{ suffix: string; ext: 'png' | 'json'; content: string }>;
      }
    ) => {
      if (!mainWindow) return { canceled: true };
      const result = await dialog.showOpenDialog(mainWindow, {
        title: 'Select Folder to Export Texture Layers',
        properties: ['openDirectory', 'createDirectory'],
        buttonLabel: 'Export Here',
      });
      if (result.canceled || result.filePaths.length === 0) {
        return { canceled: true };
      }
      const targetDir = result.filePaths[0];
      const safeBase = (payload.baseName || 'Aircraft_Instruments').replace(
        /[<>:"/\\|?*]+/g,
        '_'
      );
      const writtenFiles: string[] = [];

      for (const item of payload.files) {
        const fileName = `${safeBase}${item.suffix}.${item.ext}`;
        const fullPath = path.join(targetDir, fileName);
        if (item.ext === 'png') {
          await fs.promises.writeFile(fullPath, dataUrlToBuffer(item.content));
        } else {
          await fs.promises.writeFile(fullPath, item.content, 'utf-8');
        }
        writtenFiles.push(fullPath);
      }

      return { canceled: false, directory: targetDir, files: writtenFiles };
    }
  );

  ipcMain.handle(
    'dialog:save-project',
    async (_event, payload: { defaultName: string; json: string }) => {
      if (!mainWindow) return { canceled: true };
      const result = await dialog.showSaveDialog(mainWindow, {
        title: 'Save Instrument Sheet Project',
        defaultPath: payload.defaultName || 'Cockpit_Sheet.mldx.json',
        filters: [
          { name: 'MLD-X-Dash Project', extensions: ['mldx.json', 'json'] },
        ],
      });
      if (result.canceled || !result.filePath) {
        return { canceled: true };
      }
      await fs.promises.writeFile(result.filePath, payload.json, 'utf-8');
      return { canceled: false, filePath: result.filePath };
    }
  );

  ipcMain.handle('dialog:open-project', async () => {
    if (!mainWindow) return { canceled: true };
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Open Instrument Sheet Project',
      properties: ['openFile'],
      filters: [
        { name: 'MLD-X-Dash Project', extensions: ['json'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (result.canceled || result.filePaths.length === 0) {
      return { canceled: true };
    }
    const filePath = result.filePaths[0];
    const json = await fs.promises.readFile(filePath, 'utf-8');
    return { canceled: false, filePath, json };
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
