import { Controller, Get, Post, Body, Param, Delete, Query, UseGuards, Request, Patch } from '@nestjs/common';
import { CarsService } from './cars.service';
import { CreateCarDto, ReserveCarDto } from './dto/cars.dto';
import { Car } from './models/cars.models';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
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

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza parcialmente um carro pelos campos' })
  @Patch(':id')
  @ApiParam({ name: 'id', type: String, description: 'ID do carro a ser atualizado' })
  @ApiBody({
    description: 'Campos do carro a serem atualizados',
    schema: {
      type: 'object',
    properties: {
      nome: { type: 'string', example: 'Novo Nome' },
      tipo_modelo: { type: 'string', example: 'SUV' },
      ano: { type: 'number', example: 2023 },
      numero_de_lugares: { type: 'number', example: 5 },
      potencia_do_motor: { type: 'number', example: 150 },
      url: { type: 'string', example: 'http://nova-imagem.com/car.jpg' },
    },
  },
})
async updatePartial(@Param('id') id: string, @Body() updates: any) {
  console.log(`Atualizando carro ${id} com:`, updates);
  return this.carsService.updatePartial(id, updates);
}

  

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deleta um carro pelo ID' })
  async remove(@Param('id') id: string){
    return this.carsService.remove(id);
  }
}
