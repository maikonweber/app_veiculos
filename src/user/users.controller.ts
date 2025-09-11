import { Controller, Get, Post, Body, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiQuery, ApiOperation } from '@nestjs/swagger';
import { CreateUserDto } from './dto/users.dto'; // crie este DTO
import { UsersService } from './users.service'; // crie o service

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /users?name=Fulano
  @Get()
  @ApiOperation({ summary: 'Lista todos os usuários ou filtra por query' })
  @ApiQuery({ name: 'name', required: false, type: String })
  async findAll(@Query('name') name?: string) {
    return this.usersService.findAll(name);
  }

  // GET /users/:id
  @Get(':id')
  @ApiOperation({ summary: 'Busca usuário pelo ID' })
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  // POST /users
  @Post()
  @ApiOperation({ summary: 'Cria um novo usuário' })
  async create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // DELETE /users/:id
  @Delete(':id')
  @ApiOperation({ summary: 'Deleta um usuário pelo ID' })
  async remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
