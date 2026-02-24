import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { MSG } from '@app/shared';
import { Request } from 'express';

/**
 * HTTP guard that validates JWT tokens by delegating to auth-service over TCP.
 *
 * The gateway does not hold the JWT_SECRET and cannot verify tokens itself.
 * Centralizing token verification in auth-service means the signing algorithm,
 * secret rotation, and expiry rules are enforced in one place only.
 *
 * On success, the decoded payload ({ sub, email }) is attached to req['user']
 * so downstream handlers can identify the caller without re-decoding the token.
 */
@Injectable()
export class JwtGuard implements CanActivate {
  constructor(@Inject('AUTH_SERVICE') private readonly authClient: ClientProxy) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<Request>();
    const token = this.extractToken(req);
    if (!token) throw new UnauthorizedException();

    try {
      req['user'] = await firstValueFrom(
        this.authClient.send(MSG.AUTH_VALIDATE, token),
      );
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }

  private extractToken(req: Request): string | undefined {
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
