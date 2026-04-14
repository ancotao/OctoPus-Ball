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
    .sort(
      (a, b) =>
        new Date(a.date + 'T' + a.startTime).getTime() -
        new Date(b.date + 'T' + b.startTime).getTime(),
    )[0];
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

/**
 * 取消预约，按 PRD 6.3 精确规则计算退款与战力惩罚。
 *
 * | 取消时机      | 场租退费 | 战力惩罚 |
 * |---------------|----------|----------|
 * | ≥ 24h 前      | 全额退   | -5       |
 * | 12–24h 前     | 退 75%   | -15      |
 * | 2–12h 前      | 退 50%   | -30      |
 * | < 2h 前       | 不退     | -50      |
 * | 爽约（未到场）| 不退     | -100     |
 */
export async function cancelBooking(
  bookingId: string,
  isNoShow = false,
): Promise<{ refundAmount: number; pointsDeducted: number }> {
  const booking = bookings.find((b) => b.id === bookingId);
  if (!booking) throw new Error(`Booking ${bookingId} not found`);

  booking.status = 'cancelled';
  booking.cancelledAt = new Date().toISOString();

  if (isNoShow) {
    return { refundAmount: 0, pointsDeducted: 100 };
  }

  const bookingTime = new Date(booking.date + 'T' + booking.startTime);
  const hoursUntil = (bookingTime.getTime() - Date.now()) / (1000 * 60 * 60);

  let refundRatio: number;
  let pointsDeducted: number;

  if (hoursUntil >= 24) {
    refundRatio = 1.0;
    pointsDeducted = 5;
  } else if (hoursUntil >= 12) {
    refundRatio = 0.75;
    pointsDeducted = 15;
  } else if (hoursUntil >= 2) {
    refundRatio = 0.5;
    pointsDeducted = 30;
  } else {
    refundRatio = 0;
    pointsDeducted = 50;
  }

  const refundAmount = Math.round(booking.venueFee * refundRatio);
  return { refundAmount, pointsDeducted };
}
