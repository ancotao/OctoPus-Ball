import { loadSession } from './utils/store.js';
import { membershipPlans, mockCoaches, mockMoments, mockPartners } from './utils/mock.js';

App({
  globalData: {
    session: null,
    mockCoaches,
    mockPartners,
    mockMoments,
    membershipPlans,
  },
  onLaunch() {
    this.globalData.session = loadSession();
  },
});
