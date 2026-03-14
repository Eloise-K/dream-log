"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/lib/supabase/types";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Image from "next/image";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState({ postCount: 0, photoCount: 0, firstPost: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    async function load() {
      const [profileRes, postCountRes, photoCountRes, firstPostRes] =
        await Promise.all([
          supabase.from("profile").select("*").single(),
          supabase.from("posts").select("id", { count: "exact", head: true }),
          supabase
            .from("media")
            .select("id", { count: "exact", head: true })
            .eq("type", "image"),
          supabase
            .from("posts")
            .select("date")
            .order("date", { ascending: true })
            .limit(1)
            .single(),
        ]);

      setProfile(profileRes.data);
      setStats({
        postCount: postCountRes.count ?? 0,
        photoCount: photoCountRes.count ?? 0,
        firstPost: firstPostRes.data?.date ?? "",
      });
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!profile) return <div className="text-center py-12 text-navy/50">프로필이 없어요</div>;

  return (
    <div className="max-w-md mx-auto py-4">
      {/* Profile Card */}
      <div className="bg-card-bg rounded-2xl shadow-sm border border-primary/5 overflow-hidden">
        <div className="bg-gradient-to-r from-primary to-secondary h-24 relative">
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
            <div className="w-24 h-24 rounded-full border-4 border-white bg-cream overflow-hidden shadow-lg">
              {profile.profile_image_url ? (
                <Image
                  src={profile.profile_image_url}
                  alt={profile.name}
                  width={96}
                  height={96}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl">
                  🐶
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-14 pb-6 px-6 text-center">
          <h1 className="font-display font-bold text-2xl text-navy">
            {profile.name}
          </h1>
          <p className="text-navy/50 text-sm mt-1">{profile.breed}</p>

          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="font-display font-bold text-xl text-primary">
                {stats.postCount}
              </p>
              <p className="text-xs text-navy/40">게시물</p>
            </div>
            <div className="text-center">
              <p className="font-display font-bold text-xl text-primary">
                {stats.photoCount}
              </p>
              <p className="text-xs text-navy/40">사진</p>
            </div>
            <div className="text-center">
              <p className="font-display font-bold text-xl text-primary">
                {stats.firstPost || "-"}
              </p>
              <p className="text-xs text-navy/40">첫 기록</p>
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="mt-6 bg-card-bg rounded-2xl shadow-sm border border-primary/5 p-6 space-y-4">
        <h2 className="font-display font-bold text-lg text-navy">기본 정보</h2>

        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-navy/50 text-sm">이름</span>
            <span className="text-navy font-medium text-sm">{profile.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-navy/50 text-sm">견종</span>
            <span className="text-navy font-medium text-sm">{profile.breed}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-navy/50 text-sm">성별</span>
            <span className="text-navy font-medium text-sm">{profile.gender}</span>
          </div>
          {profile.birth_date && (
            <div className="flex justify-between">
              <span className="text-navy/50 text-sm">생일</span>
              <span className="text-navy font-medium text-sm">{profile.birth_date}</span>
            </div>
          )}
        </div>
      </div>

      {/* Weight Log */}
      {profile.weight_log && profile.weight_log.length > 0 && (
        <div className="mt-6 bg-card-bg rounded-2xl shadow-sm border border-primary/5 p-6">
          <h2 className="font-display font-bold text-lg text-navy mb-4">
            체중 기록
          </h2>
          <div className="space-y-2">
            {profile.weight_log.map((entry, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-navy/50">{entry.date}</span>
                <span className="text-navy font-medium">{entry.weight}kg</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
