import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { MSG } from '@app/shared';
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern(MSG.AUTH_REGISTER)
  register(@Payload() payload: { email: string; name: string; password: string }) {
    return this.authService.register(payload);
  }

  @MessagePattern(MSG.AUTH_LOGIN)
  login(@Payload() payload: { email: string; password: string }) {
    return this.authService.login(payload);
  }

  @MessagePattern(MSG.AUTH_VALIDATE)
  validate(@Payload() token: string) {
    return this.authService.validate(token);
  }
}
