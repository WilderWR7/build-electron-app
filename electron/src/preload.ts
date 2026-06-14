import { contextBridge, ipcRenderer } from 'electron';

type StatusHandler = (status: string) => void;

let latestStatus = 'Inicializando...';

ipcRenderer.on('bootstrap:status', (_event, status: unknown) => {
  if (typeof status !== 'string') {
    return;
  }

  latestStatus = status;
  updateLoadingStatus(status);
});

window.addEventListener('DOMContentLoaded', () => {
  updateLoadingStatus(latestStatus);
});

contextBridge.exposeInMainWorld('wildsystems', {
  onStatus(handler: StatusHandler) {
    if (typeof handler !== 'function') {
      return () => undefined;
    }

    const listener = (_event: Electron.IpcRendererEvent, status: unknown) => {
      if (typeof status === 'string') {
        handler(status);
      }
    };

    ipcRenderer.on('bootstrap:status', listener);

    return () => {
      ipcRenderer.removeListener('bootstrap:status', listener);
    };
  },
});

function updateLoadingStatus(status: string): void {
  const element = document.getElementById('status');

  if (element) {
    element.textContent = status;
  }
}
