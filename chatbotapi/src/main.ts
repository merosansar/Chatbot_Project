import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { setupSwagger } from './config/swagger.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Cookie parser (must come before guards that read cookies)
  app.use(cookieParser(process.env.COOKIE_SECRET));

  // Global prefix
  app.setGlobalPrefix('api');

  // CORS — allow frontend to send cookies
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Swagger / OpenAPI docs — disabled in production by default for security
  if (process.env.NODE_ENV !== 'production' || process.env.SWAGGER_ENABLED === 'true') {
    setupSwagger(app);
  }

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`\n🚀 API running on: http://localhost:${port}/api`);
  if (process.env.NODE_ENV !== 'production' || process.env.SWAGGER_ENABLED === 'true') {
    console.log(`📚 Swagger docs:   http://localhost:${port}/api/docs`);
  }
  console.log(`📌 Environment: ${process.env.NODE_ENV || 'development'}\n`);
}

bootstrap();
