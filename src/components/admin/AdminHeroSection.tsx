interface AdminHeroSectionProps {
  title: string;
  description?: string;
}

export default function AdminHeroSection({
  title,
  description,
}: AdminHeroSectionProps) {
  return (
    <header className="border-b border-zinc-200/80 bg-white px-5 py-6 sm:px-8 md:py-7">
      <div className="mx-auto max-w-7xl pr-12 lg:pr-0">
        <div className="mb-1.5 flex items-center gap-2">
          <span className="h-1.5 w-6 rounded-full bg-orange-500" />
          <span className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
            Operasional LTC Indonesia
          </span>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-zinc-600">{description}</p>
        )}
      </div>
    </header>
  );
}
