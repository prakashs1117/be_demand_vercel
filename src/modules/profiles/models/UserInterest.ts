import mongoose, { Schema } from 'mongoose';
import { IUserInterest } from '@shared/interfaces';

const userInterestSchema = new Schema<IUserInterest>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      unique: true,
      index: true,
    },
    interests: [
      {
        type: String,
        trim: true,
        maxlength: [50, 'Interest cannot exceed 50 characters'],
      },
    ],
    tags: [
      {
        type: String,
        trim: true,
        maxlength: [30, 'Tag cannot exceed 30 characters'],
      },
    ],
    categories: [
      {
        type: String,
        enum: {
          values: [
            'electronics',
            'clothing',
            'home',
            'sports',
            'books',
            'toys',
            'beauty',
            'food',
            'automotive',
            'furniture',
            'other',
          ],
          message:
            'Category must be one of: electronics, clothing, home, sports, books, toys, beauty, food, automotive, furniture, other',
        },
      },
    ],
    preferences: {
      minPrice: {
        type: Number,
        min: [0, 'Minimum price must be at least 0'],
      },
      maxPrice: {
        type: Number,
        min: [0, 'Maximum price must be at least 0'],
      },
      brands: [
        {
          type: String,
          trim: true,
          maxlength: [100, 'Brand name cannot exceed 100 characters'],
        },
      ],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
userInterestSchema.index({ userId: 1 });
userInterestSchema.index({ categories: 1 });
userInterestSchema.index({ tags: 1 });
userInterestSchema.index({ createdAt: -1 });

// Validation: Ensure maxPrice >= minPrice if both are provided
userInterestSchema.pre('save', function () {
  if (
    this.preferences?.minPrice &&
    this.preferences?.maxPrice &&
    this.preferences.maxPrice < this.preferences.minPrice
  ) {
    throw new Error('Maximum price must be greater than or equal to minimum price');
  }
});

const UserInterest = mongoose.model<IUserInterest>('UserInterest', userInterestSchema);

export default UserInterest;
