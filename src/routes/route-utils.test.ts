import { describe, expect, it } from 'vitest';
import { getCheckinTitle, getRouteMetaForPathname } from './route-utils';

describe('getRouteMetaForPathname', () => {
  it('matches dynamic coach profile routes', () => {
    expect(getRouteMetaForPathname('/coach/coach-001')).toMatchObject({
      pageId: 'coach-profile',
      shell: 'member',
      showsHeaderBack: true,
    });
  });

  it('matches admin routes into the admin shell', () => {
    expect(getRouteMetaForPathname('/admin')).toMatchObject({
      pageId: 'admin',
      shell: 'admin',
    });
  });
});

describe('getCheckinTitle', () => {
  it('uses coach-specific title for coach users', () => {
    expect(getCheckinTitle(true)).toBe('教练工作台');
  });

  it('uses member title for non-coach users', () => {
    expect(getCheckinTitle(false)).toBe('扫码核销');
  });
});
