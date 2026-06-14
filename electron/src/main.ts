import {
  BrowserWindow,
  app,
  globalShortcut,
  protocol,
  shell,
} from 'electron';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  APP_NAME,
  NEST_PORT,
  ensurePersistentDirectories,
  getReactEntry,
  getRuntimeDiagnostics,
} from './config';
import { Logger } from './logger';
import { NestRuntime, waitForNest } from './nest';

let mainWindow: BrowserWindow | undefined;
let loadingWindow: BrowserWindow | undefined;
let nestRuntime: NestRuntime | undefined;
let currentStatus = 'Inicializando...';

const singleInstanceLock = app.requestSingleInstanceLock();

if (!singleInstanceLock) {
  app.quit();
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) {
      mainWindow.restore();
    }

    mainWindow.focus();
  }
});

app.whenReady().then(async () => {
  ensurePersistentDirectories();
  const logger = new Logger();
  const useExternalNest = process.env.ELECTRON_USE_EXTERNAL_NEST === '1';

  globalShortcut.register('CommandOrControl+Shift+I', toggleFocusedDevTools);

  if (!app.isPackaged) {
    globalShortcut.register('F12', toggleFocusedDevTools);
  }

  protocol.registerFileProtocol('app', (request, callback) => {
    const url = new URL(request.url);
    const requestedPath = decodeURIComponent(url.pathname);
    const distDir = path.dirname(getReactEntry());
    callback({ path: path.join(distDir, requestedPath) });
  });

  createLoadingWindow();
  setStatus('Inicializando aplicacion...');

  try {
    logger.info('Application bootstrap started', {
      name: APP_NAME,
      version: app.getVersion(),
      useExternalNest,
      ...getRuntimeDiagnostics(),
    });

    if (useExternalNest) {
      setStatus('Esperando servidor local...');
      await waitForNest();
      setStatus('Abriendo aplicacion...');
      await createMainWindow();
      loadingWindow?.close();
      loadingWindow = undefined;
      return;
    }

    setStatus('Iniciando servidor local...');
    nestRuntime = new NestRuntime(logger);
    await nestRuntime.start();

    setStatus('Abriendo aplicacion...');
    await createMainWindow();

    loadingWindow?.close();
    loadingWindow = undefined;
  } catch (error) {
    logger.error('Application bootstrap failed', error);
    setStatus(
      error instanceof Error
        ? `No se pudo iniciar: ${error.message}`
        : 'No se pudo iniciar la aplicacion.',
    );
  }
});

app.on('window-all-closed', () => {
  nestRuntime?.stop();
  app.quit();
});

app.on('before-quit', () => {
  globalShortcut.unregisterAll();
  nestRuntime?.stop();
});

function createLoadingWindow(): void {
  loadingWindow = new BrowserWindow({
    width: 520,
    height: 320,
    resizable: false,
    title: APP_NAME,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  loadingWindow.setMenu(null);
  void loadingWindow.loadFile(path.join(__dirname, 'loading.html'));

  loadingWindow.webContents.on('did-finish-load', () => {
    setStatus(currentStatus);
  });

  secureWindow(loadingWindow);
}

async function createMainWindow(): Promise<void> {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    title: APP_NAME,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  mainWindow.setMenu(null);
  secureWindow(mainWindow);

  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  const devServerUrl = process.env.ELECTRON_DEV_SERVER_URL;

  if (devServerUrl) {
    await waitForUrl(devServerUrl, 60_000);
    await mainWindow.loadURL(devServerUrl);
    return;
  }

  await mainWindow.loadURL(pathToFileURL(getReactEntry()).toString());
}

function secureWindow(window: BrowserWindow): void {
  const devServerUrl = process.env.ELECTRON_DEV_SERVER_URL;
  const contentSecurityPolicy = devServerUrl
    ? "default-src 'self' http://127.0.0.1:5173; script-src 'self' 'unsafe-inline' 'unsafe-eval' http://127.0.0.1:5173; style-src 'self' 'unsafe-inline' http://127.0.0.1:5173; img-src 'self' data: http://127.0.0.1:5173; connect-src 'self' http://127.0.0.1:3000 http://127.0.0.1:5173 ws://127.0.0.1:5173;"
    : "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' http://127.0.0.1:3000;";

  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  window.webContents.on('will-navigate', (event, url) => {
    const allowedOrigins = [
      'file://',
      'app://',
      'http://127.0.0.1:5173',
      `http://127.0.0.1:${NEST_PORT}`,
    ];

    if (!allowedOrigins.some((origin) => url.startsWith(origin))) {
      event.preventDefault();
      void shell.openExternal(url);
    }
  });

  window.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [contentSecurityPolicy],
      },
    });
  });
}

function setStatus(status: string): void {
  currentStatus = status;
  loadingWindow?.webContents.send('bootstrap:status', status);
}

function toggleFocusedDevTools(): void {
  const focusedWindow = BrowserWindow.getFocusedWindow();

  if (!focusedWindow) {
    return;
  }

  const { webContents } = focusedWindow;

  if (webContents.isDevToolsOpened()) {
    webContents.closeDevTools();
    return;
  }

  webContents.openDevTools({ mode: 'detach' });
}

function waitForUrl(url: string, timeoutMs: number): Promise<void> {
  const startedAt = Date.now();

  return new Promise((resolve, reject) => {
    const check = () => {
      const request = http.get(url, (response) => {
        response.resume();
        resolve();
      });

      request.on('error', () => {
        if (Date.now() - startedAt > timeoutMs) {
          reject(new Error(`La interfaz React no respondio en ${url}.`));
          return;
        }

        setTimeout(check, 500);
      });

      request.setTimeout(1000, () => {
        request.destroy();
      });
    };

    check();
  });
}
