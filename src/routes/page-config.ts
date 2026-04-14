import type { PageId } from '../types';

export type ShellKind = 'member' | 'admin';
export type MemberPageKind = 'main-tab' | 'sub-page';

export interface RouteMeta {
  pageId: PageId;
  path: string;
  title: string;
  shell: ShellKind;
  memberKind?: MemberPageKind;
  showsBottomNav?: boolean;
  showsHeaderBack?: boolean;
}

export const MAIN_TAB_PAGE_IDS = ['home', 'coach', 'partner', 'moments', 'member'] as const;

export const routeMetaList: RouteMeta[] = [
  {
    pageId: 'home',
    path: '/',
    title: 'OctoPus Ball',
    shell: 'member',
    memberKind: 'main-tab',
    showsBottomNav: true,
    showsHeaderBack: false,
  },
  {
    pageId: 'coach',
    path: '/coach',
    title: '精英教练',
    shell: 'member',
    memberKind: 'main-tab',
    showsBottomNav: true,
    showsHeaderBack: false,
  },
  {
    pageId: 'partner',
    path: '/partner',
    title: '搭子广场',
    shell: 'member',
    memberKind: 'main-tab',
    showsBottomNav: true,
    showsHeaderBack: false,
  },
  {
    pageId: 'moments',
    path: '/moments',
    title: '运动圈',
    shell: 'member',
    memberKind: 'main-tab',
    showsBottomNav: true,
    showsHeaderBack: false,
  },
  {
    pageId: 'member',
    path: '/member',
    title: '会员中心',
    shell: 'member',
    memberKind: 'main-tab',
    showsBottomNav: true,
    showsHeaderBack: false,
  },
  {
    pageId: 'venue-map',
    path: '/venue-map',
    title: '场馆地图',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'coach-profile',
    path: '/coach/:coachId',
    title: '教练详情',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'honor-wall',
    path: '/honor-wall',
    title: '个人荣誉墙',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'checkin',
    path: '/checkin',
    title: '扫码核销',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'poster',
    path: '/poster',
    title: '生成海报',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'recharge',
    path: '/recharge',
    title: '账户充值',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'sub-card',
    path: '/sub-cards',
    title: '副卡管理',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'booking-history',
    path: '/bookings',
    title: '我的预约',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'coach-apply',
    path: '/coach-apply',
    title: '教练入驻',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'course-history',
    path: '/course-history',
    title: '课程记录',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'my-reviews',
    path: '/my-reviews',
    title: '我的评价',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'settings',
    path: '/settings',
    title: '设置',
    shell: 'member',
    memberKind: 'sub-page',
    showsBottomNav: false,
    showsHeaderBack: true,
  },
  {
    pageId: 'admin',
    path: '/admin',
    title: '管理后台',
    shell: 'admin',
  },
];

export function getRouteMetaByPageId(pageId: PageId): RouteMeta | undefined {
  return routeMetaList.find((meta) => meta.pageId === pageId);
}
