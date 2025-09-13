import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './models/users.models';
import { CreateUserDto } from './dto/users.dto';
import { AuthService } from 'src/auth/auth.service';
import { CarsService } from 'src/cars/cars.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly carsService: CarsService, // Injeta o AuthService
    private readonly authService: AuthService, // Injeta o AuthService
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  // Lista todos os usuários, ou filtra por nome
  async findAll(name?: string): Promise<User[]> {
  const filter = name ? { name: { $regex: name, $options: 'i' } } : {};

  return this.userModel
    .find(filter)
    .select('-password -salt -__v') // remove campos sensíveis
    .exec();
}

  // Busca um usuário pelo ID
  async findOne(id: string): Promise<User> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException(`Usuário com ID ${id} não encontrado`);
    }
    return user;
  }

  // Cria um novo usuário
  async create(createUserDto: CreateUserDto): Promise<User> {
    // Hasheia a senha usando AuthService
    const { hashedpassword, salt } = this.authService.hasher(createUserDto.password, '');
    
    // Substitui a senha original pelo hash e adiciona o salt
    const userData = {
      ...createUserDto,
      password: hashedpassword,
      salt: salt,
    };

    const createdUser = new this.userModel(userData);
    return createdUser.save();
  }

  // Remove um usuário pelo ID
  async remove(id: string): Promise<User> {
    const user = await this.userModel.findByIdAndDelete(id).exec();
    if (!user) {
      throw new NotFoundException(`Usuário com ID ${id} não encontrado`);
    }
    return user;
  }

  async updateUser(userId: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Se senha for fornecida, criptografa
    if (updateUserDto.password) {
      const { hashedpassword, salt } = await this.authService.hasher(updateUserDto.password, '');
      updateUserDto.password = hashedpassword;
      user.salt = salt;
    }

    Object.assign(user, updateUserDto);
    return user.save();
  }

  async findUserAndReturnAllInformation(id: string): Promise<User> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException(`Usuário com ID ${id} não encontrado`);
    }
    
    // Trazer todos carros reservados por este usuário
    const cars = await this.carsService.findByUserId(id);
    const userObj = user.toObject();
    userObj['reservedCars'] = cars;
    return userObj;
    }
  }
