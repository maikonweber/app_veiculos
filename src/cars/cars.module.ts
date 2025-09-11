import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CarsService } from './cars.service';
import { CarsController } from './cars.controller';
import { Car, CarSchema } from './models/cars.models';
import { User, UserSchema } from '../user/models/users.models'; // importa o schema


@Module({
  imports: [MongooseModule.forFeature([{ name: Car.name, schema: CarSchema }]),  MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),],
  controllers: [CarsController],
  providers: [CarsService],
})
export class CarsModule {}