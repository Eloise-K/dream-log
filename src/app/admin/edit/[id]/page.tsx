"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, useParams } from "next/navigation";
import PostForm from "@/components/post/PostForm";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { Post } from "@/lib/supabase/types";

export default function EditPostPage() {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    const supabase = createClient();
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/admin/login");
        return;
      }

      const { data } = await supabase
        .from("posts")
        .select("*")
        .eq("id", params.id as string)
        .single();

      if (data) {
        setPost(data);
      } else {
        router.push("/");
      }
      setLoading(false);
    }
    load();
  }, [router, params.id]);

  if (loading) return <LoadingSpinner />;
  if (!post) return null;

  return (
    <div className="max-w-lg mx-auto py-4">
      <div className="text-center mb-6">
        <span className="text-4xl">✏️</span>
        <h1 className="font-display font-bold text-xl text-navy mt-2">
          일기 수정
        </h1>
      </div>

      <PostForm
        editData={{
          id: post.id,
          date: post.date,
          title: post.title ?? "",
          content: post.content,
          category: post.category,
        }}
      />
    </div>
  );
}
