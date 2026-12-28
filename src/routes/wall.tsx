import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { BuildUpload } from "@/components/build-upload";
import { LoadError } from "@/components/site";
import { Button } from "@/components/ui/button";
import { VisitorWall } from "@/components/visitor-wall";
import { visitorBuildsQuery } from "@/lib/visitor-builds";

export const Route = createFileRoute("/wall")({
  head: () => ({ meta: [
    { title: "لوحة إبداعات الزوار | مختبر صُنّاع المستقبل" },
    { name: "description", content: "صوّر إبداعك بقطع LEGO وشاركه على لوحة الزوار بعد موافقة فريق المختبر." },
    { property: "og:title", content: "لوحة إبداعات الزوار | مختبر صُنّاع المستقبل" },
    { property: "og:description", content: "إبداعات حقيقية صنعها زوار المختبر بقطع LEGO." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  validateSearch: z.object({ page: z.number().optional() }),
  loaderDeps: ({ search }) => ({ page: Math.max(1, Math.floor(search.page ?? 1)) }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(visitorBuildsQuery((deps.page - 1) * 12)),
  errorComponent: LoadError,
  notFoundComponent: LoadError,
  component: WallPage,
});
function WallPage() {
  const search = Route.useSearch();
  const page = Math.max(1, Math.floor(search.page ?? 1));
  const { data } = useSuspenseQuery(visitorBuildsQuery((page - 1) * 12));
  return <>
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 studs-gold opacity-20" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <p className="text-sm font-bold text-gold">من أيدي زوارنا</p>
        <h1 className="mt-3 text-5xl font-black sm:text-6xl">لوحة إبداعات الزوار</h1>
        <p className="mt-5 max-w-2xl text-lg text-primary-foreground/80">هنا نعرض صور ما تصنعونه بقطع LEGO، لا نقاط ولا قطع رقمية. ابنِ، صوّر، وشارك إبداعك معنا.</p>
        <VisitorWall offset={(page - 1) * 12} className="mt-10" />
        <nav aria-label="صفحات إبداعات الزوار" className="mt-6 flex gap-4">
          {page > 1 && <Button asChild variant="gold"><Link to="/wall" search={{ page: page - 1 }}>السابق</Link></Button>}
          {data.length === 12 && <Button asChild variant="gold"><Link to="/wall" search={{ page: page + 1 }}>التالي</Link></Button>}
        </nav>
      </div>
      <div className="h-3 bg-gold" aria-hidden />
    </section>
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6"><BuildUpload /></section>
  </>;
}
