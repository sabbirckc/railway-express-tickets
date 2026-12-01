import { z } from 'zod';
import { TripStatus } from '../enums/index.js';

export const updateTripStatusSchema = z.object({
  status: z.nativeEnum(TripStatus),
  delayMinutes: z.number().int().min(0).default(0),
  announcement: z.string().max(255).optional(),
});
export type UpdateTripStatusDTO = z.infer<typeof updateTripStatusSchema>;

export const createStationSchema = z.object({
  code: z.string().trim().min(2).max(10).toUpperCase(),
  name: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  division: z.string().trim().min(2).max(50),
});
export type CreateStationDTO = z.infer<typeof createStationSchema>;

export const createTrainSchema = z.object({
  trainNumber: z.string().trim().min(1).max(20),
  trainName: z.string().trim().min(2).max(100),
  totalSeats: z.number().int().min(1).max(100).default(100),
});
export type CreateTrainDTO = z.infer<typeof createTrainSchema>;

export const createTripSchema = z.object({
  trainId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Train ID'),
  routeId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Route ID'),
  departureTime: z.string().datetime(),
  arrivalTime: z.string().datetime(),
  baseFare: z.number().positive('Base fare must be a positive number'),
});
export type CreateTripDTO = z.infer<typeof createTripSchema>;

export interface PassengerManifestItemDTO {
  seatNumber: number;
  passengerName: string;
  age: number;
  gender?: string | null;
  bookingRef: string;
  ticketNumber: string;
  contactPhone?: string | null;
}

export interface PassengerManifestDTO {
  tripId: string;
  trainNumber: string;
  trainName: string;
  departureTime: string;
  totalSeats: number;
  confirmedCount: number;
  status: TripStatus;
  passengers: PassengerManifestItemDTO[];
}
