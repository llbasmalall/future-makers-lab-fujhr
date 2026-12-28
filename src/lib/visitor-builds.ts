import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const BUILD_BUCKET = "visitor-builds";
export function validateBuild(title: string, file: { type: string; size: number } | null, consent: boolean): string | null {
  if (title.trim().length < 2 || title.trim().length > 80) return "اكتب عنواناً من حرفين إلى 80 حرفاً";
  if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) return "اختر صورة JPEG أو PNG أو WebP";
  if (file.size > 5 * 1024 * 1024) return "اختر صورة لا تتجاوز 5 ميغابايت";
  if (!consent) return "وافق على عرض صورة إبداعك للجميع";
  return null;
}
export async function buildPhotoUrl(path: string) {
  const { data, error } = await supabase.storage.from(BUILD_BUCKET).createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}
export const visitorBuildsQuery = (offset = 0) => queryOptions({
  queryKey: ["visitor-builds", offset],
  queryFn: async () => {
    const { data, error } = await supabase.rpc("get_visitor_builds", { _offset: offset });
    if (error) throw error;
    return Promise.all(data.map(async (build) => ({ ...build, url: await buildPhotoUrl(build.photo_path) })));
  },
  staleTime: 60_000,
});

/** Decode and re-encode pixels: strip metadata and do not serve the original upload. */
export async function prepareBuildPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) { bitmap.close(); throw new Error("تعذّر تجهيز الصورة"); }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("تعذّر تجهيز الصورة")), "image/jpeg", 0.85));
}
