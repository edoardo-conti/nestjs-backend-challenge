import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'edoardo@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Edoardo Conti' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'strongPsw123!', minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;
}
