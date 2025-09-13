import { Controller, Get, Post, Body, Param, Delete, Query, UseGuards, Patch, Req } from '@nestjs/common';
import { ApiTags, ApiQuery, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CreateUserDto, UpdateUserDto } from './dto/users.dto'; // crie este DTO
import { UsersService } from './users.service'; // crie o service
import { Request } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guard/LocalGuard';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: 
    UsersService
    
  ) {}
  
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'Lista todos os usuários ou filtra por query' })
  @ApiQuery({ name: 'name', required: false, type: String })
  async findAll(@Query('name') name?: string) {
    return this.usersService.findAll(name);
  }

  @Get('validate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Busca o usuário autenticado' })
  async findOne(@Request() req: any) {
    const { name, createAt} = req.user;
 
    return {name, createAt};
  }

  @Patch()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Busca o usuário autenticado e permite alteração' })
async updateAuthenticatedUser(
  @Req() req: any,
  @Body() updateUserDto: UpdateUserDto,
) {
  const userId = req.user._id; // ou id dependendo do payload do JWT
  return this.usersService.updateUser(userId, updateUserDto); 
}


  @Post()
  @ApiOperation({ summary: 'Cria um novo usuário' })
  async create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }


  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Deleta um usuário pelo ID' })
  async remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
