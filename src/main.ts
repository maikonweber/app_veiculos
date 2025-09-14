import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Configuração do Swagger
  const config = new DocumentBuilder()
    .setTitle('API de Veículos')
    .setDescription('Documentação da API com Swagger')
    .setVersion('1.0')
    .addBearerAuth() // se quiser usar autenticação JWT
    .build();

  app.enableCors();


  app.useGlobalPipes(new ValidationPipe({ whitelist: false, forbidNonWhitelisted: true }));
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
  console.log(`🚀 App rodando em http://localhost:${process.env.PORT ?? 3000}`);
  console.log(`📖 Swagger disponível em http://localhost:${process.env.PORT ?? 3000}/api/docs`);
}
bootstrap();