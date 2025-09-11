import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { Document } from 'mongoose';

export type CarDocument = Car & Document;

@Schema({ timestamps: true })
export class Car {
  @Prop({ required: true })
  nome: string;

  @Prop({ required: true })
  tipo_modelo: string;

  @Prop({ required: true })
  ano: number;

  @Prop({ required: true })
  numero_de_lugares: number;

  @Prop({ required: true })
  potencia_do_motor: number;
  cretedBy?: string;

  @Prop({ required: true })
  url: string;

  @Prop({ type: String, default: null }) 
  reservedBy?: string | null;

  @Prop()
  located_at?: Date;
  @Prop()
  located_end?: Date; 
}


export const CarSchema = SchemaFactory.createForClass(Car);
