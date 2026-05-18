import { Router } from 'express';
import notificationController from './controllers/notification.controller';
import { protect } from '@modules/auth/middlewares/auth.middleware';

const router = Router();

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: User notification endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Notification:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: 64f1a2b3c4d5e6f7a8b9c0d4
 *         type:
 *           type: string
 *           enum: [approval, chat, request, system]
 *           example: approval
 *         title:
 *           type: string
 *           example: Submission approved
 *         message:
 *           type: string
 *           example: REQ-2026-00001 was approved by John Kim
 *         time:
 *           type: string
 *           description: Relative time string computed from createdAt
 *           example: 10 min ago
 *         read:
 *           type: boolean
 *           example: false
 *         linkTo:
 *           type: string
 *           description: Frontend path to the linked submission
 *           example: /app/submissions/64f1a2b3c4d5e6f7a8b9c0d0
 */

/**
 * @swagger
 * /notifications/read-all:
 *   patch:
 *     summary: Mark all notifications as read
 *     description: Marks every unread notification for the authenticated user as read.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read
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
 *                   example: All notifications marked as read
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.patch('/read-all', notificationController.markAllRead);

/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: List notifications for the current user
 *     description: Returns notifications for the authenticated user, optionally filtered by read status.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: read
 *         schema:
 *           type: boolean
 *         description: Pass `false` to return only unread notifications
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully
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
 *                   example: OK
 *                 data:
 *                   type: object
 *                   properties:
 *                     notifications:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Notification'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', notificationController.list);

/**
 * @swagger
 * /notifications/{id}/read:
 *   patch:
 *     summary: Mark a notification as read
 *     description: Marks a single notification as read. Users can only mark their own notifications.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Notification MongoDB ID
 *     responses:
 *       200:
 *         description: Notification marked as read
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
 *                   example: Notification marked as read
 *                 data:
 *                   type: object
 *                   properties:
 *                     notification:
 *                       $ref: '#/components/schemas/Notification'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id/read', notificationController.markOneRead);

export default router;
