function getBarTone(score: number, kind: "health" | "priority") {
  if (kind === "health") {
    if (score >= 80) {
      return "bg-[linear-gradient(90deg,#31D0AA,#00E5FF)]";
    }

    if (score >= 60) {
      return "bg-[linear-gradient(90deg,#00E5FF,#7C5CFF)]";
    }

    if (score >= 40) {
      return "bg-[linear-gradient(90deg,#F5C451,#FF9A3D)]";
    }

    return "bg-[linear-gradient(90deg,#FF4D8D,#FF6D5A)]";
  }

  if (score >= 75) {
    return "bg-[linear-gradient(90deg,#FF4D8D,#FF7A6B)]";
  }

  if (score >= 55) {
    return "bg-[linear-gradient(90deg,#F5C451,#FF9A3D)]";
  }

  return "bg-[linear-gradient(90deg,#516180,#8194BE)]";
}

export function IntelligenceScoreCard({
  eyebrow,
  title,
  score,
  detail,
  kind,
}: {
  eyebrow: string;
  title: string;
  score: number;
  detail: string;
  kind: "health" | "priority";
}) {
  return (
    <div className="glass-panel-soft rounded-[18px] px-5 py-5" data-cursor="card">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        {eyebrow}
      </p>
      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <p className="font-display text-4xl font-semibold tracking-tight text-foreground">
            {score}
          </p>
          <p className="mt-2 text-sm font-medium text-foreground/82">{title}</p>
        </div>
        <span className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
          / 100
        </span>
      </div>
      <div className="mt-4 h-2 rounded-full bg-white/8">
        <div
          className={`h-full rounded-full transition-all ${getBarTone(score, kind)}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="mt-4 text-sm leading-6 text-muted">{detail}</p>
    </div>
  );
}
