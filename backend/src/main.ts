import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { existsSync } from 'fs';
import helmet from 'helmet';
import { join } from 'path';
import { AppModule } from './app.module';

async function arrancar() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.set('trust proxy', 1);
  app.setGlobalPrefix('api');
  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({ origin: process.env.FRONTEND_URL, credentials: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  // Producción: sirve el frontend compilado desde el mismo origen
  const dist = join(__dirname, '../../frontend/dist');
  if (existsSync(dist)) {
    app.useStaticAssets(dist);
    app.use((req, res, next) => (req.path.startsWith('/api') ? next() : res.sendFile(join(dist, 'index.html'))));
  }
  await app.listen(process.env.PORT || 4000);
  console.log('API Habito Fitness lista');
}
arrancar();
