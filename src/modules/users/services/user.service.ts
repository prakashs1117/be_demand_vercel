import User from '../models/User';
import { NotFoundError } from '@shared/errors/AppError';
import { toDisplayRole } from '@shared/utils/roleDisplay';
import logger from '@shared/utils/logger';

function formatUser(user: any) {
  return {
    id: user._id.toString(),
    name: `${user.firstName} ${user.lastName}`.trim(),
    email: user.email,
    role: toDisplayRole(user.role),
    status: user.isActive ? 'Active' : 'Inactive',
    lastLogin: user.lastLogin ? new Date(user.lastLogin).toISOString().split('T')[0] : null,
  };
}

class UserService {
  public async list(requesterRole: string) {
    const isAdmin = ['tenant_admin', 'super_admin'].includes(requesterRole);
    const filter = isAdmin ? {} : { isActive: true };
    const users = await User.find(filter).sort({ createdAt: -1 });
    return users.map(formatUser);
  }

  public async search(q: string) {
    if (!q || q.trim().length === 0) return [];
    const regex = new RegExp(q.trim(), 'i');
    const users = await User.find({
      isActive: true,
      $or: [{ firstName: regex }, { lastName: regex }, { email: regex }],
    }).limit(10);
    return users.map(formatUser);
  }

  public async update(id: string, data: { role?: string; status?: string; firstName?: string; lastName?: string }) {
    const user = await User.findById(id);
    if (!user) throw new NotFoundError('User not found');

    if (data.role !== undefined) (user as any).role = data.role;
    if (data.status !== undefined) user.isActive = data.status === 'Active';
    if (data.firstName !== undefined) user.firstName = data.firstName;
    if (data.lastName !== undefined) user.lastName = data.lastName;

    await user.save();
    logger.info(`User ${id} updated`);
    return formatUser(user);
  }
}

export default new UserService();
