import { ensureGuestSession } from '../../utils/page.js';
import { rankNameFromPoints } from '../../utils/display.js';

Page({
  data: {
    session: null,
    rankLabel: '波波萌新',
  },
  onShow() {
    const session = ensureGuestSession();
    const rankLabel = rankNameFromPoints(session.profile && session.profile.battlePoints);
    this.setData({ session, rankLabel });
  },
});
