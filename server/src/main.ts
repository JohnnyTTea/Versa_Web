
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as dotenv from 'dotenv';
import { AppModule } from './app.module';
import session from 'express-session';
import { json, type NextFunction, type Request, type Response } from 'express';

async function bootstrap() {
  dotenv.config();

  const isProduction = process.env.NODE_ENV === 'production';

  if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is required');
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  if (isProduction) {
    app.set('trust proxy', 'loopback');
  }

  app.enableCors({
    origin: isProduction
      ? ['https://versa.ikonmotorsports.com']
      : [
          'http://localhost:5173',
          'http://127.0.0.1:5173',
          'http://192.168.26.31',
          'http://192.168.26.31:5173',
          'http://192.168.26.130',
          'http://192.168.26.130:5173',
        ],
    credentials: true,
  });

  app.use(
    session({
      secret: process.env.SESSION_SECRET!,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
      },
    }),
  );

  const fitmentUpload = json({ limit: '2mb' });

  app.use('/api/report/data/analyze', (req: Request, res: Response, next: NextFunction) => {
    fitmentUpload(req, res, next);
  });

  const port = Number(process.env.PORT || 3000);

  await app.listen(
    port,
    process.env.VERSA_BIND_HOST || (isProduction ? '127.0.0.1' : '0.0.0.0'),
  );
}

bootstrap();

