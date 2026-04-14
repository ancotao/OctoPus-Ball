import { createAndSaveSession } from '../../utils/store.js';
import { ensureGuestSession } from '../../utils/page.js';

Page({
  data: {
    nickName: 'Octo 用户',
    phone: '13800000000',
  },
  onNicknameInput(e) {
    this.setData({ nickName: e.detail.value });
  },
  onPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },
  goHome() {
    ensureGuestSession();
    wx.reLaunch({ url: '/pages/home/index' });
  },
  handleStart(e) {
    const mode = e.currentTarget.dataset.mode;
    const session = createAndSaveSession({
      nickName: this.data.nickName || 'Octo 用户',
      phone: this.data.phone || '13800000000',
    });
    const titleMap = {
      trial: '已领取体验卡',
      member: '欢迎开通正式会员',
      coach: '开始填写教练入驻资料',
    };
    wx.showToast({ title: titleMap[mode], icon: 'none' });

    if (mode === 'member') {
      wx.redirectTo({ url: '/pages/recharge/index?from=onboarding' });
      return;
    }
    if (mode === 'coach') {
      wx.redirectTo({ url: '/pages/coach-apply/index?from=onboarding' });
      return;
    }
    wx.reLaunch({ url: '/pages/home/index' });
  },
});
