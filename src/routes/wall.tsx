import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { LoadError } from "@/components/site";
import { Button } from "@/components/ui/button";
import { VisitorWall } from "@/components/visitor-wall";
import { usePassport } from "@/lib/passport";
import { statsQuery } from "@/lib/queries";
import { wallState } from "@/lib/wall";

export const Route = createFileRoute("/wall")({
  head: () => ({
    meta: [
      { title: "جدار الزوار | مختبر صُنّاع المستقبل" },
      {
        name: "description",
        content: "كل زائر يضيف قطعة إلى جدار رقمي يكبر مع كل زيارة ويكشف لوحة جديدة.",
      },
      { property: "og:title", content: "جدار الزوار | مختبر صُنّاع المستقبل" },
      { property: "og:description", content: "كل زيارة قطعة، وكل القطع لوحة واحدة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(statsQuery),
  errorComponent: LoadError,
  notFoundComponent: LoadError,
  component: WallPage,
});

function WallPage() {
  // Kept fresh so the page can stay open on a screen in the lab.
  const { data: stats } = useSuspenseQuery({ ...statsQuery, refetchInterval: 20_000 });
  const passport = usePassport();
  const { laid, remaining } = wallState(stats.visitors);

  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 studs-gold opacity-40" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_1.7fr] lg:py-14">
        <div>
          <h1 className="text-5xl leading-tight font-black sm:text-6xl">جدار الزوار</h1>
          <p className="mt-4 text-lg text-primary-foreground/80">
            كل زيارة تضع قطعة واحدة. ومع كل زائر جديد يظهر جزء آخر من اللوحة.
          </p>
          <p className="mt-6 text-gold">
            <span className="font-latin text-7xl font-semibold tabular-nums">{laid}</span>{" "}
            <span className="text-xl font-bold">قطعة على الجدار</span>
          </p>
          <p className="mt-1 text-primary-foreground/80">
            {remaining > 0 ? (
              <>
                القطع المتبقية لتكتمل اللوحة:{" "}
                <span className="font-latin font-semibold tabular-nums">{remaining}</span>
              </>
            ) : (
              "اكتملت اللوحة! الزائر القادم يبدأ لوحة جديدة."
            )}
          </p>
          {passport?.number ? (
            <p className="mt-4 font-bold">
              قطعتك رقم{" "}
              <span className="font-latin font-semibold text-gold tabular-nums">
                {passport.number}
              </span>
              ، ومحاطة بإطار أبيض ما دامت لوحتها معروضة.
            </p>
          ) : null}
          <Button asChild variant="gold" size="xl" className="mt-7">
            {passport ? <Link to="/passport">افتح جوازك</Link> : <Link to="/visit">ضع قطعتك</Link>}
          </Button>
        </div>
        <VisitorWall visitors={stats.visitors} className="shadow-paper" />
      </div>
      <div className="h-3 bg-gold" aria-hidden />
    </section>
  );
}
