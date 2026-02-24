import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import * as bcrypt from 'bcryptjs';
import { MSG } from '@app/shared';

interface RegisterPayload { email: string; name: string; password: string }
interface LoginPayload { email: string; password: string }

@Injectable()
export class AuthService {
  constructor(
    private readonly jwt: JwtService,
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
  ) {}

  async register(payload: RegisterPayload) {
    const passwordHash = await bcrypt.hash(payload.password, 12);
    return firstValueFrom(
      this.userClient.send(MSG.USERS_CREATE, {
        email: payload.email,
        name: payload.name,
        passwordHash,
      }),
    );
  }

  async login({ email, password }: LoginPayload) {
    const user = await firstValueFrom(
      this.userClient.send<{ passwordHash: string; id: string; email: string }>(
        MSG.USERS_FIND_BY_EMAIL,
        email,
      ),
    );

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    return { accessToken: this.jwt.sign({ sub: user.id, email: user.email }) };
  }

  validate(token: string) {
    try {
      return this.jwt.verify<{ sub: string; email: string }>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
