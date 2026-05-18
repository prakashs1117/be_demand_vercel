import { Router, Request, Response } from 'express';
import databaseManager from '@config/database';
import redisManager from '@config/redis';
import { asyncHandler } from '@shared/middlewares/errorHandler';
import { config } from '@config/environment';

const router = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     description: Check health status of all services (database, Redis, etc.)
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 service:
 *                   type: string
 *                   example: Enterprise Express API
 *                 version:
 *                   type: string
 *                   example: v1
 *                 uptime:
 *                   type: number
 *                   example: 123.45
 *                 environment:
 *                   type: string
 *                   example: dev
 *                 checks:
 *                   type: object
 *                   properties:
 *                     database:
 *                       type: string
 *                       example: healthy
 *                     redis:
 *                       type: string
 *                       example: healthy
 *       503:
 *         description: Service is unhealthy
 */
router.get(
  '/health',
  asyncHandler(async (_req: Request, res: Response) => {
    const dbHealth = await databaseManager.checkHealth();
    const redisHealth = await redisManager.healthCheck();

    const isHealthy = dbHealth && (redisHealth || !config.isDevelopment);

    res.status(isHealthy ? 200 : 503).json({
      success: isHealthy,
      timestamp: new Date().toISOString(),
      service: config.appName,
      version: config.apiVersion,
      uptime: process.uptime(),
      environment: config.env,
      checks: {
        database: dbHealth ? 'healthy' : 'unhealthy',
        redis: redisHealth ? 'healthy' : 'unhealthy',
      },
    });
  })
);

/**
 * @swagger
 * /health/ready:
 *   get:
 *     summary: Readiness check endpoint
 *     description: Check if service is ready to accept traffic (Kubernetes readiness probe)
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is ready
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Service is ready
 *       503:
 *         description: Service is not ready
 */
router.get(
  '/health/ready',
  asyncHandler(async (_req: Request, res: Response) => {
    const dbHealth = await databaseManager.checkHealth();

    if (!dbHealth) {
      return res.status(503).json({
        success: false,
        message: 'Service not ready',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Service is ready',
    });
  })
);

/**
 * @swagger
 * /health/live:
 *   get:
 *     summary: Liveness check endpoint
 *     description: Check if service is alive (Kubernetes liveness probe)
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is alive
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Service is alive
 */
router.get('/health/live', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Service is alive',
  });
});

export default router;
