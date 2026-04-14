import { describe, expect, it } from 'vitest';
import { MAIN_TAB_PAGE_IDS, getRouteMetaByPageId, routeMetaList } from './page-config';

describe('routeMetaList', () => {
  it('maps every main tab to a bottom-nav route without header back', () => {
    const mainTabMeta = routeMetaList.filter((route) => route.memberKind === 'main-tab');
    expect(mainTabMeta.map((route) => route.pageId)).toEqual([...MAIN_TAB_PAGE_IDS]);
    expect(mainTabMeta.every((route) => route.showsBottomNav)).toBe(true);
    expect(mainTabMeta.every((route) => route.showsHeaderBack === false)).toBe(true);
  });

  it('treats admin as an independent shell route', () => {
    expect(getRouteMetaByPageId('admin')).toMatchObject({
      path: '/admin',
      shell: 'admin',
    });
  });

  it('routes coach profile via url params instead of selected coach state', () => {
    expect(getRouteMetaByPageId('coach-profile')?.path).toBe('/coach/:coachId');
  });
});
