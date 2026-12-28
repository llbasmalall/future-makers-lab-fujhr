import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Blocks, Bot, Images, Lightbulb, Star } from "lucide-react";

import { Brick, LoadError, SectionTitle } from "@/components/site";
import { Button } from "@/components/ui/button";
import { VisitorWall } from "@/components/visitor-wall";
import { DAYS, images, projectImage } from "@/lib/content";
import { visitorBuildsQuery } from "@/lib/visitor-builds";
import { STATIONS } from "@/lib/passport";
import { projectsQuery, statsQuery, workshopsQuery } from "@/lib/queries";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "مختبر صُنّاع المستقبل | Future Makers Lab" },
      {
        name: "description",
        content:
          "منصة مختبر صُنّاع المستقبل: ورش ودورات، برنامج الأسبوع، عالم LEGO، معرض الأعمال، بنك الأفكار والمختبر الافتراضي.",
      },
      { property: "og:title", content: "مختبر صُنّاع المستقبل | Future Makers Lab" },
      {
        property: "og:description",
        content: "هنا تُصنع أفكار الغد – دائرة الموارد البشرية، حكومة الفجيرة.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(statsQuery),
      context.queryClient.ensureQueryData(visitorBuildsQuery()),
      context.queryClient.ensureQueryData(workshopsQuery),
      context.queryClient.ensureQueryData(projectsQuery),
    ]);
  },
  errorComponent: LoadError,
  notFoundComponent: LoadError,
  component: Index,
});

function Index() {
  const { data: stats } = useSuspenseQuery(statsQuery);
  const { data: workshops } = useSuspenseQuery(workshopsQuery);
  const { data: projects } = useSuspenseQuery(projectsQuery);
  const week = workshops.filter((w) => w.this_week).slice(0, 4);

  const numbers = [
    { n: stats.visitors, label: "زائر", tone: "maroon" },
    { n: stats.workshops, label: "ورشة ودورة", tone: "gold" },
    { n: stats.projects, label: "مشروع وابتكار", tone: "ink" },
    { n: stats.ideas, label: "فكرة", tone: "paper" },
  ] as const;

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="absolute inset-0 studs-gold opacity-50" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/50 px-4 py-1.5 font-latin text-xs font-light uppercase tracking-[0.3em] text-gold">
              Digital Innovation Hub
            </p>
            <h1 className="mt-6 text-5xl leading-[1.15] font-black sm:text-7xl">
              هنا تُصنع
              <br />
              <span className="relative inline-block text-gold">
                أفكار الغد
                <svg
                  aria-hidden
                  viewBox="0 0 300 20"
                  className="absolute -bottom-3 right-0 w-full text-gold"
                  fill="none"
                >
                  <path
                    d="M4 14 C 60 2, 110 20, 160 9 S 260 4, 296 12"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="mt-8 max-w-xl text-lg text-primary-foreground/80 sm:text-xl">
              مختبر صُنّاع المستقبل مساحة تجرّب فيها، تتعلّم، تبني بقطع LEGO، وتحوّل فكرتك
              إلى شيء حقيقي.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="gold" size="xl">
                <Link to="/visit">سجّل زيارتك في ثوانٍ</Link>
              </Button>
              <Button asChild variant="paper" size="xl">
                <Link to="/program">
                  برنامج الأسبوع <ArrowLeft />
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div
              className="float-slow overflow-hidden rounded-[2.5rem] border-4 border-gold shadow-paper"
              style={{ ["--tilt" as string]: "3deg" }}
            >
              <img
                src={images.hero}
                alt="مصباح من الورق المقصوص بداخله قطع بناء ومسنّنات وصاروخ"
                width={1152}
                height={1440}
                fetchPriority="high"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <div className="absolute -top-5 -right-3 -rotate-6 rounded-2xl bg-gold px-4 py-2 text-sm font-black text-gold-foreground shadow-paper">
              جرّب · تعلّم · ابتكر
            </div>
            <Link
              to="/rate"
              className="absolute -bottom-5 -left-2 flex rotate-3 items-center gap-2 rounded-2xl bg-background px-4 py-3 text-sm font-black text-primary shadow-paper"
            >
              <Star className="size-5 fill-gold text-gold" />
              {stats.ratings > 0 ? `${stats.avgStars} من 5 · تقييم الزوار` : "كن أول من يقيّم زيارته"}
            </Link>
          </div>
        </div>
        <div className="h-3 bg-gold" aria-hidden />
      </section>

      {/* NUMBERS */}
      <section className="mx-auto -mt-0 max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {numbers.map((s) => (
            <Brick key={s.label} tone={s.tone} studs={2}>
              <p className="font-latin text-5xl font-semibold tabular-nums sm:text-6xl">{s.n}</p>
              <p className="mt-1 text-lg font-bold opacity-80">{s.label}</p>
            </Brick>
          ))}
        </div>
      </section>

      {/* WEEK */}
      <section className="studs-maroon">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle eyebrow="This week" title="على طاولة المختبر هذا الأسبوع" />
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/program">
                الجدول كاملاً <ArrowLeft />
              </Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {week.map((w, i) => (
              <article
                key={w.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-paper transition-transform hover:-translate-y-1"
                style={{ rotate: `${i % 2 === 0 ? -1 : 1}deg` }}
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="rounded-full bg-primary px-3 py-1 font-bold text-primary-foreground">
                    {DAYS[w.day_of_week] ?? ""}
                  </span>
                  <span className="font-latin font-semibold text-maroon-soft tabular-nums">
                    {w.start_time}
                  </span>
                </div>
                <h3 className="mt-4 text-xl leading-snug text-primary">{w.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{w.location}</p>
                <span className="mt-4 inline-block rounded-full bg-gold-soft px-3 py-1 text-xs font-bold text-accent-foreground">
                  {w.kind}
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SPACES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionTitle eyebrow="Explore" title="أربع مساحات، وألف احتمال" />
        <div className="mt-8 grid gap-5 md:grid-cols-6">
          <Link
            to="/lego"
            className="group relative overflow-hidden rounded-3xl bg-ink text-primary-foreground md:col-span-4"
          >
            <img
              src={images.lego}
              alt="مدينة مصغّرة من قطع البناء"
              loading="lazy"
              className="h-72 w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink to-transparent p-6 pt-20">
              <Blocks className="size-8 text-gold" />
              <h3 className="mt-2 text-3xl">عالم LEGO</h3>
              <p className="text-primary-foreground/80">تحديات أسبوعية، أفكار تركيب، ومعرض لإبداعاتكم.</p>
            </div>
          </Link>
          <Link
            to="/ideas"
            className="flex flex-col justify-between rounded-3xl bg-gold p-6 text-gold-foreground transition-transform hover:-translate-y-1 md:col-span-2"
          >
            <Lightbulb className="size-10" />
            <div>
              <h3 className="mt-10 text-3xl">بنك الأفكار</h3>
              <p className="mt-1 font-bold opacity-80">عندك فكرة؟ اكتبها في دقيقة وتابع حالتها.</p>
            </div>
          </Link>
          <Link
            to="/lab"
            className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground transition-transform hover:-translate-y-1 md:col-span-2"
          >
            <div className="absolute inset-0 studs-gold opacity-50" aria-hidden />
            <Bot className="relative size-10 text-gold" />
            <div className="relative">
              <h3 className="mt-10 text-3xl">المختبر الافتراضي</h3>
              <p className="mt-1 text-primary-foreground/80">اصنع أدواتك الذكية بدون برمجة.</p>
            </div>
          </Link>
          <Link
            to="/gallery"
            className="rounded-3xl border border-border bg-card p-6 shadow-paper transition-transform hover:-translate-y-1 md:col-span-4"
          >
            <div className="flex items-center gap-3">
              <Images className="size-8 text-primary" />
              <h3 className="text-3xl text-primary">معرض الأعمال</h3>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {projects.slice(0, 3).map((p) => {
                const src = projectImage(p.image_key);
                return (
                  <figure key={p.id} className="overflow-hidden rounded-2xl bg-muted">
                    {src ? (
                      <img src={src} alt={p.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                    ) : (
                      <div className="aspect-[4/3] studs-maroon" />
                    )}
                    <figcaption className="truncate px-3 py-2 text-sm font-bold">{p.title}</figcaption>
                  </figure>
                );
              })}
            </div>
          </Link>
        </div>
      </section>

      {/* PASSPORT + WALL */}
      <section className="mx-auto grid max-w-7xl gap-5 px-4 pb-16 sm:px-6 lg:grid-cols-2">
        <div className="flex flex-col rounded-3xl bg-gold p-6 text-gold-foreground sm:p-8">
          <h2 className="text-4xl font-black">جواز المختبر</h2>
          <p className="mt-2 text-lg font-bold">
            امسح رمز كل محطة بكاميرا هاتفك، واجمع الأختام الستة.
          </p>
          <ol className="my-7 grid flex-1 grid-cols-2 content-center gap-3 sm:grid-cols-3">
            {STATIONS.map((st, i) => (
              <li
                key={st.id}
                className="rounded-2xl border-2 border-dashed border-gold-foreground/50 px-3 py-4 text-center"
              >
                <span className="font-latin text-lg font-semibold">{i + 1}</span>
                <span className="block text-xl font-black">{st.ar}</span>
              </li>
            ))}
          </ol>
          <Button asChild size="xl">
            <Link to="/passport">افتح جوازك</Link>
          </Button>
        </div>
        <div className="flex flex-col rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8">
          <h2 className="text-4xl font-black">جدار الزوار</h2>
          <p className="mt-2 text-lg text-primary-foreground/80">صور إبداعات LEGO التي صنعها زوار المختبر.</p>
          <VisitorWall compact className="my-6" />
          <Button asChild variant="gold" size="xl" className="mt-auto">
            <Link to="/wall">شاهد الجدار</Link>
          </Button>
        </div>
      </section>

      {/* RATE CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
          <div className="absolute inset-0 studs-gold opacity-50" aria-hidden />
          <div className="relative">
            <div className="flex justify-center gap-1" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="size-8 fill-gold text-gold" />
              ))}
            </div>
            <h2 className="mt-4 text-3xl font-black sm:text-5xl">زرتنا؟ رأيك يبني المختبر</h2>
            <p className="mx-auto mt-3 max-w-xl text-primary-foreground/80">
              تقييم من ثلاث نقرات يساعدنا نجعل زيارتك القادمة أجمل.
            </p>
            <Button asChild variant="gold" size="xl" className="mt-6">
              <Link to="/rate">قيّم زيارتك</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
