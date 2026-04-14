import { membershipPlans } from '../../utils/mock.js';
import { applyTopUpAndMembership, ensureGuestSession } from '../../utils/page.js';

Page({
  data: {
    plans: membershipPlans,
  },
  onShow() {
    ensureGuestSession();
  },
  choosePlan(e) {
    const plan = this.data.plans.find((item) => item.id === e.currentTarget.dataset.id);
    if (!plan) return;
    const topUpAmount = plan.price === 0 ? 0 : plan.price;
    const next = applyTopUpAndMembership({
      amount: topUpAmount,
      bonus: 0,
      planType: plan.title,
      price: plan.price,
    });
    wx.showToast({
      title: `${plan.title}已开通，余额 ¥${next.wallet.balance}`,
      icon: 'none',
    });
    wx.navigateBack();
  },
});
