import { applyCourseCompletion, ensureGuestSession } from '../../utils/page.js';

Page({
  data: {
    session: null,
  },
  onShow() {
    const session = ensureGuestSession();
    this.setData({ session });
  },
  completeCourse() {
    const session = this.data.session;
    const booking = (session.bookings || [])[0];
    if (!booking) {
      wx.showToast({ title: '暂无可结课预约', icon: 'none' });
      return;
    }
    const next = applyCourseCompletion(booking.id, 20);
    this.setData({ session: next });
    wx.showToast({ title: `结课成功，战力 ${next.profile.battlePoints}`, icon: 'none' });
  },
});
