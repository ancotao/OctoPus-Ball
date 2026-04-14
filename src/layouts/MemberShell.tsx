import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BottomNav } from '../components/BottomNav';
import { Header } from '../components/Header';
import { WeChatStatusBar } from '../components/WeChatStatusBar';
import { useApp } from '../store/app-context';
import { getPageTitle } from '../routes/route-utils';
import { getRouteMetaForPathname } from '../routes/route-utils';

export function MemberShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = useApp();
  const meta = getRouteMetaForPathname(location.pathname);
  const title = getPageTitle(location.pathname, state.user.isCoach);

  useEffect(() => {
    const mainElement = document.querySelector('main');
    if (mainElement) {
      mainElement.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname]);

  const brandTab = meta?.memberKind === 'main-tab';

  return (
    <div className="min-h-dvh w-full md:bg-[#ededed] md:flex md:justify-center md:items-center md:p-3 md:py-5">
      <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-surface md:h-[min(844px,calc(100dvh-40px))] md:max-w-[390px] md:rounded-[40px] md:border md:border-black/10 md:shadow-[0_25px_80px_-12px_rgba(0,0,0,0.28)]">
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden md:rounded-[40px]"
          aria-hidden
        >
          <div className="absolute -right-16 top-0 h-56 w-56 rounded-full bg-primary/[0.09] blur-3xl" />
          <div className="absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-secondary-fixed/15 blur-3xl" />
        </div>
        <WeChatStatusBar />
        <Header
          title={title}
          showBack={meta?.showsHeaderBack}
          brandTab={brandTab && !meta?.showsHeaderBack}
          onBack={() => navigate(-1)}
        />
        <main
          className={`relative z-10 min-h-0 flex-1 overflow-y-auto no-scrollbar pt-1 ${meta?.showsBottomNav ? 'pb-2' : 'pb-4'}`}
        >
          <div className={`mx-auto w-full max-w-md px-4 ${meta?.showsBottomNav ? 'pb-28' : ''}`}>
            <Outlet />
          </div>
        </main>
        {meta?.showsBottomNav ? <BottomNav /> : null}
      </div>
    </div>
  );
}
