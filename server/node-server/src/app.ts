import express, { type Express } from 'express';
import { cors, requestLogger, securityHeaders } from './middleware/http';
import { errorHandler, notFoundHandler } from './middleware/error';
import { healthRouter } from './features/health/health.router';
import { referenceRouter } from './features/reference/reference.router';
import { mediaRouter } from './features/media/media.router';
import { authRouter } from './features/auth/auth.router';
import { usersRouter } from './features/users/users.router';
import { storiesRouter } from './features/stories/stories.router';
import { reportsRouter } from './features/reports/reports.router';
import { consentRouter } from './features/consent/consent.router';
import { aiRouter } from './features/ai/ai.router';
import { adminRouter } from './features/admin/admin.router';
import { logsRouter } from './features/logs/logs.router';

export function createApp(): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(cors);
  app.use(requestLogger);
  app.use(express.json({ limit: '1mb' }));

  app.use(healthRouter);
  app.use('/api', referenceRouter);
  app.use('/api', mediaRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/stories', storiesRouter);
  app.use('/api/reports', reportsRouter);
  app.use('/api', consentRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/ops', logsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
