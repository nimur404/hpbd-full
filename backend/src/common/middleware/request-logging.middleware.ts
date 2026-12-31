import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

const completedApiRequests: number[] = [];

function recordApiRequest(now = Date.now()): void {
  const cutoff = now - 3000;
  while (completedApiRequests.length && completedApiRequests[0] < cutoff) completedApiRequests.shift();
  completedApiRequests.push(now);
}

export function getApiRequestsInLastThreeSeconds(now = Date.now()): number {
  const cutoff = now - 3000;
  while (completedApiRequests.length && completedApiRequests[0] < cutoff) completedApiRequests.shift();
  return completedApiRequests.length;
}

@Injectable()
export class RequestLoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(request: Request, response: Response, next: NextFunction): void {
    const startedAt = performance.now();

    response.once('finish', () => {
      if (request.path.startsWith('/api/v1/')) recordApiRequest();
      const durationMs = Math.round(performance.now() - startedAt);
      this.logger.log(
        `${request.method} ${request.path} ${response.statusCode} ${durationMs}ms`,
      );
    });

    next();
  }
}
