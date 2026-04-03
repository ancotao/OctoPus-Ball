import type { Booking } from '../types';
import { mockBookings } from '../data/mock-bookings';

const bookings = [...mockBookings];

export async function getBookings(userId: string): Promise<Booking[]> {
  return bookings
    .filter((b) => b.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getActiveBooking(userId: string): Promise<Booking | undefined> {
  return bookings
    .filter((b) => b.userId === userId && (b.status === 'confirmed' || b.status === 'pending'))
    .sort((a, b) => new Date(a.date + 'T' + a.startTime).getTime() - new Date(b.date + 'T' + b.startTime).getTime())
    [0];
}

export async function createBooking(
  data: Omit<Booking, 'id' | 'createdAt' | 'status'>,
): Promise<Booking> {
  const newBooking: Booking = {
    ...data,
    id: `booking-${Date.now()}`,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };
  bookings.push(newBooking);
  return newBooking;
}

export async function cancelBooking(
  bookingId: string,
): Promise<{ refundAmount: number; pointsDeducted: number }> {
  const booking = bookings.find((b) => b.id === bookingId);
  if (!booking) throw new Error(`Booking ${bookingId} not found`);

  booking.status = 'cancelled';
  booking.cancelledAt = new Date().toISOString();

  const bookingTime = new Date(booking.date + 'T' + booking.startTime);
  const hoursUntil = (bookingTime.getTime() - Date.now()) / (1000 * 60 * 60);

  let refundAmount: number;
  let pointsDeducted: number;

  if (hoursUntil >= 24) {
    refundAmount = booking.venueFee;
    pointsDeducted = 0;
  } else if (hoursUntil >= 2) {
    refundAmount = Math.round(booking.venueFee * 0.5);
    pointsDeducted = 10;
  } else {
    refundAmount = 0;
    pointsDeducted = 30;
  }

  return { refundAmount, pointsDeducted };
}
