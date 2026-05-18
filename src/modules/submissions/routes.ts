import { Router } from 'express';
import submissionController from './controllers/submission.controller';
import { validate } from '@shared/middlewares/validate';
import { protect, restrictTo } from '@modules/auth/middlewares/auth.middleware';
import {
  changeStatusSchema,
  addMessageSchema,
} from './validators/submission.validator';

const router = Router();

// All submission routes require authentication
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Submissions
 *   description: Demand submission management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     ChatMessage:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: 64f1a2b3c4d5e6f7a8b9c0d1
 *         author:
 *           type: string
 *           example: Prakash Kumar
 *         role:
 *           type: string
 *           example: Employee
 *         text:
 *           type: string
 *           example: Please review the business context section.
 *         time:
 *           type: string
 *           example: May 15, 10:30 AM
 *         self:
 *           type: boolean
 *           description: True if this message was sent by the authenticated user
 *           example: false
 *     TimelineEvent:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: 64f1a2b3c4d5e6f7a8b9c0d2
 *         actor:
 *           type: string
 *           example: Prakash Kumar
 *         action:
 *           type: string
 *           example: Submitted for review
 *         time:
 *           type: string
 *           example: May 15, 10:30 AM
 *         status:
 *           type: string
 *           example: Under Review
 *     Submission:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: 64f1a2b3c4d5e6f7a8b9c0d0
 *         ref:
 *           type: string
 *           example: DMD-0001
 *         title:
 *           type: string
 *           example: Customer Portal Modernization
 *         description:
 *           type: string
 *           example: Replace legacy customer portal with a modern React-based application.
 *         status:
 *           type: string
 *           enum: [Draft, Under Review, Awaiting Input, Approved, Rejected]
 *           example: Draft
 *         priority:
 *           type: string
 *           enum: [Critical, High, Medium, Low]
 *           example: Medium
 *         requestorId:
 *           type: string
 *           example: 64f1a2b3c4d5e6f7a8b9c0d3
 *         requestorName:
 *           type: string
 *           example: Prakash Kumar
 *         department:
 *           type: string
 *           example: Engineering
 *         category:
 *           type: string
 *           example: web
 *         currentStep:
 *           type: integer
 *           example: 2
 *         completedSteps:
 *           type: array
 *           items:
 *             type: integer
 *           example: [0, 1]
 *         messages:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ChatMessage'
 *         timeline:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/TimelineEvent'
 *         createdAt:
 *           type: string
 *           example: 2026-05-15
 *         updatedAt:
 *           type: string
 *           example: 2026-05-15
 *     StepInput0:
 *       type: object
 *       description: "Step 0 — Business Context"
 *       properties:
 *         appName:
 *           type: string
 *           example: Customer Insights Dashboard
 *         department:
 *           type: string
 *           enum: [Operations, Finance, HR, IT, Sales, Marketing, Customer Service, R&D, Legal & Compliance]
 *           example: Operations
 *         sponsorName:
 *           type: string
 *           example: John Smith
 *         contactEmail:
 *           type: string
 *           format: email
 *           example: john.smith@merckgroup.com
 *         problemStatement:
 *           type: string
 *           minLength: 100
 *           example: Our teams currently lack real-time visibility into supplier performance metrics.
 *         businessBenefits:
 *           type: string
 *           example: Improved decision speed and reduced manual reporting effort.
 *         priority:
 *           type: string
 *           enum: [critical, high, medium, low]
 *           example: high
 *         hasInitiative:
 *           type: boolean
 *           example: true
 *         initiativeName:
 *           type: string
 *           example: FY26 Digital Transformation
 *     StepInput1:
 *       type: object
 *       description: "Step 1 — App Type"
 *       properties:
 *         appType:
 *           type: array
 *           items:
 *             type: string
 *             enum: [web, mobile, desktop, hybrid]
 *           example: [web, mobile]
 *         mobilePlatforms:
 *           type: array
 *           items:
 *             type: string
 *             enum: [ios, android, cross-platform]
 *           example: [ios]
 *         accessType:
 *           type: string
 *           enum: [public, customer, internal, hybrid-access]
 *           example: internal
 *         domainType:
 *           type: string
 *           enum: [public, internal, both]
 *           example: internal
 *         replacesExisting:
 *           type: boolean
 *           example: false
 *         existingAppName:
 *           type: string
 *           example: ""
 *     StepInput2:
 *       type: object
 *       description: "Step 2 — Collaborators"
 *       properties:
 *         collaborators:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 64f1a2b3c4d5e6f7a8b9c0d3
 *               name:
 *                 type: string
 *                 example: Jane Doe
 *               role:
 *                 type: string
 *                 example: Reviewer
 *     StepInput3:
 *       type: object
 *       description: "Step 3 — Audience"
 *       properties:
 *         userGroups:
 *           type: array
 *           items:
 *             type: string
 *             enum: [customers, employees, management, partners, field-workers, developers]
 *           example: [employees, management]
 *         userCount:
 *           type: string
 *           enum: [under-50, 50-500, 500-5000, 5000-50000, 50000+]
 *           example: 50-500
 *         geography:
 *           type: string
 *           enum: [single, multiple-same-country, multiple-same-region, global]
 *           example: single
 *         techLevel:
 *           type: string
 *           enum: [non-technical, moderate, technical, mixed]
 *           example: moderate
 *         hasAccessibility:
 *           type: boolean
 *           example: false
 *         isMultilingual:
 *           type: boolean
 *           example: false
 *     StepInput4:
 *       type: object
 *       description: "Step 4 — Features"
 *       properties:
 *         features:
 *           type: array
 *           items:
 *             type: string
 *           example: [User Login, Dashboard, Reports]
 *         hasDashboard:
 *           type: boolean
 *           example: true
 *         hasReporting:
 *           type: boolean
 *           example: true
 *         hasNotifications:
 *           type: boolean
 *           example: false
 *         notificationTypes:
 *           type: array
 *           items:
 *             type: string
 *             enum: [email, sms, push, in-app]
 *           example: []
 *         hasFileUpload:
 *           type: boolean
 *           example: false
 *         hasPayments:
 *           type: boolean
 *           example: false
 *         hasWorkflow:
 *           type: boolean
 *           example: true
 *         hasOffline:
 *           type: boolean
 *           example: false
 *         hasRealtime:
 *           type: boolean
 *           example: false
 *         otherRequirements:
 *           type: string
 *           example: ""
 *     StepInput5:
 *       type: object
 *       description: "Step 5 — Migration"
 *       properties:
 *         hasExistingApp:
 *           type: boolean
 *           example: false
 *         existingApps:
 *           type: string
 *           example: ""
 *         currentLimitations:
 *           type: string
 *           example: ""
 *         needsMigration:
 *           type: boolean
 *           example: false
 *         migrationDataTypes:
 *           type: array
 *           items:
 *             type: string
 *             enum: [users, transactions, products, documents, historical, config]
 *           example: []
 *         dataVolume:
 *           type: string
 *           enum: [under-1gb, 1-10gb, 10-100gb, 100gb-1tb, over-1tb]
 *           example: ""
 *         hasContinuingIntegrations:
 *           type: boolean
 *           example: false
 *     StepInput6:
 *       type: object
 *       description: "Step 6 — Security"
 *       properties:
 *         dataSensitivity:
 *           type: string
 *           enum: [public, internal, confidential, restricted]
 *           example: internal
 *         sensitiveDataTypes:
 *           type: array
 *           items:
 *             type: string
 *             enum: [pii, financial, health, hr, ip, behavioral, none]
 *           example: [pii]
 *         complianceRequirements:
 *           type: array
 *           items:
 *             type: string
 *             enum: [gdpr, hipaa, sox, pci-dss, iso27001, corporate, none]
 *           example: [gdpr, corporate]
 *         authRequirements:
 *           type: array
 *           items:
 *             type: string
 *             enum: [sso, mfa, password, social, anonymous]
 *           example: [sso, mfa]
 *         accessControl:
 *           type: array
 *           items:
 *             type: string
 *             enum: [rbac, department, individual, open]
 *           example: [rbac]
 *         requiresAuditLog:
 *           type: boolean
 *           example: true
 *         requiresEncryption:
 *           type: boolean
 *           example: true
 *         requiresPenTest:
 *           type: boolean
 *           example: false
 *         dataResidency:
 *           type: string
 *           example: eu
 *     StepInput7:
 *       type: object
 *       description: "Step 7 — Design"
 *       properties:
 *         followBranding:
 *           type: boolean
 *           example: true
 *         designStyle:
 *           type: string
 *           enum: [minimal, corporate, modern, friendly, data-heavy, no-preference]
 *           example: corporate
 *         layoutPreference:
 *           type: string
 *           enum: [single-column, multi-column, card-based, full-width, no-preference]
 *           example: multi-column
 *         isResponsive:
 *           type: boolean
 *           example: true
 *         isMobileFirst:
 *           type: boolean
 *           example: false
 *         uiComponents:
 *           type: array
 *           items:
 *             type: string
 *             enum: [charts, maps, calendar, kanban, tables, forms, gallery, chat]
 *           example: [charts, tables]
 *         designNotes:
 *           type: string
 *           example: ""
 *     StepInput8:
 *       type: object
 *       description: "Step 8 — Integration"
 *       properties:
 *         hasIntegrations:
 *           type: boolean
 *           example: true
 *         integrationDetails:
 *           type: string
 *           example: SAP S/4 HANA via REST API
 *         needsEmail:
 *           type: boolean
 *           example: false
 *         needsSMS:
 *           type: boolean
 *           example: false
 *         needsCRM:
 *           type: boolean
 *           example: false
 *         needsERP:
 *           type: boolean
 *           example: true
 *         apiConstraints:
 *           type: string
 *           example: Must use internal API gateway
 */

/**
 * @swagger
 * /submissions/review-queue:
 *   get:
 *     summary: Get all submissions pending review
 *     description: Returns all submissions with status "Under Review". Restricted to managers and super admins.
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Review queue retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: OK
 *                 data:
 *                   type: object
 *                   properties:
 *                     submissions:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Submission'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.get('/review-queue', restrictTo('manager', 'super_admin'), submissionController.reviewQueue);

/**
 * @swagger
 * /submissions:
 *   post:
 *     summary: Create a new draft submission
 *     description: Creates an empty draft submission for the authenticated user. A unique reference (e.g. DMD-0001) is auto-generated.
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Draft created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Draft created
 *                 data:
 *                   type: object
 *                   properties:
 *                     submission:
 *                       $ref: '#/components/schemas/Submission'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post('/', submissionController.create);

/**
 * @swagger
 * /submissions:
 *   get:
 *     summary: List submissions
 *     description: Returns a paginated list of submissions. Employees see only their own; managers and admins see all.
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Draft, Under Review, Awaiting Input, Approved, Rejected]
 *         description: Filter by status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [critical, high, medium, low]
 *         description: Filter by priority
 *       - in: query
 *         name: department
 *         schema:
 *           type: string
 *         description: Filter by department
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by title, ref, or requestor name
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Submissions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: OK
 *                 data:
 *                   type: object
 *                   properties:
 *                     submissions:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Submission'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 20
 *                         total:
 *                           type: integer
 *                           example: 42
 *                         totalPages:
 *                           type: integer
 *                           example: 3
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', submissionController.list);

/**
 * @swagger
 * /submissions/{id}:
 *   get:
 *     summary: Get a single submission
 *     description: Returns a submission by ID. Employees can only access their own submissions.
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission MongoDB ID
 *     responses:
 *       200:
 *         description: Submission retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: OK
 *                 data:
 *                   type: object
 *                   properties:
 *                     submission:
 *                       $ref: '#/components/schemas/Submission'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', submissionController.getOne);

/**
 * @swagger
 * /submissions/{id}/step/{n}:
 *   patch:
 *     summary: Save a step of the submission form
 *     description: Saves form data for a specific step (0–8) of the submission wizard. Owner, tenant_admin, or super_admin can save steps.
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission MongoDB ID
 *       - in: path
 *         name: n
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 0
 *           maximum: 8
 *         description: Step number (0 = metadata, 1–8 = form sections)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - $ref: '#/components/schemas/StepInput0'
 *               - $ref: '#/components/schemas/StepInput1'
 *               - $ref: '#/components/schemas/StepInput2'
 *               - $ref: '#/components/schemas/StepInput3'
 *               - $ref: '#/components/schemas/StepInput4'
 *               - $ref: '#/components/schemas/StepInput5'
 *               - $ref: '#/components/schemas/StepInput6'
 *               - $ref: '#/components/schemas/StepInput7'
 *               - $ref: '#/components/schemas/StepInput8'
 *     responses:
 *       200:
 *         description: Step saved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Step 1 saved
 *                 data:
 *                   type: object
 *                   properties:
 *                     submission:
 *                       $ref: '#/components/schemas/Submission'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id/step/:n', submissionController.saveStep);

/**
 * @swagger
 * /submissions/{id}/submit:
 *   post:
 *     summary: Submit a draft for review
 *     description: Transitions a Draft submission to "Under Review" status. Requires all mandatory steps to be completed.
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission MongoDB ID
 *     responses:
 *       200:
 *         description: Submission submitted for review
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Submission submitted for review
 *                 data:
 *                   type: object
 *                   properties:
 *                     submission:
 *                       $ref: '#/components/schemas/Submission'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.post('/:id/submit', submissionController.submit);

/**
 * @swagger
 * /submissions/{id}/status:
 *   patch:
 *     summary: Change submission status
     *     description: Updates the status of a submission. Role-gated transitions — managers/super_admins can approve, reject, or request info; requestors can re-submit from Awaiting Input.
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission MongoDB ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [Draft, Under Review, Awaiting Input, Approved, Rejected]
 *                 example: Approved
 *     responses:
 *       200:
 *         description: Status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Status updated to Approved
 *                 data:
 *                   type: object
 *                   properties:
 *                     submission:
 *                       $ref: '#/components/schemas/Submission'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id/status', validate(changeStatusSchema), submissionController.changeStatus);

/**
 * @swagger
 * /submissions/{id}/messages:
 *   post:
 *     summary: Add a chat message to a submission
 *     description: Adds a message to the submission's chat thread. Visible to the requestor and reviewers.
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission MongoDB ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - text
 *             properties:
 *               text:
 *                 type: string
 *                 example: Please clarify the expected user count.
 *     responses:
 *       201:
 *         description: Message added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Message added
 *                 data:
 *                   type: object
 *                   properties:
 *                     messages:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ChatMessage'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.post('/:id/messages', validate(addMessageSchema), submissionController.addMessage);

/**
 * @swagger
 * /submissions/{id}/messages:
 *   get:
 *     summary: Get chat messages for a submission
 *     description: Returns all chat messages for a submission. Accessible by the requestor and reviewers.
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission MongoDB ID
 *     responses:
 *       200:
 *         description: Messages retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: OK
 *                 data:
 *                   type: object
 *                   properties:
 *                     messages:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ChatMessage'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id/messages', submissionController.getMessages);

export default router;
