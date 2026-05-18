import { Router } from 'express';
import userController from './controllers/user.controller';
import { protect, restrictTo } from '@modules/auth/middlewares/auth.middleware';

const router = Router();

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User listing and management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     UserSummary:
 *       type: object
 *       description: "Shape returned by GET /users and GET /users/search — uses display role, not wire role"
 *       properties:
 *         id:
 *           type: string
 *           example: 64f1a2b3c4d5e6f7a8b9c0d3
 *         name:
 *           type: string
 *           description: Full name (firstName + lastName)
 *           example: Prakash Kumar
 *         email:
 *           type: string
 *           format: email
 *           example: prakash@merckgroup.com
 *         role:
 *           type: string
 *           description: "Display role — not the wire role. Maps: employee→Requestor, manager→Approver, viewer→Watcher, tenant_admin→Admin, super_admin→Super Admin"
 *           enum: [Requestor, Approver, Watcher, Admin, Super Admin]
 *           example: Requestor
 *         status:
 *           type: string
 *           enum: [Active, Inactive]
 *           example: Active
 *         lastLogin:
 *           type: string
 *           description: Last login date in YYYY-MM-DD format
 *           example: "2026-05-13"
 */

/**
 * @swagger
 * /users/search:
 *   get:
 *     summary: Search users by name or email
 *     description: Returns users matching the search query. Useful for collaborator selection in submissions.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search term matched against first name, last name, or email
 *         example: prakash
 *     responses:
 *       200:
 *         description: Users matching the search query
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
 *                     users:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/UserSummary'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/search', userController.search);

/**
 * @swagger
 * /users:
 *   get:
 *     summary: List all users
 *     description: Returns all active users. The result set may be filtered based on the caller's role.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users retrieved successfully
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
 *                     users:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/UserSummary'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', userController.list);

/**
 * @swagger
 * /users/{id}:
 *   patch:
 *     summary: Update a user
 *     description: Updates user fields such as role or active status. Restricted to tenant admins and super admins.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User MongoDB ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [super_admin, tenant_admin, manager, clinician, employee, viewer]
 *                 example: manager
 *               status:
 *                 type: string
 *                 enum: [Active, Inactive]
 *                 example: Active
 *               firstName:
 *                 type: string
 *                 example: Prakash
 *               lastName:
 *                 type: string
 *                 example: Kumar
 *     responses:
 *       200:
 *         description: User updated successfully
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
 *                   example: User updated
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/UserSummary'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id', restrictTo('tenant_admin', 'super_admin'), userController.update);

export default router;
