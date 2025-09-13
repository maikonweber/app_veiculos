

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Car, CarDocument } from './models/cars.models';
import { CreateCarDto } from './dto/cars.dto';
import { User, UserDocument } from 'src/user/models/users.models';

@Injectable()
export class CarsService {
  constructor(
    @InjectModel(Car.name) private carModel: Model<CarDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>
  
  ) {}

  async listReserveCars(userId: string): Promise<CarDocument[]> {
  // Verifique se o usuário existe
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new Error('Usuário não encontrado');
  }

  // Retorne os carros reservados pelo usuário
  return this.carModel.find({ reservedBy: userId }).exec();
  }

async reserveCar(reserveCarDto: any, userId: string): Promise<CarDocument> {
  console.log('User ID:', userId);


  const existingReservation = await this.carModel.findOne({ reservedBy: userId }).exec();
  console.log('Existing Reservation:', existingReservation);  
  if (existingReservation) {
    throw new Error('Usuário já possui uma reserva ativa. Só é permitido alugar 1 carro por vez.');
  }

  // Verifique se o carro existe e se não pertence a usuario e tambem se não esta reservado
  const car = await this.carModel.findById(reserveCarDto.carId).exec();
  if (!car) {
    throw new Error('Carro não encontrado');
  }
  if (car.cretedBy?.toString() === userId) {
    throw new Error('Você não pode reservar seu próprio carro');
  }
  if (car.reservedBy) {
    throw new Error('Carro já está reservado por outro usuário');
  }
  
  // Cria a reserva e associa ao usuário
  const reservedCar = new this.carModel({
    ...reserveCarDto,
    reservedBy: userId, // associação feita no final
  });

  return reservedCar.save();
}

async releaseReservedCar(userId: string, carId: string): Promise<CarDocument> {
  // Busca o carro
  const car = await this.carModel.findById(carId).exec();
  if (!car) {
    throw new Error('Carro não encontrado');
  }

  // Verifica se o carro realmente está reservado por este usuário
  if (car.reservedBy?.toString() !== userId) {
    throw new Error('Você não tem permissão para liberar este carro');
  }

  // Libera o carro (remove a reserva)
  car.reservedBy = null;
  return car.save();
}

  

async create(createCarDto: CreateCarDto, user: any): Promise<CarDocument> {
    createCarDto.createdBy = user;
    const car = new this.carModel(createCarDto, );
    return car.save();
  }

  async findAll(): Promise<CarDocument[]> {
    return this.carModel.find().exec();
  }

  async findOne(id: string): Promise<CarDocument | null> {
    return this.carModel.findById(id).exec();
  }

    async filter(filters: any): Promise<Car[]> {
    
    const query = Object.fromEntries(
      Object.entries(filters).filter(([_, v]) => v !== undefined && v !== null && v !== '')
    );

    return this.carModel.find(query).exec();
  }

  async findByUserId(userId: string): Promise<CarDocument[]> {
    return this.carModel.find({ createdBy: userId }).exec();
  }

  async remove(id: string): Promise<CarDocument | null> {
    return this.carModel.findByIdAndDelete(id).exec();
  }
}
