import React from "react";

interface AdminPageHeaderProps {
  kicker: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}

export function AdminPageHeader({
  kicker,
  title,
  description,
  actions,
  badge,
}: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
      <div>
        <div className="inline-flex items-center gap-2 text-[11px] font-sans font-semibold uppercase tracking-[0.16em] text-accent-cyan">
          <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
            <span className="w-1.5 h-1.5 rounded-full bg-[#85BCD7]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#E06196]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#F7E540]" />
          </span>
          <span>{kicker}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-heading mt-0.5">
          {title}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 font-sans mt-1 max-w-3xl leading-relaxed">
          {description}
        </p>
      </div>

      {(actions || badge) && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {badge}
          {actions}
        </div>
      )}
    </div>
  );
}
