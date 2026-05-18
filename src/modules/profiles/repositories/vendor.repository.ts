import { IVendorProfile } from '@shared/interfaces';
import VendorProfile from '../models/VendorProfile';

export class VendorRepository {
  /**
   * Create vendor profile
   */
  async create(vendorData: Partial<IVendorProfile>): Promise<IVendorProfile> {
    const vendor = new VendorProfile(vendorData);
    return vendor.save();
  }

  /**
   * Find vendor by userId
   */
  async findByUserId(userId: string): Promise<IVendorProfile | null> {
    return VendorProfile.findOne({ userId });
  }

  /**
   * Find vendor by ID
   */
  async findById(vendorId: string): Promise<IVendorProfile | null> {
    return VendorProfile.findById(vendorId);
  }

  /**
   * Update vendor profile
   */
  async update(vendorId: string, updates: Partial<IVendorProfile>): Promise<IVendorProfile | null> {
    return VendorProfile.findByIdAndUpdate(vendorId, updates, {
      new: true,
      runValidators: true,
    });
  }

  /**
   * Update vendor by userId
   */
  async updateByUserId(
    userId: string,
    updates: Partial<IVendorProfile>
  ): Promise<IVendorProfile | null> {
    return VendorProfile.findOneAndUpdate({ userId }, updates, {
      new: true,
      runValidators: true,
    });
  }

  /**
   * Get all verified vendors
   */
  async findVerified(page: number = 1, limit: number = 20): Promise<{
    data: IVendorProfile[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const data = await VendorProfile.find({
      verificationStatus: 'verified',
      isActive: true,
    })
      .sort({ rating: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await VendorProfile.countDocuments({
      verificationStatus: 'verified',
      isActive: true,
    });

    return {
      data,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get pending vendors for verification
   */
  async findPending(page: number = 1, limit: number = 20): Promise<{
    data: IVendorProfile[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const data = await VendorProfile.find({ verificationStatus: 'pending' })
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit);

    const total = await VendorProfile.countDocuments({ verificationStatus: 'pending' });

    return {
      data,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Search vendors by business name
   */
  async searchByBusinessName(
    query: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{
    data: IVendorProfile[];
    total: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const data = await VendorProfile.find(
      { $text: { $search: query }, verificationStatus: 'verified', isActive: true },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .skip(skip)
      .limit(limit);

    const total = await VendorProfile.countDocuments({
      $text: { $search: query },
      verificationStatus: 'verified',
      isActive: true,
    });

    return {
      data,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get vendor statistics
   */
  async getStatistics(userId: string): Promise<{
    rating: number;
    totalSales: number;
    totalOrders: number;
  } | null> {
    const vendor = await VendorProfile.findOne(
      { userId },
      { rating: 1, totalSales: 1, totalOrders: 1 }
    );

    return vendor
      ? {
          rating: vendor.rating,
          totalSales: vendor.totalSales,
          totalOrders: vendor.totalOrders,
        }
      : null;
  }

  /**
   * Delete vendor profile
   */
  async delete(vendorId: string): Promise<boolean> {
    const result = await VendorProfile.deleteOne({ _id: vendorId });
    return result.deletedCount > 0;
  }

  /**
   * Deactivate vendor
   */
  async deactivate(vendorId: string): Promise<IVendorProfile | null> {
    return VendorProfile.findByIdAndUpdate(vendorId, { isActive: false }, { new: true });
  }

  /**
   * Activate vendor
   */
  async activate(vendorId: string): Promise<IVendorProfile | null> {
    return VendorProfile.findByIdAndUpdate(vendorId, { isActive: true }, { new: true });
  }

  /**
   * Verify vendor
   */
  async verify(vendorId: string): Promise<IVendorProfile | null> {
    return VendorProfile.findByIdAndUpdate(
      vendorId,
      { verificationStatus: 'verified' },
      { new: true }
    );
  }

  /**
   * Reject vendor verification
   */
  async reject(vendorId: string): Promise<IVendorProfile | null> {
    return VendorProfile.findByIdAndUpdate(
      vendorId,
      { verificationStatus: 'rejected' },
      { new: true }
    );
  }
}

export default new VendorRepository();
