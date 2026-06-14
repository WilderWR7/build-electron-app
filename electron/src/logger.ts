import { appendFileSync } from 'node:fs';
import path from 'node:path';
import { paths } from './config';

export class Logger {
  private readonly logFile = path.join(paths.logs, 'app.log');

  info(message: string, meta?: Record<string, unknown>): void {
    this.write('INFO', message, meta);
  }

  error(message: string, error?: unknown): void {
    this.write('ERROR', message, this.serializeError(error));
  }

  private write(
    level: 'INFO' | 'ERROR',
    message: string,
    meta?: Record<string, unknown>,
  ): void {
    const payload = {
      time: new Date().toISOString(),
      level,
      message,
      ...this.redact(meta),
    };

    appendFileSync(this.logFile, `${JSON.stringify(payload)}\n`, 'utf8');
  }

  private serializeError(error: unknown): Record<string, unknown> | undefined {
    if (!error) {
      return undefined;
    }

    if (error instanceof Error) {
      return { name: error.name, message: error.message, stack: error.stack };
    }

    return { message: String(error) };
  }

  private redact(meta?: Record<string, unknown>): Record<string, unknown> {
    if (!meta) {
      return {};
    }

    const result: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(meta)) {
      result[key] = /password|secret|token|connection/i.test(key)
        ? '[redacted]'
        : value;
    }

    return result;
  }
}
