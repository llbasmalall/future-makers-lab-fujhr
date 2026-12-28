import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import brickBase from "@/assets/brick-base.jpg";
import brickBond from "@/assets/brick-bond.jpg";
import brickBridge from "@/assets/brick-bridge.jpg";
import brickDetail from "@/assets/brick-detail.jpg";
import brickFort from "@/assets/brick-fort.jpg";
import brickOffice from "@/assets/brick-office.jpg";
import { ProjectCard } from "@/components/project-card";
import { Brick, LoadError, SectionTitle } from "@/components/site";
import { Button } from "@/components/ui/button";
import { images } from "@/lib/content";
import { projectsQuery } from "@/lib/queries";

export const Route = createFileRoute("/lego")({
  head: () => ({
    meta: [
      { title: "عالم LEGO | مختبر صُنّاع المستقبل" },
      { name: "description", content: "أفكار تركيب، تحديات أسبوعية وشهرية، ومعرض لإبداعات LEGO في المختبر." },
      { property: "og:title", content: "عالم LEGO | مختبر صُنّاع المستقبل" },
      { property: "og:description", content: "مساحة مستقلة للإبداع بقطع LEGO: أفكار، تحديات ومعرض." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(projectsQuery),
  errorComponent: LoadError,
  notFoundComponent: LoadError,
  component: LegoPage,
});

const IDEAS = [
  { image: brickOffice, alt: "مكتب من قطع البناء فيه شاشة وكرسي وروبوت مساعد", tone: "maroon", tag: "تحدي الأسبوع", title: "مكتب المستقبل", text: "كيف سيبدو مكتبك بعد عشر سنوات؟ ابنِه في 20 دقيقة." },
  { image: brickBridge, alt: "جسر من عشرين قطعة فوقه كوب ماء", tone: "gold", tag: "فكرة سريعة", title: "جسر بعشرين قطعة", text: "أطول جسر يتحمّل كوب ماء، بعشرين قطعة فقط." },
  { image: brickFort, alt: "قلعة من قطع البناء بجانب جبل ونخلة", tone: "ink", tag: "تحدي الشهر", title: "رمز من الفجيرة", text: "قلعة، صقر، أو جبل: اختر رمزاً وابنِه مع فريقك." },
] as const;

const STEPS = [
  { image: brickBase, alt: "برج ثابت على قاعدة عريضة بجانب برج نحيف سقط", n: "1", title: "ابدأ بقاعدة ثابتة", text: "قاعدة عريضة تعني مجسّماً لا يسقط." },
  { image: brickBond, alt: "جدار متشابك متماسك بجانب أعمدة منفصلة تميل", n: "2", title: "شبّك القطع كالطوب", text: "لا تضع الفواصل فوق بعضها، التشبيك يقوّي البناء." },
  { image: brickDetail, alt: "بيت من قطع البناء مزيّن بالزهور والنوافذ", n: "3", title: "أضف التفاصيل في النهاية", text: "الشكل العام أولاً، ثم الألوان واللمسات." },
] as const;

function LegoPage() {
  const { data } = useSuspenseQuery(projectsQuery);
  const builds = data.filter((p) => p.is_lego);

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-primary-foreground">
        <div className="absolute inset-0 studs-gold opacity-40" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="font-latin text-sm font-light uppercase tracking-[0.3em] text-gold">LEGO Makers</p>
            <h1 className="mt-3 text-5xl leading-tight font-black sm:text-7xl">
              قطعة فوق قطعة،
              <br />
              <span className="text-gold">تولد فكرة</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-primary-foreground/80">
              ركن مستقل للّعب الجاد: تحديات، أفكار تركيب، ومعرض يحتفي بما تبنيه.
            </p>
            <Button asChild variant="gold" size="xl" className="mt-7">
              <Link to="/visit">تعال وابنِ معنا</Link>
            </Button>
          </div>
          <img
            src={images.lego}
            alt="مدينة مصغّرة من قطع البناء بألوان العنابي والذهبي"
            width={1472}
            height={1104}
            fetchPriority="high"
            className="rotate-2 rounded-[2.5rem] border-4 border-gold shadow-paper"
          />
        </div>
        <div className="h-3 bg-gold" aria-hidden />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionTitle eyebrow="Build ideas" title="أفكار وتحديات التركيب" />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {IDEAS.map((c) => (
            <Brick key={c.title} tone={c.tone} studs={4}>
              <img src={c.image} alt={c.alt} width={1200} height={900} loading="lazy" className="mb-5 aspect-[4/3] w-full rounded-xl object-cover" />
              <p className="text-sm font-bold opacity-80">{c.tag}</p>
              <h3 className="mt-2 text-2xl">{c.title}</h3>
              <p className="mt-2 opacity-85">{c.text}</p>
            </Brick>
          ))}
        </div>
      </section>

      <section className="studs-maroon">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <SectionTitle eyebrow="Learn to build" title="تعلّم التركيب في ثلاث قواعد" />
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-3xl border border-border bg-card p-6 shadow-paper">
                <img src={s.image} alt={s.alt} width={1200} height={900} loading="lazy" className="mb-4 aspect-[4/3] w-full rounded-2xl object-cover" />
                <span className="font-latin text-5xl font-semibold text-gold">{s.n}</span>
                <h3 className="mt-2 text-xl text-primary">{s.title}</h3>
                <p className="mt-1 text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionTitle eyebrow="LEGO gallery" title="معرض LEGO" />
        {builds.length === 0 ? (
          <p className="mt-8 rounded-3xl border border-dashed border-border p-12 text-center text-muted-foreground">
            لم تُضف إبداعات بعد. كن أول من يبني.
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {builds.map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} />
            ))}
          </div>
        )}
        <p className="mt-8 rounded-2xl bg-gold-soft p-5 font-bold text-accent-foreground">
          صوّرت إبداعك؟ اعرضه على فريق المختبر في زيارتك ليضيفه إلى المعرض.
        </p>
      </section>
    </>
  );
}
