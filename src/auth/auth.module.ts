import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { jwtConstants } from './jwtConst';
import { AuthController } from './auth.controller';

@Module({
  controllers: [
      AuthController
  ],
  imports: [
    JwtModule.register({
      secret: jwtConstants.secret,
      signOptions: { expiresIn: '5d' }
    })],
  providers: [
    AuthService  
  ],
  exports: [],
})
export class AuthModule { }