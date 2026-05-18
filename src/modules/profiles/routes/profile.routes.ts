import { Router } from 'express';
import profileController from '../controllers/profile.controller';
import { protect } from '@modules/auth/middlewares/auth.middleware';
import { validate } from '@shared/middlewares/validate';
import { createProfileSchema, updateProfileSchema } from '../validators/profile.validator';

const router = Router({ mergeParams: true });

/**
 * All routes require authentication
 */
router.use(protect);

/**
 * @swagger
 * /profiles/me:
 *   get:
 *     summary: Get current user's profile
 *     description: Retrieve the authenticated user's complete profile information including user data and profile settings
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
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
 *                   example: Profile retrieved successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: 60d5ec49f1b2c72b8c8e4f1a
 *                         email:
 *                           type: string
 *                           example: john.doe@example.com
 *                         firstName:
 *                           type: string
 *                           example: John
 *                         lastName:
 *                           type: string
 *                           example: Doe
 *                         role:
 *                           type: string
 *                           enum: [super_admin, tenant_admin, user, customer, vendor, staff]
 *                           example: tenant_admin
 *                         tenantId:
 *                           type: string
 *                         isEmailVerified:
 *                           type: boolean
 *                           example: false
 *                         isActive:
 *                           type: boolean
 *                           example: true
 *                         lastLogin:
 *                           type: string
 *                           format: date-time
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *                     profile:
 *                       type: object
 *                       properties:
 *                         phone:
 *                           type: string
 *                           example: +1-555-123-4567
 *                         avatar:
 *                           type: string
 *                           example: https://example.com/avatar.jpg
 *                         bio:
 *                           type: string
 *                           example: Software developer
 *                         socialLinks:
 *                           type: object
 *                           properties:
 *                             facebook:
 *                               type: string
 *                             twitter:
 *                               type: string
 *                             instagram:
 *                               type: string
 *                             linkedin:
 *                               type: string
 *                         preferences:
 *                           type: object
 *                           properties:
 *                             newsletter:
 *                               type: boolean
 *                             notifications:
 *                               type: boolean
 *                             smsNotifications:
 *                               type: boolean
 *                             emailNotifications:
 *                               type: boolean
 *                         language:
 *                           type: string
 *                           example: en
 *                         timezone:
 *                           type: string
 *                           example: UTC
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: User not found
 */
router.get('/me', profileController.getProfile.bind(profileController));

/**
 * @swagger
 * /profiles/me:
 *   put:
 *     summary: Update current user's profile
 *     description: Update the authenticated user's profile information
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: John
 *               lastName:
 *                 type: string
 *                 example: Doe
 *               phoneNumber:
 *                 type: string
 *                 example: +1234567890
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *                 example: 1990-01-01
 *               bio:
 *                 type: string
 *                 example: Software developer
 *     responses:
 *       200:
 *         description: Profile updated successfully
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
 *                   example: Profile updated successfully
 *                 data:
 *                   type: object
 *       400:
 *         description: Validation error
 *       401:
 *         description: Not authenticated
 */
router.put('/me', validate(updateProfileSchema), profileController.updateProfile.bind(profileController));

/**
 * @swagger
 * /profiles/me:
 *   delete:
 *     summary: Delete current user's profile
 *     description: Delete the authenticated user's profile (soft delete)
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile deleted successfully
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
 *                   example: Profile deleted successfully
 *       401:
 *         description: Not authenticated
 *       404:
 *         description: Profile not found
 */
router.delete('/me', profileController.deleteProfile.bind(profileController));

/**
 * @swagger
 * /profiles/me/preferences:
 *   get:
 *     summary: Get user preferences
 *     description: Retrieve the authenticated user's preferences
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Preferences retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     preferences:
 *                       type: object
 *       401:
 *         description: Not authenticated
 */
router.get('/me/preferences', profileController.getPreferences.bind(profileController));

/**
 * @swagger
 * /profiles/me/preferences:
 *   put:
 *     summary: Update user preferences
 *     description: Update the authenticated user's preferences
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               theme:
 *                 type: string
 *                 enum: [light, dark, auto]
 *                 example: dark
 *               notifications:
 *                 type: object
 *                 properties:
 *                   email:
 *                     type: boolean
 *                     example: true
 *                   push:
 *                     type: boolean
 *                     example: false
 *     responses:
 *       200:
 *         description: Preferences updated successfully
 *       401:
 *         description: Not authenticated
 */
router.put('/me/preferences', profileController.updatePreferences.bind(profileController));

/**
 * @swagger
 * /profiles/me/localization:
 *   put:
 *     summary: Update localization settings
 *     description: Update the authenticated user's localization settings (language, timezone, etc.)
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               language:
 *                 type: string
 *                 example: en
 *               timezone:
 *                 type: string
 *                 example: America/New_York
 *               dateFormat:
 *                 type: string
 *                 example: MM/DD/YYYY
 *               timeFormat:
 *                 type: string
 *                 enum: [12h, 24h]
 *                 example: 12h
 *     responses:
 *       200:
 *         description: Localization updated successfully
 *       401:
 *         description: Not authenticated
 */
router.put('/me/localization', profileController.updateLocalization.bind(profileController));

export default router;
