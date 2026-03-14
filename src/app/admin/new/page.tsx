"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import PostForm from "@/components/post/PostForm";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function NewPostPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.push("/admin/login");
      } else {
        setAuthenticated(true);
      }
      setLoading(false);
    });
  }, [router]);

  if (loading) return <LoadingSpinner />;
  if (!authenticated) return null;

  return (
    <div className="max-w-lg mx-auto py-4">
      <div className="text-center mb-6">
        <span className="text-4xl">✏️</span>
        <h1 className="font-display font-bold text-xl text-navy mt-2">
          새 일기 쓰기
        </h1>
      </div>

      <PostForm />
    </div>
  );
}
