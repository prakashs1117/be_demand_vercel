import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { config } from '@config/environment';
import { errorHandler, notFoundHandler } from '@shared/middlewares/errorHandler';
import { apiLimiter } from '@shared/middlewares/rateLimiter';
import { apiLogger } from '@shared/middlewares/apiLogger';
import { swaggerSpec } from '@config/swagger';
import logger, { logStream } from '@shared/utils/logger';

// Import routes
import authRoutes from '@modules/auth/routes';
import healthRoutes from '@shared/routes/health.routes';
import profileRoutes from '@modules/profiles/routes/profile.routes';
import addressRoutes from '@modules/profiles/routes/address.routes';
import vendorRoutes from '@modules/profiles/routes/vendor.routes';
import submissionRoutes from '@modules/submissions/routes';
import userRoutes from '@modules/users/routes';
import notificationRoutes from '@modules/notifications/routes';

class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.configureMiddlewares();
    this.configureRoutes();
    this.configureErrorHandlers();
  }

  private configureMiddlewares(): void {
    // Security middleware
    this.app.use(helmet());

    // CORS configuration
    this.app.use(
      cors({
        origin: config.cors.origin,
        credentials: config.cors.credentials,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
      })
    );

    // Body parsing middleware
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Cookie parser
    this.app.use(cookieParser(config.cookie.secret));

    // Compression
    this.app.use(compression());

    // Data sanitization against NoSQL query injection
    this.app.use(mongoSanitize());

    // Prevent HTTP parameter pollution
    this.app.use(hpp());

    // HTTP request logger
    if (config.isDevelopment) {
      this.app.use(morgan('dev', { stream: logStream }));
    } else {
      this.app.use(morgan('combined', { stream: logStream }));
    }

    // Trust proxy (important for rate limiting behind reverse proxy)
    this.app.set('trust proxy', 1);

    // Enhanced API Logger (tracks every request with unique ID)
    this.app.use(apiLogger);

    // Serve static files (uploads)
    this.app.use('/uploads', express.static(config.upload.dir));

    logger.info('Middlewares configured successfully');
  }

  private configureRoutes(): void {
    const apiPrefix = `/api/${config.apiVersion}`;

    // Welcome route
    this.app.get('/', (_req: Request, res: Response) => {
      res.json({
        success: true,
        message: `Welcome to ${config.appName}`,
        version: config.apiVersion,
        documentation: `${apiPrefix}/docs`,
      });
    });

    // Health check routes (no rate limiting)
    this.app.use(healthRoutes);

    // API Documentation
    this.app.use(
      `${apiPrefix}/docs`,
      swaggerUi.serve,
      swaggerUi.setup(swaggerSpec, {
        explorer: true,
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: `${config.appName} API Docs`,
      })
    );

    // Swagger JSON
    this.app.get(`${apiPrefix}/docs.json`, (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(swaggerSpec);
    });

    // Apply rate limiting to all API routes
    this.app.use(apiPrefix, apiLimiter);

    // API routes
    this.app.use(`${apiPrefix}/auth`, authRoutes);
    this.app.use(`${apiPrefix}/profiles`, profileRoutes);
    this.app.use(`${apiPrefix}/addresses`, addressRoutes);
    this.app.use(`${apiPrefix}/vendors`, vendorRoutes);
    this.app.use(`${apiPrefix}/submissions`, submissionRoutes);
    this.app.use(`${apiPrefix}/users`, userRoutes);
    this.app.use(`${apiPrefix}/notifications`, notificationRoutes);

    logger.info('Routes configured successfully');
  }

  private configureErrorHandlers(): void {
    // 404 handler
    this.app.use(notFoundHandler);

    // Global error handler
    this.app.use(errorHandler);

    logger.info('Error handlers configured successfully');
  }

  public getExpressApp(): Application {
    return this.app;
  }
}

export default new App().getExpressApp();
