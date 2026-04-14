import { ensureGuestSession, navigateTab, withTabs } from '../../utils/page.js';
import { coachStatusLabel, rankNameFromPoints } from '../../utils/display.js';

Page({
  data: {
    session: null,
    tabs: withTabs('profile'),
    rankLabel: '波波萌新',
    coachLabel: '未申请',
    isGuest: false,
    showQr: false,
    memberCode: '',
  },
  onShow() {
    const session = ensureGuestSession();
    const rankLabel = rankNameFromPoints(session.profile && session.profile.battlePoints);
    const coachLabel = coachStatusLabel(session.coachProfile && session.coachProfile.status);
    const isGuest = session.membership.type === '游客';
    const pid = (session.profile && session.profile.id) || 'guest';
    const memberCode = `OPB-${String(pid).slice(-8).toUpperCase()}`;
    this.setData({
      session,
      rankLabel,
      coachLabel,
      isGuest,
      memberCode,
      tabs: withTabs('profile'),
    });
  },
  handleTabTap(e) {
    navigateTab(e.currentTarget.dataset.url);
  },
  goRecharge() {
    wx.navigateTo({ url: '/pages/recharge/index' });
  },
  goCoachApply() {
    wx.navigateTo({ url: '/pages/coach-apply/index' });
  },
  goBookings() {
    wx.navigateTo({ url: '/pages/bookings/index' });
  },
  goHonorWall() {
    wx.navigateTo({ url: '/pages/honor-wall/index' });
  },
  goSubCards() {
    wx.navigateTo({ url: '/pages/sub-cards/index' });
  },
  showMemberQr() {
    this.setData({ showQr: true });
  },

  closeQr() {
    this.setData({ showQr: false });
  },

  noop() {},
});
