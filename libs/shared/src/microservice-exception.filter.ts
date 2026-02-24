import { ArgumentsHost, Catch, HttpException, HttpStatus } from '@nestjs/common';
import { BaseRpcExceptionFilter, RpcException } from '@nestjs/microservices';
import { Observable, throwError } from 'rxjs';

/**
 * Normalizes all exceptions thrown in TCP message handlers to a plain
 * { statusCode, message } object before they are serialized over the wire.
 *
 * NestJS's default BaseRpcExceptionFilter handles HttpException by returning
 * only exception.message (a plain string), stripping the status code. This
 * filter overrides that behavior so structured error information is preserved
 * across service boundaries and can be correctly re-mapped to HTTP responses
 * in the gateway.
 */
@Catch()
export class MicroserviceExceptionFilter extends BaseRpcExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): Observable<never> {
    if (exception instanceof HttpException) {
      const res = exception.getResponse() as Record<string, unknown> | string;
      return throwError(() => ({
        statusCode: exception.getStatus(),
        message: typeof res === 'object' ? res.message : res,
      }));
    }

    if (exception instanceof RpcException) {
      return throwError(() => exception.getError());
    }

    // Pass through a structured error object already emitted by a downstream service
    if (typeof exception === 'object' && exception !== null && (exception as any).statusCode) {
      return throwError(() => exception);
    }

    return throwError(() => ({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
    }));
  }
}
