import type { Collection, Db, ObjectId } from 'mongodb';

export const TRAINS_COLLECTION = 'trains' as const;

export type TrainType = 'INTERCITY' | 'MAIL_EXPRESS' | 'COMMUTER' | 'SPECIAL';

export interface Train {
  _id?: ObjectId;
  trainNumber: string;
  trainName: string;
  trainType: TrainType;
  origin?: string;
  destination?: string;
  departureTime?: string;
  arrivalTime?: string;
  ticketPrice?: number;
  seatNumbers?: string;
  totalCoaches: number;
  totalSeats: number;
  isActive: boolean;
  createdBy: string;
  createdByName?: string;
  createdByEmail?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateTrainInput = Omit<Train, '_id' | 'createdAt' | 'updatedAt'>;

export type UpdateTrainInput = Partial<
  Omit<CreateTrainInput, 'createdBy' | 'createdByName' | 'createdByEmail'>
>;

export function getTrainsCollection(db: Db): Collection<Train> {
  return db.collection<Train>(TRAINS_COLLECTION);
}
