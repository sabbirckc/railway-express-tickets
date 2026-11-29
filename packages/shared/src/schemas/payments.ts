import { z } from 'zod';
import { PaymentProvider, PaymentStatus } from '../enums/index.js';

export const checkoutRequestSchema = z.object({
  bookingId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Booking ID'),
  provider: z.nativeEnum(PaymentProvider).default(PaymentProvider.SIMULATED),
  simulateFailure: z.boolean().default(false),
  testCardNumber: z.string().optional(),
});
export type CheckoutRequestDTO = z.infer<typeof checkoutRequestSchema>;

export interface ConfirmedTicketSummaryDTO {
  ticketNumber: string;
  seatNumber: number;
  passengerName: string;
}

export interface CheckoutResponseDTO {
  paymentId: string;
  bookingId: string;
  bookingRef: string;
  status: PaymentStatus;
  amount: number;
  transactionRef: string;
  tickets: ConfirmedTicketSummaryDTO[];
}
