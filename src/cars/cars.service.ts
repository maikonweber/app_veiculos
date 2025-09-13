

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Car, CarDocument } from './models/cars.models';
import { CreateCarDto, ReserveCarDto } from './dto/cars.dto';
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

  async updateModel(carId: string, updateData: any, userId?: string): Promise<CarDocument> {
  console.log('Atualizando carro ID:', carId, 'com dados:', updateData, 'Usuário:', userId);

  // Busca o carro no banco
  const car = await this.carModel.findById(carId).exec();
  if (!car) {
    throw new NotFoundException('Carro não encontrado');
  }

  // Se houver userId e updateData contém reservedBy, verifica regras de reserva
  if (userId && updateData.reservedBy) {
    // Verifica se o usuário já possui uma reserva ativa
    const existingReservation = await this.carModel.findOne({ reservedBy: userId }).exec();
    if (existingReservation) {
      throw new BadRequestException('Usuário já possui uma reserva ativa. Só é permitido alugar 1 carro por vez.');
    }

    // Verifica se o carro não pertence ao usuário
    if (car.cretedBy?.toString() === userId) {
      throw new BadRequestException('Você não pode reservar seu próprio carro');
    }

    // Verifica se o carro já está reservado
    if (car.reservedBy) {
      throw new BadRequestException('Carro já está reservado por outro usuário');
    }
  }

  // Atualiza o carro com os dados fornecidos
  const updatedCar = await this.carModel.findByIdAndUpdate(
    carId,
    updateData,
    {
      new: true, // Retorna o documento atualizado
      runValidators: true, // Executa validações do schema
    }
  ).exec();

  if (!updatedCar) {
    throw new BadRequestException('Erro ao atualizar o carro');
  }

  return updatedCar;
}


async reserveCar(reserveCarDto: any, userId: string): Promise<CarDocument> { 
  console.log('User ID:', userId); 

  // Verifica se o usuário já possui uma reserva ativa
  const existingReservation = await this.carModel.findOne({ reservedBy: userId }).exec(); 
  console.log('Existing Reservation:', existingReservation);   
  if (existingReservation) { 
    throw new BadRequestException('Usuário já possui uma reserva ativa. Só é permitido alugar 1 carro por vez.'); 
  } 

  // Verifica se o carro existe
  const car = await this.carModel.findById(reserveCarDto.carId).exec(); 
  if (!car) { 
    throw new NotFoundException('Carro não encontrado'); 
  }  

  // Verifica se o carro não pertence ao usuário
  if (car.cretedBy?.toString() === userId) { 
    throw new BadRequestException('Você não pode reservar seu próprio carro'); 
  }  

  // Verifica se o carro já está reservado
  if (car.reservedBy) { 
    throw new BadRequestException('Carro já está reservado por outro usuário'); 
  }  

  // Atualiza o carro existente para marcá-lo como reservado
  const reservedCar = await this.carModel.findByIdAndUpdate(
    reserveCarDto.carId,
    { 
      reservedBy: userId,
      // reservedAt: new Date(), status: 'reserved', etc.
    },
    { 
      new: true, // Retorna o documento atualizado
      runValidators: true // Executa as validações do schema
    }
  ).exec();

  if (!reservedCar) {
    throw new BadRequestException('Erro ao reservar o carro');
  }

  return reservedCar;
}

async releaseReservedCar(reserverCarDto: ReserveCarDto, userId: string): Promise<CarDocument> {
  // Busca o carro
  const car = await this.carModel.findById(userId).exec();
  if (!car) {
    throw new NotFoundException('Carro não encontrado');
  }

  // Verifica se o carro realmente está reservado por este usuário
  if (car.reservedBy?.toString() !== userId) {
    throw new BadRequestException('Você não tem permissão para liberar este carro');
  }

  // Libera o carro (remove a reserva)
  car.reservedBy = null;
  // Se você estiver usando status ou data de reserva, pode resetar aqui também:
  // car.reservedAt = null;
  // car.status = 'available';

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
