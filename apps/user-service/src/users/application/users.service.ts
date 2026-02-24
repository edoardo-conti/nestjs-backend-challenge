import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { USER_REPOSITORY, UserRepository, CreateUserInput } from './user.repository';
import { PublicUser, User } from '../domain/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
  ) {}

  async create(input: CreateUserInput): Promise<PublicUser> {
    const existing = await this.users.findByEmail(input.email);
    if (existing) throw new ConflictException('Email already in use');
    const user = await this.users.create(input);
    return this.toPublic(user);
  }

  async findByEmail(email: string): Promise<User> {
    const user = await this.users.findByEmail(email);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findAll(): Promise<PublicUser[]> {
    const users = await this.users.findAll();
    return users.map((u) => this.toPublic(u));
  }

  private toPublic({ id, email, name, createdAt }: User): PublicUser {
    return { id, email, name, createdAt };
  }
}
