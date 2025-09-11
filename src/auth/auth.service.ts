import {
  HttpException,
  HttpStatus,
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from 'src/user/models/users.models';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  generateSalt(rounds: number) {
    if (rounds >= 15) {
      throw new Error(`${rounds} is greater than 15, must be less that 15`);
    }
    // crypto.randomBytes(Math.ceil(rounds / 2)).toString('hex').slice(0, rounds);
    return crypto
      .randomBytes(Math.ceil(rounds / 2))
      .toString('hex')
      .slice(0, rounds);
  }

  hasher(password: string, salt: string) {
    if (salt == '') {
      salt = this.generateSalt(12);
    }

    let hash = crypto.createHmac('sha512', salt);
    hash.update(password);
    let value = hash.digest('hex');

    return {
      salt: salt,
      hashedpassword: value,
    };
  }
  

 async loginInJob(username: string, password: string) {
  // Busca o usuário pelo username
  const user = await this.userModel.findOne({ username }).exec();

  if (!user) {
    throw new HttpException(
      'Usuário ou senha inválidos',
      HttpStatus.UNAUTHORIZED
    );
  }

  // Recalcula o hash usando a senha enviada e o salt do banco
  const hash = this.hasher(password, user.salt);

  // Compara o hash gerado com o hash armazenado
  if (hash.hashedpassword !== user.password) {
    throw new HttpException(
      'Usuário ou senha inválidos',
      HttpStatus.UNAUTHORIZED
    );
  }

  // Gera o JWT
  const accessToken: string = await this.jwtService.signAsync(user.toJSON());

  return { accessToken };
}

}