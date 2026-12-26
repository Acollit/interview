import { Skeleton } from "@/components/Skeleton";

export default function MeLoading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Загружаем данные кабинета…</span>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="mt-6 h-24 rounded-2xl" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <Skeleton className="h-96 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    </div>
  );
}
