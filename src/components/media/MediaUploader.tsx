"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { extractExifData, ExifResult } from "@/lib/exif";

export type UploadedFile = {
  file: File;
  preview: string;
  exif: ExifResult;
};

type Props = {
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
  onDateDetected: (date: Date) => void;
};

export default function MediaUploader({
  files,
  onFilesChange,
  onDateDetected,
}: Props) {
  const [processing, setProcessing] = useState(false);

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = Array.from(e.target.files ?? []);
      if (selectedFiles.length === 0) return;

      setProcessing(true);

      const newFiles: UploadedFile[] = await Promise.all(
        selectedFiles.map(async (file) => {
          const preview = URL.createObjectURL(file);
          const exif = file.type.startsWith("image/")
            ? await extractExifData(file)
            : { dateTime: null, gpsLat: null, gpsLng: null };
          return { file, preview, exif };
        })
      );

      const allFiles = [...files, ...newFiles].slice(0, 10);
      onFilesChange(allFiles);

      // Find earliest date from all files
      const dates = allFiles
        .map((f) => f.exif.dateTime)
        .filter((d): d is Date => d !== null);

      if (dates.length > 0) {
        const earliest = dates.reduce((a, b) => (a < b ? a : b));
        onDateDetected(earliest);
      }

      setProcessing(false);
      // Reset input so same file can be re-selected
      e.target.value = "";
    },
    [files, onFilesChange, onDateDetected]
  );

  const removeFile = (index: number) => {
    const updated = files.filter((_, i) => i !== index);
    URL.revokeObjectURL(files[index].preview);
    onFilesChange(updated);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {files.map((f, i) => (
          <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden group">
            {f.file.type.startsWith("video/") ? (
              <div className="w-full h-full bg-navy/10 flex items-center justify-center text-2xl">
                🎬
              </div>
            ) : (
              <Image
                src={f.preview}
                alt={`업로드 ${i + 1}`}
                fill
                className="object-cover"
              />
            )}
            <button
              type="button"
              onClick={() => removeFile(i)}
              className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
            >
              ×
            </button>
            {f.exif.dateTime && (
              <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[8px] text-center py-0.5">
                📷 날짜 감지
              </div>
            )}
          </div>
        ))}

        {files.length < 10 && (
          <label className="w-20 h-20 rounded-xl border-2 border-dashed border-primary/30 flex flex-col items-center justify-center cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-all">
            <span className="text-2xl text-primary/50">+</span>
            <span className="text-[10px] text-primary/50 font-medium">
              {processing ? "처리중..." : "사진/영상"}
            </span>
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              disabled={processing}
            />
          </label>
        )}
      </div>

      <p className="text-xs text-navy/40 mt-2">
        최대 10장의 사진과 1개의 영상을 업로드할 수 있어요 (영상 최대 100MB)
      </p>
    </div>
  );
}
