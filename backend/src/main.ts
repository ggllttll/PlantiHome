import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  const origenesPermitidos = [
    ...(process.env.FRONTEND_URL || 'http://localhost:5173')
      .split(',')
      .map((v) => v.trim()),
    'https://plantihome-backend.onrender.com',
  ];
  app.enableCors({
    origin: (origin, callback) => {
      const origenLocal =
        !!origin &&
        /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}):\d+$/.test(
          origin,
        );
      if (!origin || origenesPermitidos.includes(origin) || origenLocal)
        callback(null, true);
      else callback(new Error('Origen no permitido por CORS'));
    },
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const config = new DocumentBuilder()
    .setTitle('PlantiHome API')
    .setDescription(
      'API del Sistema Web de Gestión y Comercialización de Plantas',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);
  app.use('/reference', apiReference({ content: document, theme: 'default' }));
  await app.listen(Number(process.env.PORT ?? 3001), '0.0.0.0');
}
bootstrap();
