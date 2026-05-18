import { IAddress } from '@shared/interfaces';
import Address from '../models/Address';

export class AddressRepository {
  /**
   * Create a new address
   */
  async create(addressData: Partial<IAddress>): Promise<IAddress> {
    const address = new Address(addressData);
    return address.save();
  }

  /**
   * Get all addresses for a user
   */
  async findByUserId(userId: string): Promise<IAddress[]> {
    return Address.find({ userId }).sort({ isDefault: -1, createdAt: -1 });
  }

  /**
   * Get address by ID
   */
  async findById(addressId: string): Promise<IAddress | null> {
    return Address.findById(addressId);
  }

  /**
   * Get address by ID and userId (for authorization)
   */
  async findByIdAndUserId(addressId: string, userId: string): Promise<IAddress | null> {
    return Address.findOne({ _id: addressId, userId });
  }

  /**
   * Get default address of a type for user
   */
  async findDefaultByType(userId: string, type: 'shipping' | 'billing'): Promise<IAddress | null> {
    return Address.findOne({ userId, type, isDefault: true });
  }

  /**
   * Get all addresses of a specific type for user
   */
  async findByUserIdAndType(userId: string, type: 'shipping' | 'billing'): Promise<IAddress[]> {
    return Address.find({ userId, type }).sort({ isDefault: -1, createdAt: -1 });
  }

  /**
   * Update address
   */
  async update(addressId: string, updates: Partial<IAddress>): Promise<IAddress | null> {
    return Address.findByIdAndUpdate(addressId, updates, {
      new: true,
      runValidators: true,
    });
  }

  /**
   * Update address with userId check
   */
  async updateByIdAndUserId(
    addressId: string,
    userId: string,
    updates: Partial<IAddress>
  ): Promise<IAddress | null> {
    return Address.findOneAndUpdate(
      { _id: addressId, userId },
      updates,
      { new: true, runValidators: true }
    );
  }

  /**
   * Delete address
   */
  async delete(addressId: string): Promise<boolean> {
    const result = await Address.deleteOne({ _id: addressId });
    return result.deletedCount > 0;
  }

  /**
   * Delete address with userId check
   */
  async deleteByIdAndUserId(addressId: string, userId: string): Promise<boolean> {
    const result = await Address.deleteOne({ _id: addressId, userId });
    return result.deletedCount > 0;
  }

  /**
   * Delete all addresses for a user (e.g., when user is deleted)
   */
  async deleteByUserId(userId: string): Promise<number> {
    const result = await Address.deleteMany({ userId });
    return result.deletedCount;
  }

  /**
   * Count addresses for a user
   */
  async countByUserId(userId: string): Promise<number> {
    return Address.countDocuments({ userId });
  }

  /**
   * Get paginated addresses for a user
   */
  async findPaginatedByUserId(
    userId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{
    data: IAddress[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const data = await Address.find({ userId }).sort({ isDefault: -1, createdAt: -1 }).skip(skip).limit(limit);
    const total = await Address.countDocuments({ userId });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}

export default new AddressRepository();
