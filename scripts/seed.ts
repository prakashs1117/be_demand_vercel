/**
 * Seed script — creates 7 demo users and 30 sample submissions (5 per submitting user).
 * Run with: npm run seed
 *        or: ts-node -r tsconfig-paths/register scripts/seed.ts
 *
 * Submissions cover every status (Draft, Under Review, Awaiting Input, Approved, Rejected),
 * every priority, all 9 wizard steps, realistic timeline events, and chat messages.
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.dev') });

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/demand_management';

type UserRole = 'employee' | 'manager' | 'viewer' | 'tenant_admin' | 'super_admin' | 'clinician';

const SEED_USERS: { firstName: string; lastName: string; email: string; role: UserRole; password: string }[] = [
  { firstName: 'Sarah',  lastName: 'Chen',       email: 'sarah.chen@merckgroup.com',  role: 'employee',     password: 'Demo1234!' },
  { firstName: 'John',   lastName: 'Kim',         email: 'john.kim@merckgroup.com',    role: 'manager',      password: 'Demo1234!' },
  { firstName: 'Emily',  lastName: 'Rodriguez',   email: 'emily.r@merckgroup.com',     role: 'employee',     password: 'Demo1234!' },
  { firstName: 'David',  lastName: 'Patel',       email: 'david.p@merckgroup.com',     role: 'viewer',       password: 'Demo1234!' },
  { firstName: 'Admin',  lastName: 'User',        email: 'admin@merckgroup.com',       role: 'tenant_admin', password: 'Demo1234!' },
  { firstName: 'Super',  lastName: 'Admin',       email: 'superadmin@merckgroup.com',  role: 'super_admin',  password: 'Demo1234!' },
  { firstName: 'Alex',   lastName: 'Thompson',    email: 'alex.t@merckgroup.com',      role: 'employee',     password: 'Demo1234!' },
];

const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

type SubmissionStatus = 'Draft' | 'Under Review' | 'Awaiting Input' | 'Approved' | 'Rejected';

interface SubmissionOpts {
  ref: string;
  requestorId: string;
  requestorName: string;
  status: SubmissionStatus;
  priority: 'critical' | 'high' | 'medium' | 'low';
  department: string;
  // Step 0
  appName: string;
  problemStatement: string;
  businessBenefits: string;
  sponsorName: string;
  contactEmail: string;
  hasInitiative: boolean;
  initiativeName?: string;
  // Step 1
  appType: string[];
  mobilePlatforms?: string[];
  accessType: string;
  domainType: string;
  replacesExisting: boolean;
  existingAppName?: string;
  // Step 2
  collaborators?: { userId: string; name: string; role: string }[];
  // Step 3
  userGroups: string[];
  userCount: string;
  geography: string;
  techLevel: string;
  hasAccessibility: boolean;
  isMultilingual: boolean;
  // Step 4
  features: string[];
  hasDashboard: boolean;
  hasReporting: boolean;
  hasNotifications: boolean;
  notificationTypes?: string[];
  hasFileUpload: boolean;
  hasPayments: boolean;
  hasWorkflow: boolean;
  hasOffline: boolean;
  hasRealtime: boolean;
  otherRequirements?: string;
  // Step 5
  hasExistingApp: boolean;
  existingApps?: string;
  currentLimitations?: string;
  needsMigration: boolean;
  migrationDataTypes?: string[];
  dataVolume?: string;
  hasContinuingIntegrations: boolean;
  // Step 6
  dataSensitivity: string;
  sensitiveDataTypes: string[];
  complianceRequirements: string[];
  authRequirements: string[];
  accessControl: string[];
  requiresAuditLog: boolean;
  requiresEncryption: boolean;
  requiresPenTest: boolean;
  dataResidency?: string;
  // Step 7
  followBranding: boolean;
  designStyle: string;
  layoutPreference: string;
  isResponsive: boolean;
  isMobileFirst: boolean;
  uiComponents: string[];
  designNotes?: string;
  // Step 8
  hasIntegrations: boolean;
  integrationDetails?: string;
  needsEmail: boolean;
  needsSMS: boolean;
  needsCRM: boolean;
  needsERP: boolean;
  apiConstraints?: string;
  // Timing offsets (days ago)
  createdDaysAgo: number;
  submittedDaysAgo?: number;
  resolvedDaysAgo?: number;
  // Reviewer name for approved/rejected/awaiting
  reviewerName?: string;
}

function buildSubmission(opts: SubmissionOpts) {
  const isDraft = opts.status === 'Draft';

  // Timeline
  const timeline: any[] = [
    { actor: opts.requestorName, action: 'Created submission', time: daysAgo(opts.createdDaysAgo), status: 'Draft' },
  ];
  if (!isDraft && opts.submittedDaysAgo !== undefined) {
    timeline.push({ actor: opts.requestorName, action: 'Submitted for review', time: daysAgo(opts.submittedDaysAgo), status: 'Under Review' });
  }
  if (opts.status === 'Awaiting Input' && opts.reviewerName && opts.resolvedDaysAgo !== undefined) {
    timeline.push({ actor: opts.reviewerName, action: 'Requested more information', time: daysAgo(opts.resolvedDaysAgo), status: 'Awaiting Input' });
  }
  if (opts.status === 'Approved' && opts.reviewerName && opts.resolvedDaysAgo !== undefined) {
    timeline.push({ actor: opts.reviewerName, action: 'Approved', time: daysAgo(opts.resolvedDaysAgo), status: 'Approved' });
  }
  if (opts.status === 'Rejected' && opts.reviewerName && opts.resolvedDaysAgo !== undefined) {
    timeline.push({ actor: opts.reviewerName, action: 'Rejected', time: daysAgo(opts.resolvedDaysAgo), status: 'Rejected' });
  }

  // Messages
  const messages: any[] = [];
  if (opts.status === 'Under Review') {
    messages.push(
      { author: opts.requestorName, role: 'Requestor', text: 'Happy to provide any additional clarifications or supporting materials if needed.', time: daysAgo((opts.submittedDaysAgo ?? 3) - 1) },
      { author: opts.reviewerName ?? 'John Kim', role: 'Approver', text: 'Thanks for the submission. Currently reviewing the technical requirements section.', time: daysAgo((opts.submittedDaysAgo ?? 3) - 2) },
    );
  } else if (opts.status === 'Awaiting Input') {
    messages.push(
      { author: opts.reviewerName ?? 'John Kim', role: 'Approver', text: 'Could you please provide more detail on the expected number of concurrent users and the data residency requirements?', time: daysAgo((opts.resolvedDaysAgo ?? 2) + 1) },
      { author: opts.requestorName, role: 'Requestor', text: 'We anticipate around 500 concurrent users at peak. Data must remain within the EU region per our GDPR obligations.', time: daysAgo(opts.resolvedDaysAgo ?? 2) },
      { author: opts.reviewerName ?? 'John Kim', role: 'Approver', text: 'Thank you for the clarification. I will update the review accordingly.', time: daysAgo((opts.resolvedDaysAgo ?? 2) - 1) },
    );
  } else if (opts.status === 'Approved') {
    messages.push(
      { author: opts.requestorName, role: 'Requestor', text: 'Thank you for approving this. We are excited to move to the next phase.', time: daysAgo((opts.resolvedDaysAgo ?? 1)) },
    );
  } else if (opts.status === 'Rejected') {
    messages.push(
      { author: opts.reviewerName ?? 'John Kim', role: 'Approver', text: 'After careful review, this submission does not align with our current technology roadmap priorities. Please resubmit after aligning with the Q3 strategic plan.', time: daysAgo((opts.resolvedDaysAgo ?? 2) + 1) },
      { author: opts.requestorName, role: 'Requestor', text: 'Understood. I will review the Q3 roadmap and resubmit with updated alignment details.', time: daysAgo(opts.resolvedDaysAgo ?? 2) },
    );
  }

  return {
    ref: opts.ref,
    requestorId: opts.requestorId,
    requestorName: opts.requestorName,
    status: opts.status,
    priority: opts.priority,
    department: opts.department,
    currentStep: isDraft ? 1 : 9,
    completedSteps: isDraft ? [0] : [0, 1, 2, 3, 4, 5, 6, 7, 8],
    timeline,
    messages,
    // Step 0 — Business Context
    appName: opts.appName,
    problemStatement: opts.problemStatement,
    businessBenefits: opts.businessBenefits,
    sponsorName: opts.sponsorName,
    contactEmail: opts.contactEmail,
    hasInitiative: opts.hasInitiative,
    initiativeName: opts.initiativeName ?? '',
    // Step 1 — App Type
    ...(isDraft ? {} : {
      appType: opts.appType,
      mobilePlatforms: opts.mobilePlatforms ?? [],
      accessType: opts.accessType,
      domainType: opts.domainType,
      replacesExisting: opts.replacesExisting,
      existingAppName: opts.existingAppName ?? '',
      // Step 2 — Collaborators
      collaborators: opts.collaborators ?? [],
      // Step 3 — Audience
      userGroups: opts.userGroups,
      userCount: opts.userCount,
      geography: opts.geography,
      techLevel: opts.techLevel,
      hasAccessibility: opts.hasAccessibility,
      isMultilingual: opts.isMultilingual,
      // Step 4 — Features
      features: opts.features,
      hasDashboard: opts.hasDashboard,
      hasReporting: opts.hasReporting,
      hasNotifications: opts.hasNotifications,
      notificationTypes: opts.notificationTypes ?? [],
      hasFileUpload: opts.hasFileUpload,
      hasPayments: opts.hasPayments,
      hasWorkflow: opts.hasWorkflow,
      hasOffline: opts.hasOffline,
      hasRealtime: opts.hasRealtime,
      otherRequirements: opts.otherRequirements ?? '',
      // Step 5 — Migration
      hasExistingApp: opts.hasExistingApp,
      existingApps: opts.existingApps ?? '',
      currentLimitations: opts.currentLimitations ?? '',
      needsMigration: opts.needsMigration,
      migrationDataTypes: opts.migrationDataTypes ?? [],
      dataVolume: opts.dataVolume ?? '',
      hasContinuingIntegrations: opts.hasContinuingIntegrations,
      // Step 6 — Security
      dataSensitivity: opts.dataSensitivity,
      sensitiveDataTypes: opts.sensitiveDataTypes,
      complianceRequirements: opts.complianceRequirements,
      authRequirements: opts.authRequirements,
      accessControl: opts.accessControl,
      requiresAuditLog: opts.requiresAuditLog,
      requiresEncryption: opts.requiresEncryption,
      requiresPenTest: opts.requiresPenTest,
      dataResidency: opts.dataResidency ?? '',
      // Step 7 — Design
      followBranding: opts.followBranding,
      designStyle: opts.designStyle,
      layoutPreference: opts.layoutPreference,
      isResponsive: opts.isResponsive,
      isMobileFirst: opts.isMobileFirst,
      uiComponents: opts.uiComponents,
      designNotes: opts.designNotes ?? '',
      // Step 8 — Integration
      hasIntegrations: opts.hasIntegrations,
      integrationDetails: opts.integrationDetails ?? '',
      needsEmail: opts.needsEmail,
      needsSMS: opts.needsSMS,
      needsCRM: opts.needsCRM,
      needsERP: opts.needsERP,
      apiConstraints: opts.apiConstraints ?? '',
    }),
  };
}

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  const User = (await import('../src/modules/users/models/User')).default;
  const Submission = (await import('../src/modules/submissions/models/Submission')).default;
  const { generateRef } = await import('../src/modules/submissions/models/Counter');

  // ── Users ────────────────────────────────────────────────────────────────────
  await User.deleteMany({ email: { $in: SEED_USERS.map((u) => u.email) } });
  console.log('Cleared existing seed users');

  const createdUsers: Record<string, any> = {};
  for (const data of SEED_USERS) {
    const user = await User.create(data as any);
    createdUsers[data.email] = user;
    console.log(`  Created user: ${user.email} (${user.role})`);
  }

  const sarah  = createdUsers['sarah.chen@merckgroup.com'];
  const emily  = createdUsers['emily.r@merckgroup.com'];
  const alex   = createdUsers['alex.t@merckgroup.com'];
  const john   = createdUsers['john.kim@merckgroup.com'];
  const admin  = createdUsers['admin@merckgroup.com'];
  const superA = createdUsers['superadmin@merckgroup.com'];

  // ── Submissions ───────────────────────────────────────────────────────────────
  const allRequestorIds = [sarah, emily, alex, john, admin, superA].map((u) => u._id.toString());
  await Submission.deleteMany({ requestorId: { $in: allRequestorIds } });
  console.log('Cleared existing submissions\n');

  const submissionDefs: Omit<SubmissionOpts, 'ref'>[] = [

    // ════════════════════════════════════════════════════════
    // SARAH CHEN — employee, Operations
    // ════════════════════════════════════════════════════════

    // 1. Draft — Field Sales Analytics Tool
    {
      requestorId: sarah._id.toString(),
      requestorName: 'Sarah Chen',
      status: 'Draft',
      priority: 'high',
      department: 'Sales',
      appName: 'Field Sales Analytics Tool',
      problemStatement: 'Our field sales representatives currently have no mobile-friendly way to access real-time sales performance data, pipeline forecasts, or territory maps while on client visits. They rely on weekly emailed Excel reports, which are outdated by the time they are read and lead to missed upsell opportunities during customer meetings.',
      businessBenefits: 'Enable field reps to make data-driven decisions during client visits. Estimated 20% increase in cross-sell conversion rate, 30% reduction in time spent on manual data preparation.',
      sponsorName: 'Marcus Webb',
      contactEmail: 'marcus.webb@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'FY26 Sales Transformation',
      // Step 1–8 omitted for Draft (only Step 0 filled)
      appType: [], mobilePlatforms: [], accessType: '', domainType: '', replacesExisting: false,
      userGroups: [], userCount: '', geography: '', techLevel: '', hasAccessibility: false, isMultilingual: false,
      features: [], hasDashboard: false, hasReporting: false, hasNotifications: false, hasFileUpload: false,
      hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: '', sensitiveDataTypes: [], complianceRequirements: [], authRequirements: [],
      accessControl: [], requiresAuditLog: false, requiresEncryption: false, requiresPenTest: false,
      followBranding: false, designStyle: '', layoutPreference: '', isResponsive: true, isMobileFirst: false,
      uiComponents: [], hasIntegrations: false, needsEmail: false, needsSMS: false, needsCRM: false, needsERP: false,
      createdDaysAgo: 2,
    },

    // 2. Under Review — Customer Insights Dashboard
    {
      requestorId: sarah._id.toString(),
      requestorName: 'Sarah Chen',
      status: 'Under Review',
      priority: 'critical',
      department: 'Operations',
      appName: 'Customer Insights Dashboard',
      problemStatement: 'Our operations teams lack real-time visibility into customer behaviour patterns, making it impossible to identify churn risks proactively or spot cross-sell opportunities during the customer journey. Currently, analysts spend 3 days each week extracting and reconciling data from five separate systems to produce a single weekly report.',
      businessBenefits: 'Reduce churn by an estimated 15% through proactive intervention. Reclaim 3 analyst days per week (156 days/year). Increase cross-sell revenue by 10% in Year 1.',
      sponsorName: 'Caroline Moore',
      contactEmail: 'caroline.moore@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'Customer Excellence 2026',
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: false, existingAppName: '',
      collaborators: [{ userId: john._id.toString(), name: 'John Kim', role: 'Stakeholder' }],
      userGroups: ['employees', 'management'], userCount: '50-500', geography: 'multiple-same-region',
      techLevel: 'moderate', hasAccessibility: false, isMultilingual: false,
      features: ['Real-time customer health score', 'Churn risk heatmap', 'Cross-sell opportunity feed', 'Segment explorer'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'in-app'],
      hasFileUpload: false, hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: true,
      otherRequirements: 'Must support drill-down from segment view to individual customer record.',
      hasExistingApp: false, existingApps: '', currentLimitations: '', needsMigration: false,
      migrationDataTypes: [], dataVolume: '', hasContinuingIntegrations: false,
      dataSensitivity: 'confidential', sensitiveDataTypes: ['pii', 'behavioral'],
      complianceRequirements: ['gdpr', 'corporate'], authRequirements: ['sso', 'mfa'],
      accessControl: ['rbac'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: false,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'data-heavy', layoutPreference: 'multi-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['charts', 'tables', 'maps'],
      designNotes: 'Colour-blind accessible palette required. Use Merck brand primary blue.',
      hasIntegrations: true,
      integrationDetails: 'Salesforce CRM via REST API for customer data. SAP S/4HANA for order history. Internal data warehouse via GraphQL.',
      needsEmail: true, needsSMS: false, needsCRM: true, needsERP: true,
      apiConstraints: 'All API calls must route through the internal API gateway. No direct database connections from frontend.',
      reviewerName: 'John Kim',
      createdDaysAgo: 14, submittedDaysAgo: 10,
    },

    // 3. Awaiting Input — Supplier Onboarding Portal
    {
      requestorId: sarah._id.toString(),
      requestorName: 'Sarah Chen',
      status: 'Awaiting Input',
      priority: 'medium',
      department: 'Finance',
      appName: 'Supplier Onboarding Portal',
      problemStatement: 'The current supplier onboarding process is entirely email-based and takes an average of 6 weeks from initial contact to system activation. Procurement teams manually chase documents, finance teams re-key supplier bank details into SAP, and compliance teams have no centralised audit trail. This delays new supplier activation and introduces significant data entry error risk.',
      businessBenefits: 'Reduce supplier onboarding from 6 weeks to 10 days. Eliminate manual data re-entry into SAP, saving 4 hours per onboarding. Provide complete audit trail for compliance.',
      sponsorName: 'Priya Nair',
      contactEmail: 'priya.nair@merckgroup.com',
      hasInitiative: false,
      appType: ['web'], mobilePlatforms: [], accessType: 'hybrid-access', domainType: 'both',
      replacesExisting: true, existingAppName: 'Email + SharePoint folder process',
      collaborators: [
        { userId: john._id.toString(), name: 'John Kim', role: 'Approver' },
        { userId: admin._id.toString(), name: 'Admin User', role: 'IT Liaison' },
      ],
      userGroups: ['employees', 'partners'], userCount: '50-500', geography: 'global',
      techLevel: 'non-technical', hasAccessibility: false, isMultilingual: true,
      features: ['Supplier registration form', 'Document upload', 'Approval workflow', 'SAP integration', 'Status tracker'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email'],
      hasFileUpload: true, hasPayments: false, hasWorkflow: true, hasOffline: false, hasRealtime: false,
      hasExistingApp: true, existingApps: 'SharePoint folder + Outlook email chains',
      currentLimitations: 'No audit trail, manual data entry, 6-week average cycle time, no supplier visibility into status.',
      needsMigration: true, migrationDataTypes: ['users', 'documents'], dataVolume: 'under-1gb',
      hasContinuingIntegrations: true,
      dataSensitivity: 'confidential', sensitiveDataTypes: ['financial', 'pii'],
      complianceRequirements: ['gdpr', 'sox', 'corporate'], authRequirements: ['sso', 'password'],
      accessControl: ['rbac', 'individual'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: true,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'corporate', layoutPreference: 'single-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['forms', 'tables'],
      designNotes: 'External suppliers will access this — must be clean and intuitive without internal jargon.',
      hasIntegrations: true, integrationDetails: 'SAP S/4HANA for supplier master data and payment terms.',
      needsEmail: true, needsSMS: false, needsCRM: false, needsERP: true,
      apiConstraints: 'Supplier-facing endpoints must be on a separate subdomain with WAF protection.',
      reviewerName: 'John Kim',
      createdDaysAgo: 20, submittedDaysAgo: 15, resolvedDaysAgo: 5,
    },

    // 4. Approved — Regulatory Document Tracker
    {
      requestorId: sarah._id.toString(),
      requestorName: 'Sarah Chen',
      status: 'Approved',
      priority: 'high',
      department: 'Legal & Compliance',
      appName: 'Regulatory Document Tracker',
      problemStatement: 'The compliance team manages over 2,000 regulatory documents across 14 markets, tracking expiry dates and renewal obligations in a shared Excel spreadsheet. This approach results in missed renewal deadlines (3 incidents in the past year), version control conflicts when multiple users edit simultaneously, and no automated alerts for approaching deadlines.',
      businessBenefits: 'Eliminate missed regulatory deadlines, reducing regulatory risk exposure. Automate renewal reminders 90/60/30 days in advance. Provide single source of truth for all regulatory documents across all markets.',
      sponsorName: 'Helena Strauss',
      contactEmail: 'helena.strauss@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'Compliance Modernisation Programme',
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: true, existingAppName: 'Shared Excel tracker on SharePoint',
      collaborators: [{ userId: admin._id.toString(), name: 'Admin User', role: 'System Admin' }],
      userGroups: ['employees', 'management'], userCount: 'under-50', geography: 'global',
      techLevel: 'moderate', hasAccessibility: false, isMultilingual: false,
      features: ['Document registry', 'Expiry tracking', 'Automated renewal alerts', 'Version history', 'Market segmentation'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'in-app'],
      hasFileUpload: true, hasPayments: false, hasWorkflow: true, hasOffline: false, hasRealtime: false,
      hasExistingApp: true, existingApps: 'Shared Excel spreadsheet (SharePoint)',
      currentLimitations: 'Concurrent editing conflicts, no automated alerts, no audit trail, manual deadline tracking.',
      needsMigration: true, migrationDataTypes: ['documents', 'historical'], dataVolume: 'under-1gb',
      hasContinuingIntegrations: false,
      dataSensitivity: 'confidential', sensitiveDataTypes: ['ip'],
      complianceRequirements: ['gdpr', 'corporate', 'iso27001'], authRequirements: ['sso', 'mfa'],
      accessControl: ['rbac', 'department'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: false,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'corporate', layoutPreference: 'multi-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['tables', 'forms', 'calendar'],
      designNotes: 'High information density required — legal users prefer tables over cards.',
      hasIntegrations: false, needsEmail: true, needsSMS: false, needsCRM: false, needsERP: false,
      apiConstraints: '',
      reviewerName: 'John Kim',
      createdDaysAgo: 45, submittedDaysAgo: 40, resolvedDaysAgo: 30,
    },

    // 5. Rejected — Legacy ERP Migration
    {
      requestorId: sarah._id.toString(),
      requestorName: 'Sarah Chen',
      status: 'Rejected',
      priority: 'low',
      department: 'IT',
      appName: 'Legacy ERP Migration Tool',
      problemStatement: 'The Operations team uses a 2009-era ERP module for production scheduling that is no longer vendor-supported. The request is to build a custom migration tool to extract data from this system and import it into SAP S/4HANA without using the standard SAP migration cockpit.',
      businessBenefits: 'Eliminate reliance on unsupported legacy software. Reduce manual data reconciliation during the planned SAP cutover.',
      sponsorName: 'Tom Brunner',
      contactEmail: 'tom.brunner@merckgroup.com',
      hasInitiative: false,
      appType: ['desktop'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [],
      userGroups: ['employees'], userCount: 'under-50', geography: 'single',
      techLevel: 'technical', hasAccessibility: false, isMultilingual: false,
      features: ['Data extraction from legacy system', 'Transformation mapping', 'SAP import module'],
      hasDashboard: false, hasReporting: true, hasNotifications: false,
      hasFileUpload: false, hasPayments: false, hasWorkflow: false, hasOffline: true, hasRealtime: false,
      hasExistingApp: true, existingApps: 'Legacy ERP (2009)',
      currentLimitations: 'Unsupported, no APIs available, data locked in proprietary format.',
      needsMigration: true, migrationDataTypes: ['transactions', 'historical', 'config'], dataVolume: '1-10gb',
      hasContinuingIntegrations: false,
      dataSensitivity: 'internal', sensitiveDataTypes: [],
      complianceRequirements: ['corporate'], authRequirements: ['password'],
      accessControl: ['individual'], requiresAuditLog: false, requiresEncryption: false, requiresPenTest: false,
      followBranding: false, designStyle: 'no-preference', layoutPreference: 'no-preference',
      isResponsive: false, isMobileFirst: false, uiComponents: [],
      hasIntegrations: true, integrationDetails: 'SAP S/4HANA import API.',
      needsEmail: false, needsSMS: false, needsCRM: false, needsERP: true,
      apiConstraints: '',
      reviewerName: 'John Kim',
      createdDaysAgo: 30, submittedDaysAgo: 25, resolvedDaysAgo: 18,
    },

    // ════════════════════════════════════════════════════════
    // EMILY RODRIGUEZ — employee, HR
    // ════════════════════════════════════════════════════════

    // 6. Draft — Employee Onboarding Wizard
    {
      requestorId: emily._id.toString(),
      requestorName: 'Emily Rodriguez',
      status: 'Draft',
      priority: 'medium',
      department: 'HR',
      appName: 'Employee Onboarding Wizard',
      problemStatement: 'New employees currently receive a 47-page PDF welcome pack and must manually complete 12 separate forms across 4 different systems before their first day. The process has a 35% error rate due to duplicate data entry, and IT hardware provisioning is often delayed by 2–3 days because the IT team does not receive automated notification of new starters.',
      businessBenefits: 'Reduce onboarding completion time from 3 days to 4 hours. Eliminate form errors through smart pre-fill. Automate IT provisioning notifications, reducing hardware delays by 90%.',
      sponsorName: 'Laura Finch',
      contactEmail: 'laura.finch@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'HR Digital First',
      appType: [], mobilePlatforms: [], accessType: '', domainType: '', replacesExisting: false,
      userGroups: [], userCount: '', geography: '', techLevel: '', hasAccessibility: false, isMultilingual: false,
      features: [], hasDashboard: false, hasReporting: false, hasNotifications: false, hasFileUpload: false,
      hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: '', sensitiveDataTypes: [], complianceRequirements: [], authRequirements: [],
      accessControl: [], requiresAuditLog: false, requiresEncryption: false, requiresPenTest: false,
      followBranding: false, designStyle: '', layoutPreference: '', isResponsive: true, isMobileFirst: false,
      uiComponents: [], hasIntegrations: false, needsEmail: false, needsSMS: false, needsCRM: false, needsERP: false,
      createdDaysAgo: 3,
    },

    // 7. Under Review — HR Self-Service Portal
    {
      requestorId: emily._id.toString(),
      requestorName: 'Emily Rodriguez',
      status: 'Under Review',
      priority: 'critical',
      department: 'HR',
      appName: 'HR Self-Service Portal',
      problemStatement: 'Employees must contact the HR helpdesk directly for routine tasks including leave requests, pay-slip access, personal detail updates, and benefits enrolment. The HR team handles 1,200 such requests per month, with an average resolution time of 8 hours. This prevents HR from focusing on strategic people initiatives.',
      businessBenefits: 'Deflect 80% of routine HR contacts to self-service, freeing 2 FTEs for strategic work. Reduce average resolution time from 8 hours to under 5 minutes. Improve employee satisfaction NPS by 15 points.',
      sponsorName: 'Sandra Okafor',
      contactEmail: 'sandra.okafor@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'HR Digital First',
      appType: ['web', 'mobile'], mobilePlatforms: ['ios', 'android'], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [
        { userId: john._id.toString(), name: 'John Kim', role: 'Stakeholder' },
        { userId: admin._id.toString(), name: 'Admin User', role: 'IT Sponsor' },
      ],
      userGroups: ['employees'], userCount: '5000-50000', geography: 'global',
      techLevel: 'non-technical', hasAccessibility: true, isMultilingual: true,
      features: ['Leave management', 'Pay-slip viewer', 'Benefits enrolment', 'Personal details editor', 'Org chart'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'push', 'in-app'],
      hasFileUpload: false, hasPayments: false, hasWorkflow: true, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: 'restricted', sensitiveDataTypes: ['pii', 'hr'],
      complianceRequirements: ['gdpr', 'corporate'], authRequirements: ['sso', 'mfa'],
      accessControl: ['rbac', 'individual'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: true,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'friendly', layoutPreference: 'card-based',
      isResponsive: true, isMobileFirst: true, uiComponents: ['forms', 'calendar'],
      designNotes: 'Accessibility WCAG 2.1 AA required. Available in EN, DE, FR.',
      hasIntegrations: true, integrationDetails: 'Workday HRIS for employee data sync. SAP for pay-slip data.',
      needsEmail: true, needsSMS: false, needsCRM: false, needsERP: true,
      apiConstraints: 'Workday integration must use the approved Workday REST API — no direct DB access.',
      reviewerName: 'John Kim',
      createdDaysAgo: 18, submittedDaysAgo: 12,
    },

    // 8. Awaiting Input — Learning Management System
    {
      requestorId: emily._id.toString(),
      requestorName: 'Emily Rodriguez',
      status: 'Awaiting Input',
      priority: 'high',
      department: 'HR',
      appName: 'Learning Management System',
      problemStatement: 'The current LMS platform (SuccessFactors Learning) lacks integration with our internal compliance training database and does not support the blended learning formats (video + quiz + peer discussion) that our L&D team requires. Course completion rates are 42% below industry benchmark. Employees are unable to access learning content offline during travel.',
      businessBenefits: 'Increase course completion rates from 58% to 85%. Support compliance training certification tracking for audit purposes. Enable offline learning for 600 field employees.',
      sponsorName: 'Tom Brennan',
      contactEmail: 'tom.brennan@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'Talent Development 2026',
      appType: ['web', 'mobile'], mobilePlatforms: ['ios', 'android', 'cross-platform'], accessType: 'internal', domainType: 'internal',
      replacesExisting: true, existingAppName: 'SuccessFactors Learning',
      collaborators: [{ userId: john._id.toString(), name: 'John Kim', role: 'Budget Approver' }],
      userGroups: ['employees', 'management', 'field-workers'], userCount: '5000-50000', geography: 'global',
      techLevel: 'mixed', hasAccessibility: true, isMultilingual: true,
      features: ['Course catalogue', 'Video player', 'Quiz engine', 'Peer discussion forums', 'Completion certificates', 'Offline download'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'push'],
      hasFileUpload: true, hasPayments: false, hasWorkflow: false, hasOffline: true, hasRealtime: false,
      hasExistingApp: true, existingApps: 'SuccessFactors Learning',
      currentLimitations: 'No offline support, limited blended learning formats, no compliance DB integration, poor mobile UX.',
      needsMigration: true, migrationDataTypes: ['users', 'historical', 'documents'], dataVolume: '10-100gb',
      hasContinuingIntegrations: true,
      dataSensitivity: 'internal', sensitiveDataTypes: ['hr'],
      complianceRequirements: ['gdpr', 'corporate'], authRequirements: ['sso'],
      accessControl: ['rbac'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: false,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'modern', layoutPreference: 'card-based',
      isResponsive: true, isMobileFirst: true, uiComponents: ['gallery', 'forms', 'charts'],
      hasIntegrations: true, integrationDetails: 'SuccessFactors for user sync and completion history migration.',
      needsEmail: true, needsSMS: false, needsCRM: false, needsERP: false,
      apiConstraints: 'Must support SCORM 2004 and xAPI (Tin Can) standards for course content.',
      reviewerName: 'John Kim',
      createdDaysAgo: 25, submittedDaysAgo: 20, resolvedDaysAgo: 8,
    },

    // 9. Approved — Performance Review Platform
    {
      requestorId: emily._id.toString(),
      requestorName: 'Emily Rodriguez',
      status: 'Approved',
      priority: 'medium',
      department: 'HR',
      appName: 'Performance Review Platform',
      problemStatement: 'Annual performance reviews are conducted via paper forms and emailed PDFs, resulting in a 6-week cycle that generates over 40,000 pages of documentation annually. Managers spend an average of 12 hours per direct report on the review process. There is no capability for continuous feedback, mid-year check-ins, or goal tracking.',
      businessBenefits: 'Reduce annual review cycle from 6 weeks to 2 weeks. Enable continuous feedback culture with quarterly check-ins. Provide managers with data-driven performance insights.',
      sponsorName: 'Sandra Okafor',
      contactEmail: 'sandra.okafor@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'Talent Development 2026',
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: true, existingAppName: 'Paper forms + email PDFs',
      collaborators: [
        { userId: john._id.toString(), name: 'John Kim', role: 'Manager Representative' },
      ],
      userGroups: ['employees', 'management'], userCount: '5000-50000', geography: 'global',
      techLevel: 'non-technical', hasAccessibility: false, isMultilingual: true,
      features: ['Goal setting', 'Continuous feedback', 'Mid-year check-in', 'Annual review form', 'Manager dashboard', '360-degree feedback'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'in-app'],
      hasFileUpload: false, hasPayments: false, hasWorkflow: true, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: 'restricted', sensitiveDataTypes: ['hr', 'pii'],
      complianceRequirements: ['gdpr', 'corporate'], authRequirements: ['sso'],
      accessControl: ['rbac', 'individual'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: false,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'corporate', layoutPreference: 'multi-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['forms', 'charts', 'tables'],
      hasIntegrations: true, integrationDetails: 'Workday HRIS for employee hierarchy and org structure.',
      needsEmail: true, needsSMS: false, needsCRM: false, needsERP: false,
      apiConstraints: '',
      reviewerName: 'John Kim',
      createdDaysAgo: 60, submittedDaysAgo: 55, resolvedDaysAgo: 40,
    },

    // 10. Rejected — AI Recruitment Screener
    {
      requestorId: emily._id.toString(),
      requestorName: 'Emily Rodriguez',
      status: 'Rejected',
      priority: 'low',
      department: 'HR',
      appName: 'AI Recruitment Screener',
      problemStatement: 'Talent acquisition teams spend 3 hours per candidate reviewing CVs before the first phone screen. We receive 200+ applications per senior role. A custom AI screening tool would automatically rank candidates against job descriptions and shortlist the top 15%.',
      businessBenefits: 'Reduce time-to-shortlist from 3 weeks to 3 days. Cut recruiter screening time by 70%. Improve quality-of-hire through consistent criteria application.',
      sponsorName: 'Emily Rodriguez',
      contactEmail: 'emily.r@merckgroup.com',
      hasInitiative: false,
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [],
      userGroups: ['employees'], userCount: 'under-50', geography: 'single',
      techLevel: 'moderate', hasAccessibility: false, isMultilingual: false,
      features: ['CV upload', 'AI scoring engine', 'Shortlist export', 'Bias detection report'],
      hasDashboard: true, hasReporting: true, hasNotifications: false,
      hasFileUpload: true, hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: 'confidential', sensitiveDataTypes: ['pii', 'hr'],
      complianceRequirements: ['gdpr', 'corporate'], authRequirements: ['sso'],
      accessControl: ['rbac'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: false,
      dataResidency: 'eu',
      followBranding: false, designStyle: 'minimal', layoutPreference: 'single-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['forms', 'tables'],
      hasIntegrations: false, needsEmail: false, needsSMS: false, needsCRM: false, needsERP: false,
      reviewerName: 'John Kim',
      createdDaysAgo: 35, submittedDaysAgo: 30, resolvedDaysAgo: 22,
    },

    // ════════════════════════════════════════════════════════
    // ALEX THOMPSON — employee, IT
    // ════════════════════════════════════════════════════════

    // 11. Draft — IT Asset Inventory System
    {
      requestorId: alex._id.toString(),
      requestorName: 'Alex Thompson',
      status: 'Draft',
      priority: 'medium',
      department: 'IT',
      appName: 'IT Asset Inventory System',
      problemStatement: 'The IT department tracks 8,500 hardware and software assets across 12 locations using a combination of spreadsheets and an outdated CMDB tool from 2014. Quarterly audits take 3 weeks to complete and regularly find 15-20% discrepancy between recorded and actual asset locations. Licence compliance is tracked manually, leading to over-provisioning costs estimated at €180K annually.',
      businessBenefits: 'Reduce audit time from 3 weeks to 3 days through real-time asset tracking. Reclaim €180K in software licence over-provisioning. Achieve full SOX compliance for IT asset management.',
      sponsorName: 'Alex Thompson',
      contactEmail: 'alex.t@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'IT Modernisation 2026',
      appType: [], mobilePlatforms: [], accessType: '', domainType: '', replacesExisting: false,
      userGroups: [], userCount: '', geography: '', techLevel: '', hasAccessibility: false, isMultilingual: false,
      features: [], hasDashboard: false, hasReporting: false, hasNotifications: false, hasFileUpload: false,
      hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: '', sensitiveDataTypes: [], complianceRequirements: [], authRequirements: [],
      accessControl: [], requiresAuditLog: false, requiresEncryption: false, requiresPenTest: false,
      followBranding: false, designStyle: '', layoutPreference: '', isResponsive: true, isMobileFirst: false,
      uiComponents: [], hasIntegrations: false, needsEmail: false, needsSMS: false, needsCRM: false, needsERP: false,
      createdDaysAgo: 1,
    },

    // 12. Under Review — Zero-Trust Network Dashboard
    {
      requestorId: alex._id.toString(),
      requestorName: 'Alex Thompson',
      status: 'Under Review',
      priority: 'critical',
      department: 'IT',
      appName: 'Zero-Trust Network Dashboard',
      problemStatement: 'Following the 2025 industry-wide phishing campaign that affected three peer organisations, our security team identified that our current perimeter-based network model provides insufficient protection for hybrid-work employees. We have no real-time visibility into device compliance status, unusual access patterns, or lateral movement within the network.',
      businessBenefits: 'Reduce mean time to detect (MTTD) security incidents from 14 days to under 4 hours. Enforce continuous device compliance verification. Provide security team with real-time threat intelligence dashboard.',
      sponsorName: 'Chris Nakamura',
      contactEmail: 'chris.nakamura@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'Cyber Resilience Programme',
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [
        { userId: admin._id.toString(), name: 'Admin User', role: 'Security Sponsor' },
        { userId: superA._id.toString(), name: 'Super Admin', role: 'CISO Representative' },
      ],
      userGroups: ['employees'], userCount: 'under-50', geography: 'global',
      techLevel: 'technical', hasAccessibility: false, isMultilingual: false,
      features: ['Device compliance monitor', 'Access anomaly alerts', 'Lateral movement detector', 'Policy violation log', 'Threat intelligence feed'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'in-app', 'sms'],
      hasFileUpload: false, hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: true,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: 'restricted', sensitiveDataTypes: ['pii', 'ip'],
      complianceRequirements: ['iso27001', 'corporate', 'gdpr'], authRequirements: ['sso', 'mfa'],
      accessControl: ['rbac'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: true,
      dataResidency: 'eu',
      followBranding: false, designStyle: 'data-heavy', layoutPreference: 'multi-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['charts', 'maps', 'tables'],
      designNotes: 'Dark mode required for SOC team use. High-contrast alert indicators.',
      hasIntegrations: true, integrationDetails: 'Microsoft Defender for Endpoint. Azure AD Conditional Access. Splunk SIEM.',
      needsEmail: true, needsSMS: true, needsCRM: false, needsERP: false,
      apiConstraints: 'All integrations must use read-only API keys. No write access to security tools from this application.',
      reviewerName: 'John Kim',
      createdDaysAgo: 10, submittedDaysAgo: 7,
    },

    // 13. Awaiting Input — Helpdesk Ticket Automation
    {
      requestorId: alex._id.toString(),
      requestorName: 'Alex Thompson',
      status: 'Awaiting Input',
      priority: 'high',
      department: 'IT',
      appName: 'Helpdesk Ticket Automation',
      problemStatement: 'The IT helpdesk receives 3,400 tickets per month. Analysis shows 62% are routine requests (password resets, software installs, VPN access, printer setup) that follow repeatable resolution scripts. Level-1 agents spend 70% of their time on these repetitive tasks, leaving insufficient capacity for complex issues, which have an average wait time of 4.5 days.',
      businessBenefits: 'Automate resolution of 62% of tickets, reducing L1 agent workload by 4,300 hours per year. Cut wait time for complex issues from 4.5 days to under 1 day. Reduce overall ticket cost per resolution.',
      sponsorName: 'Alex Thompson',
      contactEmail: 'alex.t@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'IT Modernisation 2026',
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [{ userId: admin._id.toString(), name: 'Admin User', role: 'IT Director' }],
      userGroups: ['employees', 'developers'], userCount: '5000-50000', geography: 'global',
      techLevel: 'non-technical', hasAccessibility: false, isMultilingual: false,
      features: ['Automated ticket classification', 'Self-service resolution scripts', 'Escalation routing', 'SLA tracking', 'Agent performance dashboard'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'in-app'],
      hasFileUpload: false, hasPayments: false, hasWorkflow: true, hasOffline: false, hasRealtime: true,
      hasExistingApp: true, existingApps: 'ServiceNow (current ITSM platform)',
      currentLimitations: 'No automation, manual ticket routing, no self-service capabilities.',
      needsMigration: false, hasContinuingIntegrations: true,
      dataSensitivity: 'internal', sensitiveDataTypes: [],
      complianceRequirements: ['corporate'], authRequirements: ['sso'],
      accessControl: ['rbac'], requiresAuditLog: true, requiresEncryption: false, requiresPenTest: false,
      followBranding: true, designStyle: 'corporate', layoutPreference: 'multi-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['tables', 'forms', 'charts'],
      hasIntegrations: true, integrationDetails: 'ServiceNow REST API for ticket creation and status sync. Azure AD for user lookup.',
      needsEmail: true, needsSMS: false, needsCRM: false, needsERP: false,
      apiConstraints: 'Must integrate with existing ServiceNow instance — cannot replace it.',
      reviewerName: 'John Kim',
      createdDaysAgo: 22, submittedDaysAgo: 18, resolvedDaysAgo: 6,
    },

    // 14. Approved — Cloud Cost Optimiser
    {
      requestorId: alex._id.toString(),
      requestorName: 'Alex Thompson',
      status: 'Approved',
      priority: 'medium',
      department: 'IT',
      appName: 'Cloud Cost Optimiser',
      problemStatement: 'Our Azure cloud spend has grown 240% over 3 years, now totalling €2.4M annually. FinOps analysis shows 35% of compute resources are idle or over-provisioned, and teams lack real-time visibility into their consumption. Budget overruns are only detected monthly when the invoice arrives, too late for corrective action.',
      businessBenefits: 'Recover €840K annually by eliminating idle resources. Provide real-time spend visibility and budget alerts. Enable team-level chargeback reports for accountability.',
      sponsorName: 'Chris Nakamura',
      contactEmail: 'chris.nakamura@merckgroup.com',
      hasInitiative: false,
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [{ userId: admin._id.toString(), name: 'Admin User', role: 'Finance Liaison' }],
      userGroups: ['employees', 'management', 'developers'], userCount: 'under-50', geography: 'multiple-same-region',
      techLevel: 'technical', hasAccessibility: false, isMultilingual: false,
      features: ['Resource utilisation heatmap', 'Idle resource detector', 'Budget alert rules', 'Team chargeback reports', 'Rightsizing recommendations'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'in-app'],
      hasFileUpload: false, hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: true,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: 'internal', sensitiveDataTypes: ['financial'],
      complianceRequirements: ['corporate'], authRequirements: ['sso'],
      accessControl: ['rbac', 'department'], requiresAuditLog: false, requiresEncryption: false, requiresPenTest: false,
      followBranding: false, designStyle: 'data-heavy', layoutPreference: 'multi-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['charts', 'tables'],
      hasIntegrations: true, integrationDetails: 'Azure Cost Management API. Azure Resource Manager API.',
      needsEmail: true, needsSMS: false, needsCRM: false, needsERP: false,
      apiConstraints: 'Read-only access to Azure APIs. Credentials stored in Azure Key Vault.',
      reviewerName: 'John Kim',
      createdDaysAgo: 50, submittedDaysAgo: 45, resolvedDaysAgo: 35,
    },

    // 15. Rejected — Custom Email Client
    {
      requestorId: alex._id.toString(),
      requestorName: 'Alex Thompson',
      status: 'Rejected',
      priority: 'low',
      department: 'IT',
      appName: 'Custom Internal Email Client',
      problemStatement: 'Several teams have expressed preference for a custom email client that integrates directly with internal systems and eliminates the Microsoft Outlook interface, which some users find cluttered.',
      businessBenefits: 'Improved user satisfaction for email-heavy roles. Tighter integration with internal task management tools.',
      sponsorName: 'Alex Thompson',
      contactEmail: 'alex.t@merckgroup.com',
      hasInitiative: false,
      appType: ['desktop', 'web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: true, existingAppName: 'Microsoft Outlook',
      collaborators: [],
      userGroups: ['employees'], userCount: '5000-50000', geography: 'global',
      techLevel: 'non-technical', hasAccessibility: false, isMultilingual: false,
      features: ['Email compose/read', 'Calendar', 'Contact directory', 'Task integration'],
      hasDashboard: false, hasReporting: false, hasNotifications: true, notificationTypes: ['push'],
      hasFileUpload: true, hasPayments: false, hasWorkflow: false, hasOffline: true, hasRealtime: true,
      hasExistingApp: true, existingApps: 'Microsoft Outlook / Microsoft 365',
      currentLimitations: 'User preference for simpler interface.',
      needsMigration: true, migrationDataTypes: ['users', 'historical'], dataVolume: 'over-1tb',
      hasContinuingIntegrations: true,
      dataSensitivity: 'confidential', sensitiveDataTypes: ['pii'],
      complianceRequirements: ['gdpr', 'corporate'], authRequirements: ['sso', 'mfa'],
      accessControl: ['individual'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: true,
      followBranding: false, designStyle: 'minimal', layoutPreference: 'single-column',
      isResponsive: true, isMobileFirst: false, uiComponents: [],
      hasIntegrations: true, integrationDetails: 'Microsoft Exchange Online API.',
      needsEmail: false, needsSMS: false, needsCRM: false, needsERP: false,
      reviewerName: 'John Kim',
      createdDaysAgo: 40, submittedDaysAgo: 35, resolvedDaysAgo: 28,
    },

    // ════════════════════════════════════════════════════════
    // JOHN KIM — manager, Sales
    // ════════════════════════════════════════════════════════

    // 16. Draft — Territory Planning Tool
    {
      requestorId: john._id.toString(),
      requestorName: 'John Kim',
      status: 'Draft',
      priority: 'medium',
      department: 'Sales',
      appName: 'Territory Planning Tool',
      problemStatement: 'Sales territory boundaries are currently defined in a static Excel spreadsheet that was last updated in 2022. Regional managers cannot model territory scenarios interactively, leading to imbalanced workloads where some reps cover 3x the revenue opportunity of others. Rebalancing exercises happen annually and take 8 weeks of manual analysis.',
      businessBenefits: 'Enable quarterly territory rebalancing in 2 days instead of 8 weeks. Balance rep workloads within 10% variance. Increase overall revenue coverage efficiency by an estimated 18%.',
      sponsorName: 'John Kim',
      contactEmail: 'john.kim@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'FY26 Sales Transformation',
      appType: [], mobilePlatforms: [], accessType: '', domainType: '', replacesExisting: false,
      userGroups: [], userCount: '', geography: '', techLevel: '', hasAccessibility: false, isMultilingual: false,
      features: [], hasDashboard: false, hasReporting: false, hasNotifications: false, hasFileUpload: false,
      hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: '', sensitiveDataTypes: [], complianceRequirements: [], authRequirements: [],
      accessControl: [], requiresAuditLog: false, requiresEncryption: false, requiresPenTest: false,
      followBranding: false, designStyle: '', layoutPreference: '', isResponsive: true, isMobileFirst: false,
      uiComponents: [], hasIntegrations: false, needsEmail: false, needsSMS: false, needsCRM: false, needsERP: false,
      createdDaysAgo: 4,
    },

    // 17. Under Review — Sales Pipeline Accelerator
    {
      requestorId: john._id.toString(),
      requestorName: 'John Kim',
      status: 'Under Review',
      priority: 'critical',
      department: 'Sales',
      appName: 'Sales Pipeline Accelerator',
      problemStatement: 'Our sales team of 280 reps manages 4,200 active opportunities across three product lines using Salesforce, but the tool provides no predictive pipeline health score, no automated next-best-action recommendations, and no deal risk alerts. Win rate has declined 8% over 2 years as competitors deploy AI-assisted selling tools.',
      businessBenefits: 'Increase win rate by 10% through AI-driven deal coaching. Reduce average sales cycle by 15% via automated next-action guidance. Improve pipeline forecast accuracy from 61% to 85%.',
      sponsorName: 'John Kim',
      contactEmail: 'john.kim@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'FY26 Sales Transformation',
      appType: ['web', 'mobile'], mobilePlatforms: ['ios'], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [{ userId: superA._id.toString(), name: 'Super Admin', role: 'Executive Sponsor' }],
      userGroups: ['employees', 'management'], userCount: '500-5000', geography: 'global',
      techLevel: 'moderate', hasAccessibility: false, isMultilingual: false,
      features: ['Pipeline health score', 'Deal risk alerts', 'Next-best-action engine', 'Forecast dashboard', 'Opportunity timeline'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'push', 'in-app'],
      hasFileUpload: false, hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: true,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: 'confidential', sensitiveDataTypes: ['financial', 'ip'],
      complianceRequirements: ['corporate', 'gdpr'], authRequirements: ['sso', 'mfa'],
      accessControl: ['rbac'], requiresAuditLog: false, requiresEncryption: true, requiresPenTest: false,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'data-heavy', layoutPreference: 'multi-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['charts', 'tables', 'kanban'],
      designNotes: 'Must work seamlessly alongside Salesforce — users will context-switch between the two.',
      hasIntegrations: true, integrationDetails: 'Salesforce CRM via connected app. Internal data warehouse for historical win/loss data.',
      needsEmail: true, needsSMS: false, needsCRM: true, needsERP: false,
      apiConstraints: 'Salesforce integration must use OAuth 2.0 connected app — no username/password auth.',
      reviewerName: 'Admin User',
      createdDaysAgo: 12, submittedDaysAgo: 8,
    },

    // 18. Awaiting Input — Customer 360 Platform
    {
      requestorId: john._id.toString(),
      requestorName: 'John Kim',
      status: 'Awaiting Input',
      priority: 'high',
      department: 'Sales',
      appName: 'Customer 360 Platform',
      problemStatement: 'Account managers must log into 7 separate systems to get a complete picture of a customer: Salesforce for opportunities, SAP for order history, ServiceNow for support tickets, SharePoint for contracts, SuccessFactors for training records, and two legacy portals for clinical data. Building a single-customer view takes 20–30 minutes before each customer call.',
      businessBenefits: 'Reduce pre-call preparation from 30 minutes to 2 minutes per customer. Increase number of informed customer touchpoints by 40%. Improve account manager NPS from 6.2 to 8.0.',
      sponsorName: 'John Kim',
      contactEmail: 'john.kim@merckgroup.com',
      hasInitiative: false,
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [
        { userId: sarah._id.toString(), name: 'Sarah Chen', role: 'Operations Input' },
        { userId: admin._id.toString(), name: 'Admin User', role: 'IT Integration Lead' },
      ],
      userGroups: ['employees', 'management'], userCount: '500-5000', geography: 'global',
      techLevel: 'moderate', hasAccessibility: false, isMultilingual: false,
      features: ['Unified customer profile', 'Order history timeline', 'Support ticket feed', 'Contract viewer', 'Opportunity summary', 'Call history'],
      hasDashboard: true, hasReporting: false, hasNotifications: false,
      hasFileUpload: false, hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: true,
      dataSensitivity: 'confidential', sensitiveDataTypes: ['pii', 'financial'],
      complianceRequirements: ['gdpr', 'corporate'], authRequirements: ['sso'],
      accessControl: ['rbac', 'individual'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: false,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'corporate', layoutPreference: 'multi-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['tables', 'charts'],
      hasIntegrations: true, integrationDetails: 'Salesforce, SAP, ServiceNow, SharePoint REST APIs.',
      needsEmail: false, needsSMS: false, needsCRM: true, needsERP: true,
      apiConstraints: 'All source systems accessed read-only. Data must not be replicated — always fetched live.',
      reviewerName: 'Admin User',
      createdDaysAgo: 28, submittedDaysAgo: 23, resolvedDaysAgo: 9,
    },

    // 19. Approved — Pricing Intelligence Engine
    {
      requestorId: john._id.toString(),
      requestorName: 'John Kim',
      status: 'Approved',
      priority: 'high',
      department: 'Sales',
      appName: 'Pricing Intelligence Engine',
      problemStatement: 'Sales reps currently negotiate pricing by reference to a static price list updated quarterly. They have no visibility into competitor pricing, deal-specific discount patterns, or margin impact of proposed discounts. Post-deal analysis shows 22% of deals are priced 5-8% below optimal, leaving an estimated €3.4M in margin on the table annually.',
      businessBenefits: 'Recover €2.5M in annual margin by optimising deal-specific pricing. Reduce approval cycle for non-standard discounts from 5 days to 4 hours. Provide real-time competitor benchmark alerts.',
      sponsorName: 'John Kim',
      contactEmail: 'john.kim@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'FY26 Sales Transformation',
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [{ userId: superA._id.toString(), name: 'Super Admin', role: 'Finance Sponsor' }],
      userGroups: ['employees', 'management'], userCount: '50-500', geography: 'global',
      techLevel: 'moderate', hasAccessibility: false, isMultilingual: false,
      features: ['Deal pricing simulator', 'Discount approval workflow', 'Competitor benchmark feed', 'Margin impact calculator', 'Historical deal analysis'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'in-app'],
      hasFileUpload: false, hasPayments: false, hasWorkflow: true, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: 'confidential', sensitiveDataTypes: ['financial', 'ip'],
      complianceRequirements: ['corporate', 'sox'], authRequirements: ['sso', 'mfa'],
      accessControl: ['rbac'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: false,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'data-heavy', layoutPreference: 'multi-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['charts', 'tables', 'forms'],
      hasIntegrations: true, integrationDetails: 'Salesforce for opportunity data. SAP for historical order pricing.',
      needsEmail: true, needsSMS: false, needsCRM: true, needsERP: true,
      apiConstraints: '',
      reviewerName: 'Admin User',
      createdDaysAgo: 55, submittedDaysAgo: 50, resolvedDaysAgo: 38,
    },

    // 20. Rejected — Standalone Chatbot for Leads
    {
      requestorId: john._id.toString(),
      requestorName: 'John Kim',
      status: 'Rejected',
      priority: 'low',
      department: 'Sales',
      appName: 'Standalone Chatbot for Leads',
      problemStatement: 'Marketing website visitors who express interest are not followed up within the target 2-hour window due to manual lead routing. A chatbot that qualifies leads and books meetings automatically would address this.',
      businessBenefits: 'Reduce lead response time from hours to seconds. Increase lead-to-meeting conversion rate by 25%.',
      sponsorName: 'John Kim',
      contactEmail: 'john.kim@merckgroup.com',
      hasInitiative: false,
      appType: ['web'], mobilePlatforms: [], accessType: 'public', domainType: 'public',
      replacesExisting: false,
      collaborators: [],
      userGroups: ['customers'], userCount: '50000+', geography: 'global',
      techLevel: 'non-technical', hasAccessibility: true, isMultilingual: true,
      features: ['Conversational lead qualification', 'Calendar booking', 'CRM lead creation', 'Escalation to human agent'],
      hasDashboard: false, hasReporting: true, hasNotifications: false,
      hasFileUpload: false, hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: true,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: 'public', sensitiveDataTypes: [],
      complianceRequirements: ['gdpr'], authRequirements: ['anonymous'],
      accessControl: ['open'], requiresAuditLog: false, requiresEncryption: true, requiresPenTest: false,
      followBranding: true, designStyle: 'friendly', layoutPreference: 'single-column',
      isResponsive: true, isMobileFirst: true, uiComponents: ['chat', 'forms'],
      hasIntegrations: true, integrationDetails: 'Salesforce for lead creation. Calendly or Microsoft Bookings for scheduling.',
      needsEmail: false, needsSMS: false, needsCRM: true, needsERP: false,
      reviewerName: 'Admin User',
      createdDaysAgo: 42, submittedDaysAgo: 38, resolvedDaysAgo: 30,
    },

    // ════════════════════════════════════════════════════════
    // ADMIN USER — tenant_admin, R&D
    // ════════════════════════════════════════════════════════

    // 21. Draft — Lab Data Capture System
    {
      requestorId: admin._id.toString(),
      requestorName: 'Admin User',
      status: 'Draft',
      priority: 'medium',
      department: 'R&D',
      appName: 'Lab Data Capture System',
      problemStatement: 'Laboratory scientists currently record experimental results by hand on paper lab notebooks, then transcribe the data into Excel, then into the LIMS system. This triple-entry process introduces transcription errors at each step and the paper notebooks are not searchable or shareable. 12% of data queries require pulling physical notebooks from archive.',
      businessBenefits: 'Eliminate triple data entry, reducing transcription errors to zero. Enable real-time search across all experimental data. Reduce data query time from hours (archive retrieval) to seconds.',
      sponsorName: 'Dr. Franz Werner',
      contactEmail: 'franz.werner@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'R&D Digital Lab Initiative',
      appType: [], mobilePlatforms: [], accessType: '', domainType: '', replacesExisting: false,
      userGroups: [], userCount: '', geography: '', techLevel: '', hasAccessibility: false, isMultilingual: false,
      features: [], hasDashboard: false, hasReporting: false, hasNotifications: false, hasFileUpload: false,
      hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: '', sensitiveDataTypes: [], complianceRequirements: [], authRequirements: [],
      accessControl: [], requiresAuditLog: false, requiresEncryption: false, requiresPenTest: false,
      followBranding: false, designStyle: '', layoutPreference: '', isResponsive: true, isMobileFirst: false,
      uiComponents: [], hasIntegrations: false, needsEmail: false, needsSMS: false, needsCRM: false, needsERP: false,
      createdDaysAgo: 5,
    },

    // 22. Under Review — Clinical Trial Management
    {
      requestorId: admin._id.toString(),
      requestorName: 'Admin User',
      status: 'Under Review',
      priority: 'critical',
      department: 'R&D',
      appName: 'Clinical Trial Management System',
      problemStatement: 'Clinical operations teams manage 23 active trials across 8 countries using a patchwork of spreadsheets, email, and a 2011-era system that does not support remote monitoring — a critical gap since COVID-19 made on-site visits impractical. Protocol deviations are tracked in email threads, creating compliance risk during regulatory inspections.',
      businessBenefits: 'Enable remote trial monitoring across all sites. Centralise protocol deviation tracking with automated FDA/EMA-ready audit trail. Reduce site initiation time from 6 months to 10 weeks.',
      sponsorName: 'Dr. Annette Brückel',
      contactEmail: 'annette.bruckel@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'Clinical Operations Excellence',
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: true, existingAppName: '2011 legacy clinical trial system',
      collaborators: [
        { userId: superA._id.toString(), name: 'Super Admin', role: 'Executive Sponsor' },
        { userId: sarah._id.toString(), name: 'Sarah Chen', role: 'Operations Liaison' },
      ],
      userGroups: ['employees', 'management', 'developers'], userCount: '500-5000', geography: 'global',
      techLevel: 'technical', hasAccessibility: false, isMultilingual: true,
      features: ['Trial registry', 'Site management', 'Protocol management', 'Remote monitoring', 'Deviation tracking', 'Regulatory submission export'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'in-app'],
      hasFileUpload: true, hasPayments: false, hasWorkflow: true, hasOffline: false, hasRealtime: false,
      hasExistingApp: true, existingApps: '2011 legacy system + Excel + email',
      currentLimitations: 'No remote monitoring, no API, email-based deviation tracking, not 21 CFR Part 11 compliant.',
      needsMigration: true, migrationDataTypes: ['users', 'historical', 'documents', 'transactions'], dataVolume: '10-100gb',
      hasContinuingIntegrations: false,
      dataSensitivity: 'restricted', sensitiveDataTypes: ['health', 'pii'],
      complianceRequirements: ['hipaa', 'gdpr', 'corporate', 'iso27001'], authRequirements: ['sso', 'mfa'],
      accessControl: ['rbac', 'individual'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: true,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'corporate', layoutPreference: 'multi-column',
      isResponsive: false, isMobileFirst: false, uiComponents: ['tables', 'forms', 'calendar'],
      designNotes: '21 CFR Part 11 electronic signature requirements must be met.',
      hasIntegrations: true, integrationDetails: 'EDC system (Veeva Vault) for eCRF data. Regulatory submission gateway.',
      needsEmail: true, needsSMS: false, needsCRM: false, needsERP: false,
      apiConstraints: 'All data at rest and in transit must be encrypted to AES-256 standard. Electronic signature audit trail required.',
      reviewerName: 'Super Admin',
      createdDaysAgo: 16, submittedDaysAgo: 11,
    },

    // 23. Awaiting Input — Compound Research Portal
    {
      requestorId: admin._id.toString(),
      requestorName: 'Admin User',
      status: 'Awaiting Input',
      priority: 'high',
      department: 'R&D',
      appName: 'Compound Research Portal',
      problemStatement: 'Research scientists spend an average of 2 hours per day searching across 6 internal databases and 3 external subscription services to retrieve compound data, synthesis routes, and prior art. There is no unified search interface, no personalised research feed, and no way to link internal experimental data with external literature findings.',
      businessBenefits: 'Reduce daily compound research time by 1.5 hours per scientist (780 scientist-hours/year). Accelerate compound selection decisions by 30%. Enable IP tracking of internal synthesis routes.',
      sponsorName: 'Dr. Franz Werner',
      contactEmail: 'franz.werner@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'R&D Digital Lab Initiative',
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [{ userId: alex._id.toString(), name: 'Alex Thompson', role: 'IT Integration Lead' }],
      userGroups: ['employees', 'developers'], userCount: '50-500', geography: 'multiple-same-region',
      techLevel: 'technical', hasAccessibility: false, isMultilingual: false,
      features: ['Unified compound search', 'Synthesis route viewer', 'Literature link', 'Personalised research feed', 'IP bookmark tool'],
      hasDashboard: false, hasReporting: true, hasNotifications: false,
      hasFileUpload: false, hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: true,
      dataSensitivity: 'confidential', sensitiveDataTypes: ['ip'],
      complianceRequirements: ['corporate', 'iso27001'], authRequirements: ['sso'],
      accessControl: ['rbac'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: false,
      followBranding: false, designStyle: 'data-heavy', layoutPreference: 'multi-column',
      isResponsive: false, isMobileFirst: false, uiComponents: ['tables', 'charts'],
      hasIntegrations: true, integrationDetails: 'SciFinder, Reaxys, and internal compound DB via API. LIMS for experimental data.',
      needsEmail: false, needsSMS: false, needsCRM: false, needsERP: false,
      apiConstraints: 'SciFinder and Reaxys APIs require licence key management. Keys must not be exposed to frontend.',
      reviewerName: 'Super Admin',
      createdDaysAgo: 30, submittedDaysAgo: 25, resolvedDaysAgo: 10,
    },

    // 24. Approved — Regulatory Submission Tracker
    {
      requestorId: admin._id.toString(),
      requestorName: 'Admin User',
      status: 'Approved',
      priority: 'high',
      department: 'Legal & Compliance',
      appName: 'Regulatory Submission Tracker',
      problemStatement: 'The regulatory affairs team manages 340+ active dossiers submitted to health authorities in 34 countries. Dossier status, response deadlines, and authority questions are tracked in a shared Excel file. Missed response windows result in regulatory penalties and approval delays that can cost €500K per product per month.',
      businessBenefits: 'Eliminate missed regulatory response deadlines. Provide real-time dossier status dashboard for leadership. Automate deadline alerts 60/30/14 days in advance across all markets.',
      sponsorName: 'Dr. Annette Brückel',
      contactEmail: 'annette.bruckel@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'Compliance Modernisation Programme',
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: true, existingAppName: 'Shared Excel dossier tracker',
      collaborators: [{ userId: superA._id.toString(), name: 'Super Admin', role: 'Executive Sponsor' }],
      userGroups: ['employees', 'management'], userCount: 'under-50', geography: 'global',
      techLevel: 'moderate', hasAccessibility: false, isMultilingual: true,
      features: ['Dossier registry', 'Authority question tracker', 'Deadline alert engine', 'Market status map', 'Submission history log'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'in-app'],
      hasFileUpload: true, hasPayments: false, hasWorkflow: true, hasOffline: false, hasRealtime: false,
      hasExistingApp: true, existingApps: 'Shared Excel tracker',
      currentLimitations: 'No automated alerts, concurrent edit conflicts, no market-level view, no audit trail.',
      needsMigration: true, migrationDataTypes: ['historical', 'documents'], dataVolume: 'under-1gb',
      hasContinuingIntegrations: false,
      dataSensitivity: 'confidential', sensitiveDataTypes: ['ip'],
      complianceRequirements: ['corporate', 'iso27001'], authRequirements: ['sso', 'mfa'],
      accessControl: ['rbac'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: false,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'corporate', layoutPreference: 'multi-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['tables', 'maps', 'calendar', 'charts'],
      hasIntegrations: false, needsEmail: true, needsSMS: false, needsCRM: false, needsERP: false,
      apiConstraints: '',
      reviewerName: 'Super Admin',
      createdDaysAgo: 65, submittedDaysAgo: 60, resolvedDaysAgo: 48,
    },

    // 25. Rejected — Public-Facing Research Blog
    {
      requestorId: admin._id.toString(),
      requestorName: 'Admin User',
      status: 'Rejected',
      priority: 'low',
      department: 'Marketing',
      appName: 'Public-Facing Research Blog',
      problemStatement: 'Merck R&D publishes significant research findings but they receive limited external visibility because publishing goes through a slow PR-review process. A self-managed research blog would allow scientists to publish approved findings quickly, improving Merck\'s thought leadership profile.',
      businessBenefits: 'Increase external thought leadership visibility. Attract research talent through published science. Build partnership interest from academic institutions.',
      sponsorName: 'Admin User',
      contactEmail: 'admin@merckgroup.com',
      hasInitiative: false,
      appType: ['web'], mobilePlatforms: [], accessType: 'public', domainType: 'public',
      replacesExisting: false,
      collaborators: [],
      userGroups: ['customers', 'partners'], userCount: '50000+', geography: 'global',
      techLevel: 'non-technical', hasAccessibility: true, isMultilingual: true,
      features: ['Article editor', 'Publishing workflow', 'Comment moderation', 'Social sharing', 'Search and tagging'],
      hasDashboard: false, hasReporting: true, hasNotifications: false,
      hasFileUpload: true, hasPayments: false, hasWorkflow: true, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: 'public', sensitiveDataTypes: [],
      complianceRequirements: ['gdpr'], authRequirements: ['password', 'social'],
      accessControl: ['open'], requiresAuditLog: false, requiresEncryption: false, requiresPenTest: false,
      followBranding: true, designStyle: 'modern', layoutPreference: 'full-width',
      isResponsive: true, isMobileFirst: true, uiComponents: ['gallery', 'forms'],
      hasIntegrations: false, needsEmail: false, needsSMS: false, needsCRM: false, needsERP: false,
      reviewerName: 'Super Admin',
      createdDaysAgo: 38, submittedDaysAgo: 33, resolvedDaysAgo: 25,
    },

    // ════════════════════════════════════════════════════════
    // SUPER ADMIN — super_admin, Executive
    // ════════════════════════════════════════════════════════

    // 26. Draft — Executive KPI Dashboard
    {
      requestorId: superA._id.toString(),
      requestorName: 'Super Admin',
      status: 'Draft',
      priority: 'medium',
      department: 'Operations',
      appName: 'Executive KPI Dashboard',
      problemStatement: 'The C-suite receives a weekly PDF report compiled by 4 analysts over 2 days, pulling data from 11 source systems. By the time the report reaches executives, the data is 3–5 days old. Drill-down into any metric requires a separate analyst request with a 24-hour turnaround. Executives cannot self-serve any real-time operational data.',
      businessBenefits: 'Provide C-suite with real-time operational KPIs without analyst intermediation. Reduce report preparation effort by 8 analyst-days per month. Enable instant drill-down to department-level detail.',
      sponsorName: 'Super Admin',
      contactEmail: 'superadmin@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'Executive Digital Workspace',
      appType: [], mobilePlatforms: [], accessType: '', domainType: '', replacesExisting: false,
      userGroups: [], userCount: '', geography: '', techLevel: '', hasAccessibility: false, isMultilingual: false,
      features: [], hasDashboard: false, hasReporting: false, hasNotifications: false, hasFileUpload: false,
      hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: '', sensitiveDataTypes: [], complianceRequirements: [], authRequirements: [],
      accessControl: [], requiresAuditLog: false, requiresEncryption: false, requiresPenTest: false,
      followBranding: false, designStyle: '', layoutPreference: '', isResponsive: true, isMobileFirst: false,
      uiComponents: [], hasIntegrations: false, needsEmail: false, needsSMS: false, needsCRM: false, needsERP: false,
      createdDaysAgo: 6,
    },

    // 27. Under Review — Enterprise Data Governance
    {
      requestorId: superA._id.toString(),
      requestorName: 'Super Admin',
      status: 'Under Review',
      priority: 'critical',
      department: 'IT',
      appName: 'Enterprise Data Governance Platform',
      problemStatement: 'Merck holds data in 140+ systems across 6 data centres and 3 cloud providers. There is no master data catalogue, no automated data lineage tracking, and no single interface for data stewards to manage data quality issues. GDPR data subject requests take an average of 18 days to fulfil because data stewards cannot locate all relevant records without manual searches across dozens of systems.',
      businessBenefits: 'Reduce GDPR data subject request fulfilment from 18 days to under 3 days. Create authoritative data catalogue covering 140+ systems. Enable automated data quality scoring and remediation workflows.',
      sponsorName: 'Super Admin',
      contactEmail: 'superadmin@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'Data Governance & Compliance Programme',
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [
        { userId: admin._id.toString(), name: 'Admin User', role: 'Programme Lead' },
        { userId: alex._id.toString(), name: 'Alex Thompson', role: 'IT Architecture Lead' },
      ],
      userGroups: ['employees', 'management', 'developers'], userCount: '500-5000', geography: 'global',
      techLevel: 'technical', hasAccessibility: false, isMultilingual: false,
      features: ['Data catalogue', 'Lineage graph', 'Data quality scores', 'GDPR request workflow', 'Data steward portal', 'Policy management'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email', 'in-app'],
      hasFileUpload: false, hasPayments: false, hasWorkflow: true, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: true,
      dataSensitivity: 'internal', sensitiveDataTypes: ['pii', 'ip'],
      complianceRequirements: ['gdpr', 'iso27001', 'corporate'], authRequirements: ['sso', 'mfa'],
      accessControl: ['rbac'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: true,
      dataResidency: 'eu',
      followBranding: false, designStyle: 'corporate', layoutPreference: 'multi-column',
      isResponsive: true, isMobileFirst: false, uiComponents: ['charts', 'tables', 'maps'],
      hasIntegrations: true, integrationDetails: 'Azure Purview for catalogue ingestion. Collibra integration for policy sync.',
      needsEmail: true, needsSMS: false, needsCRM: false, needsERP: false,
      apiConstraints: 'Must integrate with 140+ source systems via metadata APIs only — no direct data access.',
      reviewerName: 'Admin User',
      createdDaysAgo: 14, submittedDaysAgo: 9,
    },

    // 28. Awaiting Input — Multi-Region ERP Consolidation
    {
      requestorId: superA._id.toString(),
      requestorName: 'Super Admin',
      status: 'Awaiting Input',
      priority: 'high',
      department: 'Finance',
      appName: 'Multi-Region ERP Consolidation Dashboard',
      problemStatement: 'Merck operates 4 separate SAP instances across EMEA, Americas, APAC, and a legacy AS/400 system in LATAM. Month-end financial consolidation requires 12 days of manual reconciliation by a team of 8 finance analysts, primarily because inter-company eliminations must be calculated manually across incompatible chart-of-accounts structures.',
      businessBenefits: 'Reduce month-end close from 12 days to 5 days. Eliminate 8 analyst-days of manual reconciliation per month. Provide real-time consolidated P&L view across all regions.',
      sponsorName: 'Super Admin',
      contactEmail: 'superadmin@merckgroup.com',
      hasInitiative: true,
      initiativeName: 'Finance Transformation Initiative',
      appType: ['web'], mobilePlatforms: [], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [
        { userId: admin._id.toString(), name: 'Admin User', role: 'Finance Systems Lead' },
        { userId: emily._id.toString(), name: 'Emily Rodriguez', role: 'Change Management Lead' },
      ],
      userGroups: ['employees', 'management'], userCount: '50-500', geography: 'global',
      techLevel: 'technical', hasAccessibility: false, isMultilingual: true,
      features: ['Multi-region P&L', 'Inter-company elimination engine', 'Chart-of-accounts mapper', 'Variance analyser', 'Month-end workflow'],
      hasDashboard: true, hasReporting: true, hasNotifications: true, notificationTypes: ['email'],
      hasFileUpload: false, hasPayments: false, hasWorkflow: true, hasOffline: false, hasRealtime: false,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: true,
      dataSensitivity: 'restricted', sensitiveDataTypes: ['financial'],
      complianceRequirements: ['sox', 'corporate', 'gdpr'], authRequirements: ['sso', 'mfa'],
      accessControl: ['rbac', 'department'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: false,
      dataResidency: 'eu',
      followBranding: false, designStyle: 'data-heavy', layoutPreference: 'multi-column',
      isResponsive: false, isMobileFirst: false, uiComponents: ['charts', 'tables'],
      hasIntegrations: true, integrationDetails: '4 SAP instances via SAP OData API. Legacy AS/400 via batch file extract.',
      needsEmail: true, needsSMS: false, needsCRM: false, needsERP: true,
      apiConstraints: 'SAP access must use read-only RFC user accounts. AS/400 data available only via nightly flat-file extract.',
      reviewerName: 'Admin User',
      createdDaysAgo: 32, submittedDaysAgo: 27, resolvedDaysAgo: 11,
    },

    // 29. Approved — Merck Partner Extranet
    {
      requestorId: superA._id.toString(),
      requestorName: 'Super Admin',
      status: 'Approved',
      priority: 'high',
      department: 'Customer Service',
      appName: 'Merck Partner Extranet',
      problemStatement: 'Merck\'s 340 distribution partners across 52 countries access product information, order status, and training materials through a 2012-era extranet that lacks mobile support, has no single sign-on, and requires manual account provisioning taking 5 days per partner. Partners report the platform as the top barrier to efficient collaboration in annual surveys.',
      businessBenefits: 'Reduce partner onboarding from 5 days to same-day. Improve partner satisfaction score from 5.8 to 8.5/10. Enable mobile access for partner field teams, increasing active usage by an estimated 60%.',
      sponsorName: 'Super Admin',
      contactEmail: 'superadmin@merckgroup.com',
      hasInitiative: false,
      appType: ['web', 'mobile'], mobilePlatforms: ['ios', 'android'], accessType: 'customer', domainType: 'both',
      replacesExisting: true, existingAppName: '2012 Partner Extranet',
      collaborators: [
        { userId: john._id.toString(), name: 'John Kim', role: 'Partner Relations Lead' },
        { userId: admin._id.toString(), name: 'Admin User', role: 'IT Delivery Lead' },
      ],
      userGroups: ['partners', 'management'], userCount: '500-5000', geography: 'global',
      techLevel: 'mixed', hasAccessibility: true, isMultilingual: true,
      features: ['Product catalogue', 'Order tracking', 'Training library', 'Document download', 'Support ticketing', 'Account self-service'],
      hasDashboard: true, hasReporting: false, hasNotifications: true, notificationTypes: ['email', 'in-app'],
      hasFileUpload: false, hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: false,
      hasExistingApp: true, existingApps: '2012 Partner Extranet',
      currentLimitations: 'No mobile, no SSO, 5-day manual provisioning, poor UX.',
      needsMigration: true, migrationDataTypes: ['users', 'documents'], dataVolume: 'under-1gb',
      hasContinuingIntegrations: true,
      dataSensitivity: 'confidential', sensitiveDataTypes: ['pii', 'financial'],
      complianceRequirements: ['gdpr', 'corporate'], authRequirements: ['sso', 'password'],
      accessControl: ['rbac', 'individual'], requiresAuditLog: true, requiresEncryption: true, requiresPenTest: true,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'modern', layoutPreference: 'card-based',
      isResponsive: true, isMobileFirst: true, uiComponents: ['gallery', 'tables', 'forms'],
      designNotes: 'Must work in markets with low bandwidth (target: functional at 1 Mbps).',
      hasIntegrations: true, integrationDetails: 'SAP for order data. Internal product PIM for catalogue. Azure AD B2C for partner identity.',
      needsEmail: true, needsSMS: false, needsCRM: false, needsERP: true,
      apiConstraints: 'Azure AD B2C for external partner identity — not internal AD.',
      reviewerName: 'Admin User',
      createdDaysAgo: 70, submittedDaysAgo: 65, resolvedDaysAgo: 50,
    },

    // 30. Rejected — Internal Social Network
    {
      requestorId: superA._id.toString(),
      requestorName: 'Super Admin',
      status: 'Rejected',
      priority: 'low',
      department: 'HR',
      appName: 'Merck Internal Social Network',
      problemStatement: 'Employee engagement scores indicate that remote and hybrid workers feel disconnected from company culture. A custom internal social network with employee profiles, team forums, recognition feeds, and interest-based communities would help bridge the connection gap.',
      businessBenefits: 'Improve employee engagement score from 6.4 to 7.5. Increase cross-team collaboration. Reduce voluntary attrition by 5% through stronger culture connection.',
      sponsorName: 'Super Admin',
      contactEmail: 'superadmin@merckgroup.com',
      hasInitiative: false,
      appType: ['web', 'mobile'], mobilePlatforms: ['ios', 'android', 'cross-platform'], accessType: 'internal', domainType: 'internal',
      replacesExisting: false,
      collaborators: [],
      userGroups: ['employees'], userCount: '50000+', geography: 'global',
      techLevel: 'non-technical', hasAccessibility: true, isMultilingual: true,
      features: ['Employee profiles', 'Team forums', 'Recognition feed', 'Interest communities', 'Company news', 'Event calendar'],
      hasDashboard: false, hasReporting: true, hasNotifications: true, notificationTypes: ['push', 'in-app'],
      hasFileUpload: true, hasPayments: false, hasWorkflow: false, hasOffline: false, hasRealtime: true,
      hasExistingApp: false, needsMigration: false, hasContinuingIntegrations: false,
      dataSensitivity: 'internal', sensitiveDataTypes: ['pii'],
      complianceRequirements: ['gdpr', 'corporate'], authRequirements: ['sso'],
      accessControl: ['open'], requiresAuditLog: false, requiresEncryption: true, requiresPenTest: false,
      dataResidency: 'eu',
      followBranding: true, designStyle: 'friendly', layoutPreference: 'card-based',
      isResponsive: true, isMobileFirst: true, uiComponents: ['gallery', 'chat', 'forms'],
      hasIntegrations: true, integrationDetails: 'Azure AD for employee profiles and org chart.',
      needsEmail: false, needsSMS: false, needsCRM: false, needsERP: false,
      reviewerName: 'Admin User',
      createdDaysAgo: 44, submittedDaysAgo: 40, resolvedDaysAgo: 32,
    },
  ];

  // Create all submissions sequentially (generateRef requires serial execution)
  for (const def of submissionDefs) {
    const ref = await generateRef();
    const doc = buildSubmission({ ref, ...def });
    await Submission.create(doc);
    console.log(`  Created: ${ref} — ${def.appName} [${def.status}] (${def.priority}, ${def.requestorName})`);
  }

  console.log(`\nSeed complete — ${SEED_USERS.length} users, ${submissionDefs.length} submissions.`);
  console.log('Login credentials: password "Demo1234!" for all users.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
