import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { jwtConstants } from './jwtConst';
import { AuthController } from './auth.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/user/models/users.models';
import { Passport } from 'passport';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategy/localstrategy';

@Module({
  
  controllers: [
      AuthController
  ],
  imports: [
    PassportModule,
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    JwtModule.register({
      secret: jwtConstants.secret,
      signOptions: { expiresIn: '5d' }
    })],
  providers: [
    AuthService , JwtStrategy
  ],
  exports: [],
})
export class AuthModule { }