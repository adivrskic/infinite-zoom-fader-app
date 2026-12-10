import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";

interface CopyButtonProps {
  /** The text to copy, or a function that returns it when clicked. */
  text: string | (() => string);
  /** What the button says, such as "Copy code". */
  label: string;
  className?: string;
  /** Show only the icon; the label is still read out. */
  iconOnly?: boolean;
}

export function CopyButton({ text, label, className = "button", iconOnly = false }: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(typeof text === "function" ? text() : text);
      setState("copied");
    } catch {
      setState("failed");
    }
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  const shown = state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : label;
  return (
    <button type="button" className={className} onClick={copy} aria-label={iconOnly ? shown : undefined} title={iconOnly ? label : undefined}>
      {state === "copied" ? <CheckIcon /> : <CopyIcon />}
      {iconOnly ? null : <span>{shown}</span>}
      <span className="visually-hidden" aria-live="polite">
        {state === "copied" ? "Copied to the clipboard" : state === "failed" ? "Couldn't copy. Select the text and copy it instead." : ""}
      </span>
    </button>
  );
}
