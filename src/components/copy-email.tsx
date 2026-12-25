"use client";

import { Check, Copy, Mail } from "lucide-react";
import { useState } from "react";

type Props = {
  email: string;
  copyLabel?: string;
  copiedLabel?: string;
};

export function CopyEmail({ email, copyLabel = "Copy", copiedLabel = "Copied ✓" }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex h-10 w-full items-center justify-between gap-3 rounded-xl border border-[#E6E8EE] bg-white px-3.5 text-left hover:border-[#2563EB]/40 transition-colors cursor-pointer"
    >
      <span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#0B1220] truncate">
        <Mail className="h-3.5 w-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
        <span className="truncate">{email}</span>
      </span>
      <span className="inline-flex items-center gap-1 rounded-md bg-[#F8F9FB] border border-[#E6E8EE] px-2 py-0.5 text-[11.5px] font-medium text-[#4B5565] shrink-0">
        {copied ? (
          <>
            <Check className="h-3 w-3 text-[#2563EB]" aria-hidden="true" />
            {copiedLabel}
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" aria-hidden="true" />
            {copyLabel}
          </>
        )}
      </span>
    </button>
  );
}
