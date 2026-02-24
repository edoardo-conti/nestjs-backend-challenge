import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersController } from './users.controller';
import { UsersService } from './application/users.service';
import { MongoUserRepository } from './infrastructure/mongo-user.repository';
import { UserSchemaClass, UserSchema } from './infrastructure/user.schema';
import { USER_REPOSITORY } from './application/user.repository';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: UserSchemaClass.name, schema: UserSchema }]),
  ],
  controllers: [UsersController],
  providers: [
    UsersService,
    { provide: USER_REPOSITORY, useClass: MongoUserRepository },
  ],
})
export class UsersModule {}
