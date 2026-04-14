function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createInitialSession({ nickName, phone }) {
  return {
    profile: {
      id: createId('user'),
      nickName,
      phone,
      avatar: '/assets/avatar-default.png',
      battlePoints: 0,
      badges: [],
    },
    membership: {
      type: '体验卡',
      trialHours: 2,
      active: true,
    },
    wallet: {
      balance: 0,
      totalTopUp: 0,
    },
    coachProfile: {
      status: 'not_applied',
      sports: [],
      certificates: [],
      introVideo: '',
      resume: '',
      pricePerHour: 0,
    },
    bookings: [],
    checkin: {
      activeBookingId: '',
      status: 'idle',
    },
    subCards: [
      {
        id: 'sub-001',
        holderName: '小章鱼',
        monthlyLimit: 500,
        monthlyUsed: 120,
        status: 'active',
      },
    ],
  };
}

/** 首次进入：游客模式，可浏览与会员相同的首页/教练等，副卡等数据为空 */
export function createGuestSession() {
  return {
    profile: {
      id: createId('user'),
      nickName: '游客',
      phone: '',
      avatar: '/assets/avatar-default.png',
      battlePoints: 0,
      badges: [],
    },
    membership: {
      type: '游客',
      trialHours: 0,
      active: true,
    },
    wallet: {
      balance: 0,
      totalTopUp: 0,
    },
    coachProfile: {
      status: 'not_applied',
      sports: [],
      certificates: [],
      introVideo: '',
      resume: '',
      pricePerHour: 0,
    },
    bookings: [],
    checkin: {
      activeBookingId: '',
      status: 'idle',
    },
    subCards: [],
  };
}

export function topUpWallet(session, { amount, bonus = 0 }) {
  const next = clone(session);
  next.wallet.balance += amount + bonus;
  next.wallet.totalTopUp += amount;
  return next;
}

export function activateMembership(session, { planType, price }) {
  const next = clone(session);
  next.wallet.balance -= price;
  next.membership = {
    type: planType,
    trialHours: 0,
    active: true,
  };
  return next;
}

export function submitCoachApplication(session, payload) {
  const next = clone(session);
  next.coachProfile = {
    ...next.coachProfile,
    ...payload,
    status: 'pending',
  };
  return next;
}

export function approveCoachApplication(session, { pricePerHour }) {
  const next = clone(session);
  next.coachProfile = {
    ...next.coachProfile,
    status: 'approved',
    pricePerHour,
  };
  return next;
}

export function createBooking(session, payload) {
  const next = clone(session);
  next.wallet.balance -= payload.venueFee;
  next.bookings.unshift({
    id: createId('booking'),
    status: 'confirmed',
    ...payload,
  });
  return next;
}

export function completeCourseCheckin(session, { bookingId, earnedPoints }) {
  const next = clone(session);
  next.bookings = next.bookings.map((booking) =>
    booking.id === bookingId ? { ...booking, status: 'completed' } : booking,
  );
  next.profile.battlePoints += earnedPoints;
  next.checkin = {
    activeBookingId: '',
    status: 'completed',
  };
  return next;
}
