import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';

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

  located_at?: Date;
  locate_by?: string;
}


export const CarSchema = SchemaFactory.createForClass(Car);
