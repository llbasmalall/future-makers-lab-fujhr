import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Lightbulb } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageHero } from "@/components/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { IDEA_FIELDS, IDEA_STATUS, makeTrackingCode } from "@/lib/content";

export const Route = createFileRoute("/ideas")({
  head: () => ({
    meta: [
      { title: "بنك الأفكار | مختبر صُنّاع المستقبل" },
      { name: "description", content: "شارك فكرتك مع فريق مختبر صُنّاع المستقبل وتابع حالتها برمز المتابعة." },
      { property: "og:title", content: "بنك الأفكار | مختبر صُنّاع المستقبل" },
      { property: "og:description", content: "أي موظف عنده فكرة يقدر يشاركها بسهولة ويتابعها." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IdeasPage,
});

function IdeasPage() {
  const [form, setForm] = useState({ owner: "", title: "", summary: "", field: "", problem: "" });
  const [code, setCode] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const send = useMutation({
    mutationFn: async () => {
      const tracking_code = makeTrackingCode();
      const { error } = await supabase.from("ideas").insert({
        tracking_code,
        owner_name: form.owner.trim(),
        title: form.title.trim(),
        summary: form.summary.trim(),
        field: form.field,
        problem: form.problem.trim() || null,
      });
      if (error) throw error;
      return tracking_code;
    },
    onSuccess: (c) => setCode(c),
    onError: () => toast.error("لم تُرسل الفكرة، حاول مرة أخرى"),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (form.owner.trim().length < 2) return void toast.error("اكتب اسمك");
    if (form.title.trim().length < 3) return void toast.error("اكتب عنواناً للفكرة");
    if (form.summary.trim().length < 5) return void toast.error("اشرح الفكرة باختصار");
    if (!form.field) return void toast.error("اختر المجال");
    send.mutate();
  }

  return (
    <>
      <PageHero eyebrow="Idea box" title="بنك الأفكار">
        كل مشروع كبير بدأ بسطر واحد. اكتب سطرك.
      </PageHero>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        {code ? (
          <div className="rounded-3xl bg-gold p-8 text-gold-foreground shadow-paper">
            <Lightbulb className="size-12" />
            <h2 className="mt-4 text-3xl font-black">وصلت فكرتك</h2>
            <p className="mt-2 font-bold opacity-80">احتفظ برمز المتابعة لتعرف حالة فكرتك لاحقاً:</p>
            <p className="mt-4 rounded-2xl bg-background px-6 py-4 text-center font-latin text-4xl font-semibold tracking-[0.25em] text-primary" dir="ltr">
              {code}
            </p>
            <Button
              className="mt-6"
              size="xl"
              onClick={() => {
                setCode(null);
                setForm({ owner: "", title: "", summary: "", field: "", problem: "" });
              }}
            >
              فكرة أخرى
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5 rounded-3xl border border-border bg-card p-6 shadow-paper sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="idea-owner">اسمك</Label>
                <Input id="idea-owner" value={form.owner} maxLength={80} onChange={(e) => set("owner")(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="idea-field">المجال</Label>
                <Select dir="rtl" value={form.field} onValueChange={set("field")}>
                  <SelectTrigger id="idea-field" className="w-full">
                    <SelectValue placeholder="اختر المجال" />
                  </SelectTrigger>
                  <SelectContent>
                    {IDEA_FIELDS.map((f) => (
                      <SelectItem key={f} value={f}>
                        {f}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="idea-title">عنوان الفكرة</Label>
              <Input id="idea-title" value={form.title} maxLength={120} onChange={(e) => set("title")(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="idea-summary">شرح مختصر</Label>
              <Textarea id="idea-summary" rows={4} value={form.summary} maxLength={1500} onChange={(e) => set("summary")(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="idea-problem">المشكلة التي تحلّها (اختياري)</Label>
              <Textarea id="idea-problem" rows={3} value={form.problem} maxLength={1000} onChange={(e) => set("problem")(e.target.value)} />
            </div>
            <Button type="submit" size="xl" className="w-full" disabled={send.isPending}>
              {send.isPending ? "جارٍ الإرسال…" : "أرسل الفكرة"}
            </Button>
          </form>
        )}
        <TrackIdea />
      </section>
    </>
  );
}

function TrackIdea() {
  const [code, setCode] = useState("");
  const track = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("get_idea_by_code", { _code: code });
      if (error) throw error;
      return data?.[0] ?? null;
    },
    onError: () => toast.error("تعذّر البحث، حاول مرة أخرى"),
  });

  return (
    <aside className="relative overflow-hidden rounded-3xl bg-primary p-7 text-primary-foreground shadow-paper">
      <div className="absolute inset-0 studs-gold opacity-40" aria-hidden />
      <div className="relative">
        <h2 className="text-2xl">تابع فكرتك</h2>
        <p className="mt-1 text-primary-foreground/80">أدخل رمز المتابعة الذي حصلت عليه.</p>
        <form
          className="mt-5 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (code.trim()) track.mutate();
          }}
        >
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            aria-label="رمز المتابعة"
            placeholder="ABCD2345"
            dir="ltr"
            maxLength={12}
            className="h-12 bg-background font-latin text-lg tracking-widest text-foreground md:text-lg"
          />
          <Button type="submit" variant="gold" className="h-12" disabled={track.isPending}>
            تحقّق
          </Button>
        </form>
        {track.isSuccess ? (
          track.data ? (
            <div className="mt-5 rounded-2xl bg-background p-5 text-foreground">
              <p className="font-extrabold text-primary">{track.data.title}</p>
              <p className="mt-2">
                الحالة:{" "}
                <span className="rounded-full bg-gold px-3 py-0.5 font-bold text-gold-foreground">
                  {IDEA_STATUS[track.data.status] ?? track.data.status}
                </span>
              </p>
              {track.data.team_note ? (
                <p className="mt-3 text-muted-foreground">ملاحظة الفريق: {track.data.team_note}</p>
              ) : null}
            </div>
          ) : (
            <p className="mt-5 rounded-2xl bg-background p-5 text-foreground">لا توجد فكرة بهذا الرمز.</p>
          )
        ) : null}
      </div>
    </aside>
  );
}
