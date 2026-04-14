import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, useNavigate, useParams } from 'react-router-dom';
import { mockCoaches, mockPartners } from '../data';
import type { Moment } from '../types';
import { getMoments, publishMoment } from '../services/moment-service';
import { EmptyState } from '../components/EmptyState';
import { MemberShell } from '../layouts/MemberShell';
import { BookingHistoryPage } from '../pages/BookingHistory';
import { CoachPage } from '../pages/Coach';
import { CoachProfile } from '../pages/CoachProfile';
import { CheckinPage } from '../pages/Checkin';
import { Home } from '../pages/Home';
import { HonorWall } from '../pages/HonorWall';
import { MemberPage } from '../pages/Member';
import { MomentsPage } from '../pages/Moments';
import { PartnerPage } from '../pages/Partner';
import { PosterPage } from '../pages/Poster';
import { RechargePage } from '../pages/Recharge';
import { SubCardManagePage } from '../pages/SubCardManage';
import { VenueMap } from '../pages/VenueMap';
import { CoachApplyPage } from '../pages/CoachApply';
import { useApp } from '../store/app-context';
import { Search } from 'lucide-react';

function CoachProfileRoute() {
  const { coachId } = useParams<{ coachId: string }>();
  const [coach] = [coachId ? mockCoaches.find((item) => item.id === coachId) : undefined];

  if (!coach) {
    return <EmptyState icon={Search} title="未找到该教练" hint="请返回教练列表重新选择" />;
  }

  return <CoachProfile coach={coach} />;
}

function MemberHomeRoute() {
  const navigate = useNavigate();
  return (
    <Home
      onNavigate={(page) => {
        const map: Record<string, string> = {
          coach: '/coach',
          'venue-map': '/venue-map',
          'honor-wall': '/honor-wall',
          'booking-history': '/bookings',
          checkin: '/checkin',
          recharge: '/recharge',
          'coach-apply': '/coach-apply',
        };
        navigate(map[page] ?? '/');
      }}
      onSelectCoach={(coachId) => navigate(`/coach/${coachId}`)}
    />
  );
}

function CoachRoute() {
  const navigate = useNavigate();
  return <CoachPage onSelect={(coach) => navigate(`/coach/${coach.id}`)} />;
}

function MomentsRoute() {
  const navigate = useNavigate();
  const [moments, setMoments] = useState<Moment[]>([]);

  const refreshMoments = useCallback(() => {
    void getMoments().then(setMoments);
  }, []);

  useEffect(() => {
    refreshMoments();
  }, [refreshMoments]);

  return (
    <MomentsPage
      moments={moments}
      onNavigate={(page) => {
        if (page === 'poster') navigate('/poster');
      }}
      onPublish={async (payload) => {
        await publishMoment(payload);
        refreshMoments();
      }}
    />
  );
}

function MemberProfileRoute() {
  const navigate = useNavigate();
  const { state } = useApp();

  return (
    <MemberPage
      user={state.user}
      onNavigate={(page) => {
        const map: Record<string, string> = {
          recharge: '/recharge',
          checkin: '/checkin',
          admin: '/admin',
          'honor-wall': '/honor-wall',
          'booking-history': '/bookings',
          'sub-card': '/sub-cards',
          'coach-apply': '/coach-apply',
        };
        navigate(map[page] ?? '/member');
      }}
    />
  );
}

function VenueMapRoute() {
  const navigate = useNavigate();
  return (
    <VenueMap
      coaches={mockCoaches}
      onSelectCoach={(coach) => navigate(`/coach/${coach.id}`)}
    />
  );
}

function HonorWallRoute() {
  return <HonorWall />;
}

function CheckinRoute() {
  const navigate = useNavigate();
  const { state } = useApp();
  return <CheckinPage isCoach={state.user.isCoach} onClose={() => navigate(-1)} />;
}

function PosterRoute() {
  return <PosterPage />;
}

function RechargeRoute() {
  const navigate = useNavigate();
  return <RechargePage onBack={() => navigate(-1)} />;
}

export function MemberRoutes() {
  return (
    <Route element={<MemberShell />}>
      <Route path="/" element={<MemberHomeRoute />} />
      <Route path="/coach" element={<CoachRoute />} />
      <Route path="/coach/:coachId" element={<CoachProfileRoute />} />
      <Route path="/partner" element={<PartnerPage partners={mockPartners} />} />
      <Route path="/moments" element={<MomentsRoute />} />
      <Route path="/member" element={<MemberProfileRoute />} />
      <Route path="/venue-map" element={<VenueMapRoute />} />
      <Route path="/honor-wall" element={<HonorWallRoute />} />
      <Route path="/checkin" element={<CheckinRoute />} />
      <Route path="/poster" element={<PosterRoute />} />
      <Route path="/recharge" element={<RechargeRoute />} />
      <Route path="/sub-cards" element={<SubCardManagePage />} />
      <Route path="/bookings" element={<BookingHistoryPage />} />
      <Route path="/coach-apply" element={<CoachApplyPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  );
}
