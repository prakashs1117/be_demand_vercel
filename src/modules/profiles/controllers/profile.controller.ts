import { Request, Response, NextFunction } from 'express';
import profileService from '../services/profile.service';
import { AppError } from '@shared/errors/AppError';

export class ProfileController {
  /**
   * GET /api/v1/profiles/me
   * Get current user's profile
   * @swagger
   * /api/v1/profiles/me:
   *   get:
   *     summary: Get current user's profile
   *     tags: [Profiles]
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       200:
   *         description: User profile retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/UserProfile'
   *       401:
   *         description: Unauthorized
   *       404:
   *         description: Profile not found
   *       500:
   *         description: Internal server error
   */
  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError('User ID not found in request', 401);
      }

      const profile = await profileService.getProfile(userId);
      res.status(200).json({
        success: true,
        message: 'Profile retrieved successfully',
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/profiles/me
   * Update current user's profile
   * @swagger
   * /api/v1/profiles/me:
   *   put:
   *     summary: Update current user's profile
   *     tags: [Profiles]
   *     security:
   *       - BearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               phone:
   *                 type: string
   *                 example: "+1-555-123-4567"
   *               avatar:
   *                 type: string
   *                 format: url
   *                 example: "https://example.com/avatar.jpg"
   *               bio:
   *                 type: string
   *                 maxLength: 500
   *                 example: "I love shopping!"
   *     responses:
   *       200:
   *         description: Profile updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/UserProfile'
   *       400:
   *         description: Validation error
   *       401:
   *         description: Unauthorized
   *       500:
   *         description: Internal server error
   */
  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError('User ID not found in request', 401);
      }

      const profile = await profileService.updateProfile(userId, req.body);
      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/profiles/me/preferences
   * Get current user's preferences
   * @swagger
   * /api/v1/profiles/me/preferences:
   *   get:
   *     summary: Get notification preferences
   *     tags: [Profiles]
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       200:
   *         description: Preferences retrieved successfully
   *       401:
   *         description: Unauthorized
   *       404:
   *         description: Preferences not found
   */
  async getPreferences(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError('User ID not found in request', 401);
      }

      const preferences = await profileService.getPreferences(userId);
      res.status(200).json({
        success: true,
        message: 'Preferences retrieved successfully',
        data: preferences,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/profiles/me/preferences
   * Update notification preferences
   * @swagger
   * /api/v1/profiles/me/preferences:
   *   put:
   *     summary: Update notification preferences
   *     tags: [Profiles]
   *     security:
   *       - BearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               newsletter:
   *                 type: boolean
   *               notifications:
   *                 type: boolean
   *               smsNotifications:
   *                 type: boolean
   *               emailNotifications:
   *                 type: boolean
   *     responses:
   *       200:
   *         description: Preferences updated successfully
   *       400:
   *         description: Validation error
   *       401:
   *         description: Unauthorized
   */
  async updatePreferences(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError('User ID not found in request', 401);
      }

      const profile = await profileService.updatePreferences(userId, req.body);
      res.status(200).json({
        success: true,
        message: 'Preferences updated successfully',
        data: profile.preferences,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/profiles/me/localization
   * Update language and timezone
   * @swagger
   * /api/v1/profiles/me/localization:
   *   put:
   *     summary: Update language and timezone
   *     tags: [Profiles]
   *     security:
   *       - BearerAuth: []
   *     requestBody:
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               language:
   *                 type: string
   *                 enum: [en, es, fr, de, it, pt, ru, zh, ja, ko]
   *               timezone:
   *                 type: string
   *                 example: "America/New_York"
   *     responses:
   *       200:
   *         description: Localization updated successfully
   *       400:
   *         description: Validation error
   *       401:
   *         description: Unauthorized
   */
  async updateLocalization(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError('User ID not found in request', 401);
      }

      const { language, timezone } = req.body;
      const profile = await profileService.updateLocalization(userId, language, timezone);
      res.status(200).json({
        success: true,
        message: 'Localization updated successfully',
        data: {
          language: profile.language,
          timezone: profile.timezone,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/profiles/me
   * Delete user's profile
   * @swagger
   * /api/v1/profiles/me:
   *   delete:
   *     summary: Delete user's profile
   *     tags: [Profiles]
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       200:
   *         description: Profile deleted successfully
   *       401:
   *         description: Unauthorized
   *       404:
   *         description: Profile not found
   */
  async deleteProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError('User ID not found in request', 401);
      }

      await profileService.deleteProfile(userId);
      res.status(200).json({
        success: true,
        message: 'Profile deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new ProfileController();
