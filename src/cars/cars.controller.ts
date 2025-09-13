import { Controller, Get, Post, Body, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { CarsService } from './cars.service';
import { CreateCarDto, ReserveCarDto } from './dto/cars.dto';
import { Car } from './models/cars.models';
import { ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guard/LocalGuard';


@Controller('cars')
export class CarsController {
  constructor(private readonly carsService: CarsService) {}
  
  // Devo colocar o user como criando do carro
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Cria um novo carro' })
  @ApiBearerAuth()
  @Post()
  async create(@Body() createCarDto: CreateCarDto,  @Request() req: any): Promise<Car> {
    return this.carsService.create(createCarDto, req.user.id);
  }


  // Rota para fazer a reservar
  @ApiOperation({ summary: 'Reserva este carro para usuario no JWT' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('reserve')
  async reserveCardDTO(@Body() reserverCarDto: ReserveCarDto, @Request() req: any): Promise<Car> {
    return this.carsService.reserveCar(reserverCarDto, req.user._id);
  }

  @ApiOperation({ summary: 'Fazer realease deste carro para usuario no JWT' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('reserve')
  async realeaseCardDTO(@Body() reserverCarDto: ReserveCarDto, @Request() req: any): Promise<Car> {
    return this.carsService.releaseReservedCar(reserverCarDto, req.user.nome);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lista todos os carros' })
  @Get()
  async findAll(): Promise<Car[]> {
    return this.carsService.findAll();
  }

  
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Filtra carros pelos campos' })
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
  

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deleta um carro pelo ID' })
  async remove(@Param('id') id: string){
    return this.carsService.remove(id);
  }
}
