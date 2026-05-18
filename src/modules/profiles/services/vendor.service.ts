import vendorRepository from '../repositories/vendor.repository';
import { IVendorProfile } from '@shared/interfaces';
import { AppError } from '@shared/errors/AppError';

export class VendorService {
  /**
   * Register as vendor
   */
  async registerVendor(userId: string, vendorData: Partial<IVendorProfile>): Promise<IVendorProfile> {
    try {
      // Check if already registered
      const existing = await vendorRepository.findByUserId(userId);
      if (existing) {
        throw new AppError('Vendor profile already exists', 400);
      }

      const vendor = await vendorRepository.create({ ...vendorData, userId });
      return vendor;
    } catch (error: any) {
      if (error.status === 400) throw error;
      throw new AppError(`Failed to register vendor: ${error.message}`, 500);
    }
  }

  /**
   * Get vendor profile
   */
  async getVendorProfile(userId: string): Promise<IVendorProfile> {
    try {
      const vendor = await vendorRepository.findByUserId(userId);
      if (!vendor) {
        throw new AppError('Vendor profile not found', 404);
      }
      return vendor;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to fetch vendor profile: ${error.message}`, 500);
    }
  }

  /**
   * Get vendor by ID
   */
  async getVendorById(vendorId: string): Promise<IVendorProfile> {
    try {
      const vendor = await vendorRepository.findById(vendorId);
      if (!vendor) {
        throw new AppError('Vendor not found', 404);
      }
      return vendor;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to fetch vendor: ${error.message}`, 500);
    }
  }

  /**
   * Update vendor profile
   */
  async updateVendor(userId: string, updates: Partial<IVendorProfile>): Promise<IVendorProfile> {
    try {
      // Prevent status changes from client
      delete (updates as any).verificationStatus;
      delete (updates as any).userId;
      delete (updates as any)._id;

      const vendor = await vendorRepository.updateByUserId(userId, updates);
      if (!vendor) {
        throw new AppError('Vendor profile not found', 404);
      }
      return vendor;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to update vendor: ${error.message}`, 500);
    }
  }

  /**
   * Get verified vendors
   */
  async getVerifiedVendors(page: number = 1, limit: number = 20) {
    try {
      return await vendorRepository.findVerified(page, limit);
    } catch (error: any) {
      throw new AppError(`Failed to fetch vendors: ${error.message}`, 500);
    }
  }

  /**
   * Get pending vendors (admin only)
   */
  async getPendingVendors(page: number = 1, limit: number = 20) {
    try {
      return await vendorRepository.findPending(page, limit);
    } catch (error: any) {
      throw new AppError(`Failed to fetch pending vendors: ${error.message}`, 500);
    }
  }

  /**
   * Search vendors
   */
  async searchVendors(query: string, page: number = 1, limit: number = 20) {
    try {
      return await vendorRepository.searchByBusinessName(query, page, limit);
    } catch (error: any) {
      throw new AppError(`Failed to search vendors: ${error.message}`, 500);
    }
  }

  /**
   * Get vendor statistics
   */
  async getVendorStatistics(userId: string) {
    try {
      const stats = await vendorRepository.getStatistics(userId);
      if (!stats) {
        throw new AppError('Vendor not found', 404);
      }
      return stats;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to fetch statistics: ${error.message}`, 500);
    }
  }

  /**
   * Verify vendor (admin only)
   */
  async verifyVendor(vendorId: string): Promise<IVendorProfile> {
    try {
      const vendor = await vendorRepository.verify(vendorId);
      if (!vendor) {
        throw new AppError('Vendor not found', 404);
      }
      return vendor;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to verify vendor: ${error.message}`, 500);
    }
  }

  /**
   * Reject vendor (admin only)
   */
  async rejectVendor(vendorId: string): Promise<IVendorProfile> {
    try {
      const vendor = await vendorRepository.reject(vendorId);
      if (!vendor) {
        throw new AppError('Vendor not found', 404);
      }
      return vendor;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to reject vendor: ${error.message}`, 500);
    }
  }

  /**
   * Deactivate vendor (admin only)
   */
  async deactivateVendor(vendorId: string): Promise<IVendorProfile> {
    try {
      const vendor = await vendorRepository.deactivate(vendorId);
      if (!vendor) {
        throw new AppError('Vendor not found', 404);
      }
      return vendor;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to deactivate vendor: ${error.message}`, 500);
    }
  }

  /**
   * Activate vendor (admin only)
   */
  async activateVendor(vendorId: string): Promise<IVendorProfile> {
    try {
      const vendor = await vendorRepository.activate(vendorId);
      if (!vendor) {
        throw new AppError('Vendor not found', 404);
      }
      return vendor;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to activate vendor: ${error.message}`, 500);
    }
  }
}

export default new VendorService();
