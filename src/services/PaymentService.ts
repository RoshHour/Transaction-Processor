import { Currency } from '../models/Transaction';

export interface PaymentRequest {
  cardId: string;
  amount: number;
  currency: Currency;
  idempotentKey: string;
}

export interface PaymentResponse {
  success: boolean;
  reason?: string;
}

export class PaymentService {
  async processPayment(request: PaymentRequest): Promise<PaymentResponse> {
    await this.simulateApiCall();

    const shouldSucceed = Math.random() > 0.1;

    if (shouldSucceed) {
      return {
        success: true,
      };
    } else {
      const reasons = [
        'Insufficient funds',
        'Card declined',
        'Invalid card',
        'Expired card',
        'Transaction limit exceeded',
      ] as const;
      const randomIndex = Math.floor(Math.random() * reasons.length);
      const randomReason = reasons[randomIndex] ?? 'Payment failed';

      return {
        success: false,
        reason: randomReason,
      };
    }
  }

  private async simulateApiCall(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, Math.random() * 100 + 50);
    });
  }
}
