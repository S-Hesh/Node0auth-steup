import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import pino from 'pino';
import pinoHttp from 'pino-http';
import passport from 'passport';
import rateLimiter from './middlewares/rate-limit.middleware';
import router from './routes';
import { FRONTEND_ORIGIN } from './utils/env';
import { errorHandler } from './middlewares/error.middleware';

const logger = pino({ level: process.env.NODE_ENV === 'development' ? 'debug' : 'info' });

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({
    origin: FRONTEND_ORIGIN,
    credentials: true,
  }));
  app.use(rateLimiter);
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));
  app.use(cookieParser());
  app.use(pinoHttp({ logger }));

  // passport strategies are registered by importing their modules
  require('./strategies/google.strategy');
  require('./strategies/linkedin.strategy');
  require('./strategies/facebook.strategy');
  app.use(passport.initialize());

  app.use('/api/v1', router);
  app.use(errorHandler);

  return app;
}
