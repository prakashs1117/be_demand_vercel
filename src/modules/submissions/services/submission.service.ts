import Submission from '../models/Submission';
import { generateRef } from '../models/Counter';
import { NotFoundError, ForbiddenError, BadRequestError } from '@shared/errors/AppError';
import logger from '@shared/utils/logger';
import User from '@modules/users/models/User';
import Notification from '@modules/notifications/models/Notification';
import { SubmissionStatus } from '@shared/interfaces';

// Maps each wizard step (0-indexed) to its allowed field names
const STEP_FIELD_MAP: Record<number, string[]> = {
  0: ['appName', 'department', 'sponsorName', 'contactEmail', 'problemStatement', 'businessBenefits', 'priority', 'hasInitiative', 'initiativeName'],
  1: ['appType', 'mobilePlatforms', 'accessType', 'domainType', 'replacesExisting', 'existingAppName'],
  2: ['collaborators'],
  3: ['userGroups', 'userCount', 'geography', 'techLevel', 'hasAccessibility', 'isMultilingual'],
  4: ['features', 'hasDashboard', 'hasReporting', 'hasNotifications', 'notificationTypes', 'hasFileUpload', 'hasPayments', 'hasWorkflow', 'hasOffline', 'hasRealtime', 'otherRequirements'],
  5: ['hasExistingApp', 'existingApps', 'currentLimitations', 'needsMigration', 'migrationDataTypes', 'dataVolume', 'hasContinuingIntegrations'],
  6: ['dataSensitivity', 'sensitiveDataTypes', 'complianceRequirements', 'authRequirements', 'accessControl', 'requiresAuditLog', 'requiresEncryption', 'requiresPenTest', 'dataResidency'],
  7: ['followBranding', 'designStyle', 'layoutPreference', 'isResponsive', 'isMobileFirst', 'uiComponents', 'designNotes'],
  8: ['hasIntegrations', 'integrationDetails', 'needsEmail', 'needsSMS', 'needsCRM', 'needsERP', 'apiConstraints'],
};

const PRIORITY_WEIGHT: Record<string, number> = {
  critical: 4, high: 3, medium: 2, low: 1,
};

type AllowedTransition = {
  from: SubmissionStatus;
  to: SubmissionStatus;
  allowedRoles: string[];
  ownerOnly?: boolean;
};

const ALLOWED_TRANSITIONS: AllowedTransition[] = [
  { from: 'Draft', to: 'Under Review', allowedRoles: ['employee', 'clinician', 'manager', 'tenant_admin', 'super_admin'], ownerOnly: true },
  { from: 'Under Review', to: 'Approved', allowedRoles: ['manager', 'super_admin'] },
  { from: 'Under Review', to: 'Rejected', allowedRoles: ['manager', 'super_admin'] },
  { from: 'Under Review', to: 'Awaiting Input', allowedRoles: ['manager', 'super_admin'] },
  { from: 'Awaiting Input', to: 'Under Review', allowedRoles: ['employee', 'clinician', 'manager', 'tenant_admin', 'super_admin'], ownerOnly: true },
];

function validateTransition(
  current: SubmissionStatus,
  next: SubmissionStatus,
  actorRole: string,
  actorId: string,
  requestorId: string
): void {
  if (current === 'Approved' || current === 'Rejected') {
    throw new ForbiddenError(`Cannot change status of a ${current} submission`);
  }

  const rule = ALLOWED_TRANSITIONS.find((t) => t.from === current && t.to === next);

  if (!rule) {
    throw new ForbiddenError(`Transition from "${current}" to "${next}" is not allowed`);
  }

  if (!rule.allowedRoles.includes(actorRole)) {
    throw new ForbiddenError(`Your role cannot perform this status transition`);
  }

  if (rule.ownerOnly && actorId !== requestorId) {
    throw new ForbiddenError(`Only the submission owner can perform this action`);
  }
}

async function fanOutNotifications(
  from: SubmissionStatus,
  to: SubmissionStatus,
  submission: any
): Promise<void> {
  try {
    if (from === 'Draft' && to === 'Under Review') {
      const approvers = await User.find({ role: { $in: ['manager', 'super_admin'] }, isActive: true }).select('_id');
      await Promise.all(
        approvers.map((u) =>
          Notification.create({
            userId: u._id.toString(),
            type: 'approval',
            title: 'New submission pending review',
            message: `${submission.ref} — "${submission.title}" has been submitted for review`,
            linkTo: `/app/submissions/${submission._id}`,
          })
        )
      );
    } else if (to === 'Approved' || to === 'Rejected') {
      await Notification.create({
        userId: submission.requestorId,
        type: 'approval',
        title: `Submission ${to.toLowerCase()}`,
        message: `${submission.ref} has been ${to.toLowerCase()}`,
        linkTo: `/app/submissions/${submission._id}`,
      });
    } else if (to === 'Awaiting Input') {
      await Notification.create({
        userId: submission.requestorId,
        type: 'request',
        title: 'More information requested',
        message: `Additional information has been requested for ${submission.ref}`,
        linkTo: `/app/submissions/${submission._id}`,
      });
    } else if (from === 'Awaiting Input' && to === 'Under Review') {
      const approvers = await User.find({ role: { $in: ['manager', 'super_admin'] }, isActive: true }).select('_id');
      await Promise.all(
        approvers.map((u) =>
          Notification.create({
            userId: u._id.toString(),
            type: 'request',
            title: 'Submission ready for re-review',
            message: `${submission.ref} has been updated with additional information`,
            linkTo: `/app/submissions/${submission._id}`,
          })
        )
      );
    }
  } catch (err) {
    logger.error('Notification fan-out failed', err);
  }
}

class SubmissionService {
  public async createDraft(userId: string, userName: string) {
    const ref = await generateRef();
    const submission = await Submission.create({
      ref,
      requestorId: userId,
      requestorName: userName,
      status: 'Draft',
      timeline: [{ actor: userName, action: 'Created submission', time: new Date(), status: 'Draft' }],
    });
    logger.info(`Draft created: ${ref} by ${userId}`);
    return submission;
  }

  public async saveStep(id: string, step: number, fields: Record<string, any>, userId: string, userRole: string) {
    const submission = await Submission.findById(id);
    if (!submission) throw new NotFoundError('Submission not found');
    const isAdmin = userRole === 'tenant_admin' || userRole === 'super_admin';
    if (!isAdmin && submission.requestorId !== userId) throw new ForbiddenError('Access denied');
    if (submission.status !== 'Draft') throw new BadRequestError('Can only edit Draft submissions');

    const allowedFields = STEP_FIELD_MAP[step];
    if (!allowedFields) throw new BadRequestError(`Invalid step: ${step}`);

    const update: Record<string, any> = {};
    for (const field of allowedFields) {
      if (fields[field] !== undefined) {
        update[field] = fields[field];
      }
    }

    // Advance currentStep and add to completedSteps
    if (step >= submission.currentStep) {
      update.currentStep = step + 1;
    }
    if (!submission.completedSteps.includes(step)) {
      update.$addToSet = { completedSteps: step };
    }

    const { $addToSet, ...setFields } = update;
    const updateOp: any = { $set: setFields };
    if ($addToSet) updateOp.$addToSet = $addToSet;

    const updated = await Submission.findByIdAndUpdate(id, updateOp, { new: true, runValidators: false });
    return updated;
  }

  public async submitForReview(id: string, userId: string, userName: string) {
    const submission = await Submission.findById(id);
    if (!submission) throw new NotFoundError('Submission not found');
    if (submission.requestorId !== userId) throw new ForbiddenError('Only the owner can submit');
    if (submission.status !== 'Draft') throw new BadRequestError('Only Draft submissions can be submitted');
    if (!submission.appName) throw new BadRequestError('appName is required before submitting');
    if (!submission.problemStatement) throw new BadRequestError('problemStatement is required before submitting');

    submission.status = 'Under Review';
    submission.timeline.push({ actor: userName, action: 'Submitted for review', time: new Date(), status: 'Under Review' });
    await submission.save();

    await fanOutNotifications('Draft', 'Under Review', submission);
    logger.info(`Submission ${submission.ref} submitted for review`);
    return submission;
  }

  public async getList(
    userId: string,
    role: string,
    query: {
      status?: string;
      priority?: string;
      department?: string;
      search?: string;
      page?: number;
      limit?: number;
    }
  ) {
    const filter: Record<string, any> = {};

    if (role === 'employee' || role === 'clinician') {
      filter.requestorId = userId;
    } else if (role === 'manager') {
      filter.status = { $ne: 'Draft' };
    }

    if (query.status) filter.status = query.status;
    if (query.priority) filter.priority = query.priority.toLowerCase();
    if (query.department) filter.department = query.department;
    if (query.search) {
      filter.$or = [
        { ref: { $regex: query.search, $options: 'i' } },
        { title: { $regex: query.search, $options: 'i' } },
      ];
    }

    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, query.limit ?? 20);
    const skip = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      Submission.find(filter)
        .select('ref title description status priority requestorName department category createdAt updatedAt messages timeline attachments currentStep completedSteps')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Submission.countDocuments(filter),
    ]);

    return {
      submissions: docs,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  public async getReviewQueue() {
    const docs = await Submission.find({ status: { $ne: 'Draft' } })
      .select('ref title description status priority requestorName department category createdAt updatedAt messages timeline attachments currentStep completedSteps')
      .sort({ createdAt: -1 });

    // Sort by priority weight descending
    docs.sort((a, b) => (PRIORITY_WEIGHT[b.priority] ?? 0) - (PRIORITY_WEIGHT[a.priority] ?? 0));
    return docs;
  }

  public async getById(id: string, userId: string, role: string) {
    const submission = await Submission.findById(id);
    if (!submission) throw new NotFoundError('Submission not found');

    // Employees can only see their own
    if ((role === 'employee' || role === 'clinician') && submission.requestorId !== userId) {
      throw new ForbiddenError('Access denied');
    }

    return submission;
  }

  public async changeStatus(
    id: string,
    newStatus: SubmissionStatus,
    actor: { id: string; name: string; role: string }
  ) {
    const submission = await Submission.findById(id);
    if (!submission) throw new NotFoundError('Submission not found');

    const currentStatus = submission.status;
    validateTransition(currentStatus, newStatus, actor.role, actor.id, submission.requestorId);

    // Map transition to the display action string per spec
    let action: string;
    if (currentStatus === 'Awaiting Input' && newStatus === 'Under Review') {
      action = 'Responded to information request';
    } else if (newStatus === 'Awaiting Input') {
      action = 'Requested more information';
    } else if (newStatus === 'Approved') {
      action = 'Approved';
    } else if (newStatus === 'Rejected') {
      action = 'Rejected';
    } else {
      action = newStatus;
    }

    submission.status = newStatus;
    submission.timeline.push({ actor: actor.name, action, time: new Date(), status: newStatus });
    await submission.save();

    await fanOutNotifications(currentStatus, newStatus, submission);
    logger.info(`Submission ${submission.ref} status changed: ${currentStatus} → ${newStatus}`);
    return submission;
  }

  public async addMessage(
    id: string,
    actor: { id: string; name: string; displayRole: string },
    text: string
  ) {
    const submission = await Submission.findById(id);
    if (!submission) throw new NotFoundError('Submission not found');

    submission.messages.push({ author: actor.name, role: actor.displayRole, text, time: new Date() });

    // If requestor responds while in Awaiting Input, add timeline event
    if (submission.status === 'Awaiting Input' && submission.requestorId === actor.id) {
      submission.timeline.push({
        actor: actor.name,
        action: 'Responded to information request',
        time: new Date(),
        status: 'Awaiting Input',
      });
    }

    await submission.save();
    return submission;
  }

  public async getMessages(id: string, userId: string, role: string, currentUserName: string) {
    const submission = await Submission.findById(id).select('messages requestorId');
    if (!submission) throw new NotFoundError('Submission not found');

    if ((role === 'employee' || role === 'clinician') && submission.requestorId !== userId) {
      throw new ForbiddenError('Access denied');
    }

    return submission.messages.map((m: any) => ({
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
      self: m.author === currentUserName,
    }));
  }
}

export default new SubmissionService();
