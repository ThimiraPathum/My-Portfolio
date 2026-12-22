export default function Brand({ name }: { name: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      <img src="/tp-gold-logo-192.webp" alt="" width={192} height={172} className="h-10 w-10 shrink-0 object-contain" />
      <span className="truncate text-[0.9375rem] font-bold tracking-tight">{name}</span>
    </span>
  );
}
