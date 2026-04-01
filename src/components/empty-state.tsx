import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="glass-panel-soft rounded-[20px] border border-dashed px-6 py-10 text-center" data-cursor="card">
      <div className="mx-auto h-px w-24 bg-[linear-gradient(90deg,transparent,rgba(0,229,255,0.55),transparent)]" />
      <h3 className="font-display mt-5 text-lg font-semibold tracking-tight text-foreground">
        {title}
      </h3>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">
        {description}
      </p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
