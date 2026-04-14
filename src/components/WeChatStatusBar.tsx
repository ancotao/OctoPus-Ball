/** 仿微信 / iOS 顶部状态栏，桌面预览时更接近真机 */
export function WeChatStatusBar() {
  return (
    <div
      className="relative shrink-0 flex h-11 items-center justify-between px-5 bg-surface text-[13px] font-semibold text-on-background select-none border-b border-outline/5"
      aria-hidden
    >
      <span className="tabular-nums tracking-tight z-[1]">9:41</span>
      {/* 桌面「刘海」占位，模拟 iPhone 形态 */}
      <div className="hidden md:block pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 w-[100px] h-[26px] rounded-full bg-black/88" />
      <div className="flex items-center gap-1.5 z-[1]">
        <div className="flex items-end gap-[2px] h-3.5 pr-0.5">
          <span className="w-[3px] h-2 rounded-[0.5px] bg-on-background/90" />
          <span className="w-[3px] h-2.5 rounded-[0.5px] bg-on-background/90" />
          <span className="w-[3px] h-3 rounded-[0.5px] bg-on-background/90" />
          <span className="w-[3px] h-3.5 rounded-[0.5px] bg-on-background/90" />
        </div>
        <svg width="17" height="12" viewBox="0 0 17 12" className="text-on-background shrink-0" aria-hidden>
          <path
            fill="currentColor"
            d="M8.5 1.5c2.8 0 5 1.7 5 3.8 0 .5-.1 1-.3 1.4l1.5 1.1c.3-.6.5-1.3.5-2.1C15.2 3.4 12.3.8 8.5.8S1.8 3.4 1.8 7.3c0 .8.2 1.5.5 2.1l1.5-1.1c-.2-.4-.3-.9-.3-1.4 0-2.1 2.2-3.8 5-3.8z"
          />
        </svg>
        <div className="flex items-center gap-0.5 pl-0.5">
          <span className="text-[11px] font-bold tabular-nums">100%</span>
          <div className="w-[22px] h-[10px] rounded-[2px] border border-on-background/45 p-[1px]">
            <div className="h-full w-[85%] rounded-[1px] bg-primary" />
          </div>
        </div>
      </div>
    </div>
  );
}
