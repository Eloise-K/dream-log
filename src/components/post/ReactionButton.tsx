"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getVisitorId } from "@/lib/utils";

type Props = {
  postId: string;
  initialCount: number;
};

export default function ReactionButton({ postId, initialCount }: Props) {
  const [count, setCount] = useState(initialCount);
  const [reacted, setReacted] = useState(false);
  const [animating, setAnimating] = useState(false);

  const toggleReaction = async () => {
    const supabase = createClient();
    const visitorId = getVisitorId();

    if (reacted) {
      await supabase
        .from("reactions")
        .delete()
        .eq("post_id", postId)
        .eq("visitor_id", visitorId);
      setCount((c) => c - 1);
      setReacted(false);
    } else {
      await supabase.from("reactions").insert({
        post_id: postId,
        visitor_id: visitorId,
        emoji: "❤️",
      });
      setCount((c) => c + 1);
      setReacted(true);
      setAnimating(true);
      setTimeout(() => setAnimating(false), 300);
    }
  };

  return (
    <button
      onClick={toggleReaction}
      className={`flex items-center gap-1.5 text-sm transition-all ${
        reacted ? "text-red-500" : "text-navy/40 hover:text-red-400"
      }`}
    >
      <span
        className={`text-lg transition-transform ${
          animating ? "scale-125" : "scale-100"
        }`}
      >
        {reacted ? "❤️" : "🤍"}
      </span>
      {count > 0 && <span className="font-medium">{count}</span>}
    </button>
  );
}
