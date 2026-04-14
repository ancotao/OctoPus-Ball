import type { Coach, CoachBadge, CoachScheduleSlot, SportType } from '../types';
import { mockCoaches } from '../data/mock-coaches';

export interface CoachFilters {
  storeId?: string;
  sport?: SportType;
  badge?: CoachBadge;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: 'price_asc' | 'price_desc' | 'rating' | 'hours' | 'students';
}

export async function getCoaches(filters?: CoachFilters): Promise<Coach[]> {
  let result = [...mockCoaches];

  if (filters) {
    if (filters.storeId) {
      result = result.filter((c) => c.storeId === filters.storeId);
    }
    if (filters.sport) {
      result = result.filter((c) => c.sports.includes(filters.sport!));
    }
    if (filters.badge) {
      result = result.filter((c) => c.badge === filters.badge);
    }
    if (filters.minPrice !== undefined) {
      result = result.filter((c) => c.price >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      result = result.filter((c) => c.price <= filters.maxPrice!);
    }
    if (filters.search) {
      const kw = filters.search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(kw) ||
          c.title.toLowerCase().includes(kw) ||
          c.tags.some((t) => t.toLowerCase().includes(kw)),
      );
    }
    if (filters.sortBy) {
      const sorters: Record<string, (a: Coach, b: Coach) => number> = {
        price_asc: (a, b) => a.price - b.price,
        price_desc: (a, b) => b.price - a.price,
        rating: (a, b) => b.rating - a.rating,
        hours: (a, b) => b.totalHours - a.totalHours,
        students: (a, b) => b.studentCount - a.studentCount,
      };
      result.sort(sorters[filters.sortBy]);
    }
  }

  return result;
}

export async function getCoachById(id: string): Promise<Coach | undefined> {
  return mockCoaches.find((c) => c.id === id);
}

export async function getCoachSchedule(
  coachId: string,
  weekOffset: number = 0,
): Promise<CoachScheduleSlot[]> {
  const slots: CoachScheduleSlot[] = [];
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() + weekOffset * 7);

  const timeBlocks = [
    { start: '09:00', end: '10:00' },
    { start: '10:00', end: '11:00' },
    { start: '11:00', end: '12:00' },
    { start: '14:00', end: '15:00' },
    { start: '15:00', end: '16:00' },
    { start: '16:00', end: '17:00' },
    { start: '19:00', end: '20:00' },
    { start: '20:00', end: '21:00' },
  ];

  // 确定性哈希：用 coachId + dayOff + 时段索引生成稳定状态，避免随机导致 UI 不稳定
  function deterministicStatus(seed: string): CoachScheduleSlot['status'] {
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
    const v = Math.abs(h) % 10;
    if (v < 5) return 'available';
    if (v < 8) return 'booked';
    return 'unavailable';
  }

  for (let dayOff = 0; dayOff < 7; dayOff++) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + dayOff);
    const dateStr = d.toISOString().split('T')[0];

    for (let bi = 0; bi < timeBlocks.length; bi++) {
      const block = timeBlocks[bi];
      const status = deterministicStatus(`${coachId}-${dayOff}-${bi}`);
      const currentStudents = status === 'booked' ? 1 : 0;

      slots.push({
        id: `slot-${coachId}-${dateStr}-${block.start}`,
        coachId,
        date: dateStr,
        startTime: block.start,
        endTime: block.end,
        status,
        maxStudents: 3,
        currentStudents,
      });
    }
  }

  return slots;
}
