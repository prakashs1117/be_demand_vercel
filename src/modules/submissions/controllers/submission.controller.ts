import { Request, Response } from 'express';
import { asyncHandler } from '@shared/middlewares/errorHandler';
import { BadRequestError } from '@shared/errors/AppError';
import submissionService from '../services/submission.service';
import { toDisplayRole } from '@shared/utils/roleDisplay';
import { SubmissionStatus } from '@shared/interfaces';

class SubmissionController {
  public create = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const userName = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email;
    const submission = await submissionService.createDraft(user.id, userName);
    res.status(201).json({
      success: true,
      message: 'Draft created',
      data: { submission: submission.toJSON() },
    });
  });

  public saveStep = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const step = parseInt(req.params.n, 10);
    if (isNaN(step) || step < 0 || step > 8) {
      throw new BadRequestError('Step must be a number between 0 and 8');
    }
    const submission = await submissionService.saveStep(req.params.id, step, req.body, user.id, user.role);
    res.json({
      success: true,
      message: `Step ${step} saved`,
      data: { submission: submission!.toJSON() },
    });
  });

  public submit = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const userName = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email;
    const submission = await submissionService.submitForReview(req.params.id, user.id, userName);
    res.json({
      success: true,
      message: 'Submission submitted for review',
      data: { submission: submission.toJSON() },
    });
  });

  public list = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const { status, priority, department, search, page, limit } = req.query as Record<string, string>;
    const result = await submissionService.getList(user.id, user.role, {
      status,
      priority,
      department,
      search,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
    res.json({
      success: true,
      message: 'OK',
      data: {
        submissions: result.submissions.map((s) => s.toJSON()),
        pagination: result.pagination,
      },
    });
  });

  public reviewQueue = asyncHandler(async (req: Request, res: Response) => {
    const submissions = await submissionService.getReviewQueue();
    res.json({
      success: true,
      message: 'OK',
      data: { submissions: submissions.map((s) => s.toJSON()) },
    });
  });

  public getOne = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const submission = await submissionService.getById(req.params.id, user.id, user.role);
    res.json({
      success: true,
      message: 'OK',
      data: { submission: submission.toJSON() },
    });
  });

  public changeStatus = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const { status } = req.body as { status: SubmissionStatus };
    const userName = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email;
    const submission = await submissionService.changeStatus(req.params.id, status, {
      id: user.id,
      name: userName,
      role: user.role,
    });
    res.json({
      success: true,
      message: `Status updated to ${status}`,
      data: { submission: submission.toJSON() },
    });
  });

  public addMessage = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const { text } = req.body as { text: string };
    const displayRole = toDisplayRole(user.role);
    const userName = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email;
    const submission = await submissionService.addMessage(req.params.id, { id: user.id, name: userName, displayRole }, text);
    // Return formatted messages with self flag computed for the current user
    const messages = submission.toJSON().messages.map((m: any) => ({
      ...m,
      self: m.author === userName,
    }));
    res.status(201).json({
      success: true,
      message: 'Message added',
      data: { messages },
    });
  });

  public getMessages = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const userName = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email;
    const messages = await submissionService.getMessages(req.params.id, user.id, user.role, userName);
    res.json({
      success: true,
      message: 'OK',
      data: { messages },
    });
  });
}

export default new SubmissionController();
