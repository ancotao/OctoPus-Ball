import type { MemberRank, PointAction, PointRecord } from '../types';
import { RANK_TIERS } from '../types';
import { mockUser } from '../data/mock-user';

const pointHistory: PointRecord[] = [
  {
    id: 'pt-001',
    userId: 'user-001',
    action: 'course_complete',
    points: 20,
    description: '完成网球课程 +20',
    createdAt: '2026-04-01T20:10:00Z',
  },
  {
    id: 'pt-002',
    userId: 'user-001',
    action: 'course_praised',
    points: 10,
    description: '获得教练好评 +10',
    createdAt: '2026-04-01T20:15:00Z',
  },
  {
    id: 'pt-003',
    userId: 'user-001',
    action: 'weekly_streak',
    points: 50,
    description: '连续打卡一周 +50',
    createdAt: '2026-03-31T00:00:00Z',
  },
  {
    id: 'pt-004',
    userId: 'user-001',
    action: 'moment_liked',
    points: 5,
    description: '动态被点赞 +5',
    createdAt: '2026-03-30T14:20:00Z',
  },
  {
    id: 'pt-005',
    userId: 'user-001',
    action: 'partner_complete',
    points: 15,
    description: '完成搭子约球 +15',
    createdAt: '2026-03-29T21:00:00Z',
  },
];

export async function addPoints(
  action: PointAction,
  points: number,
  description: string,
): Promise<PointRecord> {
  const record: PointRecord = {
    id: `pt-${Date.now()}`,
    userId: mockUser.id,
    action,
    points,
    description,
    createdAt: new Date().toISOString(),
  };

  pointHistory.unshift(record);
  mockUser.battlePoints += points;
  mockUser.rank = calculateRank(mockUser.battlePoints);

  return record;
}

export async function getPointHistory(userId: string): Promise<PointRecord[]> {
  return pointHistory
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function calculateRank(points: number): MemberRank {
  const sorted = [...RANK_TIERS].sort((a, b) => b.minPoints - a.minPoints);
  const tier = sorted.find((t) => points >= t.minPoints);
  return tier ? tier.rank : '波波萌新';
}
