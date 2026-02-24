import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { MSG } from '@app/shared';
import { UsersService } from './application/users.service';
import { CreateUserInput } from './application/user.repository';

@Controller()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @MessagePattern(MSG.USERS_CREATE)
  create(@Payload() payload: CreateUserInput) {
    return this.usersService.create(payload);
  }

  @MessagePattern(MSG.USERS_FIND_BY_EMAIL)
  findByEmail(@Payload() email: string) {
    return this.usersService.findByEmail(email);
  }

  @MessagePattern(MSG.USERS_FIND_ALL)
  findAll() {
    return this.usersService.findAll();
  }
}
