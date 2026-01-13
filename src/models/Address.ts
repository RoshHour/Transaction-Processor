import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAddress extends Document {
  address1: string;
  address2?: string | null;
  city: string;
  state: string;
  country: string;
}

const AddressSchema: Schema = new Schema({
  address1: { type: String, required: true },
  address2: { type: String, default: null },
  city: { type: String, required: true },
  state: { type: String, required: true, maxlength: 2 },
  country: { type: String, required: true },
});

AddressSchema.index({ address1: 1, city: 1, state: 1, country: 1 });

const Address: Model<IAddress> = (mongoose.models.Address as Model<IAddress>) || mongoose.model<IAddress>('Address', AddressSchema);

export default Address;
