"use client";

import { Share } from "lucide-react";
import { copyText } from "@/components/group-trip/ui";
import { showToast } from "@/lib/toast";
import css from "@/components/group-trip/groupTrip.module.css";

/** Send an idea to the group chat before starting a trip. */
export default function ShareIdea({ name, url }: { name: string; url: string }) {
  const share = async () => {
    const text = `What do you think about ${name} for our next golf trip?\n${url}`;
    if (navigator.share) { try { await navigator.share({ text }); } catch {} return; }
    showToast((await copyText(text)) ? "Copied. Paste it in your group chat." : "We couldn't copy that. Try again.");
  };
  return <button type="button" className={css.ghost} onClick={share}><Share size={18} strokeWidth={2.4} aria-hidden="true" />Share the idea</button>;
}
