import mongoose, { Schema, Document, Types, Model } from 'mongoose';

export type TransactionStatus = 'pending' | 'failed' | 'success';
export type Currency = 'usd' | 'eur';

export interface ITransaction extends Document {
  merchantId: Types.ObjectId;
  dateCreated: Date;
  cardId: string;
  amount: number;
  currency: Currency;
  idempotentKey: string;
  status: TransactionStatus;
  reason?: string | null;
  clientId?: string;
}

const TransactionSchema: Schema = new Schema({
  merchantId: { type: Schema.Types.ObjectId, ref: 'Merchant', required: true },
  dateCreated: { type: Date, default: Date.now },
  cardId: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, required: true, enum: ['usd', 'eur'] },
  idempotentKey: { type: String, required: true },
  status: { type: String, required: true, enum: ['pending', 'failed', 'success'], default: 'pending' },
  reason: { type: String, default: null },
  clientId: { type: String },
});

TransactionSchema.index({ idempotentKey: 1, cardId: 1 }, { unique: true });
TransactionSchema.index({ merchantId: 1, dateCreated: 1 });

const Transaction: Model<ITransaction> = (mongoose.models.Transaction as Model<ITransaction>) || mongoose.model<ITransaction>('Transaction', TransactionSchema);

export default Transaction;
