import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageHero } from "@/components/site";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { LIKED_TAGS, STAR_LABELS, validStars } from "@/lib/content";
import { cn } from "@/lib/utils";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/rate")({
  validateSearch: (search: Record<string, unknown>): { v?: string } => {
    const v = search["v"];
    return typeof v === "string" && UUID.test(v) ? { v } : {};
  },
  head: () => ({
    meta: [
      { title: "قيّم زيارتك | مختبر صُنّاع المستقبل" },
      { name: "description", content: "قيّم زيارتك لمختبر صُنّاع المستقبل في ثلاث نقرات." },
      { property: "og:title", content: "قيّم زيارتك | مختبر صُنّاع المستقبل" },
      { property: "og:description", content: "رأيك يساعدنا نجعل زيارتك القادمة أجمل." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RatePage,
});

function RatePage() {
  const { v } = Route.useSearch();
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [liked, setLiked] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);

  const send = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("ratings").insert({
        stars,
        liked,
        comment: comment.trim() || null,
        visit_id: v ?? null,
      });
      if (error) throw error;
    },
    onSuccess: () => setSent(true),
    onError: () => toast.error("لم يُرسل التقييم، حاول مرة أخرى"),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!validStars(stars)) {
      toast.error("اختر عدد النجوم أولاً");
      return;
    }
    send.mutate();
  }

  const shown = hover || stars;

  return (
    <>
      <PageHero eyebrow="Your feedback" title="كيف كانت زيارتك؟">
        ثلاث نقرات فقط، ورأيك يصل مباشرة إلى فريق المختبر.
      </PageHero>

      <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        {sent ? (
          <div className="rounded-3xl bg-primary p-10 text-center text-primary-foreground shadow-paper">
            <Heart className="mx-auto size-14 fill-gold text-gold" />
            <h2 className="mt-4 text-4xl font-black">شكراً لك</h2>
            <p className="mt-2 text-primary-foreground/80">وصلنا تقييمك، وننتظرك في زيارة قادمة.</p>
            <Button asChild variant="gold" size="xl" className="mt-6">
              <Link to="/">العودة للرئيسية</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-10 rounded-3xl border border-border bg-card p-6 shadow-paper sm:p-10">
            <div className="text-center">
              <div
                className="flex justify-center gap-1 sm:gap-2"
                role="radiogroup"
                aria-label="عدد النجوم"
                dir="ltr"
                onMouseLeave={() => setHover(0)}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={stars === n}
                    aria-label={`${n} من 5`}
                    onMouseEnter={() => setHover(n)}
                    onClick={() => setStars(n)}
                    className="rounded-full p-1 transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
                  >
                    <Star
                      className={cn(
                        "size-12 transition-colors sm:size-16",
                        n <= shown ? "fill-gold text-gold" : "fill-muted text-secondary",
                      )}
                    />
                  </button>
                ))}
              </div>
              <p className="mt-4 text-2xl font-black text-primary" aria-live="polite">
                {STAR_LABELS[shown]}
              </p>
            </div>

            <fieldset>
              <legend className="text-lg font-extrabold text-primary">ما الذي أعجبك؟</legend>
              <p className="text-sm text-muted-foreground">اختياري، اختر ما تشاء</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {LIKED_TAGS.map((t) => {
                  const on = liked.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setLiked(on ? liked.filter((x) => x !== t) : [...liked, t])}
                      className={cn(
                        "rounded-full border-2 px-4 py-2 font-bold transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
                        on
                          ? "border-gold bg-gold text-gold-foreground"
                          : "border-border bg-background hover:border-gold",
                      )}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="space-y-2">
              <Label htmlFor="rate-comment" className="text-lg font-extrabold text-primary">
                كلمة للفريق
              </Label>
              <Textarea
                id="rate-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="اقتراح، ملاحظة، أو كلمة شكر (اختياري)"
                className="rounded-2xl"
              />
            </div>

            <Button type="submit" size="xl" className="w-full" disabled={send.isPending}>
              {send.isPending ? "جارٍ الإرسال…" : "أرسل التقييم"}
            </Button>
          </form>
        )}
      </section>
    </>
  );
}
