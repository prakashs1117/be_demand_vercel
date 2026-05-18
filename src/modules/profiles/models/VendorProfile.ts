import mongoose, { Schema } from 'mongoose';
import { IVendorProfile } from '@shared/interfaces';

const vendorProfileSchema = new Schema<IVendorProfile>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      unique: true,
      index: true,
    },
    tenantId: {
      type: String,
      index: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      maxlength: [100, 'Business name cannot exceed 100 characters'],
    },
    businessType: {
      type: String,
      enum: {
        values: ['individual', 'business', 'corporation'],
        message: 'Business type must be either "individual", "business", or "corporation"',
      },
      required: [true, 'Business type is required'],
    },
    businessEmail: {
      type: String,
      required: [true, 'Business email is required'],
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
      lowercase: true,
    },
    businessPhone: {
      type: String,
      required: [true, 'Business phone is required'],
      match: [
        /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
        'Please provide a valid phone number',
      ],
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      trim: true,
    },
    logo: {
      type: String,
      match: [
        /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i,
        'Please provide a valid logo image URL',
      ],
      sparse: true,
    },
    banner: {
      type: String,
      match: [
        /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i,
        'Please provide a valid banner image URL',
      ],
      sparse: true,
    },
    website: {
      type: String,
      match: [/^https?:\/\/.+\..+$/, 'Please provide a valid website URL'],
      sparse: true,
    },
    taxId: {
      type: String,
      trim: true,
      maxlength: [50, 'Tax ID cannot exceed 50 characters'],
      sparse: true,
    },
    businessRegistration: {
      type: String,
      trim: true,
      maxlength: [50, 'Business registration cannot exceed 50 characters'],
      sparse: true,
    },
    bankDetails: {
      accountName: {
        type: String,
        trim: true,
        maxlength: [100, 'Account name cannot exceed 100 characters'],
      },
      accountNumber: {
        type: String,
        trim: true,
        maxlength: [50, 'Account number cannot exceed 50 characters'],
      },
      bankName: {
        type: String,
        trim: true,
        maxlength: [100, 'Bank name cannot exceed 100 characters'],
      },
      ifscCode: {
        type: String,
        trim: true,
        maxlength: [20, 'IFSC code cannot exceed 20 characters'],
      },
    },
    address: {
      type: Schema.Types.Mixed,
      default: null,
    },
    rating: {
      type: Number,
      min: [0, 'Rating cannot be less than 0'],
      max: [5, 'Rating cannot exceed 5'],
      default: 0,
    },
    totalSales: {
      type: Number,
      min: [0, 'Total sales cannot be negative'],
      default: 0,
    },
    totalOrders: {
      type: Number,
      min: [0, 'Total orders cannot be negative'],
      default: 0,
    },
    verificationStatus: {
      type: String,
      enum: {
        values: ['pending', 'verified', 'rejected'],
        message: 'Verification status must be "pending", "verified", or "rejected"',
      },
      default: 'pending',
      index: true,
    },
    verificationDocuments: [
      {
        type: String,
        match: [/^https?:\/\/.+$/, 'Please provide a valid document URL'],
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes (userId auto-indexed via unique: true; verificationStatus & isActive auto-indexed via field index: true)
vendorProfileSchema.index({ businessName: 'text' });
vendorProfileSchema.index({ verificationStatus: 1, isActive: 1 }); // compound index for combined filtering
vendorProfileSchema.index({ createdAt: -1 });

// Validation: Ensure bankDetails has all required fields if provided
vendorProfileSchema.pre('save', function () {
  if (this.bankDetails) {
    const { accountName, accountNumber, bankName } = this.bankDetails;
    if (!accountName || !accountNumber || !bankName) {
      throw new Error('If bank details are provided, accountName, accountNumber, and bankName are required');
    }
  }
});

const VendorProfile = mongoose.model<IVendorProfile>('VendorProfile', vendorProfileSchema);

export default VendorProfile;
