import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { ProjectCard } from "@/components/project-card";
import { LoadError, PageHero } from "@/components/site";
import { projectsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/gallery")({
  validateSearch: (search: Record<string, unknown>): { cat?: string } => {
    const cat = search["cat"];
    return typeof cat === "string" && cat ? { cat } : {};
  },
  head: () => ({
    meta: [
      { title: "معرض الأعمال | مختبر صُنّاع المستقبل" },
      { name: "description", content: "مشاريع وابتكارات منتسبي مختبر صُنّاع المستقبل." },
      { property: "og:title", content: "معرض الأعمال | مختبر صُنّاع المستقبل" },
      { property: "og:description", content: "استعرض إنجازات ومشاريع فرق المختبر حسب التصنيف." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(projectsQuery),
  errorComponent: LoadError,
  notFoundComponent: LoadError,
  component: GalleryPage,
});

function GalleryPage() {
  const { data } = useSuspenseQuery(projectsQuery);
  const { cat = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const cats = Array.from(new Set(data.map((p) => p.category)));
  const list = cat ? data.filter((p) => p.category === cat) : data;

  return (
    <>
      <PageHero eyebrow="Innovation gallery" title="معرض الأعمال">
        ما صنعته أيدي وعقول منتسبي المختبر.
      </PageHero>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="التصنيف">
          {["", ...cats].map((c) => (
            <button
              key={c || "all"}
              type="button"
              aria-pressed={cat === c}
              onClick={() => void navigate({ to: ".", replace: true, search: c ? { cat: c } : {} })}
              className={cn(
                "rounded-full border-2 px-4 py-1.5 text-sm font-bold transition-colors",
                cat === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:border-gold",
              )}
            >
              {c || "الكل"}
            </button>
          ))}
        </div>
        {list.length === 0 ? (
          <p className="mt-12 rounded-3xl border border-dashed border-border p-12 text-center text-muted-foreground">
            لا توجد أعمال في هذا التصنيف بعد.
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
