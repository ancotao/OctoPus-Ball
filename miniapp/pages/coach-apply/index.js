import { applyCoachApplication, applyCoachApproval, ensureGuestSession } from '../../utils/page.js';

Page({
  data: {
    sports: '羽毛球',
    resume: '前省队运动员，擅长专项训练',
    certificates: '国家一级运动员,羽协高级教练',
    introVideo: 'coach-intro.mp4',
    autoApprove: true,
  },
  onShow() {
    ensureGuestSession();
  },
  onSportsInput(e) {
    this.setData({ sports: e.detail.value });
  },
  onResumeInput(e) {
    this.setData({ resume: e.detail.value });
  },
  onCertificatesInput(e) {
    this.setData({ certificates: e.detail.value });
  },
  submitApplication() {
    const pending = applyCoachApplication({
      sports: this.data.sports.split(/[，,]/).filter(Boolean),
      resume: this.data.resume,
      certificates: this.data.certificates.split(/[，,]/).filter(Boolean),
      introVideo: this.data.introVideo,
    });
    if (this.data.autoApprove) {
      const approved = applyCoachApproval(320);
      wx.showToast({
        title: `已通过审核，课单价 ¥${approved.coachProfile.pricePerHour}`,
        icon: 'none',
      });
    } else {
      wx.showToast({ title: `申请已提交：${pending.coachProfile.status}`, icon: 'none' });
    }
    wx.navigateBack();
  },
});
