import { Request, Response } from 'express';
import { asyncHandler } from '@shared/middlewares/errorHandler';
import notificationService from '../services/notification.service';

class NotificationController {
  public list = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const readFilter = req.query.read === 'false' ? false : undefined;
    const notifications = await notificationService.getForUser(user.id, readFilter);
    res.json({
      success: true,
      message: 'OK',
      data: { notifications: notifications.map((n) => n.toJSON()) },
    });
  });

  public markOneRead = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const notification = await notificationService.markOneRead(req.params.id, user.id);
    res.json({
      success: true,
      message: 'Notification marked as read',
      data: { notification: notification.toJSON() },
    });
  });

  public markAllRead = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    await notificationService.markAllRead(user.id);
    res.json({ success: true, message: 'All notifications marked as read' });
  });
}

export default new NotificationController();
