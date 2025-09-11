import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty, MinLength, Matches, Validate } from "class-validator";
import { MatchPasswords } from "./validator.const";

export class CreateUserDto {
  
  @ApiProperty({ example: 'John Doe', description: 'Nome completo do usuário' })
  @IsString()
  @IsNotEmpty({ message: 'O nome não pode estar vazio' })
  name: string;

  @ApiProperty({ example: 'johndoe', description: 'Nome de usuário único' })
  @IsString()
  @IsNotEmpty({ message: 'O username não pode estar vazio' })
  username: string;

  @ApiProperty({ example: 'sdsdasdasc0', description: 'Senha do usuário' })
  @IsString()
  @IsNotEmpty({ message: 'A senha não pode estar vazia' })
  @MinLength(6, { message: 'A senha deve ter pelo menos 6 caracteres' })
  password: string;

  @ApiProperty({ example: 'sdsdasdasc0', description: 'Confirmação da senha do usuário' })
  @Validate(MatchPasswords)
  re_password: string;
}



