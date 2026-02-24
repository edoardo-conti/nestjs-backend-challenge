import { ArgumentsHost, Catch, HttpException, HttpStatus } from '@nestjs/common';
import { BaseRpcExceptionFilter, RpcException } from '@nestjs/microservices';
import { Observable, throwError } from 'rxjs';

/**
 * Normalizes all exceptions thrown in message handlers to a plain
 * { statusCode, message } object before sending over TCP.
 *
 * Without this, the NestJS default filter sends only exception.message
 * (a string) for HttpExceptions, stripping the status code.
 */
@Catch()
export class MicroserviceExceptionFilter extends BaseRpcExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): Observable<never> {
    if (exception instanceof HttpException) {
      const res = exception.getResponse() as any;
      return throwError(() => ({
        statusCode: exception.getStatus(),
        message: typeof res === 'object' ? res.message : res,
      }));
    }

    if (exception instanceof RpcException) {
      return throwError(() => exception.getError());
    }

    // Plain structured object propagated from a downstream microservice
    if (typeof exception === 'object' && exception !== null && (exception as any).statusCode) {
      return throwError(() => exception);
    }

    return throwError(() => ({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
    }));
  }
}
