import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PageId, Coach, Moment, PartnerRequest, UserProfile } from './types';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';

// Import Pages
import { Home } from './pages/Home';
import { CoachPage } from './pages/Coach';
import { PartnerPage } from './pages/Partner';
import { MomentsPage } from './pages/Moments';
import { MemberPage } from './pages/Member';
import { VenueMap } from './pages/VenueMap';
import { CoachProfile } from './pages/CoachProfile';
import { HonorWall } from './pages/HonorWall';
import { CheckinPage } from './pages/Checkin';
import { PosterPage } from './pages/Poster';

// --- Comprehensive Mock Data ---
const COACHES: Coach[] = [
  {
    id: '1',
    name: '张宇诚 (Alex)',
    title: '网球专业教学 · 国家二级运动员',
    rating: 4.9,
    reviewsCount: 120,
    tags: ['ITF L1 认证', '青少年特教', '体能修复'],
    price: 320,
    experience: '8年+',
    satisfaction: '99%',
    bio: '前省队成员，专注于业余选手及青少年进阶培训。擅长正手暴力抽球与现代步法教学。',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
    badge: 'king',
    certificates: ['国家二级运动员', 'ITF教练认证'],
    videoUrl: '#'
  },
  {
    id: '2',
    name: '陈强 (Coach Qiang)',
    title: '篮球精英教练 · 前职业球员',
    rating: 4.8,
    reviewsCount: 85,
    tags: ['投篮姿势修正', '实战防守', '战术分析'],
    price: 450,
    experience: '10年+',
    satisfaction: '98%',
    bio: '资深篮球教练，擅长青少年基本功训练及职业球员进阶指导。',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    badge: 'master',
    certificates: ['职业篮球教练证'],
    videoUrl: '#'
  },
  {
    id: '3',
    name: '林悦 (Coach Joy)',
    title: '羽毛球高级教练',
    rating: 5.0,
    reviewsCount: 210,
    tags: ['步法专项', '双打配合', '零基础入门'],
    price: 280,
    experience: '6年+',
    satisfaction: '100%',
    bio: '温柔细致的教学风格，深受女性及儿童学员喜爱。',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
    badge: 'diamond',
    certificates: ['羽协认证教练'],
    videoUrl: '#'
  }
];

const MOMENTS: Moment[] = [
  {
    id: '1',
    user: 'Tennis_Lover',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop',
    content: '今天在章鱼波波网球场完成了 2 小时的特训，感觉正手力量提升了不少！🎾 #网球日常 #运动打卡',
    image: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=600&h=800&fit=crop',
    likes: 156,
    location: '网球 A 区',
    type: 'checkin'
  },
  {
    id: '2',
    user: '阿强不熬夜',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    content: '终于晋级黄金段位了！感谢张教练的指导。💪',
    likes: 342,
    type: 'levelup',
    level: '黄金八爪鱼'
  }
];

const PARTNERS: PartnerRequest[] = [
  {
    id: '1',
    user: '林深见鹿',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop',
    level: '运动健将',
    rank: '黄金等级',
    time: '10分钟前',
    content: '坐标网球中心，想找个搭子一起练练底线对拉，主要想练练正手。',
    sport: '网球'
  },
  {
    id: '2',
    user: '阿宁',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
    level: '波波萌新',
    rank: '青铜等级',
    time: '1小时前',
    content: '篮球 3v3 缺一人，有兴趣的兄弟滴滴！🏀',
    sport: '篮球'
  }
];

const USER: UserProfile = {
  name: '李波波',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop',
  status: '年卡',
  balance: 2480,
  learningHours: 128,
  totalHours: 342,
  rank: '黄金八爪鱼',
  isCoach: true
};

export default function App() {
  const [activeTab, setActiveTab] = useState<PageId>('home');
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [history, setHistory] = useState<PageId[]>(['home']);

  const navigateTo = (page: PageId) => {
    setHistory(prev => [...prev, page]);
    setActiveTab(page);
  };

  const goBack = () => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop();
      const prevPage = newHistory[newHistory.length - 1];
      setHistory(newHistory);
      setActiveTab(prevPage);
      if (prevPage !== 'coach-profile') setSelectedCoach(null);
    }
  };

  const handleCoachSelect = (coach: Coach) => {
    setSelectedCoach(coach);
    navigateTo('coach-profile');
  };

  const getTitle = () => {
    switch (activeTab) {
      case 'home': return '章鱼波波';
      case 'coach': return '精英教练';
      case 'partner': return '搭子广场';
      case 'moments': return '运动圈';
      case 'member': return '会员中心';
      case 'venue-map': return '场馆地图';
      case 'coach-profile': return '教练详情';
      case 'honor-wall': return '个人荣誉墙';
      case 'checkin': return USER.isCoach ? '教练工作台' : '扫码核销';
      case 'poster': return '生成海报';
      default: return '章鱼波波';
    }
  };

  const isMainTab = ['home', 'coach', 'partner', 'moments', 'member'].includes(activeTab);

  useEffect(() => {
    const mainElement = document.querySelector('main');
    if (mainElement) mainElement.scrollTo(0, 0);
  }, [activeTab]);

  return (
    <div className="h-screen w-screen bg-surface flex flex-col overflow-hidden">
      <Header 
        title={getTitle()} 
        showBack={!isMainTab} 
        onBack={goBack} 
      />
      
      <main className="flex-1 overflow-y-auto no-scrollbar pt-28 px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {activeTab === 'home' && <Home onNavigate={navigateTo} />}
            {activeTab === 'coach' && <CoachPage coaches={COACHES} onSelect={handleCoachSelect} />}
            {activeTab === 'partner' && <PartnerPage partners={PARTNERS} />}
            {activeTab === 'moments' && <MomentsPage moments={MOMENTS} onNavigate={navigateTo} />}
            {activeTab === 'member' && <MemberPage user={USER} onNavigate={navigateTo} />}
            
            {activeTab === 'venue-map' && (
              <VenueMap 
                coaches={COACHES} 
                onSelectCoach={handleCoachSelect} 
                onBack={goBack} 
              />
            )}
            
            {activeTab === 'coach-profile' && selectedCoach && (
              <CoachProfile coach={selectedCoach} onBack={goBack} />
            )}
            
            {activeTab === 'honor-wall' && <HonorWall onBack={goBack} />}
            
            {activeTab === 'checkin' && (
              <CheckinPage isCoach={USER.isCoach} onClose={goBack} />
            )}
            
            {activeTab === 'poster' && <PosterPage onBack={goBack} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={(tab) => {
        setHistory([tab]);
        setActiveTab(tab);
        setSelectedCoach(null);
      }} />
    </div>
  );
}
