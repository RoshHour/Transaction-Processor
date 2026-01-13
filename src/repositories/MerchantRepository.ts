import Merchant, { IMerchant } from '../models/Merchant';
import connectToDatabase from '../lib/mongodb';
import { Types } from 'mongoose';

export interface MerchantData {
  addressId: Types.ObjectId | string;
  category: string;
}

export class MerchantRepository {
  async findOrCreate(data: MerchantData): Promise<IMerchant> {
    await connectToDatabase();

    const addressId = typeof data.addressId === 'string'
      ? new Types.ObjectId(data.addressId)
      : data.addressId;

    let merchant = await Merchant.findOne({
      addressId,
      category: data.category,
    });

    if (!merchant) {
      merchant = await Merchant.create({
        addressId,
        category: data.category,
      });
    }

    return merchant;
  }

  async findById(id: string): Promise<IMerchant | null> {
    await connectToDatabase();
    return Merchant.findById(id);
  }

  async findByAddressAndCategory(addressId: Types.ObjectId | string, category: string): Promise<IMerchant | null> {
    await connectToDatabase();
    const addrId = typeof addressId === 'string'
      ? new Types.ObjectId(addressId)
      : addressId;

    return Merchant.findOne({ addressId: addrId, category });
  }
}
