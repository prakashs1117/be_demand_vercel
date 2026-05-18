import addressRepository from '../repositories/address.repository';
import { IAddress } from '@shared/interfaces';
import { AppError } from '@shared/errors/AppError';

export class AddressService {
  /**
   * Create new address
   */
  async createAddress(userId: string, addressData: Partial<IAddress>): Promise<IAddress> {
    try {
      const address = await addressRepository.create({ ...addressData, userId });
      return address;
    } catch (error: any) {
      throw new AppError(`Failed to create address: ${error.message}`, 400);
    }
  }

  /**
   * Get all addresses for user
   */
  async getAddresses(userId: string, page: number = 1, limit: number = 10) {
    try {
      return await addressRepository.findPaginatedByUserId(userId, page, limit);
    } catch (error: any) {
      throw new AppError(`Failed to fetch addresses: ${error.message}`, 500);
    }
  }

  /**
   * Get specific address
   */
  async getAddress(userId: string, addressId: string): Promise<IAddress> {
    try {
      const address = await addressRepository.findByIdAndUserId(addressId, userId);
      if (!address) {
        throw new AppError('Address not found', 404);
      }
      return address;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to fetch address: ${error.message}`, 500);
    }
  }

  /**
   * Update address
   */
  async updateAddress(
    userId: string,
    addressId: string,
    updates: Partial<IAddress>
  ): Promise<IAddress> {
    try {
      // Ensure userId and addressId cannot be changed
      delete (updates as any).userId;
      delete (updates as any)._id;

      const address = await addressRepository.updateByIdAndUserId(addressId, userId, updates);
      if (!address) {
        throw new AppError('Address not found', 404);
      }
      return address;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to update address: ${error.message}`, 500);
    }
  }

  /**
   * Delete address
   */
  async deleteAddress(userId: string, addressId: string): Promise<boolean> {
    try {
      const deleted = await addressRepository.deleteByIdAndUserId(addressId, userId);
      if (!deleted) {
        throw new AppError('Address not found', 404);
      }
      return deleted;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to delete address: ${error.message}`, 500);
    }
  }

  /**
   * Get default address by type
   */
  async getDefaultAddress(userId: string, type: 'shipping' | 'billing'): Promise<IAddress | null> {
    try {
      return await addressRepository.findDefaultByType(userId, type);
    } catch (error: any) {
      throw new AppError(`Failed to fetch default address: ${error.message}`, 500);
    }
  }

  /**
   * Set address as default
   */
  async setAsDefault(userId: string, addressId: string, type: 'shipping' | 'billing'): Promise<IAddress> {
    try {
      const address = await addressRepository.updateByIdAndUserId(addressId, userId, {
        isDefault: true,
        type,
      } as Partial<IAddress>);

      if (!address) {
        throw new AppError('Address not found', 404);
      }
      return address;
    } catch (error: any) {
      if (error.status === 404) throw error;
      throw new AppError(`Failed to set default address: ${error.message}`, 500);
    }
  }
}

export default new AddressService();
