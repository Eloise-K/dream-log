import exifr from "exifr";

export type ExifResult = {
  dateTime: Date | null;
  gpsLat: number | null;
  gpsLng: number | null;
};

export async function extractExifData(file: File): Promise<ExifResult> {
  try {
    const exif = await exifr.parse(file, {
      pick: ["DateTimeOriginal", "CreateDate", "GPSLatitude", "GPSLongitude"],
      gps: true,
    });

    if (!exif) {
      return { dateTime: null, gpsLat: null, gpsLng: null };
    }

    const dateTime = exif.DateTimeOriginal || exif.CreateDate || null;
    const gpsLat = exif.latitude ?? null;
    const gpsLng = exif.longitude ?? null;

    return {
      dateTime: dateTime instanceof Date ? dateTime : dateTime ? new Date(dateTime) : null,
      gpsLat,
      gpsLng,
    };
  } catch {
    return { dateTime: null, gpsLat: null, gpsLng: null };
  }
}

export async function extractEarliestDate(files: File[]): Promise<Date | null> {
  const results = await Promise.all(files.map(extractExifData));
  const dates = results
    .map((r) => r.dateTime)
    .filter((d): d is Date => d !== null);

  if (dates.length === 0) return null;
  return dates.reduce((earliest, d) => (d < earliest ? d : earliest));
}
