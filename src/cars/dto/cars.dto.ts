import { ApiProperty } from '@nestjs/swagger';
import { 
  IsString, 
  IsInt, 
  IsNotEmpty, 
  Min, 
  Max, 
  IsUrl 
} from 'class-validator';

export class ReserveCarDto {
  @ApiProperty({ example: 'carro123' })
  @IsString()
  @IsNotEmpty({ message: 'O ID do carro não pode ser vazio' })
  carId: string;

  @ApiProperty({ example: '2024-12-31' })
  @IsString()
  @IsNotEmpty({ message: 'A data de início não pode ser vazia' })
  startDate: string;

  @ApiProperty({ example: '2025-01-07' })
  @IsString()
  @IsNotEmpty({ message: 'A data de término não pode ser vazia' })
  endDate: string;
}

export class CreateCarDto {
  @ApiProperty({ example: 'Fusca' })
  @IsString()
  @IsNotEmpty({ message: 'O nome não pode ser vazio' })
  nome: string;

  @ApiProperty({ example: 'Sedan' })
  @IsString()
  @IsNotEmpty({ message: 'O tipo do modelo não pode ser vazio' })
  tipo_modelo: string;

  @ApiProperty({ example: 1980 })
  @IsInt()
  @Min(1886, { message: 'Ano deve ser maior ou igual a 1886' }) // primeiro carro
  @Max(new Date().getFullYear() + 1, { message: 'Ano não pode ser maior que o próximo ano' })
  ano: number;

  @ApiProperty({ example: 5 })
  @IsInt()
  @Min(1, { message: 'Número de lugares deve ser pelo menos 1' })
  @Max(50, { message: 'Número de lugares não pode ser maior que 50' })
  numero_de_lugares: number;

  @ApiProperty({ example: 120 })
  @IsInt()
  @Min(1, { message: 'Potência do motor deve ser maior que 0' })
  potencia_do_motor: number;

  @ApiProperty({ example: 'https://exemplo.com/imagem.jpg' })
  @IsString()
  @IsUrl({}, { message: 'A URL deve ser válida' })
  url: string;

  createdBy?: string; // ID do usuário que reservou o carro
}
