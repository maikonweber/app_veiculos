import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuthService } from 'src/auth/auth.service';
import { User, UserSchema } from './models/users.models'; // importa o schema
import { JwtService } from '@nestjs/jwt';
import { Car, CarSchema } from '../cars/models/cars.models';
import { CarsService } from 'src/cars/cars.service';


@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]), // injeta o model
    MongooseModule.forFeature([{ name: Car.name, schema: CarSchema }])
  ],
 
  controllers: [UsersController],
  providers: [UsersService, CarsService,AuthService, JwtService],
  exports: [UsersService], // opcional, se outros módulos forem usar
})
export class UsersModule {}
