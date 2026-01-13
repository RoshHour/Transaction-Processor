import Address, { IAddress } from '../models/Address';
import connectToDatabase from '../lib/mongodb';

export interface AddressData {
  address1: string;
  address2?: string | null;
  city: string;
  state: string;
  country: string;
}

export class AddressRepository {
  async findOrCreate(data: AddressData): Promise<IAddress> {
    await connectToDatabase();

    let address = await Address.findOne({
      address1: data.address1,
      address2: data.address2 || null,
      city: data.city,
      state: data.state,
      country: data.country,
    });

    if (!address) {
      address = await Address.create(data);
    }

    return address;
  }

  async findById(id: string): Promise<IAddress | null> {
    await connectToDatabase();
    return Address.findById(id);
  }
}
