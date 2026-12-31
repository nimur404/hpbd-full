import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<{ url?: string }>();
    const isHttpException = exception instanceof HttpException;
    const statusCode = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse = isHttpException ? exception.getResponse() : undefined;
    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : typeof exceptionResponse === 'object' && exceptionResponse !== null
          ? (exceptionResponse as { message?: string | string[] }).message
          : undefined;

    if (!isHttpException) this.logger.error(exception);

    httpAdapter.reply(
      ctx.getResponse(),
      {
        success: false,
        error: {
          statusCode,
          message: message ?? (statusCode >= 500 ? 'Internal server error' : 'Request failed'),
          ...(isHttpException && typeof exceptionResponse === 'object' && exceptionResponse !== null
            ? { details: (exceptionResponse as { message?: string | string[] }).message }
            : {}),
          path: request.url,
        },
      },
      statusCode,
    );
  }
}
