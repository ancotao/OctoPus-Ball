import { ensureGuestSession, navigateTab, withTabs } from '../../utils/page.js';
import { rankNameFromPoints } from '../../utils/display.js';

const ANNOUNCEMENTS = [
  'Glory Octo: 张教练晋升高级私教！',
  'King Octo: 王大明打破单日最高积分！',
  'Glory Octo: 周末网球赛开始报名',
];

const TOTAL_IN_VENUE = 120;

Page({
  data: {
    session: null,
    tabs: withTabs('home'),
    announcements: ANNOUNCEMENTS,
    totalInVenue: TOTAL_IN_VENUE,
    rankDisplay: '波波萌新',
    kcalDisplay: '842',
    showRegisterStrip: false,
    nextBooking: null,
    floatLine: '',
  },

  onShow() {
    const session = ensureGuestSession();
    const rankDisplay = rankNameFromPoints(session.profile && session.profile.battlePoints);
    const showRegisterStrip =
      session.membership.type === '游客' || session.membership.type === '体验卡';
    const bookings = (session.bookings || []).filter((b) => b.status === 'confirmed' || b.status === 'pending');
    const nextBooking = bookings[0] || null;
    let floatLine = '';
    if (nextBooking) {
      const sp = nextBooking.sport || '训练';
      const cn = nextBooking.coachName || '教练';
      floatLine = `${sp} · ${cn}`;
    }
    this.setData({
      session,
      tabs: withTabs('home'),
      rankDisplay,
      showRegisterStrip,
      nextBooking,
      floatLine,
      totalInVenue: TOTAL_IN_VENUE,
    });
  },

  handleTabTap(e) {
    navigateTab(e.currentTarget.dataset.url);
  },

  goToCoach() {
    wx.navigateTo({ url: '/pages/coach/index' });
  },

  openLink(e) {
    wx.navigateTo({ url: e.currentTarget.dataset.url });
  },

  goBookings() {
    wx.navigateTo({ url: '/pages/bookings/index' });
  },

  goHonorWall() {
    wx.navigateTo({ url: '/pages/honor-wall/index' });
  },
});
