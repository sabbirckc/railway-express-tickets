import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import type { PaymentProvider, PaymentStatus } from './payment.model.js';
import paymentService from './payment.service.js';

const getAllPayments = async (_req: Request, res: Response) => {
  const payments = await paymentService.loadAllPayments();
  res.send({ data: payments });
};

const createPayment = async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;

  const rawBookingId = typeof body.bookingId === 'string' ? body.bookingId : '';
  if (rawBookingId && !ObjectId.isValid(rawBookingId)) {
    res.status(400).send({ error: 'Invalid bookingId' });
    return;
  }

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    res.status(400).send({ error: 'amount must be a positive number' });
    return;
  }

  const provider: PaymentProvider = 'SIMULATED';
  const status: PaymentStatus =
    body.status === 'COMPLETED' || body.status === 'FAILED' ? body.status : 'PENDING';
  const transactionRef =
    typeof body.transactionRef === 'string' && body.transactionRef.trim()
      ? body.transactionRef.trim()
      : `TXN-SIM-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const idempotencyKey =
    typeof body.idempotencyKey === 'string' && body.idempotencyKey.trim()
      ? body.idempotencyKey.trim()
      : randomUUID();

  const payment = await paymentService.createPayment({
    bookingId: rawBookingId ? new ObjectId(rawBookingId) : new ObjectId(),
    amount,
    provider,
    status,
    transactionRef,
    idempotencyKey,
  });

  res.status(201).send({ data: payment });
};

export default {
  getAllPayments,
  createPayment,
};
