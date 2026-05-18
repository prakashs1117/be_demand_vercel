import profileRepository from '../repositories/profile.repository';
import User from '@modules/users/models/User';
import { IUserProfile } from '@shared/interfaces';
import { AppError } from '@shared/errors/AppError';

export class ProfileService {
  /**
   * Get or create user profile
   */
  async getOrCreateProfile(userId: string): Promise<IUserProfile> {
    try {
      return await profileRepository.findOrCreate(userId);
    } catch (error: any) {
      throw new AppError(`Failed to get or create profile: ${error.message}`, 500);
    }
  }

  /**
   * Get user profile with complete user data (auto-creates if doesn't exist)
   */
  async getProfile(userId: string): Promise<any> {
    try {
      // Fetch user data (excluding sensitive fields)
      const user = await User.findById(userId).select('-password -refreshTokens -emailVerificationToken -passwordResetToken');

      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Use findOrCreate to auto-create profile on first access
      const profile = await profileRepository.findOrCreate(userId);

      // Return combined data with nested structure
      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          tenantId: user.tenantId,
          isEmailVerified: user.isEmailVerified,
          isActive: user.isActive,
          lastLogin: user.lastLogin,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        profile: {
          phone: profile.phone,
          avatar: profile.avatar,
          bio: profile.bio,
          socialLinks: profile.socialLinks,
          preferences: profile.preferences,
          language: profile.language,
          timezone: profile.timezone,
          createdAt: profile.createdAt,
          updatedAt: profile.updatedAt,
        },
      };
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to get profile: ${error.message}`, 500);
    }
  }

  /**
   * Update user profile (auto-creates if doesn't exist)
   */
  async updateProfile(userId: string, updates: Partial<IUserProfile>): Promise<IUserProfile> {
    try {
      // Ensure userId is not changed
      delete (updates as any).userId;
      delete (updates as any)._id;

      // Try to update existing profile
      let profile = await profileRepository.updateProfile(userId, updates);

      // If profile doesn't exist, create it with the updates
      if (!profile) {
        profile = await profileRepository.findOrCreate(userId);
        // Apply the updates to the newly created profile
        profile = await profileRepository.updateProfile(userId, updates);
      }

      return profile!;
    } catch (error: any) {
      throw new AppError(`Failed to update profile: ${error.message}`, 500);
    }
  }

  /**
   * Update preferences (auto-creates profile if doesn't exist)
   */
  async updatePreferences(userId: string, preferences: Partial<any>): Promise<IUserProfile> {
    try {
      let profile = await profileRepository.updatePreferences(userId, preferences);

      // If profile doesn't exist, create it first
      if (!profile) {
        await profileRepository.findOrCreate(userId);
        profile = await profileRepository.updatePreferences(userId, preferences);
      }

      return profile!;
    } catch (error: any) {
      throw new AppError(`Failed to update preferences: ${error.message}`, 500);
    }
  }

  /**
   * Get preferences (auto-creates profile if doesn't exist)
   */
  async getPreferences(userId: string) {
    try {
      let preferences = await profileRepository.getPreferences(userId);

      // If no preferences found, create profile first
      if (!preferences) {
        await profileRepository.findOrCreate(userId);
        preferences = await profileRepository.getPreferences(userId);
      }

      return preferences;
    } catch (error: any) {
      throw new AppError(`Failed to get preferences: ${error.message}`, 500);
    }
  }

  /**
   * Update localization settings (auto-creates profile if doesn't exist)
   */
  async updateLocalization(
    userId: string,
    language?: string,
    timezone?: string
  ): Promise<IUserProfile> {
    try {
      let profile = await profileRepository.updateLocalization(userId, language, timezone);

      // If profile doesn't exist, create it first
      if (!profile) {
        await profileRepository.findOrCreate(userId);
        profile = await profileRepository.updateLocalization(userId, language, timezone);
      }

      return profile!;
    } catch (error: any) {
      throw new AppError(`Failed to update localization: ${error.message}`, 500);
    }
  }

  /**
   * Delete profile
   */
  async deleteProfile(userId: string): Promise<boolean> {
    try {
      const deleted = await profileRepository.deleteProfile(userId);
      if (!deleted) {
        throw new AppError('User profile not found', 404);
      }
      return deleted;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to delete profile: ${error.message}`, 500);
    }
  }
}

export default new ProfileService();
