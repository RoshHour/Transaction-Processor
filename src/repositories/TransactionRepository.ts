import Transaction, { ITransaction, TransactionStatus, Currency } from '../models/Transaction';
import connectToDatabase from '../lib/mongodb';
import { Types, FilterQuery } from 'mongoose';

export interface TransactionData {
  merchantId: Types.ObjectId | string;
  cardId: string;
  amount: number;
  currency: Currency;
  idempotentKey: string;
  status?: TransactionStatus;
  reason?: string | null;
  clientId?: string;
}

export class TransactionRepository {
  async findByIdempotentKeyAndCardId(idempotentKey: string, cardId: string): Promise<ITransaction | null> {
    await connectToDatabase();
    return Transaction.findOne({ idempotentKey, cardId });
  }

  async create(data: TransactionData): Promise<ITransaction> {
    await connectToDatabase();

    const merchantId = typeof data.merchantId === 'string'
      ? new Types.ObjectId(data.merchantId)
      : data.merchantId;

    return Transaction.create({
      ...data,
      merchantId,
      status: data.status || 'pending',
    });
  }

  async findById(id: string): Promise<ITransaction | null> {
    await connectToDatabase();
    return Transaction.findById(id);
  }

  async updateStatus(id: string, status: TransactionStatus, reason?: string | null): Promise<ITransaction | null> {
    await connectToDatabase();
    return Transaction.findByIdAndUpdate(
      id,
      { status, reason },
      { new: true }
    );
  }

  async findByMerchantAndDateRange(
    merchantId: Types.ObjectId | string,
    startDate?: Date | null,
    endDate?: Date | null
  ): Promise<ITransaction[]> {
    await connectToDatabase();

    const merchId = typeof merchantId === 'string'
      ? new Types.ObjectId(merchantId)
      : merchantId;

    const query: FilterQuery<ITransaction> = { merchantId: merchId };

    if (startDate || endDate) {
      query.dateCreated = {};
      if (startDate) {
        query.dateCreated.$gte = startDate;
      }
      if (endDate) {
        query.dateCreated.$lte = endDate;
      }
    }

    return Transaction.find(query).sort({ dateCreated: -1 });
  }
}
