import { type ReactNode, useMemo } from "react";
import { CopyButton } from "./CopyButton";

// A small highlighter for the few languages on this page: TSX, JSON and shell commands.
const TOKENS =
  /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(<\/?[A-Za-z][\w.]*|\/?>)|\b(import|from|export|function|return|const|type|let|npm|npx|claude)\b|\b(\d+(?:\.\d+)?|true|false|null)\b|([A-Za-z_$][\w$]*)(?==)/g;
const KINDS = ["comment", "string", "tag", "keyword", "number", "attr"] as const;

export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKENS)) {
    const at = match.index ?? 0;
    if (at > last) out.push(code.slice(last, at));
    const kind = KINDS[match.slice(1).findIndex((group) => group !== undefined)] ?? "attr";
    out.push(
      <span key={at} className={`tok-${kind}`}>
        {match[0]}
      </span>,
    );
    last = at + match[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

interface CodeProps {
  code: string;
  /** What the copy button says. Leave it out for no button. */
  copyLabel?: string;
  /** A short name shown above the code, such as "Terminal". */
  title?: string;
  /** Controls shown next to the copy button. */
  tools?: ReactNode;
  className?: string;
}

export function Code({ code, copyLabel, title, tools, className = "" }: CodeProps) {
  const tokens = useMemo(() => highlight(code.replace(/\n$/, "")), [code]);
  const hasBar = !!(title || tools || copyLabel);
  return (
    <div className={`code ${className}`}>
      {hasBar && (
        <div className="code-bar">
          {title ? <span className="code-title">{title}</span> : <span />}
          <div className="code-tools">
            {tools}
            {copyLabel && <CopyButton text={code} label={copyLabel} className="button button-small" />}
          </div>
        </div>
      )}
      <pre tabIndex={0}>
        <code>{tokens}</code>
      </pre>
    </div>
  );
}

/** A one-line command with a copy button, sized to fit inline. */
export function Command({
  command,
  label = "Copy command",
  className = "",
  prompt = true,
}: {
  command: string;
  label?: string;
  className?: string;
  /** Shows a "$" before it. Off for something that isn't a command, such as an address. */
  prompt?: boolean;
}) {
  return (
    <div className={`command ${className}`}>
      <code>
        {prompt && (
          <span className="command-prompt" aria-hidden>
            ${" "}
          </span>
        )}
        {command}
      </code>
      <CopyButton text={command} label={label} className="command-copy" iconOnly />
    </div>
  );
}

/** Text with `code` spans and blank-line paragraphs, as the package's docs are written. */
export function Prose({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((paragraph, i) => (
        <p key={i}>
          {paragraph.split(/(`[^`]+`)/).map((part, j) =>
            part.startsWith("`") && part.endsWith("`") ? <code key={j}>{part.slice(1, -1)}</code> : part,
          )}
        </p>
      ))}
    </>
  );
}
