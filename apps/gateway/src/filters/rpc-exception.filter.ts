import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Response } from 'express';

/**
 * Catches all exceptions thrown in the gateway — including HttpException,
 * RpcException, and plain objects emitted by the TCP transport when a
 * downstream microservice returns an error response.
 */
@Catch()
export class RpcExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const body = exception.getResponse() as any;
      return response.status(exception.getStatus()).json({
        statusCode: exception.getStatus(),
        message: typeof body === 'object' ? body.message : body,
      });
    }

    const error =
      exception instanceof RpcException
        ? exception.getError()
        : exception;

    const statusCode =
      typeof error === 'object' && error !== null && (error as any).statusCode
        ? (error as any).statusCode
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      typeof error === 'object' && error !== null && (error as any).message
        ? (error as any).message
        : 'An unexpected error occurred';

    response.status(statusCode).json({ statusCode, message });
  }
}
