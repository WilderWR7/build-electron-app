import { ChildProcessWithoutNullStreams } from 'node:child_process';
import http from 'node:http';
import {
  NEST_HOST,
  NEST_PORT,
  getNestEntry,
  getNestRootPath,
} from './config';
import { Logger } from './logger';
import { spawnProcess } from './process';

export class NestRuntime {
  private child?: ChildProcessWithoutNullStreams;

  constructor(private readonly logger: Logger) {}

  async start(): Promise<void> {
    const mainFile = getNestEntry();
    const nestRootPath = getNestRootPath();

    this.logger.info('Starting NestJS runtime', {
      mainFile,
      nestRootPath,
      host: NEST_HOST,
      port: NEST_PORT,
    });

    this.child = spawnProcess(process.execPath, [mainFile], {
      cwd: nestRootPath,
      env: {
        ...process.env,
        ELECTRON_RUN_AS_NODE: '1',
        NODE_ENV: 'production',
        HOST: NEST_HOST,
        PORT: String(NEST_PORT),
      },
    });

    this.child.stdout.on('data', (chunk: Buffer) => {
      this.logger.info('NestJS stdout', { message: chunk.toString().trim() });
    });

    this.child.stderr.on('data', (chunk: Buffer) => {
      this.logger.error('NestJS stderr', chunk.toString().trim());
    });

    this.child.on('exit', (code) => {
      this.logger.info('NestJS process exited', { code });
    });

    await waitForNest();
  }

  stop(): void {
    if (!this.child || this.child.killed) {
      return;
    }

    this.logger.info('Stopping NestJS runtime');
    this.child.kill();
  }
}

export function waitForNest(): Promise<void> {
  const startedAt = Date.now();
  const timeoutMs = 60_000;

  return new Promise((resolve, reject) => {
    const check = () => {
      const request = http.get(
        `http://${NEST_HOST}:${NEST_PORT}/users`,
        (response) => {
          response.resume();
          resolve();
        },
      );

      request.on('error', () => {
        if (Date.now() - startedAt > timeoutMs) {
          reject(new Error('NestJS no respondio a tiempo.'));
          return;
        }

        setTimeout(check, 1000);
      });

      request.setTimeout(1000, () => {
        request.destroy();
      });
    };

    check();
  });
}
