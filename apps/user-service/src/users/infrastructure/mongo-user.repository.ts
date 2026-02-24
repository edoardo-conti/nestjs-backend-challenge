import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateUserInput, UserRepository } from '../application/user.repository';
import { User } from '../domain/user.entity';
import { UserDocument, UserSchemaClass } from './user.schema';

@Injectable()
export class MongoUserRepository implements UserRepository {
  constructor(
    @InjectModel(UserSchemaClass.name) private readonly model: Model<UserDocument>,
  ) {}

  async create(input: CreateUserInput): Promise<User> {
    const doc = await this.model.create(input);
    return this.toDomain(doc);
  }

  async findByEmail(email: string): Promise<User | null> {
    const doc = await this.model.findOne({ email });
    return doc ? this.toDomain(doc) : null;
  }

  async findAll(): Promise<User[]> {
    const docs = await this.model.find();
    return docs.map((d) => this.toDomain(d));
  }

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
