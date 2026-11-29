import { z } from 'zod';
import { SeatStatus } from '../enums/index.js';

export const passengerInputSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Passenger full name must be at least 2 characters')
    .max(150),
  age: z
    .number({ invalid_type_error: 'Age must be a number' })
    .int('Age must be an integer')
    .min(0, 'Age cannot be negative')
    .max(120, 'Age cannot exceed 120'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
});
export type PassengerInputDTO = z.infer<typeof passengerInputSchema>;

export const holdRequestSchema = z
  .object({
    tripId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Trip ID'),
    seatNumbers: z
      .array(z.number().int().min(1).max(100))
      .min(1, 'At least one seat must be selected'),
    passengers: z
      .array(passengerInputSchema)
      .min(1, 'Passenger details must be provided'),
  })
  .refine((data) => data.seatNumbers.length === data.passengers.length, {
    message: 'Number of passenger records must exactly match number of selected seats',
    path: ['passengers'],
  });
export type HoldRequestDTO = z.infer<typeof holdRequestSchema>;

export interface HoldResponseDTO {
  bookingId: string;
  bookingRef: string;
  tripId: string;
  seatNumbers: number[];
  totalAmount: number;
  status: string;
  expiresAt: string;
  holdDurationSeconds: number;
}

export interface SeatMatrixItemDTO {
  seatNumber: number;
  seatLabel: string;
  status: SeatStatus;
}

export interface SeatMapResponseDTO {
  tripId: string;
  totalSeats: number;
  availableCount: number;
  seats: SeatMatrixItemDTO[];
}
