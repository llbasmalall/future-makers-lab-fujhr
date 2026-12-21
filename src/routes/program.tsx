import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, MapPin } from "lucide-react";

import { LoadError, PageHero } from "@/components/site";
import { Button } from "@/components/ui/button";
import { DAYS } from "@/lib/content";
import { workshopsQuery } from "@/lib/queries";

export const Route = createFileRoute("/program")({
  head: () => ({
    meta: [
      { title: "برنامج الأسبوع | مختبر صُنّاع المستقبل" },
      { name: "description", content: "جدول ورش ودورات وتحديات مختبر صُنّاع المستقبل لهذا الأسبوع." },
      { property: "og:title", content: "برنامج الأسبوع | مختبر صُنّاع المستقبل" },
      { property: "og:description", content: "الورش والدورات والجلسات والتحديات مع المواعيد والأماكن." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(workshopsQuery),
  errorComponent: LoadError,
  notFoundComponent: LoadError,
  component: ProgramPage,
});

function ProgramPage() {
  const { data } = useSuspenseQuery(workshopsQuery);
  const week = data.filter((w) => w.this_week);
  const days = DAYS.map((label, i) => ({ label, items: week.filter((w) => w.day_of_week === i) })).filter(
    (d, i) => i < 5 || d.items.length > 0,
  );

  return (
    <>
      <PageHero eyebrow="Weekly program" title="برنامج الأسبوع">
        كل ما يحدث في المختبر هذا الأسبوع، يوماً بيوم.
      </PageHero>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {days.map((d, di) => (
            <div key={d.label} className="flex flex-col">
              <div className="flex gap-2 px-5" aria-hidden>
                <span className="h-2.5 w-8 rounded-t-md bg-primary" />
                <span className="h-2.5 w-8 rounded-t-md bg-primary" />
              </div>
              <div className="rounded-t-2xl bg-primary px-5 py-3 text-primary-foreground">
                <p className="font-latin text-xs font-light text-gold tabular-nums">0{di + 1}</p>
                <h2 className="text-2xl">{d.label}</h2>
              </div>
              <div className="flex-1 space-y-3 rounded-b-2xl border border-t-0 border-border bg-card p-3 studs-maroon">
                {d.items.length === 0 ? (
                  <p className="rounded-xl bg-card p-4 text-sm text-muted-foreground">
                    مساحة حرّة للتجربة
                  </p>
                ) : (
                  d.items.map((w) => (
                    <article key={w.id} className="rounded-xl border border-border bg-card p-4 shadow-xs">
                      <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-xs font-bold text-accent-foreground">
                        {w.kind}
                      </span>
                      <h3 className="mt-2 leading-snug font-extrabold text-primary">{w.title}</h3>
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Clock className="size-4 shrink-0" />
                        <span className="font-latin tabular-nums">{w.start_time}</span>
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="size-4 shrink-0" />
                        {w.location}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="xl">
            <Link to="/visit">سجّل زيارتك واحضر</Link>
          </Button>
          <Button asChild variant="outline" size="xl">
            <Link to="/learning">كل الدورات والورش</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
