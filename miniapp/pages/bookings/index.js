import { ensureGuestSession } from '../../utils/page.js';

const STATUS_LABEL = {
  confirmed: '已确认',
  pending: '待确认',
  completed: '已完成',
  cancelled: '已取消',
};

Page({
  data: {
    bookings: [],
  },
  onShow() {
    const session = ensureGuestSession();
    const raw = session.bookings || [];
    const bookings = raw.map((b) => ({
      ...b,
      statusLabel: STATUS_LABEL[b.status] || b.status,
    }));
    this.setData({ bookings });
  },
});
