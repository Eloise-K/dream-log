"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import MediaUploader, { UploadedFile } from "@/components/media/MediaUploader";
import { CATEGORIES } from "@/lib/utils";

type Props = {
  editData?: {
    id: string;
    date: string;
    title: string;
    content: string;
    category: string;
  };
};

export default function PostForm({ editData }: Props) {
  const isEdit = !!editData;
  const router = useRouter();

  const [date, setDate] = useState(editData?.date ?? format(new Date(), "yyyy-MM-dd"));
  const [title, setTitle] = useState(editData?.title ?? "");
  const [content, setContent] = useState(editData?.content ?? "");
  const [category, setCategory] = useState(editData?.category ?? "daily");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [dateDetected, setDateDetected] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleDateDetected = (detected: Date) => {
    setDate(format(detected, "yyyy-MM-dd"));
    setDateDetected(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("로그인이 필요합니다.");
        setSubmitting(false);
        return;
      }

      let postId = editData?.id;

      if (isEdit && postId) {
        const { error } = await supabase
          .from("posts")
          .update({ date, title: title || null, content, category })
          .eq("id", postId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("posts")
          .insert({ date, title: title || null, content, category, author_id: user.id })
          .select("id")
          .single();
        if (error) throw error;
        postId = data.id;
      }

      // Upload media files
      if (files.length > 0 && postId) {
        for (let i = 0; i < files.length; i++) {
          const f = files[i];
          const ext = f.file.name.split(".").pop();
          const filePath = `${postId}/${Date.now()}_${i}.${ext}`;

          const { error: uploadError } = await supabase.storage
            .from("media")
            .upload(filePath, f.file);

          if (uploadError) {
            console.error("Upload error:", uploadError);
            continue;
          }

          const {
            data: { publicUrl },
          } = supabase.storage.from("media").getPublicUrl(filePath);

          await supabase.from("media").insert({
            post_id: postId,
            type: f.file.type.startsWith("video/") ? "video" : "image",
            url: publicUrl,
            order: i,
            taken_at: f.exif.dateTime?.toISOString() ?? null,
            gps_lat: f.exif.gpsLat,
            gps_lng: f.exif.gpsLng,
          });
        }
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("저장 중 오류가 발생했어요. 다시 시도해주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!editData?.id || !confirm("정말 이 게시물을 삭제할까요?")) return;

    const supabase = createClient();
    await supabase.from("posts").delete().eq("id", editData.id);
    router.push("/");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-navy/70 mb-1">
          날짜
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setDateDetected(false);
          }}
          className="w-full px-4 py-2.5 rounded-xl border border-primary/20 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-navy"
        />
        {dateDetected && (
          <p className="text-xs text-accent mt-1 flex items-center gap-1">
            📷 사진에서 촬영 날짜를 감지했어요!
          </p>
        )}
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-navy/70 mb-1">
          제목 <span className="text-navy/30">(선택)</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="오늘의 제목"
          className="w-full px-4 py-2.5 rounded-xl border border-primary/20 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-navy"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-navy/70 mb-1">
          카테고리
        </label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategory(cat.value)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                category === cat.value
                  ? "bg-primary text-white shadow-sm"
                  : "bg-white text-navy/60 border border-primary/10 hover:bg-primary/10"
              }`}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div>
        <label className="block text-sm font-medium text-navy/70 mb-1">
          메모
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="오늘 드림이는 어떤 하루를 보냈나요?"
          rows={4}
          className="w-full px-4 py-2.5 rounded-xl border border-primary/20 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-navy resize-none"
        />
      </div>

      {/* Media Upload */}
      {!isEdit && (
        <div>
          <label className="block text-sm font-medium text-navy/70 mb-2">
            사진/영상
          </label>
          <MediaUploader
            files={files}
            onFilesChange={setFiles}
            onDateDetected={handleDateDetected}
          />
        </div>
      )}

      {/* Error */}
      {error && <p className="text-red-500 text-sm text-center">{error}</p>}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {submitting
            ? "저장 중..."
            : isEdit
            ? "수정하기"
            : "🐾 기록하기"}
        </button>

        {isEdit && (
          <button
            type="button"
            onClick={handleDelete}
            className="px-6 py-3 rounded-xl text-red-500 bg-red-50 font-medium hover:bg-red-100 transition-colors"
          >
            삭제
          </button>
        )}
      </div>
    </form>
  );
}
