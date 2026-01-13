import { NextRequest, NextResponse } from 'next/server';
import { AddressRepository } from "@/src/repositories/AddressRepository";
import { MerchantRepository } from "@/src/repositories/MerchantRepository";
import { TransactionRepository } from "@/src/repositories/TransactionRepository";
import { PaymentService } from "@/src/services/PaymentService";
import { transactionRequestSchema } from "@/src/schemas/transactionSchema";

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();

    const validation = transactionRequestSchema.safeParse(json);
    if (!validation.success) {
      return NextResponse.json({ approved: false }, { status: 200 });
    }

    const body = validation.data;

    const addressRepo = new AddressRepository();
    const merchantRepo = new MerchantRepository();
    const transactionRepo = new TransactionRepository();
    const paymentService = new PaymentService();

    const address = await addressRepo.findOrCreate({
      address1: body.merchant_data.address.line_1,
      address2: body.merchant_data.address.line_2 || null,
      city: body.merchant_data.address.city,
      state: body.merchant_data.address.state,
      country: body.merchant_data.address.country,
    });

    const merchant = await merchantRepo.findOrCreate({
      addressId: address._id,
      category: body.merchant_data.category,
    });

    const existingTransaction = await transactionRepo.findByIdempotentKeyAndCardId(
      body.id,
      body.card_id
    );

    if (existingTransaction) {
      return NextResponse.json({
        approved: existingTransaction.status === 'success',
      });
    }

    const transaction = await transactionRepo.create({
      merchantId: merchant._id,
      cardId: body.card_id,
      amount: body.amount,
      currency: body.currency,
      idempotentKey: body.id,
      status: 'pending',
    });

    const paymentResult = await paymentService.processPayment({
      cardId: body.card_id,
      amount: body.amount,
      currency: body.currency,
      idempotentKey: body.id,
    });

    await transactionRepo.updateStatus(
      transaction._id.toString(),
      paymentResult.success ? 'success' : 'failed',
      paymentResult.reason || null
    );

    const updatedTransaction = await transactionRepo.findById(transaction._id.toString());

    return NextResponse.json({
      approved: updatedTransaction?.status === 'success',
    });

  } catch (error: unknown) {
    console.error('Transaction processing error:', error);
    return NextResponse.json({ approved: false }, { status: 200 });
  }
}
