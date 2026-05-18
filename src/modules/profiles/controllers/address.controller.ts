import { Request, Response, NextFunction } from 'express';
import addressService from '../services/address.service';
import { AppError } from '@shared/errors/AppError';

export class AddressController {
  /**
   * POST /api/v1/addresses
   * Create new address
   */
  async createAddress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('User ID not found', 401);

      const address = await addressService.createAddress(userId, req.body);
      res.status(201).json({
        success: true,
        message: 'Address created successfully',
        data: address,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/addresses
   * Get all addresses
   */
  async getAddresses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('User ID not found', 401);

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await addressService.getAddresses(userId, page, limit);
      res.status(200).json({
        success: true,
        message: 'Addresses retrieved successfully',
        data: result.data,
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/addresses/:id
   * Get specific address
   */
  async getAddress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('User ID not found', 401);

      const address = await addressService.getAddress(userId, req.params.id);
      res.status(200).json({
        success: true,
        message: 'Address retrieved successfully',
        data: address,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/addresses/:id
   * Update address
   */
  async updateAddress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('User ID not found', 401);

      const address = await addressService.updateAddress(userId, req.params.id, req.body);
      res.status(200).json({
        success: true,
        message: 'Address updated successfully',
        data: address,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/addresses/:id
   * Delete address
   */
  async deleteAddress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('User ID not found', 401);

      await addressService.deleteAddress(userId, req.params.id);
      res.status(200).json({
        success: true,
        message: 'Address deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/addresses/:id/set-default
   * Set address as default
   */
  async setAsDefault(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('User ID not found', 401);

      const { type } = req.body;
      if (!type || !['shipping', 'billing'].includes(type)) {
        throw new AppError('Type must be either "shipping" or "billing"', 400);
      }

      const address = await addressService.setAsDefault(userId, req.params.id, type);
      res.status(200).json({
        success: true,
        message: 'Address set as default successfully',
        data: address,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AddressController();
