"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Post } from "@/lib/supabase/types";
import TimelineCard from "./TimelineCard";
import MonthFilter from "./MonthFilter";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EmptyState from "@/components/ui/EmptyState";

const PAGE_SIZE = 10;

export default function TimelineFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const supabase = createClient();

  const fetchPosts = useCallback(
    async (offset = 0, append = false) => {
      if (offset === 0) setLoading(true);
      else setLoadingMore(true);

      let query = supabase
        .from("posts")
        .select(
          `
          *,
          media (*),
          reactions (id)
        `
        )
        .order("date", { ascending: false })
        .range(offset, offset + PAGE_SIZE - 1);

      if (selectedMonth) {
        const [year, month] = selectedMonth.split("-");
        const startDate = `${year}-${month}-01`;
        const endDate =
          month === "12"
            ? `${parseInt(year) + 1}-01-01`
            : `${year}-${String(parseInt(month) + 1).padStart(2, "0")}-01`;
        query = query.gte("date", startDate).lt("date", endDate);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching posts:", error);
      } else {
        const postsWithCounts = (data ?? []).map((post) => ({
          ...post,
          reaction_count: post.reactions?.length ?? 0,
        }));

        if (append) {
          setPosts((prev) => [...prev, ...postsWithCounts]);
        } else {
          setPosts(postsWithCounts);
        }
        setHasMore((data ?? []).length === PAGE_SIZE);
      }

      setLoading(false);
      setLoadingMore(false);
    },
    [supabase, selectedMonth]
  );

  useEffect(() => {
    fetchPosts(0, false);
  }, [fetchPosts]);

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      fetchPosts(posts.length, true);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <MonthFilter selected={selectedMonth} onSelect={setSelectedMonth} />

      {posts.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <TimelineCard key={post.id} post={post} />
          ))}

          {hasMore && (
            <div className="flex justify-center py-4">
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="bg-primary/10 text-primary px-6 py-2.5 rounded-full font-medium text-sm hover:bg-primary/20 transition-colors disabled:opacity-50"
              >
                {loadingMore ? "로딩 중..." : "더 보기 🐾"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
