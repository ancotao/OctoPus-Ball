import { mockCoaches } from '../../utils/mock.js';
import { ensureGuestSession, navigateTab, withTabs } from '../../utils/page.js';

const SPORTS = ['全部', '网球', '羽毛球', '篮球', '高尔夫', '壁球'];

function filterCoaches(list, sport) {
  if (!sport || sport === '全部') return list;
  return list.filter((c) => Array.isArray(c.sports) && c.sports.includes(sport));
}

Page({
  data: {
    tabs: withTabs('coach'),
    sports: SPORTS,
    activeSport: '全部',
    list: filterCoaches(mockCoaches, '全部'),
  },
  onShow() {
    ensureGuestSession();
    this.applyFilter();
    this.setData({ tabs: withTabs('coach') });
  },
  selectSport(e) {
    const sport = e.currentTarget.dataset.sport;
    this.setData({ activeSport: sport });
    this.applyFilter();
  },
  applyFilter() {
    const list = filterCoaches(mockCoaches, this.data.activeSport);
    this.setData({ list });
  },
  handleTabTap(e) {
    navigateTab(e.currentTarget.dataset.url);
  },
  openCoach(e) {
    wx.navigateTo({ url: `/pages/coach-detail/index?id=${e.currentTarget.dataset.id}` });
  },
});
