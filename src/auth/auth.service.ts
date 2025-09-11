import {
  HttpException,
  HttpStatus,
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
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
    // const user = await this.prismaService.users_jobhunter.findFirst({
    //   where: {
    //     username: username,
    //   },
    // });

    // if (!user)
    //   throw new HttpException(
    //     'Invald username or password',
    //     HttpStatus.UNAUTHORIZED
    //   );

    // const hash = this.hasher(password, user.salt);

    // if (hash.hashedpassword != user.hashed)
    //   throw new HttpException(
    //     'Invalid username or password',
    //     HttpStatus.UNAUTHORIZED
    //   );

    // const acess_token: string = await this.jwtService.signAsync({
    //   username: user.username,
    //   name: user.name,
    //   id: user.id,
    //   email: user.email,
    //   permission: user.permission,
    //   isAdmin: user.is_admin,
    // });

    // return acess_token;
  }
}