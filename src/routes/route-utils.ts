import { matchPath } from 'react-router-dom';
import { getRouteMetaByPageId, routeMetaList } from './page-config';

export function getRouteMetaForPathname(pathname: string) {
  return routeMetaList.find((meta) =>
    matchPath({ path: meta.path, end: true }, pathname),
  );
}

export function getCheckinTitle(isCoach: boolean) {
  return isCoach ? '教练工作台' : '扫码核销';
}

export function getPageTitle(pathname: string, isCoach: boolean) {
  const meta = getRouteMetaForPathname(pathname);
  if (!meta) return 'OctoPus Ball';
  if (meta.pageId === 'checkin') return getCheckinTitle(isCoach);
  return getRouteMetaByPageId(meta.pageId)?.title ?? 'OctoPus Ball';
}
