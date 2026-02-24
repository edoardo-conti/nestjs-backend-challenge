import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateUserInput, UpdateUserInput, UserRepository } from '../application/user.repository';
import { User } from '../domain/user.entity';
import { UserDocument, UserSchemaClass } from './user.schema';

/**
 * Infrastructure adapter that implements the UserRepository port using Mongoose.
 *
 * All Mongoose-specific concerns (Document types, _id mapping, timestamps) are
 * contained here. The application layer sees only domain objects (User interface)
 * and never imports from this file directly.
 */
@Injectable()
export class MongoUserRepository implements UserRepository {
  constructor(
    @InjectModel(UserSchemaClass.name) private readonly model: Model<UserDocument>,
  ) {}

  async create(input: CreateUserInput): Promise<User> {
    const doc = await this.model.create(input);
    return this.toDomain(doc);
  }

  async findById(id: string): Promise<User | null> {
    const doc = await this.model.findById(id);
    return doc ? this.toDomain(doc) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const doc = await this.model.findOne({ email });
    return doc ? this.toDomain(doc) : null;
  }

  async findAll(): Promise<User[]> {
    const docs = await this.model.find();
    return docs.map((d) => this.toDomain(d));
  }

  async update(id: string, input: UpdateUserInput): Promise<User | null> {
    const doc = await this.model.findByIdAndUpdate(id, input, { new: true });
    return doc ? this.toDomain(doc) : null;
  }

  async delete(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id);
  }

  /** Maps a Mongoose document to a plain domain User object. */
  private toDomain(doc: UserDocument): User {
    return {
      id: (doc._id as any).toString(),
      email: doc.email,
      name: doc.name,
      passwordHash: doc.passwordHash,
      createdAt: (doc as any).createdAt,
    };
  }
}
