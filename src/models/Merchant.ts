import mongoose, { Schema, Document, Types, Model } from 'mongoose';

export interface IMerchant extends Document {
  addressId: Types.ObjectId;
  category: string;
}

const MerchantSchema: Schema = new Schema({
  addressId: { type: Schema.Types.ObjectId, ref: 'Address', required: true },
  category: { type: String, required: true, minlength: 4, maxlength: 4 },
});

MerchantSchema.index({ addressId: 1, category: 1 }, { unique: true });

const Merchant: Model<IMerchant> = (mongoose.models.Merchant as Model<IMerchant>) || mongoose.model<IMerchant>('Merchant', MerchantSchema);

export default Merchant;
