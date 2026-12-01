import { getDB } from '../../config/db.js';
import {
  getPaymentsCollection,
  type CreatePaymentInput,
  type Payment,
} from './payment.model.js';

const loadAllPayments = async (): Promise<Payment[]> => {
  const db = getDB();
  return getPaymentsCollection(db).find().toArray();
};

const createPayment = async (input: CreatePaymentInput): Promise<Payment> => {
  const db = getDB();
  const now = new Date();
  const doc: Payment = {
    ...input,
    createdAt: now,
    updatedAt: now,
  };

  const result = await getPaymentsCollection(db).insertOne(doc);
  return {
    ...doc,
    _id: result.insertedId,
  };
};

export const paymentService = {
  findAll: loadAllPayments,
  create: createPayment,
};

export default {
  loadAllPayments,
  createPayment,
};
