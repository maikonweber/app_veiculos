import { Controller, Get, Post, Body, Param, Delete, Query } from '@nestjs/common';
import { CarsService } from './cars.service';
import { CreateCarDto } from './dto/cars.dto';
import { Car } from './models/cars.models';
import path from 'path';
import { filter } from 'rxjs';
import { ApiQuery } from '@nestjs/swagger';

@Controller('cars')
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @Post()
  async create(@Body() createCarDto: CreateCarDto): Promise<Car> {
    return this.carsService.create(createCarDto);
  }

  @Get()
  async findAll(): Promise<Car[]> {
    return this.carsService.findAll();
  }

  
  @Get('filter')
  @ApiQuery({ name: 'nome', required: false, type: String })
  @ApiQuery({ name: 'tipo_modelo', required: false, type: String })
  @ApiQuery({ name: 'ano', required: false, type: Number })
  @ApiQuery({ name: 'numero_de_lugares', required: false, type: Number })
  @ApiQuery({ name: 'potencia_do_motor', required: false, type: Number })
  @ApiQuery({ name: 'url', required: false, type: String })
  async filter(@Query() filters: any) {
    console.log(filters);
    return this.carsService.filter(filters);
  }
  
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.carsService.findOne(id);
  }


  @Delete(':id')
  async remove(@Param('id') id: string){
    return this.carsService.remove(id);
  }
}
