import {
  activateMembership,
  approveCoachApplication,
  completeCourseCheckin,
  createBooking,
  submitCoachApplication,
  topUpWallet,
} from './flow.js';
import { createAndSaveGuestSession, loadSession, saveSession } from './store.js';

export const tabs = [
  { key: 'home', label: '首页', url: '/pages/home/index' },
  { key: 'coach', label: '教练', url: '/pages/coach/index' },
  { key: 'partner', label: '搭子', url: '/pages/partner/index' },
  { key: 'moments', label: '动态', url: '/pages/moments/index' },
  { key: 'profile', label: '会员', url: '/pages/profile/index' },
];

export function ensureSession() {
  const app = getApp();
  if (!app.globalData.session) {
    app.globalData.session = loadSession();
  }
  return app.globalData.session;
}

/** 无本地会话时自动创建游客会话，首屏为首页，浏览范围与会员一致，引导后续注册 */
export function ensureGuestSession() {
  let session = ensureSession();
  if (!session) {
    session = createAndSaveGuestSession();
  }
  return session;
}

export function setSession(session) {
  const app = getApp();
  app.globalData.session = saveSession(session);
  return app.globalData.session;
}

export function withTabs(activeKey) {
  return tabs.map((tab) => ({
    ...tab,
    active: tab.key === activeKey,
  }));
}

export function navigateTab(url) {
  wx.reLaunch({ url });
}

export function applyTopUpAndMembership({ amount, bonus, planType, price }) {
  const session = ensureGuestSession();
  const funded = topUpWallet(session, { amount, bonus });
  const next = activateMembership(funded, { planType, price });
  return setSession(next);
}

export function applyCoachApplication(payload) {
  const session = ensureGuestSession();
  const pending = submitCoachApplication(session, payload);
  return setSession(pending);
}

export function applyCoachApproval(pricePerHour) {
  const session = ensureGuestSession();
  const approved = approveCoachApplication(session, { pricePerHour });
  return setSession(approved);
}

export function applyBooking(payload) {
  const session = ensureGuestSession();
  const next = createBooking(session, payload);
  return setSession(next);
}

export function applyCourseCompletion(bookingId, earnedPoints = 20) {
  const session = ensureGuestSession();
  const next = completeCourseCheckin(session, { bookingId, earnedPoints });
  return setSession(next);
}
