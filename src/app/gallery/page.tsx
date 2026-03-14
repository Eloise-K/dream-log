"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Media } from "@/lib/supabase/types";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EmptyState from "@/components/ui/EmptyState";

export default function GalleryPage() {
  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    const supabase = createClient();
    async function fetchMedia() {
      const { data } = await supabase
        .from("media")
        .select("*")
        .eq("type", "image")
        .order("created_at", { ascending: false });
      setMedia(data ?? []);
      setLoading(false);
    }
    fetchMedia();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (media.length === 0) return <EmptyState message="아직 사진이 없어요" />;

  return (
    <div>
      <h1 className="font-display font-bold text-xl text-navy mb-4">
        📷 갤러리
      </h1>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-1.5">
        {media.map((m, i) => (
          <button
            key={m.id}
            onClick={() => setSelectedIndex(i)}
            className="relative aspect-square rounded-lg overflow-hidden hover:opacity-90 transition-opacity"
          >
            <Image
              src={m.url}
              alt="드림이 사진"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 33vw, 256px"
            />
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {selectedIndex !== null && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center"
          onClick={() => setSelectedIndex(null)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIndex(null);
            }}
            className="absolute top-4 right-4 text-white text-2xl z-10 w-10 h-10 flex items-center justify-center"
          >
            ✕
          </button>

          {selectedIndex > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIndex(selectedIndex - 1);
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white text-3xl z-10 w-12 h-12 flex items-center justify-center"
            >
              ‹
            </button>
          )}

          {selectedIndex < media.length - 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIndex(selectedIndex + 1);
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white text-3xl z-10 w-12 h-12 flex items-center justify-center"
            >
              ›
            </button>
          )}

          <div className="relative w-full h-full max-w-4xl max-h-[80vh] m-8">
            <Image
              src={media[selectedIndex].url}
              alt="드림이 사진"
              fill
              className="object-contain"
              sizes="100vw"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          <div className="absolute bottom-6 text-white/60 text-sm">
            {selectedIndex + 1} / {media.length}
          </div>
        </div>
      )}
    </div>
  );
}
