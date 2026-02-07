// main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';

async function bootstrap() {
  dotenv.config(); // <-- make sure this runs before reading process.env

  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT || '3000';

  await app.listen(port);
  console.log(`running on port ${port}`);
}
bootstrap();
