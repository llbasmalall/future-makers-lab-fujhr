import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Camera, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { usePassport } from "@/lib/passport";
import { BUILD_BUCKET, prepareBuildPhoto, validateBuild } from "@/lib/visitor-builds";

export function BuildUpload() {
  const passport = usePassport();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [consent, setConsent] = useState(false);
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const upload = useMutation({
    mutationFn: async () => {
      if (!passport) throw new Error("سجّل زيارتك أولاً");
      const invalid = validateBuild(title, file, consent);
      if (invalid || !file) throw new Error(invalid ?? "اختر الصورة");
      const photo = await prepareBuildPhoto(file);
      const path = `${passport.visitId}/${crypto.randomUUID()}.jpg`;
      const { error } = await supabase.storage.from(BUILD_BUCKET).upload(path, photo, { contentType: "image/jpeg", upsert: false });
      if (error) throw new Error("تعذّر رفع الصورة. تحقق من اتصالك وحاول مجدداً");
      const { error: submitError } = await supabase.rpc("submit_visitor_build", { _visit_id: passport.visitId, _title: title.trim(), _photo_path: path });
      if (submitError) throw new Error("تعذّر إرسال المشاركة للمراجعة، حاول مجدداً");
    },
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ["visitor-builds"] }); },
  });
  if (passport === undefined) return <p>جارٍ تجهيز المشاركة…</p>;
  if (!passport) return <div className="rounded-3xl bg-card p-8 text-card-foreground"><h2 className="text-2xl text-primary">صنعت شيئاً بقطع LEGO؟</h2><p className="mt-3">سجّل اسمك وسبب زيارتك، ثم صوّر إبداعك وارفعه هنا دون إنشاء حساب.</p><Button asChild variant="gold" className="mt-5"><Link to="/visit">سجّل زيارتك للمشاركة</Link></Button></div>;
  if (upload.isSuccess) return <div role="status" className="rounded-3xl bg-card p-8 text-card-foreground"><Check className="size-10 text-primary" /><h2 className="mt-4 text-2xl text-primary">وصلت صورة إبداعك للفريق</h2><p className="mt-3">ستظهر على لوحة الزوار بعد الموافقة عليها.</p><Button variant="outline" className="mt-5" onClick={() => { upload.reset(); setTitle(""); setFile(null); setConsent(false); }}>شارك إبداعاً آخر</Button></div>;
  return <form className="space-y-5 rounded-3xl bg-card p-6 text-card-foreground shadow-paper sm:p-8" onSubmit={(e) => { e.preventDefault(); upload.mutate(); }}>
    <h2 className="flex items-center gap-3 text-2xl text-primary"><Camera /> صوّر إبداعك وشاركه</h2>
    <p className="text-muted-foreground">صورة لمجسّم LEGO الذي صنعته، دون أشخاص أو معلومات خاصة. يراجعها الفريق قبل عرضها.</p>
    <div className="space-y-2"><Label htmlFor="build-title">اسم الإبداع</Label><Input id="build-title" value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} disabled={upload.isPending} placeholder="مثلاً: قلعة المستقبل" /></div>
    <div className="space-y-2"><Label htmlFor="build-photo">صورة الإبداع</Label><Input id="build-photo" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" disabled={upload.isPending} onChange={(e) => { setFile(e.target.files?.[0] ?? null); upload.reset(); }} /><p className="text-sm text-muted-foreground">التقط صورة بكاميرا هاتفك أو اختر صورة. الحد الأقصى 5 ميغابايت.</p></div>
    {preview && <img src={preview} alt="معاينة صورة إبداعك" width={800} height={600} className="max-h-72 w-full rounded-xl object-contain" />}
    <div className="flex items-start gap-3"><Checkbox id="build-consent" checked={consent} disabled={upload.isPending} onCheckedChange={(v) => setConsent(v === true)} /><Label htmlFor="build-consent" className="leading-relaxed">هذه صورة عملي، وأوافق على عرضها لجميع زوار الموقع بعد موافقة الفريق، دون نشر اسمي.</Label></div>
    {upload.isError && <p role="alert" className="text-destructive">{upload.error.message}</p>}
    <Button type="submit" variant="gold" size="xl" disabled={upload.isPending}>{upload.isPending ? "جارٍ رفع الصورة…" : "أرسل إبداعك للوحة الزوار"}</Button>
  </form>;
}
