import { BookingStatus } from '../enums/index.js';

export interface TicketDTO {
  ticketNumber: string;
  bookingRef: string;
  trainNumber: string;
  trainName: string;
  originStation: string;
  destinationStation: string;
  departureTime: string;
  arrivalTime: string;
  seatNumber: number;
  passengerName: string;
  passengerAge: number;
  fareAmount: number;
  qrCodeHash?: string | null;
  issuedAt: string;
}

export interface BookingSummaryDTO {
  bookingId: string;
  bookingRef: string;
  tripId: string;
  trainNumber: string;
  trainName: string;
  originName: string;
  destinationName: string;
  departureTime: string;
  arrivalTime: string;
  totalSeats: number;
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
  tickets?: TicketDTO[];
}
