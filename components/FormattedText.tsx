// Renders lightweight **bold** markdown and paragraph/bullet breaks without
// pulling in a full markdown dependency for what is intentionally simple output.
function renderInline(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={`${keyPrefix}-${i}`} className="font-semibold text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={`${keyPrefix}-${i}`}>{part}</span>;
  });
}

export default function FormattedText({ text }: { text: string }) {
  const blocks = text.trim().split(/\n{2,}/);

  return (
    <div className="space-y-3 text-sm leading-relaxed text-slate-300">
      {blocks.map((block, blockIdx) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        const isBulletBlock = lines.every((l) => /^[-*•]\s+/.test(l));

        if (isBulletBlock && lines.length > 0) {
          return (
            <ul key={blockIdx} className="list-disc space-y-1.5 pl-4 marker:text-indigo-400">
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>
                  {renderInline(line.replace(/^[-*•]\s+/, ""), `${blockIdx}-${lineIdx}`)}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={blockIdx}>
            {lines.map((line, lineIdx) => (
              <span key={lineIdx}>
                {renderInline(line, `${blockIdx}-${lineIdx}`)}
                {lineIdx < lines.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
