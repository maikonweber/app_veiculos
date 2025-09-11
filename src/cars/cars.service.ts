

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Car, CarDocument } from './models/cars.models';
import { CreateCarDto } from './dto/cars.dto';

@Injectable()
export class CarsService {
  constructor(@InjectModel(Car.name) private carModel: Model<CarDocument>) {}

  async create(createCarDto: CreateCarDto): Promise<CarDocument> {
    const car = new this.carModel(createCarDto);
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

  async remove(id: string): Promise<CarDocument | null> {
    return this.carModel.findByIdAndDelete(id).exec();
  }
}
