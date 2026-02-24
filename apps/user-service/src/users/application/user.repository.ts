import { User } from '../domain/user.entity';

export interface CreateUserInput {
  email: string;
  name: string;
  passwordHash: string;
}

export interface UpdateUserInput {
  name?: string;
}

/**
 * Repository port (interface) for user persistence.
 *
 * By depending on this interface rather than on a concrete Mongoose model,
 * the application layer stays decoupled from the database driver. The adapter
 * (MongoUserRepository) lives in the infrastructure layer and implements this port.
 */
export interface UserRepository {
  create(input: CreateUserInput): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(): Promise<User[]>;
  update(id: string, input: UpdateUserInput): Promise<User | null>;
  delete(id: string): Promise<void>;
}

/**
 * Symbol-based DI token.
 *
 * Using a Symbol (instead of a string or the class itself) prevents accidental
 * token collisions and keeps the application layer from importing the concrete
 * infrastructure class, enforcing the dependency inversion principle.
 */
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
