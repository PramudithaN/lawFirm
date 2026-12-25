"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

export function ScrollToTop({ label = "Back to top" }: { label?: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 560);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={label}
      title={label}
      className="hidden md:inline-flex fixed right-5 bottom-5 z-40 h-10 w-10 items-center justify-center rounded-full border border-[#E6E8EE] bg-white/90 text-[#0B1220] shadow-[0_6px_20px_rgba(11,18,32,0.12)] backdrop-blur-sm hover:bg-[#0B1220] hover:text-white hover:border-[#0B1220] transition-all cursor-pointer"
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
