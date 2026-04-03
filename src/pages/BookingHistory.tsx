import { useApp } from '../store/app-context';

const STATUS_LABEL: Record<string, string> = {
  pending: '待确认',
  confirmed: '待履约',
  in_progress: '进行中',
  completed: '已完成',
  cancelled: '已取消',
  no_show: '爽约',
};

export function BookingHistoryPage() {
  const { state } = useApp();
  const list = [...state.activeBookings].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <div className="space-y-4 pb-28">
      {list.length === 0 ? (
        <p className="text-center text-on-surface-variant font-bold py-16">
          暂无预约记录
        </p>
      ) : (
        list.map((b) => (
          <div
            key={b.id}
            className="bg-white rounded-[2rem] p-6 border border-outline/5 shadow-sm"
          >
            <div className="flex justify-between items-start gap-3">
              <div>
                <p className="font-black text-lg">
                  {b.sport} · {b.coachName}
                </p>
                <p className="text-sm text-on-surface-variant font-medium mt-1">
                  {b.date} {b.startTime} - {b.endTime}
                </p>
                <p className="text-xs text-outline font-bold mt-2">{b.zone}</p>
              </div>
              <span className="text-[10px] font-black px-3 py-1 rounded-full bg-primary/10 text-primary whitespace-nowrap">
                {STATUS_LABEL[b.status] ?? b.status}
              </span>
            </div>
            <p className="text-sm font-black text-primary mt-4">场租 ¥{b.venueFee}</p>
          </div>
        ))
      )}
    </div>
  );
}
