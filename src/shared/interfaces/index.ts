import { Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'super_admin' | 'tenant_admin' | 'manager' | 'clinician' | 'employee' | 'viewer';
  tenantId?: string;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  loginAttempts: number;
  lockUntil?: Date;
  refreshTokens: string[];
  lastLogin?: Date;
  isActive: boolean;
  phone?: string;
  avatar?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  isLocked(): boolean;
}

export interface IUserProfile extends Document {
  userId: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  socialLinks?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
  preferences?: {
    newsletter: boolean;
    notifications: boolean;
    smsNotifications: boolean;
    emailNotifications: boolean;
  };
  language?: string;
  timezone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAddress extends Document {
  userId: string;
  type: 'shipping' | 'billing';
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserInterest extends Document {
  userId: string;
  interests: string[];
  tags: string[];
  categories: string[];
  preferences: {
    minPrice?: number;
    maxPrice?: number;
    brands?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface IVendorProfile extends Document {
  userId: string;
  tenantId?: string;
  businessName: string;
  businessType: 'individual' | 'business' | 'corporation';
  businessEmail: string;
  businessPhone: string;
  description?: string;
  logo?: string;
  banner?: string;
  website?: string;
  taxId?: string;
  businessRegistration?: string;
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    bankName: string;
    ifscCode?: string;
  };
  address?: {
    fullName: string;
    phone: string;
    email: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  rating: number;
  totalSales: number;
  totalOrders: number;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verificationDocuments?: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITenant extends Document {
  name: string;
  slug: string;
  domain?: string;
  plan: 'free' | 'basic' | 'premium' | 'enterprise';
  status: 'active' | 'suspended' | 'cancelled';
  adminEmail: string;
  settings: {
    maxUsers: number;
    features: string[];
    customBranding?: {
      logo?: string;
      primaryColor?: string;
      secondaryColor?: string;
    };
  };
  subscription?: {
    startDate: Date;
    endDate: Date;
    autoRenew: boolean;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRefreshToken extends Document {
  userId: string;
  tenantId?: string;
  token: string;
  expiresAt: Date;
  isRevoked: boolean;
  createdAt: Date;
}

export interface IJwtPayload {
  userId: string;
  email: string;
  role: string;
  tenantId?: string;
}

export interface IAuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface IPaginationOptions {
  page: number;
  limit: number;
  sort?: Record<string, 1 | -1>;
}

export interface IPaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ICounter {
  _id: string;
  seq: number;
}

export interface IChatMessage {
  author: string;
  role: string;
  text: string;
  time: Date;
}

export interface ITimelineEvent {
  actor: string;
  action: string;
  time: Date;
  status: string;
}

export interface ICollaborator {
  userId: string;
  name: string;
  role: string;
}

export interface IAttachment {
  name: string;
  size: string;
}

export type SubmissionStatus = 'Draft' | 'Under Review' | 'Awaiting Input' | 'Approved' | 'Rejected';
export type SubmissionPriority = 'critical' | 'high' | 'medium' | 'low';

export interface ISubmission extends Document {
  ref: string;
  title: string;
  description: string;
  status: SubmissionStatus;
  priority: SubmissionPriority;
  requestorId: string;
  requestorName: string;
  department: string;
  category: string;
  currentStep: number;
  completedSteps: number[];
  messages: IChatMessage[];
  timeline: ITimelineEvent[];
  attachments: IAttachment[];
  collaborators: ICollaborator[];

  // Step 1
  appName?: string;
  sponsorName?: string;
  contactEmail?: string;
  problemStatement?: string;
  businessBenefits?: string;
  hasInitiative?: boolean;
  initiativeName?: string;

  // Step 2
  appType?: string[];
  mobilePlatforms?: string[];
  accessType?: string;
  domainType?: string;
  replacesExisting?: boolean;
  existingAppName?: string;

  // Step 4
  userGroups?: string[];
  userCount?: string;
  geography?: string;
  techLevel?: string;
  hasAccessibility?: boolean;
  isMultilingual?: boolean;

  // Step 5
  features?: string[];
  hasDashboard?: boolean;
  hasReporting?: boolean;
  hasNotifications?: boolean;
  notificationTypes?: string[];
  hasFileUpload?: boolean;
  hasPayments?: boolean;
  hasWorkflow?: boolean;
  hasOffline?: boolean;
  hasRealtime?: boolean;
  otherRequirements?: string;

  // Step 6
  hasExistingApp?: boolean;
  existingApps?: string;
  currentLimitations?: string;
  needsMigration?: boolean;
  migrationDataTypes?: string[];
  dataVolume?: string;
  hasContinuingIntegrations?: boolean;

  // Step 7
  dataSensitivity?: string;
  sensitiveDataTypes?: string[];
  complianceRequirements?: string[];
  authRequirements?: string[];
  accessControl?: string[];
  requiresAuditLog?: boolean;
  requiresEncryption?: boolean;
  requiresPenTest?: boolean;
  dataResidency?: string;

  // Step 8
  followBranding?: boolean;
  designStyle?: string;
  layoutPreference?: string;
  isResponsive?: boolean;
  isMobileFirst?: boolean;
  uiComponents?: string[];
  designNotes?: string;

  // Step 9
  hasIntegrations?: boolean;
  integrationDetails?: string;
  needsEmail?: boolean;
  needsSMS?: boolean;
  needsCRM?: boolean;
  needsERP?: boolean;
  apiConstraints?: string;

  createdAt: Date;
  updatedAt: Date;
}

export interface INotification extends Document {
  userId: string;
  type: 'approval' | 'chat' | 'request' | 'system';
  title: string;
  message: string;
  read: boolean;
  linkTo: string;
  createdAt: Date;
}
