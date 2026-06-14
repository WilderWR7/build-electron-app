import { app } from 'electron';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

export const APP_NAME = 'WildSystems Inventory';
export const NEST_HOST = '127.0.0.1';
export const NEST_PORT = 3000;

export const programDataDir = path.join(
  process.env.ProgramData ?? 'C:\\ProgramData',
  'WildSystems',
  'Inventory',
);

export const paths = {
  data: programDataDir,
  config: path.join(programDataDir, 'config'),
  logs: path.join(programDataDir, 'logs'),
};

export function ensurePersistentDirectories(): void {
  for (const dir of Object.values(paths)) {
    mkdirSync(dir, { recursive: true });
  }
}

export function getAppPath(...segments: string[]): string {
  return path.join(app.getAppPath(), ...segments);
}

export function getExtraResourcePath(...segments: string[]): string {
  const root = getExtraResourceRoot();
  return path.join(root, ...segments);
}

export function getReactEntry(): string {
  return getAppPath('react', 'dist', 'index.html');
}

export function getNestEntry(): string {
  return getExtraResourcePath('nest', 'dist', 'main.js');
}

export function getNestRootPath(): string {
  return getExtraResourcePath('nest');
}

export function getRuntimeDiagnostics(): Record<string, unknown> {
  const nestRootPath = getNestRootPath();
  const nestEntryPath = getNestEntry();
  const nestEnvPath = path.join(nestRootPath, '.env');

  return {
    isPackaged: app.isPackaged,
    appPath: app.getAppPath(),
    resourcesPath: process.resourcesPath,
    extraResourceRoot: getExtraResourceRoot(),
    nestRootPath,
    nestRootExists: existsSync(nestRootPath),
    nestEntryPath,
    nestEntryExists: existsSync(nestEntryPath),
    nestEnvPath,
    nestEnvExists: existsSync(nestEnvPath),
  };
}

function getExtraResourceRoot(): string {
  return app.isPackaged ? process.resourcesPath : app.getAppPath();
}
