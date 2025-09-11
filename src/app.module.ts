import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CarsModule } from './cars/cars.module';
import { UsersModule } from './user/users.module';
import { AuthModule } from './auth/auth.module';
import { JwtModule } from '@nestjs/jwt';
import { jwtConstants } from './auth/jwtConst';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    CarsModule,
     JwtModule.register({
      secret: jwtConstants.secret,
      signOptions: { expiresIn: '5d' },
    }), 
    ConfigModule.forRoot({ isGlobal: true }), // Carrega .env
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const user = config.get<string>('MONGO_USER');
        const pass = config.get<string>('MONGO_PASS');
        const host = config.get<string>('MONGO_HOST');
        const port = config.get<string>('MONGO_PORT');
        const db = config.get<string>('MONGO_DB');
        return {
          uri: `mongodb://${user}:${pass}@${host}:${port}`,
          dbName: db,
        };
      },
    }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
