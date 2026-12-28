import { useSuspenseQuery } from "@tanstack/react-query";
import { Camera } from "lucide-react";
import { cn } from "@/lib/utils";
import { visitorBuildsQuery } from "@/lib/visitor-builds";

export function VisitorWall({ className, offset = 0, compact = false }: { className?: string; offset?: number; compact?: boolean }) {
  const { data } = useSuspenseQuery(visitorBuildsQuery(offset));
  if (!data.length) return <div className={cn("rounded-3xl border-2 border-dashed border-gold/50 p-10 text-center", className)}>
    <Camera className="mx-auto size-12 text-gold" />
    <p className="mt-4 text-2xl font-black">هنا مكان إبداعك</p>
    <p className="mt-2">ابنِ شيئاً بقطع LEGO، صوّره وشاركه. تظهر الصور هنا بعد موافقة الفريق.</p>
  </div>;
  return <div className={cn("grid gap-5 sm:grid-cols-2", !compact && "lg:grid-cols-3", className)}>
    {(compact ? data.slice(0, 4) : data).map((build) => <figure key={build.id} className="overflow-hidden rounded-2xl border-4 border-gold bg-card p-2 text-card-foreground shadow-paper">
      <img src={build.url} alt={build.title} width={800} height={600} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-contain" />
      <figcaption className="px-3 py-4 text-xl font-black text-primary">{build.title}</figcaption>
    </figure>)}
  </div>;
}
