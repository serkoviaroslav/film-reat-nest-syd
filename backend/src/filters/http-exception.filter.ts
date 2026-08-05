import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';

/**
 * Приводит ответы с ошибками к схеме Error из описания API: { error: string }.
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = exception.getStatus();
    const body = exception.getResponse();
    const error =
      typeof body === 'string'
        ? body
        : (body as { message?: string | string[] }).message ??
          exception.message;

    response.status(status).json({
      error: Array.isArray(error) ? error.join(', ') : error,
    });
  }
}
