import { IUserProfile } from '@shared/interfaces';
import UserProfile from '../models/UserProfile';

export class ProfileRepository {
  /**
   * Find or create a user profile
   */
  async findOrCreate(userId: string): Promise<IUserProfile> {
    let profile = await UserProfile.findOne({ userId });

    if (!profile) {
      profile = new UserProfile({ userId });
      await profile.save();
    }

    return profile;
  }

  /**
   * Get user profile by userId
   */
  async findByUserId(userId: string): Promise<IUserProfile | null> {
    return UserProfile.findOne({ userId });
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, updates: Partial<IUserProfile>): Promise<IUserProfile | null> {
    const profile = await UserProfile.findOneAndUpdate({ userId }, updates, {
      new: true,
      runValidators: true,
    });

    return profile;
  }

  /**
   * Delete user profile
   */
  async deleteProfile(userId: string): Promise<boolean> {
    const result = await UserProfile.deleteOne({ userId });
    return result.deletedCount > 0;
  }

  /**
   * Get user preferences
   */
  async getPreferences(userId: string) {
    const profile = await UserProfile.findOne(
      { userId },
      { preferences: 1 }
    );

    return profile?.preferences || null;
  }

  /**
   * Update user preferences
   */
  async updatePreferences(userId: string, preferences: Partial<any>): Promise<IUserProfile | null> {
    const profile = await UserProfile.findOneAndUpdate(
      { userId },
      { preferences },
      { new: true, runValidators: true }
    );

    return profile;
  }

  /**
   * Get user language and timezone
   */
  async getLocalization(userId: string) {
    const profile = await UserProfile.findOne(
      { userId },
      { language: 1, timezone: 1 }
    );

    return profile ? { language: profile.language, timezone: profile.timezone } : null;
  }

  /**
   * Update user language and timezone
   */
  async updateLocalization(
    userId: string,
    language?: string,
    timezone?: string
  ): Promise<IUserProfile | null> {
    const updates: any = {};
    if (language) updates.language = language;
    if (timezone) updates.timezone = timezone;

    const profile = await UserProfile.findOneAndUpdate(
      { userId },
      updates,
      { new: true, runValidators: true }
    );

    return profile;
  }
}

export default new ProfileRepository();
