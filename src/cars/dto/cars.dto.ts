import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, Min, Max } from 'class-validator';

export class CreateCarDto {
  @ApiProperty()
  @IsString()
  nome: string;

  @ApiProperty()
  @IsString()
  tipo_modelo: string;

  @ApiProperty()
  @IsInt()
  ano: number;

  @ApiProperty()
  @IsInt()
  numero_de_lugares: number;

  @ApiProperty()
  @IsInt()
  potencia_do_motor: number;

  @ApiProperty()
  @IsString()
  url: string
}
