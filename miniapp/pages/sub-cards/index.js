import { ensureGuestSession } from '../../utils/page.js';

function withUsagePercent(cards) {
  return (cards || []).map((c) => {
    const limit = Number(c.monthlyLimit) || 0;
    const used = Number(c.monthlyUsed) || 0;
    const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
    return { ...c, usagePercent: pct };
  });
}

Page({
  data: {
    subCards: [],
  },
  onShow() {
    const session = ensureGuestSession();
    this.setData({ subCards: withUsagePercent(session.subCards || []) });
  },
});
