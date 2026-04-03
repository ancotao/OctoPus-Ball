import { 
  Home, 
  Users, 
  Handshake, 
  Zap, 
  User, 
  Bell, 
  ChevronRight, 
  Star, 
  Calendar, 
  MapPin, 
  Play, 
  Verified, 
  Trophy, 
  Flame, 
  Timer,
  QrCode,
  X,
  ArrowRight,
  MessageCircle,
  Share2,
  PlusCircle,
  Search,
  LayoutDashboard,
  Award,
  Bolt,
  CheckCircle2,
  Map as MapIcon,
  Video,
  Download,
  Smartphone
} from 'lucide-react';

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
  | 'poster';

export interface Coach {
  id: string;
  name: string;
  title: string;
  rating: number;
  reviewsCount: number;
  tags: string[];
  price: number;
  experience: string;
  satisfaction: string;
  bio: string;
  avatar: string;
  badge: 'silver' | 'gold' | 'diamond' | 'master' | 'king';
  certificates: string[];
  videoUrl?: string;
}

export interface Moment {
  id: string;
  user: string;
  avatar: string;
  content: string;
  image?: string;
  likes: number;
  location?: string;
  type: 'checkin' | 'levelup' | 'tips' | 'stats';
  level?: string;
}

export interface PartnerRequest {
  id: string;
  user: string;
  avatar: string;
  level: string;
  rank: string;
  time: string;
  content: string;
  sport: string;
  responses?: number;
}

export interface UserProfile {
  name: string;
  avatar: string;
  status: '计时' | '月卡' | '年卡';
  balance: number;
  learningHours: number;
  totalHours: number;
  rank: string;
  isCoach: boolean;
}
