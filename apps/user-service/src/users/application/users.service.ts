import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { USER_REPOSITORY, UserRepository, CreateUserInput, UpdateUserInput } from './user.repository';
import { PublicUser, User } from '../domain/user.entity';

/**
 * Application-layer service that owns user business rules.
 *
 * It operates exclusively on domain interfaces (UserRepository, User, PublicUser)
 * and has no knowledge of Mongoose, TCP, or HTTP — those concerns belong to the
 * infrastructure and presentation layers respectively.
 */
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

  /**
   * Returns the full User including passwordHash.
   * Only used by auth-service to verify credentials — never exposed in HTTP responses.
   */
  async findByEmail(email: string): Promise<User> {
    const user = await this.users.findByEmail(email);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findById(id: string): Promise<PublicUser> {
    const user = await this.users.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return this.toPublic(user);
  }

  async findAll(): Promise<PublicUser[]> {
    const users = await this.users.findAll();
    return users.map((u) => this.toPublic(u));
  }

  async update(id: string, input: UpdateUserInput): Promise<PublicUser> {
    const user = await this.users.update(id, input);
    if (!user) throw new NotFoundException('User not found');
    return this.toPublic(user);
  }

  async delete(id: string): Promise<void> {
    const user = await this.users.findById(id);
    if (!user) throw new NotFoundException('User not found');
    await this.users.delete(id);
  }

  /** Strips passwordHash before returning data to callers outside this service. */
  private toPublic({ id, email, name, createdAt }: User): PublicUser {
    return { id, email, name, createdAt };
  }
}
