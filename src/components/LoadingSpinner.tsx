export function LoadingSpinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      {label && (
        <p className="text-xs font-bold text-on-surface-variant">{label}</p>
      )}
    </div>
  );
}
