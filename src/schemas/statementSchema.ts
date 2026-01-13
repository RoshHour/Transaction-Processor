import { z } from 'zod';

export const statementQuerySchema = z.object({
  category: z.string().regex(/^\d{4}$/, 'Category must be exactly 4 digits'),
  address1: z.string().min(1, 'Address line 1 is required'),
  address2: z.string().nullable().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().length(2, 'State must be exactly 2 characters'),
  country: z.string().min(1, 'Country is required'),
  start_date: z.string().nullable().optional(),
  end_date: z.string().nullable().optional(),
});

export type StatementQuery = z.infer<typeof statementQuerySchema>;
