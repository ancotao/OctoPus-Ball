import { describe, expect, it } from 'vitest';
import {
  createInitialSession,
  createGuestSession,
  topUpWallet,
  activateMembership,
  submitCoachApplication,
  approveCoachApplication,
  createBooking,
  completeCourseCheckin,
} from '../utils/flow.js';

describe('miniapp core flow state', () => {
  it('creates a guest session with empty subCards for browsing', () => {
    const session = createGuestSession();
    expect(session.membership.type).toBe('游客');
    expect(session.profile.nickName).toBe('游客');
    expect(session.subCards).toEqual([]);
  });

  it('creates a trial user session for new registrations', () => {
    const session = createInitialSession({
      nickName: 'Octo 新用户',
      phone: '13800000000',
    });

    expect(session.membership.type).toBe('体验卡');
    expect(session.membership.trialHours).toBe(2);
    expect(session.wallet.balance).toBe(0);
    expect(session.coachProfile.status).toBe('not_applied');
  });

  it('tops up wallet and activates a paid membership', () => {
    const session = createInitialSession({
      nickName: 'Octo 新用户',
      phone: '13800000000',
    });

    const funded = topUpWallet(session, { amount: 300, bonus: 30 });
    const member = activateMembership(funded, { planType: '月卡会员', price: 199 });

    expect(funded.wallet.balance).toBe(330);
    expect(member.membership.type).toBe('月卡会员');
    expect(member.wallet.balance).toBe(131);
  });

  it('submits and approves a coach application', () => {
    const session = createInitialSession({
      nickName: 'Octo 教练',
      phone: '13900000000',
    });

    const pending = submitCoachApplication(session, {
      sports: ['羽毛球'],
      resume: '前省队运动员',
      certificates: ['国家一级运动员'],
      introVideo: 'mock-video.mp4',
    });
    const approved = approveCoachApplication(pending, {
      pricePerHour: 320,
    });

    expect(pending.coachProfile.status).toBe('pending');
    expect(approved.coachProfile.status).toBe('approved');
    expect(approved.coachProfile.pricePerHour).toBe(320);
  });

  it('creates booking orders and awards points after course completion', () => {
    const session = activateMembership(
      topUpWallet(
        createInitialSession({
          nickName: '预约用户',
          phone: '13700000000',
        }),
        { amount: 500, bonus: 0 },
      ),
      { planType: '计时会员', price: 0 },
    );

    const withBooking = createBooking(session, {
      coachId: 'coach-001',
      coachName: '陈志豪',
      sport: '网球',
      date: '2026-04-20',
      startTime: '19:00',
      endTime: '20:00',
      venueFee: 120,
    });
    const afterCourse = completeCourseCheckin(withBooking, {
      bookingId: withBooking.bookings[0].id,
      earnedPoints: 20,
    });

    expect(withBooking.wallet.balance).toBe(380);
    expect(withBooking.bookings).toHaveLength(1);
    expect(afterCourse.profile.battlePoints).toBe(20);
    expect(afterCourse.bookings[0].status).toBe('completed');
  });
});
