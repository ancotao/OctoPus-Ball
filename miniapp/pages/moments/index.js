import { mockMoments } from '../../utils/mock.js';
import { loadMomentsExtra, saveMomentsExtra } from '../../utils/local-feed.js';
import { ensureGuestSession, navigateTab, withTabs } from '../../utils/page.js';

const PLACEHOLDER =
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop&q=60';

function withAvatarChar(list) {
  return list.map((m) => ({
    ...m,
    avatarChar: (m.userName && m.userName.charAt(0)) || '?',
  }));
}

function mergedMoments() {
  const extra = loadMomentsExtra();
  return withAvatarChar([...extra, ...mockMoments]);
}

Page({
  data: {
    tabs: withTabs('moments'),
    list: mergedMoments(),
    postOpen: false,
    postContent: '',
  },

  onShow() {
    ensureGuestSession();
    this.setData({ tabs: withTabs('moments'), list: mergedMoments() });
  },

  handleTabTap(e) {
    navigateTab(e.currentTarget.dataset.url);
  },

  openPost() {
    this.setData({ postOpen: true, postContent: '' });
  },

  closePost() {
    this.setData({ postOpen: false });
  },

  noop() {},

  onPostInput(e) {
    this.setData({ postContent: e.detail.value });
  },

  submitPost() {
    const text = (this.data.postContent || '').trim();
    if (!text) {
      wx.showToast({ title: '写点什么再发吧', icon: 'none' });
      return;
    }
    const session = ensureGuestSession();
    const nick = (session.profile && session.profile.nickName) || '球友';
    const item = {
      id: `m-local-${Date.now()}`,
      userName: nick,
      userRank: '运动健将',
      content: text,
      tag: '#动态',
      likes: 0,
      type: 'image',
      coverImage: PLACEHOLDER,
    };
    const next = [item, ...loadMomentsExtra()];
    saveMomentsExtra(next);
    this.setData({ postOpen: false, postContent: '', list: mergedMoments() });
    wx.showToast({ title: '发布成功', icon: 'success' });
  },
});
