import mongoose, { Schema } from 'mongoose';
import { IUserProfile } from '@shared/interfaces';

const userProfileSchema = new Schema<IUserProfile>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      unique: true,
      index: true,
    },
    phone: {
      type: String,
      match: [
        /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
        'Please provide a valid phone number',
      ],
      sparse: true,
    },
    avatar: {
      type: String,
      match: [
        /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i,
        'Please provide a valid image URL',
      ],
      sparse: true,
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      trim: true,
    },
    socialLinks: {
      facebook: {
        type: String,
        match: [/^https?:\/\/(www\.)?facebook\.com\/.+$/, 'Please provide a valid Facebook URL'],
        sparse: true,
      },
      twitter: {
        type: String,
        match: [/^https?:\/\/(www\.)?twitter\.com\/.+$/, 'Please provide a valid Twitter URL'],
        sparse: true,
      },
      instagram: {
        type: String,
        match: [/^https?:\/\/(www\.)?instagram\.com\/.+$/, 'Please provide a valid Instagram URL'],
        sparse: true,
      },
      linkedin: {
        type: String,
        match: [/^https?:\/\/(www\.)?linkedin\.com\/.+$/, 'Please provide a valid LinkedIn URL'],
        sparse: true,
      },
    },
    preferences: {
      newsletter: {
        type: Boolean,
        default: true,
      },
      notifications: {
        type: Boolean,
        default: true,
      },
      smsNotifications: {
        type: Boolean,
        default: false,
      },
      emailNotifications: {
        type: Boolean,
        default: true,
      },
    },
    language: {
      type: String,
      enum: ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko'],
      default: 'en',
    },
    timezone: {
      type: String,
      default: 'UTC',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes (userId auto-indexed via index: true on field)
userProfileSchema.index({ createdAt: -1 });

const UserProfile = mongoose.model<IUserProfile>('UserProfile', userProfileSchema);

export default UserProfile;
