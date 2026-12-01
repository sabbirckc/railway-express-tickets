import type { Collection, Db, ObjectId } from 'mongodb';

export const PAYMENTS_COLLECTION = 'payments' as const;

export type PaymentProvider = 'SIMULATED';

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

export interface Payment {
  _id?: ObjectId;
  bookingId: ObjectId;
  amount: number;
  provider: PaymentProvider;
  status: PaymentStatus;
  transactionRef: string;
  idempotencyKey: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CreatePaymentInput = Omit<Payment, '_id' | 'createdAt' | 'updatedAt'>;

export type UpdatePaymentInput = Partial<CreatePaymentInput>;

export function getPaymentsCollection(db: Db): Collection<Payment> {
  return db.collection<Payment>(PAYMENTS_COLLECTION);
}
