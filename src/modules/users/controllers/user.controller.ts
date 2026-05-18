import { Request, Response } from 'express';
import { asyncHandler } from '@shared/middlewares/errorHandler';
import userService from '../services/user.service';

class UserController {
  public list = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const users = await userService.list(user.role);
    res.json({ success: true, message: 'OK', data: { users } });
  });

  public search = asyncHandler(async (req: Request, res: Response) => {
    const q = (req.query.q as string) ?? '';
    const users = await userService.search(q);
    res.json({ success: true, message: 'OK', data: { users } });
  });

  public update = asyncHandler(async (req: Request, res: Response) => {
    const updated = await userService.update(req.params.id, req.body);
    res.json({ success: true, message: 'User updated', data: { user: updated } });
  });
}

export default new UserController();
