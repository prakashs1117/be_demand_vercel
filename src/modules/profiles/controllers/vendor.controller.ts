import { Request, Response, NextFunction } from 'express';
import vendorService from '../services/vendor.service';
import { AppError } from '@shared/errors/AppError';

export class VendorController {
  /**
   * POST /api/v1/vendors/register
   * Register as vendor
   */
  async registerVendor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('User ID not found', 401);

      const vendor = await vendorService.registerVendor(userId, req.body);
      res.status(201).json({
        success: true,
        message: 'Vendor registered successfully. Awaiting verification.',
        data: vendor,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/vendors/me
   * Get current user's vendor profile
   */
  async getVendorProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('User ID not found', 401);

      const vendor = await vendorService.getVendorProfile(userId);
      res.status(200).json({
        success: true,
        message: 'Vendor profile retrieved successfully',
        data: vendor,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/v1/vendors/me
   * Update vendor profile
   */
  async updateVendor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('User ID not found', 401);

      const vendor = await vendorService.updateVendor(userId, req.body);
      res.status(200).json({
        success: true,
        message: 'Vendor profile updated successfully',
        data: vendor,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/vendors/me/statistics
   * Get vendor statistics
   */
  async getVendorStatistics(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) throw new AppError('User ID not found', 401);

      const stats = await vendorService.getVendorStatistics(userId);
      res.status(200).json({
        success: true,
        message: 'Vendor statistics retrieved successfully',
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/vendors
   * Get verified vendors (public)
   */
  async getVerifiedVendors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await vendorService.getVerifiedVendors(page, limit);
      res.status(200).json({
        success: true,
        message: 'Verified vendors retrieved successfully',
        data: result.data,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/vendors/:id
   * Get vendor by ID (public)
   */
  async getVendorById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const vendor = await vendorService.getVendorById(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Vendor retrieved successfully',
        data: vendor,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/vendors/search/query
   * Search vendors
   */
  async searchVendors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { q } = req.query;
      if (!q) throw new AppError('Search query is required', 400);

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await vendorService.searchVendors(q as string, page, limit);
      res.status(200).json({
        success: true,
        message: 'Vendors search completed successfully',
        data: result.data,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/vendors/pending
   * Get pending vendors (admin only)
   */
  async getPendingVendors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await vendorService.getPendingVendors(page, limit);
      res.status(200).json({
        success: true,
        message: 'Pending vendors retrieved successfully',
        data: result.data,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/vendors/:id/verify
   * Verify vendor (admin only)
   */
  async verifyVendor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const vendor = await vendorService.verifyVendor(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Vendor verified successfully',
        data: vendor,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/vendors/:id/reject
   * Reject vendor (admin only)
   */
  async rejectVendor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const vendor = await vendorService.rejectVendor(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Vendor rejected successfully',
        data: vendor,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/vendors/:id/deactivate
   * Deactivate vendor (admin only)
   */
  async deactivateVendor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const vendor = await vendorService.deactivateVendor(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Vendor deactivated successfully',
        data: vendor,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/vendors/:id/activate
   * Activate vendor (admin only)
   */
  async activateVendor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const vendor = await vendorService.activateVendor(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Vendor activated successfully',
        data: vendor,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new VendorController();
