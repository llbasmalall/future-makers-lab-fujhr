import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpenCheck, Check } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageHero } from "@/components/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { images, validateVisit, VISIT_REASONS } from "@/lib/content";
import { issuePassport } from "@/lib/passport";
import { statsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/visit")({
  head: () => ({
    meta: [
      { title: "سجّل زيارتك | مختبر صُنّاع المستقبل" },
      { name: "description", content: "تسجيل زيارة المختبر في ثوانٍ: اسمك وسبب الزيارة فقط." },
      { property: "og:title", content: "سجّل زيارتك | مختبر صُنّاع المستقبل" },
      { property: "og:description", content: "اسمك وسبب الزيارة فقط، وتحصل على بطاقة زائر." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VisitPage,
});

function VisitPage() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [reason, setReason] = useState("");
  const [done, setDone] = useState<{ id: string; number: number } | null>(null);

  const register = useMutation({
    mutationFn: async () => {
      const id = crypto.randomUUID();
      const { error } = await supabase.from("visits").insert({ id, name: name.trim(), reason });
      if (error) throw error;
      const stats = await qc.fetchQuery({ ...statsQuery, staleTime: 0 });
      return { id, number: stats.visitors };
    },
    onSuccess: (r) => {
      issuePassport({ name: name.trim(), reason, visitId: r.id, number: r.number });
      setDone(r);
      window.scrollTo({ top: 0 });
    },
    onError: () => toast.error("لم يتم التسجيل، حاول مرة أخرى"),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    const problem = validateVisit(name, reason);
    if (problem) {
      toast.error(problem);
      return;
    }
    register.mutate();
  }

  return (
    <>
      <PageHero eyebrow="Visitor pass" title="أهلاً بك في المختبر">
        خطوتان فقط: اسمك وسبب زيارتك. بدون حساب وبدون تعقيد.
      </PageHero>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-start">
        {done ? (
          <div className="rounded-3xl border border-border bg-card p-8 shadow-paper">
            <span className="inline-flex size-14 items-center justify-center rounded-full bg-gold text-gold-foreground">
              <Check className="size-7" />
            </span>
            <h2 className="mt-5 text-3xl font-black text-primary">تم تسجيل زيارتك</h2>
            <p className="mt-2 text-lg text-muted-foreground">
              أنت الزائر رقم{" "}
              <strong className="font-latin text-primary tabular-nums">{done.number}</strong>.
              جوازك جاهز لجمع أختام المحطات الست. صنعت شيئاً بقطع LEGO؟ صوّره وشاركه على لوحة الزوار.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="gold" size="xl">
                <Link to="/passport">
                  <BookOpenCheck /> افتح جوازك
                </Link>
              </Button>
              <Button asChild variant="outline" size="xl">
                <Link to="/wall">شارك صورة إبداعك</Link>
              </Button>
            </div>
            <Link
              to="/rate"
              search={{ v: done.id }}
              className="mt-5 inline-block font-bold text-primary underline underline-offset-4"
            >
              قبل أن تغادر، قيّم زيارتك
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-8">
            <div className="space-y-3">
              <Label htmlFor="visitor-name" className="text-xl font-extrabold text-primary">
                <span className="me-2 inline-flex size-8 items-center justify-center rounded-full bg-primary font-latin text-base text-primary-foreground">
                  1
                </span>
                ما اسمك؟
              </Label>
              <Input
                id="visitor-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                autoComplete="name"
                placeholder="اكتب اسمك هنا"
                className="h-14 rounded-2xl bg-card text-lg md:text-lg"
              />
            </div>

            <fieldset className="space-y-3">
              <legend className="text-xl font-extrabold text-primary">
                <span className="me-2 inline-flex size-8 items-center justify-center rounded-full bg-primary font-latin text-base text-primary-foreground">
                  2
                </span>
                ما سبب زيارتك؟
              </legend>
              <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="سبب الزيارة">
                {VISIT_REASONS.map((r) => {
                  const active = reason === r.label;
                  return (
                    <button
                      key={r.label}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setReason(r.label)}
                      className={cn(
                        "rounded-2xl border-2 px-4 py-3 text-start transition-all focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
                        active
                          ? "-translate-y-1 border-primary bg-primary text-primary-foreground shadow-paper"
                          : "border-border bg-card hover:border-gold",
                      )}
                    >
                      <span className="block font-extrabold">{r.label}</span>
                      <span className={cn("block text-sm", active ? "text-gold" : "text-muted-foreground")}>
                        {r.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <Button type="submit" variant="default" size="xl" className="w-full" disabled={register.isPending}>
              {register.isPending ? "جارٍ التسجيل…" : "سجّل زيارتي"}
            </Button>
          </form>
        )}

        {/* Live visitor pass */}
        <div className="lg:sticky lg:top-28">
          <div
            className="relative mx-auto max-w-sm ticket-notch overflow-hidden rounded-[2rem] bg-primary text-primary-foreground shadow-paper"
            style={{ rotate: done ? "0deg" : "-2deg" }}
            aria-label="بطاقة الزائر"
          >
            <div className="absolute inset-0 studs-gold opacity-50" aria-hidden />
            <div className="relative p-7">
              <div className="flex items-center justify-between">
                <img src={images.shield} alt="" className="h-14 rounded-xl bg-background p-1" />
                <p className="font-latin text-xs font-light uppercase tracking-[0.3em] text-gold">
                  Visitor pass
                </p>
              </div>
              <p className="mt-8 text-sm text-primary-foreground/70">الزائر</p>
              <p className="min-h-10 text-3xl font-black break-words">
                {name.trim() || <span className="text-primary-foreground/30">اسمك هنا</span>}
              </p>
              <p className="mt-5 text-sm text-primary-foreground/70">سبب الزيارة</p>
              <p className="min-h-8 text-xl font-bold text-gold">
                {reason || <span className="text-primary-foreground/30">—</span>}
              </p>
            </div>
            <div className="relative border-t-2 border-dashed border-gold/50 p-7 pt-6">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-sm text-primary-foreground/70">مختبر صُنّاع المستقبل</p>
                  <p className="font-latin text-sm font-light">Future Makers Lab</p>
                </div>
                <p className="font-latin text-4xl font-semibold text-gold tabular-nums">
                  {done ? `#${done.number}` : "#—"}
                </p>
              </div>
            </div>
            {done ? (
              <div className="pop-in absolute top-24 left-6 -rotate-8 rounded-xl border-4 border-gold px-4 py-1 text-xl font-black text-gold">
                مُسجَّل
              </div>
            ) : null}
          </div>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            بطاقتك تتكوّن أمامك وأنت تكتب
          </p>
        </div>
      </section>
    </>
  );
}
