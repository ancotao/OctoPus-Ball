import type { Moment, MomentComment, MomentType } from '../types';
import { mockMoments } from '../data/mock-moments';
import { mockUser } from '../data/mock-user';

const moments = [...mockMoments];

export async function getMoments(): Promise<Moment[]> {
  return [...moments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function toggleLike(momentId: string): Promise<void> {
  const moment = moments.find((m) => m.id === momentId);
  if (!moment) throw new Error(`Moment ${momentId} not found`);
  moment.isLiked = !moment.isLiked;
  moment.likes += moment.isLiked ? 1 : -1;
}

export async function addComment(
  momentId: string,
  content: string,
): Promise<MomentComment> {
  const moment = moments.find((m) => m.id === momentId);
  if (!moment) throw new Error(`Moment ${momentId} not found`);

  const comment: MomentComment = {
    id: `comment-${Date.now()}`,
    momentId,
    userId: mockUser.id,
    userName: mockUser.name,
    userAvatar: mockUser.avatar,
    content,
    createdAt: new Date().toISOString(),
  };

  moment.commentCount += 1;
  return comment;
}

export async function publishMoment(data: {
  content: string;
  images: string[];
  tags: string[];
  type: MomentType;
}): Promise<Moment> {
  const newMoment: Moment = {
    id: `moment-${Date.now()}`,
    userId: mockUser.id,
    userName: mockUser.name,
    userAvatar: mockUser.avatar,
    userRank: mockUser.rank,
    content: data.content,
    images: data.images,
    type: data.type,
    tags: data.tags,
    likes: 0,
    commentCount: 0,
    isLiked: false,
    location: '章鱼波波运动中心',
    createdAt: new Date().toISOString(),
  };

  moments.unshift(newMoment);
  return newMoment;
}
