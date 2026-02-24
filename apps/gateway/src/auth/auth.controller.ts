import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { Request } from 'express';
import { MSG } from '@app/shared';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { JwtGuard } from './guards/jwt.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    @Inject('AUTH_SERVICE') private readonly authClient: ClientProxy,
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  register(@Body() dto: RegisterDto) {
    return firstValueFrom(this.authClient.send(MSG.AUTH_REGISTER, dto));
  }

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Authenticate and receive access token' })
  login(@Body() dto: LoginDto) {
    return firstValueFrom(this.authClient.send(MSG.AUTH_LOGIN, dto));
  }

  @Get('me')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Retrieve the currently authenticated user' })
  me(@Req() req: Request) {
    const { sub } = req['user'] as { sub: string; email: string };
    return firstValueFrom(this.userClient.send(MSG.USERS_FIND_BY_ID, sub));
  }

  @Get('users')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all users (authenticated)' })
  users() {
    return firstValueFrom(this.userClient.send(MSG.USERS_FIND_ALL, {}));
  }

  @Put('users/:id')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a user by id' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return firstValueFrom(this.userClient.send(MSG.USERS_UPDATE, { id, ...dto }));
  }

  @Delete('users/:id')
  @UseGuards(JwtGuard)
  @ApiBearerAuth()
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a user by id' })
  delete(@Param('id') id: string) {
    return firstValueFrom(this.userClient.send(MSG.USERS_DELETE, id));
  }
}
