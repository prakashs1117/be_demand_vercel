import Notification from '../models/Notification';
import { NotFoundError, ForbiddenError } from '@shared/errors/AppError';
import logger from '@shared/utils/logger';

class NotificationService {
  public async getForUser(userId: string, readFilter?: boolean) {
    const filter: Record<string, any> = { userId };
    if (readFilter === false) filter.read = false;
    return Notification.find(filter).sort({ createdAt: -1 });
  }

  public async markOneRead(id: string, userId: string) {
    const notification = await Notification.findById(id);
    if (!notification) throw new NotFoundError('Notification not found');
    if (notification.userId !== userId) throw new ForbiddenError('Access denied');
    notification.read = true;
    await notification.save();
    return notification;
  }

  public async markAllRead(userId: string) {
    await Notification.updateMany({ userId, read: false }, { $set: { read: true } });
    logger.info(`All notifications marked read for user: ${userId}`);
  }

  public async create(
    userId: string,
    type: 'approval' | 'chat' | 'request' | 'system',
    title: string,
    message: string,
    linkTo: string
  ) {
    return Notification.create({ userId, type, title, message, linkTo });
  }
}

export default new NotificationService();
