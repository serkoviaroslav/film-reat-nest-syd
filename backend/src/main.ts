import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import 'dotenv/config';

import { AppModule } from './app.module';
import { AllExceptionsFilter } from './filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  app.useGlobalFilters(new AllExceptionsFilter());

  await app.listen(configService.get<number>('PORT', 3000));
}
bootstrap();
