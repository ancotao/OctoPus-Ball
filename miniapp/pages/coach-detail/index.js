import { mockCoaches } from '../../utils/mock.js';
import { applyBooking, ensureGuestSession } from '../../utils/page.js';

Page({
  data: {
    coach: null,
    selectedSlot: '',
  },
  onLoad(query) {
    ensureGuestSession();
    const coach = mockCoaches.find((item) => item.id === query.id) || mockCoaches[0];
    this.setData({
      coach,
      selectedSlot: coach.slots[0] || '',
    });
  },
  selectSlot(e) {
    this.setData({ selectedSlot: e.currentTarget.dataset.slot });
  },
  bookNow() {
    const { coach, selectedSlot } = this.data;
    if (!coach || !selectedSlot) return;
    const next = applyBooking({
      coachId: coach.id,
      coachName: coach.name,
      sport: coach.sports[0],
      date: '2026-04-20',
      startTime: selectedSlot,
      endTime: '20:00',
      venueFee: 120,
    });
    wx.showToast({
      title: `预约成功，余额 ¥${next.wallet.balance}`,
      icon: 'none',
    });
    wx.navigateTo({ url: '/pages/bookings/index' });
  },
});
