import FormattedText from "./FormattedText";

export interface AgentResult {
  id: string;
  name: string;
  icon: string;
  tagline: string;
  content: string;
  error: boolean;
}

export default function AgentCard({
  result,
  delayMs,
}: {
  result: AgentResult;
  delayMs: number;
}) {
  return (
    <div
      className="group animate-fade-in rounded-2xl border border-border bg-surface/60 p-5 opacity-0 backdrop-blur-sm transition-colors hover:border-indigo-500/40"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-xl ring-1 ring-inset ring-white/10">
          {result.icon}
        </div>
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-slate-100">{result.name}</h3>
          <p className="truncate text-xs text-slate-500">{result.tagline}</p>
        </div>
      </div>

      {result.error ? (
        <p className="text-sm text-red-400/90">{result.content}</p>
      ) : (
        <FormattedText text={result.content} />
      )}
    </div>
  );
}
