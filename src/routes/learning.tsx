import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";

import { LoadError, PageHero } from "@/components/site";
import { Input } from "@/components/ui/input";
import { DAYS } from "@/lib/content";
import { workshopsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

type LearningSearch = { q?: string; field?: string };

export const Route = createFileRoute("/learning")({
  validateSearch: (search: Record<string, unknown>): LearningSearch => {
    const q = search["q"];
    const field = search["field"];
    return {
      ...(typeof q === "string" && q ? { q } : {}),
      ...(typeof field === "string" && field ? { field } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "الدورات والورش | مختبر صُنّاع المستقبل" },
      { name: "description", content: "مكتبة دورات وورش مختبر صُنّاع المستقبل مصنّفة حسب المجال والمستوى." },
      { property: "og:title", content: "الدورات والورش | مختبر صُنّاع المستقبل" },
      { property: "og:description", content: "ابحث عن دورة أو ورشة حسب المجال والمستوى." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workshopsQuery),
  errorComponent: LoadError,
  notFoundComponent: LoadError,
  component: LearningPage,
});

function LearningPage() {
  const { data } = useSuspenseQuery(workshopsQuery);
  const { q = "", field = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const fields = Array.from(new Set(data.map((w) => w.field)));

  function update(next: LearningSearch) {
    void navigate({
      to: ".",
      replace: true,
      search: {
        ...(next.q ? { q: next.q } : {}),
        ...(next.field ? { field: next.field } : {}),
      },
    });
  }

  const term = q.trim();
  const list = data.filter(
    (w) =>
      (!field || w.field === field) &&
      (!term || w.title.includes(term) || w.description.includes(term) || w.field.includes(term)),
  );

  return (
    <>
      <PageHero eyebrow="Learning hub" title="الدورات والورش">
        مكتبة المختبر: ابحث، اختر مجالك، وابدأ من المستوى الذي يناسبك.
      </PageHero>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => update({ q: e.target.value, field })}
            placeholder="ابحث عن دورة أو ورشة"
            aria-label="ابحث عن دورة أو ورشة"
            className="h-13 rounded-full bg-card pr-12 text-base md:text-base"
          />
        </div>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="المجال">
          {["", ...fields].map((f) => (
            <button
              key={f || "all"}
              type="button"
              aria-pressed={field === f}
              onClick={() => update({ q, field: f })}
              className={cn(
                "rounded-full border-2 px-4 py-1.5 text-sm font-bold transition-colors",
                field === f
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:border-gold",
              )}
            >
              {f || "الكل"}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <p className="mt-12 rounded-3xl border border-dashed border-border p-12 text-center text-muted-foreground">
            لا توجد نتائج مطابقة. جرّب كلمة أخرى.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {list.map((w) => (
              <article
                key={w.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-paper"
              >
                <div className="relative bg-primary p-5 text-primary-foreground">
                  <div className="absolute inset-0 studs-gold opacity-40" aria-hidden />
                  <div className="relative flex items-center justify-between gap-2 text-sm">
                    <span className="rounded-full bg-gold px-3 py-0.5 font-bold text-gold-foreground">
                      {w.kind}
                    </span>
                    <span className="text-gold">{w.level}</span>
                  </div>
                  <h2 className="relative mt-4 text-xl leading-snug">{w.title}</h2>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="flex-1 text-muted-foreground">{w.description}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4 text-sm">
                    <div>
                      <dt className="text-muted-foreground">المجال</dt>
                      <dd className="font-bold">{w.field}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">الموعد</dt>
                      <dd className="font-bold">
                        {DAYS[w.day_of_week] ?? ""}{" "}
                        <span className="font-latin tabular-nums">{w.start_time}</span>
                      </dd>
                    </div>
                  </dl>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
