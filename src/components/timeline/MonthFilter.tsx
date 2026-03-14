"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { format, parseISO } from "date-fns";
import { ko } from "date-fns/locale";

type Props = {
  selected: string | null;
  onSelect: (month: string | null) => void;
};

export default function MonthFilter({ selected, onSelect }: Props) {
  const [months, setMonths] = useState<string[]>([]);
  const supabase = createClient();

  useEffect(() => {
    async function fetchMonths() {
      const { data } = await supabase
        .from("posts")
        .select("date")
        .order("date", { ascending: false });

      if (data) {
        const uniqueMonths = Array.from(
          new Set(data.map((p) => p.date.substring(0, 7)))
        );
        setMonths(uniqueMonths);
      }
    }
    fetchMonths();
  }, [supabase]);

  if (months.length <= 1) return null;

  return (
    <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4">
      <button
        onClick={() => onSelect(null)}
        className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
          selected === null
            ? "bg-primary text-white shadow-sm"
            : "bg-white text-navy/60 hover:bg-primary/10"
        }`}
      >
        전체
      </button>
      {months.map((month) => (
        <button
          key={month}
          onClick={() => onSelect(month)}
          className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            selected === month
              ? "bg-primary text-white shadow-sm"
              : "bg-white text-navy/60 hover:bg-primary/10"
          }`}
        >
          {format(parseISO(`${month}-01`), "yyyy년 M월", { locale: ko })}
        </button>
      ))}
    </div>
  );
}
