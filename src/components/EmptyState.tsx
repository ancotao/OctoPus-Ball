import type { LucideIcon } from 'lucide-react';

export function EmptyState({
  icon: Icon,
  title,
  hint,
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
}) {
  return (
    <div className="py-16 flex flex-col items-center justify-center gap-3 text-center px-6">
      <div className="text-outline/25">
        <Icon size={56} strokeWidth={1.25} />
      </div>
      <p className="text-on-surface-variant font-bold">{title}</p>
      {hint && <p className="text-xs text-outline font-medium">{hint}</p>}
    </div>
  );
}
