// ===== 页面导航 =====
export type PageId =
  | 'home'
  | 'coach'
  | 'partner'
  | 'moments'
  | 'member'
  | 'venue-map'
  | 'coach-profile'
  | 'honor-wall'
  | 'checkin'
  | 'poster'
  | 'recharge'
  | 'sub-card'
  | 'booking-history'
  | 'course-history'
  | 'my-reviews'
  | 'settings'
  | 'coach-apply'
  | 'admin';

// ===== 球种 =====
export type SportType = '网球' | '羽毛球' | '篮球' | '乒乓球' | '高尔夫' | '匹克球' | '台球';

export const SPORT_TYPES: SportType[] = ['网球', '羽毛球', '篮球', '乒乓球', '高尔夫', '匹克球', '台球'];

// ===== 教练相关 =====
export type CoachBadge = 'rookie' | 'senior' | 'ace' | 'master' | 'king';

export const COACH_BADGE_LABELS: Record<CoachBadge, string> = {
  rookie: '新晋助教',
  senior: '资深教头',
  ace: '王牌导师',
  master: '殿堂宗师',
  king: '荣耀章鱼王',
};

export interface Coach {
  id: string;
  storeId: string;
  name: string;
  title: string;
  avatar: string;
  bio: string;
  sports: SportType[];
  badge: CoachBadge;
  price: number;
  rating: number;
  reviewsCount: number;
  totalHours: number;
  studentCount: number;
  satisfaction: string;
  experience: string;
  tags: string[];
  certificates: string[];
  videoUrls: string[];
  isOnSite: boolean;
  currentZone?: string;
}

export interface CoachScheduleSlot {
  id: string;
  coachId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'available' | 'booked' | 'unavailable';
  bookedByUserId?: string;
  maxStudents: number;
  currentStudents: number;
}

// ===== 会员相关 =====
export type MemberCardType = '游客' | '体验卡' | '计时' | '月卡' | '年卡';

export type MemberRank = '波波萌新' | '运动健将' | '竞技精英' | '场馆主宰' | '波波传奇';

export interface RankTier {
  rank: MemberRank;
  tier: string;
  minPoints: number;
  color: string;
  icon: string;
}

export const RANK_TIERS: RankTier[] = [
  { rank: '波波萌新', tier: '青铜', minPoints: 0, color: '#9CA3AF', icon: '🐙' },
  { rank: '运动健将', tier: '黄金', minPoints: 300, color: '#F59E0B', icon: '💪' },
  { rank: '竞技精英', tier: '钻石', minPoints: 800, color: '#3B82F6', icon: '💎' },
  { rank: '场馆主宰', tier: '星耀', minPoints: 2000, color: '#8B5CF6', icon: '⭐' },
  { rank: '波波传奇', tier: '王者', minPoints: 5000, color: '#EF4444', icon: '👑' },
];

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  cardType: MemberCardType;
  cardExpiry?: string;
  balance: number;
  battlePoints: number;
  rank: MemberRank;
  learningHours: number;
  totalHours: number;
  coachCount: number;
  badgeCount: number;
  isCoach: boolean;
  subCards: SubCard[];
  noShowCount: number;
  joinDate: string;
}

export interface SubCard {
  id: string;
  holderId: string;
  holderName: string;
  holderAvatar: string;
  monthlyLimit: number;
  monthlyUsed: number;
  status: 'active' | 'frozen';
  isMinor: boolean;
  activatedAt: string;
}

// ===== 钱包 =====
export interface RechargeOption {
  id: string;
  amount: number;
  bonus: number;
  label: string;
}

export const RECHARGE_OPTIONS: RechargeOption[] = [
  { id: 'r1', amount: 100, bonus: 0, label: '100元' },
  { id: 'r2', amount: 300, bonus: 30, label: '300元 送30' },
  { id: 'r3', amount: 500, bonus: 80, label: '500元 送80' },
  { id: 'r4', amount: 1000, bonus: 200, label: '1000元 送200' },
];

// ===== 预约 =====
export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';

export interface Booking {
  id: string;
  userId: string;
  coachId: string;
  coachName: string;
  coachAvatar: string;
  sport: SportType;
  date: string;
  startTime: string;
  endTime: string;
  zone: string;
  status: BookingStatus;
  venueFee: number;
  storeId: string;
  createdAt: string;
  cancelledAt?: string;
  completedAt?: string;
}

// ===== 课程 =====
export type CourseStatus = 'idle' | 'checked_in' | 'in_class' | 'ended' | 'reviewed';

export interface CourseSession {
  id: string;
  bookingId: string;
  coachId: string;
  studentId: string;
  sport: SportType;
  startedAt: string;
  endedAt?: string;
  durationMinutes?: number;
  pointsEarned?: number;
  status: CourseStatus;
}

// ===== 评价 =====
export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  coachId: string;
  courseSessionId: string;
  rating: number;
  content: string;
  images: string[];
  createdAt: string;
}

// ===== 动态 =====
export type MomentType = 'checkin' | 'levelup' | 'tips' | 'achievement' | 'daily';

export interface Moment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRank: MemberRank;
  content: string;
  images: string[];
  videoUrl?: string;
  type: MomentType;
  tags: string[];
  likes: number;
  commentCount: number;
  isLiked: boolean;
  location?: string;
  createdAt: string;
}

export interface MomentComment {
  id: string;
  momentId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
}

// ===== 搭子 =====
export type PartnerRequestStatus = 'open' | 'full' | 'expired' | 'completed';

export interface PartnerRequest {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRank: MemberRank;
  sport: SportType;
  date: string;
  startTime: string;
  endTime: string;
  maxPeople: number;
  currentPeople: number;
  description: string;
  status: PartnerRequestStatus;
  respondents: { userId: string; userName: string; userAvatar: string; confirmed: boolean }[];
  createdAt: string;
}

// ===== 门店 =====
export type StoreStatus = 'active' | 'suspended' | 'closed';

export interface Store {
  id: string;
  brandId: string;
  franchiseeId?: string;
  name: string;
  address: string;
  phone: string;
  status: StoreStatus;
  sports: SportType[];
  businessHours: string;
}

// ===== 场馆区域 =====
export interface VenueZone {
  id: string;
  name: string;
  sport: SportType;
  capacity: number;
  currentCount: number;
  pricePerHour: number;
  peakPricePerHour: number;
  status: 'free' | 'moderate' | 'busy';
  coaches: Pick<Coach, 'id' | 'name' | 'avatar' | 'badge' | 'rating'>[];
  position: { x: number; y: number; width: number; height: number };
}

// ===== 战力积分记录 =====
export type PointAction =
  | 'course_complete'
  | 'course_praised'
  | 'weekly_streak'
  | 'new_sport'
  | 'moment_liked'
  | 'partner_complete'
  | 'invite_user'
  | 'tech_certification'
  | 'cancel_booking'
  | 'no_show'
  | 'content_violation'
  | 'bad_review';

export interface PointRecord {
  id: string;
  userId: string;
  action: PointAction;
  points: number;
  description: string;
  createdAt: string;
}

// ===== 成就勋章 =====
export interface Achievement {
  id: string;
  name: string;
  icon: string;
  description: string;
  condition: string;
  unlocked: boolean;
  unlockedAt?: string;
}

// ===== 通知 =====
export type NotificationType = 'booking' | 'course' | 'payment' | 'system' | 'social';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}
