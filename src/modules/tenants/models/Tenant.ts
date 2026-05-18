import mongoose, { Schema } from 'mongoose';
import { ITenant } from '@shared/interfaces';

const tenantSchema = new Schema<ITenant>(
  {
    name: {
      type: String,
      required: [true, 'Tenant name is required'],
      trim: true,
      maxlength: [100, 'Tenant name cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Tenant slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'],
    },
    domain: {
      type: String,
      lowercase: true,
      trim: true,
      sparse: true,
      match: [
        /^[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,}$/,
        'Please provide a valid domain',
      ],
    },
    plan: {
      type: String,
      enum: ['free', 'basic', 'premium', 'enterprise'],
      default: 'free',
    },
    status: {
      type: String,
      enum: ['active', 'suspended', 'cancelled'],
      default: 'active',
    },
    adminEmail: {
      type: String,
      required: [true, 'Admin email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    settings: {
      maxUsers: {
        type: Number,
        default: 10,
      },
      features: {
        type: [String],
        default: [],
      },
      customBranding: {
        logo: String,
        primaryColor: String,
        secondaryColor: String,
      },
    },
    subscription: {
      startDate: Date,
      endDate: Date,
      autoRenew: {
        type: Boolean,
        default: true,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes
tenantSchema.index({ slug: 1 });
tenantSchema.index({ domain: 1 });
tenantSchema.index({ status: 1 });
tenantSchema.index({ createdAt: -1 });

// Pre-save middleware to generate slug if not provided
tenantSchema.pre('save', function (next) {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
});

// Index
tenantSchema.index({ slug: 1 }, { unique: true });

const Tenant = mongoose.model<ITenant>('Tenant', tenantSchema);

export default Tenant;
