import { z } from 'zod';
import { TripStatus } from '../enums/index.js';

export const searchTripsQuerySchema = z.object({
  originCode: z
    .string()
    .trim()
    .min(2, 'Origin station code must be at least 2 characters')
    .max(10)
    .toUpperCase(),
  destinationCode: z
    .string()
    .trim()
    .min(2, 'Destination station code must be at least 2 characters')
    .max(10)
    .toUpperCase(),
  journeyDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Journey date must be in YYYY-MM-DD format'),
});
export type SearchTripsQueryDTO = z.infer<typeof searchTripsQuerySchema>;

export interface StationDTO {
  id: string;
  code: string;
  name: string;
  city: string;
  division: string;
}

export interface TripSearchResultDTO {
  tripId: string;
  trainNumber: string;
  trainName: string;
  origin: StationDTO;
  destination: StationDTO;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  baseFare: number;
  totalSeats: number;
  availableSeats: number;
  status: TripStatus;
  delayMinutes: number;
}
