import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PageId, Coach } from './types';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { mockCoaches, mockMoments, mockPartners } from './data';
import { useApp } from './store/app-context';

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

export default function App() {
  const { state, dispatch } = useApp();
  const { activeTab, selectedCoach, user } = state;

  const navigateTo = (page: PageId) => {
    dispatch({ type: 'NAVIGATE_TO', page });
  };

  const goBack = () => {
    dispatch({ type: 'GO_BACK' });
  };

  const handleCoachSelect = (coach: Coach) => {
    dispatch({ type: 'SELECT_COACH', coach });
    dispatch({ type: 'NAVIGATE_TO', page: 'coach-profile' });
  };

  const getTitle = () => {
    switch (activeTab) {
      case 'home':
        return '章鱼波波';
      case 'coach':
        return '精英教练';
      case 'partner':
        return '搭子广场';
      case 'moments':
        return '运动圈';
      case 'member':
        return '会员中心';
      case 'venue-map':
        return '场馆地图';
      case 'coach-profile':
        return '教练详情';
      case 'honor-wall':
        return '个人荣誉墙';
      case 'checkin':
        return user.isCoach ? '教练工作台' : '扫码核销';
      case 'poster':
        return '生成海报';
      default:
        return '章鱼波波';
    }
  };

  const isMainTab = ['home', 'coach', 'partner', 'moments', 'member'].includes(
    activeTab,
  );

  useEffect(() => {
    const mainElement = document.querySelector('main');
    if (mainElement) mainElement.scrollTo(0, 0);
  }, [activeTab]);

  return (
    <div className="h-screen w-screen bg-surface flex flex-col overflow-hidden">
      <Header title={getTitle()} showBack={!isMainTab} onBack={goBack} />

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
            {activeTab === 'coach' && (
              <CoachPage coaches={mockCoaches} onSelect={handleCoachSelect} />
            )}
            {activeTab === 'partner' && <PartnerPage partners={mockPartners} />}
            {activeTab === 'moments' && (
              <MomentsPage moments={mockMoments} onNavigate={navigateTo} />
            )}
            {activeTab === 'member' && (
              <MemberPage user={user} onNavigate={navigateTo} />
            )}

            {activeTab === 'venue-map' && (
              <VenueMap
                coaches={mockCoaches}
                onSelectCoach={handleCoachSelect}
                onBack={goBack}
              />
            )}

            {activeTab === 'coach-profile' && selectedCoach && (
              <CoachProfile coach={selectedCoach} onBack={goBack} />
            )}

            {activeTab === 'honor-wall' && <HonorWall onBack={goBack} />}

            {activeTab === 'checkin' && (
              <CheckinPage isCoach={user.isCoach} onClose={goBack} />
            )}

            {activeTab === 'poster' && <PosterPage onBack={goBack} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav
        activeTab={activeTab}
        setActiveTab={(tab) => dispatch({ type: 'SET_TAB', tab })}
      />
    </div>
  );
}
