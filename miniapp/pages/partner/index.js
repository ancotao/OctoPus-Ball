import { mockPartners } from '../../utils/mock.js';
import {
  loadPartnersExtra,
  savePartnersExtra,
  markPartnerJoined,
  loadPartnerJoinedMap,
} from '../../utils/local-feed.js';
import { ensureGuestSession, navigateTab, withTabs } from '../../utils/page.js';

const SPORTS = ['全部', '网球', '羽毛球', '篮球', '足球'];

const PEOPLE_LABELS = Array.from({ length: 29 }, (_, i) => `${i + 2}人`);

function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function filterPartners(list, sport) {
  if (!sport || sport === '全部') return list;
  return list.filter((p) => p.sport === sport);
}

function mergeList(activeSport) {
  const extra = loadPartnersExtra();
  const merged = [...extra, ...mockPartners];
  return filterPartners(merged, activeSport);
}

Page({
  data: {
    tabs: withTabs('partner'),
    sports: SPORTS,
    activeSport: '全部',
    list: mergeList('全部'),
    joinedMap: loadPartnerJoinedMap(),
    publishOpen: false,
    sportOptions: ['网球', '羽毛球', '篮球', '高尔夫'],
    sportIdx: 0,
    publishDesc: '',
    publishDate: todayISO(),
    publishStart: '19:00',
    publishEnd: '21:00',
    peopleLabels: PEOPLE_LABELS,
    peopleIdx: 2,
  },

  onShow() {
    ensureGuestSession();
    this.refreshList();
    this.setData({ tabs: withTabs('partner') });
  },

  refreshList() {
    const { activeSport } = this.data;
    this.setData({
      list: mergeList(activeSport),
      joinedMap: loadPartnerJoinedMap(),
    });
  },

  selectSport(e) {
    const sport = e.currentTarget.dataset.sport;
    this.setData({ activeSport: sport, list: mergeList(sport) });
  },

  handleTabTap(e) {
    navigateTab(e.currentTarget.dataset.url);
  },

  publish() {
    this.setData({
      publishOpen: true,
      publishDesc: '',
      sportIdx: 0,
      publishDate: todayISO(),
      publishStart: '19:00',
      publishEnd: '21:00',
      peopleIdx: 2,
    });
  },

  closePublish() {
    this.setData({ publishOpen: false });
  },

  noop() {},

  onSportPick(e) {
    this.setData({ sportIdx: Number(e.detail.value) });
  },

  onDescInput(e) {
    this.setData({ publishDesc: e.detail.value });
  },

  onDatePick(e) {
    this.setData({ publishDate: e.detail.value });
  },

  onStartPick(e) {
    this.setData({ publishStart: e.detail.value });
  },

  onEndPick(e) {
    this.setData({ publishEnd: e.detail.value });
  },

  onPeoplePick(e) {
    this.setData({ peopleIdx: Number(e.detail.value) });
  },

  submitPublish() {
    const {
      publishDate,
      publishStart,
      publishEnd,
      peopleIdx,
      sportOptions,
      sportIdx,
      publishDesc,
    } = this.data;
    if (!publishDate) {
      wx.showToast({ title: '请选择活动日期', icon: 'none' });
      return;
    }
    if (!publishStart || !publishEnd) {
      wx.showToast({ title: '请选择开始与结束时间', icon: 'none' });
      return;
    }
    if (publishStart >= publishEnd) {
      wx.showToast({ title: '结束时间须晚于开始', icon: 'none' });
      return;
    }
    const maxPeople = peopleIdx + 2;
    if (maxPeople < 2) {
      wx.showToast({ title: '组队至少2人', icon: 'none' });
      return;
    }
    const sport = sportOptions[sportIdx];
    const descRaw = (publishDesc || '').trim();
    const description = descRaw || `【${sport}】组队约球`;
    const item = {
      id: `p-local-${Date.now()}`,
      userName: '我',
      userRank: '运动健将',
      rankBadge: 'Player',
      levelLabel: '活力玩家',
      sport,
      date: publishDate,
      startTime: publishStart,
      endTime: publishEnd,
      currentPeople: 1,
      maxPeople,
      timeAgo: '刚刚',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80',
      description,
      accent: 'default',
    };
    const next = [item, ...loadPartnersExtra()];
    savePartnersExtra(next);
    this.setData({ publishOpen: false, publishDesc: '' });
    this.refreshList();
    wx.showToast({ title: '发布成功', icon: 'success' });
  },

  joinPartner(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    markPartnerJoined(id);
    this.refreshList();
    wx.showToast({ title: '已加入组队', icon: 'success' });
  },

  sharePartner(e) {
    const id = e.currentTarget.dataset.id;
    const item = (this.data.list || []).find((x) => x.id === id);
    if (!item) return;
    const text = `【章鱼波波｜组队】${item.sport}\n时间：${item.date} ${item.startTime}–${item.endTime}\n人数：${item.currentPeople}/${item.maxPeople}（含发起人）\n${item.description}\n无需私聊，到场集合即可。`;
    wx.setClipboardData({
      data: text,
      success: () => {
        wx.showToast({ title: '已复制分享文案', icon: 'none' });
      },
    });
  },
});
