export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse-soft rounded-xl bg-slate-200 ${className}`} aria-hidden="true" />;
}
