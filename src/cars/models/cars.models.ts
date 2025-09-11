import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, Min } from 'class-validator';
import { Document } from 'mongoose';

export type CarDocument = Car & Document;

@Schema({ timestamps: true })
export class Car {
  @ApiProperty()
  @Prop({ required: true })
  nome: string;

  @ApiProperty()
  @Prop({ required: true })
  tipo_modelo: string;

  @ApiProperty()
  @Prop({ required: true })
  ano: number;

  @ApiProperty()
  @Prop({ required: true })
  numero_de_lugares: number;

  @ApiProperty()
  @Prop({ required: true })
  potencia_do_motor: number;
}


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

  url: string
}

export const CarSchema = SchemaFactory.createForClass(Car);
