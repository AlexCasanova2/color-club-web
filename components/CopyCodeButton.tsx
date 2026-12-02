"use client";

import { useState } from "react";
import { IoCheckmark, IoCopyOutline } from "react-icons/io5";

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button className="invite-ticket__copy" type="button" onClick={() => void copy()} aria-live="polite">
      {copied ? <IoCheckmark aria-hidden="true" /> : <IoCopyOutline aria-hidden="true" />}
      <span>{copied ? "Copiado" : "Copiar código"}</span>
    </button>
  );
}
