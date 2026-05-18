import mongoose, { Schema, Types } from 'mongoose';
import { ISubmission } from '@shared/interfaces';

const ChatMessageSchema = new Schema(
  {
    author: { type: String, required: true },
    role: { type: String, required: true },
    text: { type: String, required: true },
    time: { type: Date, default: Date.now },
  },
  { _id: true }
);

const TimelineEventSchema = new Schema(
  {
    actor: { type: String, required: true },
    action: { type: String, required: true },
    time: { type: Date, default: Date.now },
    status: { type: String, required: true },
  },
  { _id: true }
);

const CollaboratorSchema = new Schema(
  {
    userId: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, required: true },
  },
  { _id: false }
);

const AttachmentSchema = new Schema(
  {
    name: { type: String, required: true },
    size: { type: String, required: true },
  },
  { _id: false }
);

const submissionSchema = new Schema<ISubmission>(
  {
    // Metadata
    ref: { type: String, unique: true, required: true },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Draft', 'Under Review', 'Awaiting Input', 'Approved', 'Rejected'],
      default: 'Draft',
    },
    priority: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low'],
      default: 'medium',
    },
    requestorId: { type: String, required: true, index: true },
    requestorName: { type: String, required: true },
    department: { type: String, default: '' },
    category: { type: String, default: '' },
    currentStep: { type: Number, default: 0 },
    completedSteps: { type: [Number], default: [] },
    messages: { type: [ChatMessageSchema], default: [] },
    timeline: { type: [TimelineEventSchema], default: [] },
    attachments: { type: [AttachmentSchema], default: [] },
    collaborators: { type: [CollaboratorSchema], default: [] },

    // Step 1 — Business Context
    appName: { type: String, default: '' },
    sponsorName: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    problemStatement: { type: String, default: '' },
    businessBenefits: { type: String, default: '' },
    hasInitiative: { type: Boolean, default: false },
    initiativeName: { type: String, default: '' },

    // Step 2 — App Type
    appType: { type: [String], default: [] },
    mobilePlatforms: { type: [String], default: [] },
    accessType: { type: String, default: '' },
    domainType: { type: String, default: '' },
    replacesExisting: { type: Boolean, default: false },
    existingAppName: { type: String, default: '' },

    // Step 4 — Audience
    userGroups: { type: [String], default: [] },
    userCount: { type: String, default: '' },
    geography: { type: String, default: '' },
    techLevel: { type: String, default: '' },
    hasAccessibility: { type: Boolean, default: false },
    isMultilingual: { type: Boolean, default: false },

    // Step 5 — Features
    features: { type: [String], default: [] },
    hasDashboard: { type: Boolean, default: false },
    hasReporting: { type: Boolean, default: false },
    hasNotifications: { type: Boolean, default: false },
    notificationTypes: { type: [String], default: [] },
    hasFileUpload: { type: Boolean, default: false },
    hasPayments: { type: Boolean, default: false },
    hasWorkflow: { type: Boolean, default: false },
    hasOffline: { type: Boolean, default: false },
    hasRealtime: { type: Boolean, default: false },
    otherRequirements: { type: String, default: '' },

    // Step 6 — Migration
    hasExistingApp: { type: Boolean, default: false },
    existingApps: { type: String, default: '' },
    currentLimitations: { type: String, default: '' },
    needsMigration: { type: Boolean, default: false },
    migrationDataTypes: { type: [String], default: [] },
    dataVolume: { type: String, default: '' },
    hasContinuingIntegrations: { type: Boolean, default: false },

    // Step 7 — Security
    dataSensitivity: { type: String, default: '' },
    sensitiveDataTypes: { type: [String], default: [] },
    complianceRequirements: { type: [String], default: [] },
    authRequirements: { type: [String], default: [] },
    accessControl: { type: [String], default: [] },
    requiresAuditLog: { type: Boolean, default: false },
    requiresEncryption: { type: Boolean, default: false },
    requiresPenTest: { type: Boolean, default: false },
    dataResidency: { type: String, default: '' },

    // Step 8 — Design
    followBranding: { type: Boolean, default: false },
    designStyle: { type: String, default: '' },
    layoutPreference: { type: String, default: '' },
    isResponsive: { type: Boolean, default: true },
    isMobileFirst: { type: Boolean, default: false },
    uiComponents: { type: [String], default: [] },
    designNotes: { type: String, default: '' },

    // Step 9 — Integration
    hasIntegrations: { type: Boolean, default: false },
    integrationDetails: { type: String, default: '' },
    needsEmail: { type: Boolean, default: false },
    needsSMS: { type: Boolean, default: false },
    needsCRM: { type: Boolean, default: false },
    needsERP: { type: Boolean, default: false },
    apiConstraints: { type: String, default: '' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: false,
      transform(_doc, ret: any) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;

        // Capitalise priority for top-level metadata
        if (ret.priority) {
          ret.priority = ret.priority.charAt(0).toUpperCase() + ret.priority.slice(1);
        }

        // Format dates as YYYY-MM-DD
        if (ret.createdAt) {
          ret.createdAt = new Date(ret.createdAt).toISOString().split('T')[0];
        }
        if (ret.updatedAt) {
          ret.updatedAt = new Date(ret.updatedAt).toISOString().split('T')[0];
        }

        // Denormalized requestor name as "requestor"
        ret.requestor = ret.requestorName;

        // Format chat messages
        if (Array.isArray(ret.messages)) {
          ret.messages = ret.messages.map((m: any) => ({
            id: m._id?.toString() ?? m.id,
            author: m.author,
            role: m.role,
            text: m.text,
            time: new Date(m.time).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
          }));
        }

        // Format timeline events
        if (Array.isArray(ret.timeline)) {
          ret.timeline = ret.timeline.map((t: any) => ({
            id: t._id?.toString() ?? t.id,
            actor: t.actor,
            action: t.action,
            time: new Date(t.time).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
            status: t.status,
          }));
        }

        return ret;
      },
    },
  }
);

submissionSchema.index({ requestorId: 1, status: 1, createdAt: -1 });
submissionSchema.index({ status: 1, createdAt: -1 });

// Mirror form fields to metadata on save
submissionSchema.pre('save', function () {
  if (this.appName) this.title = this.appName;
  if (this.problemStatement) this.description = this.problemStatement;
  if (this.appType && this.appType.length > 0) this.category = this.appType[0];
  if (this.department === undefined && (this as any).department) {
    this.department = (this as any).department;
  }
});

const Submission = mongoose.model<ISubmission>('Submission', submissionSchema);
export default Submission;
