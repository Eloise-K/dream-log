"use client";

import Image from "next/image";
import { Post } from "@/lib/supabase/types";
import { formatDateKorean, getCategoryLabel } from "@/lib/utils";
import ReactionButton from "@/components/post/ReactionButton";
import { useState } from "react";

export default function TimelineCard({ post }: { post: Post }) {
  const category = getCategoryLabel(post.category);
  const images = post.media?.filter((m) => m.type === "image") ?? [];
  const video = post.media?.find((m) => m.type === "video");
  const [currentImage, setCurrentImage] = useState(0);

  return (
    <article className="bg-card-bg rounded-2xl shadow-sm border border-primary/5 overflow-hidden transition-all hover:shadow-md hover:-translate-y-0.5">
      {/* Media */}
      {images.length > 0 && (
        <div className="relative aspect-square bg-cream">
          <Image
            src={images[currentImage].url}
            alt={post.title ?? "드림이 사진"}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
          />
          {images.length > 1 && (
            <>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      i === currentImage
                        ? "bg-white scale-110"
                        : "bg-white/50"
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={() => setCurrentImage((p) => Math.max(0, p - 1))}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/20 rounded-full text-white flex items-center justify-center hover:bg-black/40 transition-colors"
                disabled={currentImage === 0}
              >
                ‹
              </button>
              <button
                onClick={() => setCurrentImage((p) => Math.min(images.length - 1, p + 1))}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/20 rounded-full text-white flex items-center justify-center hover:bg-black/40 transition-colors"
                disabled={currentImage === images.length - 1}
              >
                ›
              </button>
            </>
          )}
          {images.length > 1 && (
            <span className="absolute top-3 right-3 bg-black/40 text-white text-xs px-2 py-0.5 rounded-full">
              {currentImage + 1}/{images.length}
            </span>
          )}
        </div>
      )}

      {video && (
        <div className="relative aspect-video bg-black">
          <video
            src={video.url}
            controls
            className="w-full h-full object-contain"
            poster={video.thumbnail_url ?? undefined}
          />
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
            {category.emoji} {category.label}
          </span>
          <span className="text-xs text-navy/40">
            {formatDateKorean(post.date)}
          </span>
        </div>

        {post.title && (
          <h2 className="font-bold text-navy text-lg mb-1">{post.title}</h2>
        )}

        {post.content && (
          <p className="text-navy/70 text-sm leading-relaxed whitespace-pre-wrap">
            {post.content}
          </p>
        )}

        <div className="mt-3 pt-3 border-t border-primary/5">
          <ReactionButton postId={post.id} initialCount={post.reaction_count ?? 0} />
        </div>
      </div>
    </article>
  );
}
