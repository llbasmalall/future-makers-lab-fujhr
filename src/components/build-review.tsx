import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { buildPhotoUrl } from "@/lib/visitor-builds";

export function BuildReview() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const q = useQuery({ queryKey: ["admin", "visitor-builds", page], queryFn: async () => {
    const { data, error } = await supabase.from("visitor_builds").select("id,title,photo_path,approved,created_at").order("created_at", { ascending: false }).order("id").range(page * 12, page * 12 + 11);
    if (error) throw error;
    return Promise.all(data.map(async (build) => ({ ...build, url: await buildPhotoUrl(build.photo_path) })));
  } });
  const save = useMutation({ mutationFn: async ({ id, approved, remove }: { id: string; approved?: boolean; remove?: boolean }) => {
    const request = remove ? supabase.from("visitor_builds").delete().eq("id", id) : supabase.from("visitor_builds").update({ approved: approved ?? false }).eq("id", id);
    const { data, error } = await request.select("id");
    if (error || !data?.length) throw new Error("لم يتم الحفظ");
  }, onSuccess: () => { toast.success("تم تحديث المشاركة"); void qc.invalidateQueries({ queryKey: ["admin", "visitor-builds"] }); void qc.invalidateQueries({ queryKey: ["visitor-builds"] }); }, onError: () => toast.error("تعذّر تحديث المشاركة") });
  return <section className="mt-6 rounded-3xl border border-border bg-card p-6">
    <h2 className="text-2xl text-primary">مراجعة صور إبداعات الزوار</h2>
    <p className="mt-2 text-muted-foreground">الصور الجديدة خاصة بالفريق. الموافقة تعرض الصورة وعنوان الإبداع للجميع دون اسم الزائر.</p>
    {q.isPending && <p className="mt-5">جارٍ تحميل الصور…</p>}
    {q.isError && <div role="alert" className="mt-5">تعذّر تحميل الصور <Button variant="outline" onClick={() => void q.refetch()}>حاول مجدداً</Button></div>}
    {q.data?.length === 0 && <p className="mt-6">لا توجد مشاركات في هذه الصفحة.</p>}
    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{q.data?.map((build) => <article key={build.id} className="rounded-2xl border border-border p-4">
      <img src={build.url} alt={build.title} width={800} height={600} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-contain" />
      <h3 className="mt-3 text-xl text-primary">{build.title}</h3>
      <p className="mt-2 text-sm font-bold">{build.approved ? "معروضة للجميع" : "بانتظار الموافقة"}</p>
      <div className="mt-4 flex flex-wrap gap-2"><Button variant="gold" disabled={save.isPending} onClick={() => save.mutate({ id: build.id, approved: !build.approved })}>{build.approved ? "إخفاء الصورة" : "الموافقة والنشر"}</Button><Button variant="outline" disabled={save.isPending} onClick={() => { if (window.confirm("حذف هذه المشاركة من اللوحة؟")) save.mutate({ id: build.id, remove: true }); }}>حذف المشاركة</Button></div>
    </article>)}</div>
    <div className="mt-6 flex gap-3"><Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>السابق</Button><Button variant="outline" disabled={q.data?.length !== 12} onClick={() => setPage(page + 1)}>التالي</Button></div>
  </section>;
}
