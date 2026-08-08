import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

/**
 * Приводит ответы с ошибками к схеме Error из описания API: { error: string }.
 * Перехватывает все исключения, а не только HttpException: непредвиденные
 * ошибки не утекают наружу стектрейсом, а логируются и отдаются как 500.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      response
        .status(exception.getStatus())
        .json({ error: this.getMessage(exception) });
      return;
    }

    this.logger.error(
      'Непредвиденная ошибка',
      exception instanceof Error ? exception.stack : String(exception),
    );

    response
      .status(HttpStatus.INTERNAL_SERVER_ERROR)
      .json({ error: 'Внутренняя ошибка сервера' });
  }

  private getMessage(exception: HttpException): string {
    const body = exception.getResponse();

    if (typeof body === 'string') {
      return body;
    }

    const message = (body as { message?: string | string[] }).message;

    if (Array.isArray(message)) {
      return message.join(', ');
    }

    return message ?? exception.message;
  }
}
