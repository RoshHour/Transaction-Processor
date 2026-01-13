import { NextRequest, NextResponse } from 'next/server';
import { AddressRepository } from "@/src/repositories/AddressRepository";
import { MerchantRepository } from "@/src/repositories/MerchantRepository";
import { TransactionRepository } from "@/src/repositories/TransactionRepository";
import { statementQuerySchema } from "@/src/schemas/statementSchema";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const queryParams = {
      category: searchParams.get('category'),
      address1: searchParams.get('address1'),
      address2: searchParams.get('address2'),
      city: searchParams.get('city'),
      state: searchParams.get('state'),
      country: searchParams.get('country'),
      start_date: searchParams.get('start_date'),
      end_date: searchParams.get('end_date'),
    };

    const validation = statementQuerySchema.safeParse(queryParams);
    if (!validation.success) {
      return NextResponse.json([]);
    }

    const { category, address1, address2, city, state, country, start_date, end_date } = validation.data;

    const addressRepo = new AddressRepository();
    const merchantRepo = new MerchantRepository();
    const transactionRepo = new TransactionRepository();

    const address = await addressRepo.findOrCreate({
      address1,
      address2: address2 || null,
      city,
      state,
      country,
    });

    const merchant = await merchantRepo.findByAddressAndCategory(address._id, category);

    if (!merchant) {
      return NextResponse.json([]);
    }

    const parsedStartDate = start_date ? new Date(start_date) : null;
    const parsedEndDate = end_date ? new Date(end_date) : null;

    if (parsedStartDate && isNaN(parsedStartDate.getTime())) {
      return NextResponse.json([]);
    }

    if (parsedEndDate && isNaN(parsedEndDate.getTime())) {
      return NextResponse.json([]);
    }

    const transactions = await transactionRepo.findByMerchantAndDateRange(
      merchant._id,
      parsedStartDate,
      parsedEndDate
    );

    const response = transactions.map((transaction) => ({
      id: transaction._id,
      merchantId: transaction.merchantId,
      dateCreated: transaction.dateCreated,
      cardId: transaction.cardId,
      amount: transaction.amount,
      currency: transaction.currency,
      idempotentKey: transaction.idempotentKey,
      status: transaction.status,
      reason: transaction.reason,
    }));

    return NextResponse.json(response);

  } catch (error: unknown) {
    console.error('Statement generation error:', error);
    return NextResponse.json([]);
  }
}
