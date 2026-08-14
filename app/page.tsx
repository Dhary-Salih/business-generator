"use client";

import { useState, FormEvent } from "react";
import { AGENTS_META } from "@/lib/agentsMeta";
import AgentCard, { AgentResult } from "@/components/AgentCard";

const EXAMPLE_IDEAS = [
  "People always forget to water their office plants",
  "Everyone's dog barks at the mail carrier",
  "A vending machine that only sells one thing",
  "My gym bag always smells bad by Wednesday",
];

export default function Home() {
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<AgentResult[] | null>(null);
  const [submittedIdea, setSubmittedIdea] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = idea.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: trimmed }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Something went wrong. Please try again.");
      }

      setSubmittedIdea(trimmed);
      setResults(data.results as AgentResult[]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center px-6 py-16 sm:py-24">
      <div className="w-full text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1 text-xs font-medium text-slate-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Powered by six specialized AI agents
        </div>
        <h1 className="bg-gradient-to-br from-white via-white to-slate-400 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-6xl">
          Business Generator
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-slate-400">
          Turn any idea into a viable business
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-10 w-full max-w-2xl">
        <div className="relative rounded-2xl border border-border bg-surface/80 p-2 shadow-2xl shadow-black/40 backdrop-blur-sm transition-colors focus-within:border-indigo-500/60">
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="Describe an everyday annoyance, trend, or ridiculous idea..."
            rows={3}
            maxLength={2000}
            disabled={loading}
            className="w-full resize-none bg-transparent px-4 py-3 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:opacity-60"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <div className="flex items-center justify-between px-3 pb-1 pt-1">
            <span className="text-xs text-slate-600">{idea.length}/2000</span>
            <button
              type="submit"
              disabled={loading || !idea.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/50 transition-all hover:from-indigo-400 hover:to-purple-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:from-indigo-500 disabled:hover:to-purple-500"
            >
              {loading ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin-slow rounded-full border-2 border-white/30 border-t-white" />
                  Generating
                </>
              ) : (
                <>Generate →</>
              )}
            </button>
          </div>
        </div>

        {!loading && !results && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {EXAMPLE_IDEAS.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setIdea(example)}
                className="rounded-full border border-border bg-surface/40 px-3 py-1.5 text-xs text-slate-400 transition-colors hover:border-indigo-500/40 hover:text-slate-200"
              >
                {example}
              </button>
            ))}
          </div>
        )}
      </form>

      {error && (
        <div className="mt-8 w-full max-w-2xl rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading && (
        <div className="mt-16 w-full">
          <p className="mb-6 text-center text-sm text-slate-500">
            Six agents are analyzing your idea from every angle...
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AGENTS_META.map((agent, i) => (
              <div
                key={agent.id}
                className="animate-fade-in rounded-2xl border border-border bg-surface/40 p-5 opacity-0"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 text-xl opacity-70">
                    {agent.icon}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-300">{agent.name}</p>
                    <p className="text-xs text-slate-600">{agent.tagline}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-2.5 w-full animate-pulse rounded-full bg-white/5" />
                  <div className="h-2.5 w-5/6 animate-pulse rounded-full bg-white/5" />
                  <div className="h-2.5 w-3/4 animate-pulse rounded-full bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {results && !loading && (
        <div className="mt-16 w-full">
          <p className="mb-6 text-center text-sm text-slate-500">
            Business plan for <span className="text-slate-300">&ldquo;{submittedIdea}&rdquo;</span>
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((result, i) => (
              <AgentCard key={result.id} result={result} delayMs={i * 70} />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
