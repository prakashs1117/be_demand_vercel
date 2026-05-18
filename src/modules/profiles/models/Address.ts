import mongoose, { Schema } from 'mongoose';
import { IAddress } from '@shared/interfaces';

const addressSchema = new Schema<IAddress>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: ['shipping', 'billing'],
        message: 'Address type must be either "shipping" or "billing"',
      },
      required: [true, 'Address type is required'],
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [
        /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
        'Please provide a valid phone number',
      ],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
      lowercase: true,
    },
    addressLine1: {
      type: String,
      required: [true, 'Address line 1 is required'],
      trim: true,
      maxlength: [100, 'Address line 1 cannot exceed 100 characters'],
    },
    addressLine2: {
      type: String,
      trim: true,
      maxlength: [100, 'Address line 2 cannot exceed 100 characters'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [50, 'City cannot exceed 50 characters'],
    },
    state: {
      type: String,
      required: [true, 'State/Province is required'],
      trim: true,
      maxlength: [50, 'State/Province cannot exceed 50 characters'],
    },
    postalCode: {
      type: String,
      required: [true, 'Postal code is required'],
      trim: true,
      maxlength: [20, 'Postal code cannot exceed 20 characters'],
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
      maxlength: [50, 'Country cannot exceed 50 characters'],
    },
    isDefault: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
addressSchema.index({ userId: 1, type: 1 });
addressSchema.index({ userId: 1, isDefault: 1 });
addressSchema.index({ createdAt: -1 });

// Ensure only one default address per user and type
addressSchema.pre('save', async function () {
  if (this.isDefault) {
    await Address.updateMany(
      { userId: this.userId, type: this.type, _id: { $ne: this._id } },
      { isDefault: false }
    );
  }
});

const Address = mongoose.model<IAddress>('Address', addressSchema);

export default Address;
