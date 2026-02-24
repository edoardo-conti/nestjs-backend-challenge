import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { MSG } from '@app/shared';
import { UsersService } from './application/users.service';
import { CreateUserInput, UpdateUserInput } from './application/user.repository';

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

  @MessagePattern(MSG.USERS_FIND_BY_ID)
  findById(@Payload() id: string) {
    return this.usersService.findById(id);
  }

  @MessagePattern(MSG.USERS_FIND_ALL)
  findAll() {
    return this.usersService.findAll();
  }

  @MessagePattern(MSG.USERS_UPDATE)
  update(@Payload() payload: { id: string } & UpdateUserInput) {
    const { id, ...input } = payload;
    return this.usersService.update(id, input);
  }

  @MessagePattern(MSG.USERS_DELETE)
  async delete(@Payload() id: string) {
    // firstValueFrom requires an emitted value; return null so TCP sends an explicit response
    await this.usersService.delete(id);
    return null;
  }
}
