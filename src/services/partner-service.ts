import type { PartnerRequest, PartnerRequestStatus, SportType } from '../types';
import { mockPartners } from '../data/mock-partners';
import { mockUser } from '../data/mock-user';

const partners = [...mockPartners];

export interface PartnerFilters {
  sport?: SportType;
  status?: PartnerRequestStatus;
  date?: string;
}

export async function getPartnerRequests(
  filters?: PartnerFilters,
): Promise<PartnerRequest[]> {
  let result = [...partners];

  if (filters) {
    if (filters.sport) {
      result = result.filter((p) => p.sport === filters.sport);
    }
    if (filters.status) {
      result = result.filter((p) => p.status === filters.status);
    }
    if (filters.date) {
      result = result.filter((p) => p.date === filters.date);
    }
  }

  return result.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function publishRequest(
  data: Omit<PartnerRequest, 'id' | 'userId' | 'userName' | 'userAvatar' | 'userRank' | 'currentPeople' | 'status' | 'respondents' | 'createdAt'>,
): Promise<PartnerRequest> {
  const newRequest: PartnerRequest = {
    ...data,
    id: `partner-${Date.now()}`,
    userId: mockUser.id,
    userName: mockUser.name,
    userAvatar: mockUser.avatar,
    userRank: mockUser.rank,
    currentPeople: 1,
    status: 'open',
    respondents: [],
    createdAt: new Date().toISOString(),
  };

  partners.unshift(newRequest);
  return newRequest;
}

export async function respondToRequest(requestId: string): Promise<void> {
  const request = partners.find((p) => p.id === requestId);
  if (!request) throw new Error(`Partner request ${requestId} not found`);
  if (request.status !== 'open') throw new Error('该约球已关闭');
  if (request.currentPeople >= request.maxPeople) throw new Error('人数已满');

  request.respondents.push({
    userId: mockUser.id,
    userName: mockUser.name,
    userAvatar: mockUser.avatar,
    confirmed: false,
  });
  request.currentPeople += 1;

  if (request.currentPeople >= request.maxPeople) {
    request.status = 'full';
  }
}
