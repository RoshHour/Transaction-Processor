import { z } from 'zod';

export const merchantAddressSchema = z.object({
  line_1: z.string().min(1, 'Address line 1 is required'),
  line_2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().length(2, 'State must be exactly 2 characters'),
  country: z.string().min(1, 'Country is required'),
});

export const merchantDataSchema = z.object({
  category: z.string().regex(/^\d{4}$/, 'Category must be exactly 4 digits'),
  address: merchantAddressSchema,
});

export const transactionRequestSchema = z.object({
  id: z.string().min(1, 'Transaction ID is required'),
  card_id: z.string().min(1, 'Card ID is required'),
  amount: z.number().nonnegative('Amount must be non-negative'),
  currency: z.enum(['usd', 'eur'], {
    errorMap: () => ({ message: 'Currency must be either "usd" or "eur"' }),
  }),
  merchant_data: merchantDataSchema,
});

export type TransactionRequest = z.infer<typeof transactionRequestSchema>;
export type MerchantData = z.infer<typeof merchantDataSchema>;
export type MerchantAddress = z.infer<typeof merchantAddressSchema>;
