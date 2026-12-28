import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { images } from "@/lib/content";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "الرئيسية" },
  { to: "/passport", label: "جواز المختبر" },
  { to: "/learning", label: "الدورات والورش" },
  { to: "/program", label: "برنامج الأسبوع" },
  { to: "/lego", label: "عالم LEGO" },
  { to: "/gallery", label: "معرض الأعمال" },
  { to: "/ideas", label: "بنك الأفكار" },
  { to: "/lab", label: "المختبر الافتراضي" },
] as const;

const MOBILE_EXTRA = [
  { to: "/wall", label: "جدار الزوار" },
  { to: "/rate", label: "قيّم زيارتك" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 py-2 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <img src={images.shield} alt="شعار حكومة الفجيرة" className="h-12 w-auto shrink-0" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-base font-extrabold text-primary sm:text-lg">
              مختبر صُنّاع المستقبل
            </span>
            <span className="block truncate font-latin text-xs font-light tracking-wide text-muted-foreground">
              Future Makers Lab
            </span>
          </span>
        </Link>

        <nav className="ms-auto hidden items-center gap-1 xl:flex" aria-label="التنقل الرئيسي">
          {/* The logo already links home, which leaves room for the other pages. */}
          {NAV.slice(1).map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: true }}
              className="rounded-full px-2.5 py-2 text-sm whitespace-nowrap font-bold text-foreground/75 transition-colors hover:bg-gold-soft hover:text-primary data-[status=active]:bg-primary data-[status=active]:text-primary-foreground"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <Button asChild variant="gold" className="ms-auto rounded-full xl:ms-2">
          <Link to="/visit">سجّل زيارتك</Link>
        </Button>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="xl:hidden" aria-label="القائمة">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72">
            <SheetTitle className="px-4 pt-4 text-primary">القائمة</SheetTitle>
            <nav className="flex flex-col gap-1 p-4" aria-label="قائمة الجوال">
              {[...NAV, ...MOBILE_EXTRA].map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  activeOptions={{ exact: true }}
                  className="rounded-xl px-4 py-3 font-bold hover:bg-gold-soft data-[status=active]:bg-primary data-[status=active]:text-primary-foreground"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[auto_1fr_auto] md:items-center">
        <img
          src={images.logo}
          alt="دائرة الموارد البشرية – حكومة الفجيرة"
          className="h-28 w-auto rounded-2xl bg-background p-3"
          loading="lazy"
        />
        <div>
          <p className="text-xl font-extrabold">مختبر صُنّاع المستقبل</p>
          <p className="font-latin text-sm font-light text-primary-foreground/70">
            Future Makers Lab · Digital Innovation Hub
          </p>
          <p className="mt-3 max-w-md text-sm text-primary-foreground/70">
            مساحة دائرة الموارد البشرية بحكومة الفجيرة للتجربة والتعلّم وصناعة الأفكار.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="gold" className="rounded-full">
            <Link to="/visit">سجّل زيارتك</Link>
          </Button>
          <Button asChild variant="paper" className="rounded-full">
            <Link to="/rate">قيّم زيارتك</Link>
          </Button>
          <Button asChild variant="paper" className="rounded-full">
            <Link to="/wall">جدار الزوار</Link>
          </Button>
        </div>
      </div>
      <div className="h-2 bg-primary" />
    </footer>
  );
}

export function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 studs-gold opacity-60" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="font-latin text-sm font-light uppercase tracking-[0.3em] text-gold">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl leading-tight font-black sm:text-6xl">{title}</h1>
        {children ? (
          <div className="mt-5 max-w-2xl text-lg text-primary-foreground/80">{children}</div>
        ) : null}
      </div>
      <div className="h-3 bg-gold" aria-hidden />
    </section>
  );
}

/** A card shaped like a building brick: studs on top, flat body. */
export function Brick({
  tone = "paper",
  studs = 3,
  className,
  children,
}: {
  tone?: "paper" | "maroon" | "gold" | "ink";
  studs?: number;
  className?: string;
  children: ReactNode;
}) {
  const tones = {
    paper: "bg-card text-card-foreground border border-border",
    maroon: "bg-primary text-primary-foreground",
    gold: "bg-gold text-gold-foreground",
    ink: "bg-ink text-primary-foreground",
  } as const;
  const studTones = {
    paper: "bg-secondary",
    maroon: "bg-primary",
    gold: "bg-gold",
    ink: "bg-ink",
  } as const;
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex gap-2 px-6" aria-hidden>
        {Array.from({ length: studs }, (_, i) => (
          <span key={i} className={cn("h-2.5 w-8 rounded-t-md", studTones[tone])} />
        ))}
      </div>
      <div className={cn("flex-1 rounded-2xl p-6 shadow-paper", tones[tone])}>{children}</div>
    </div>
  );
}

export function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="font-latin text-xs font-light uppercase tracking-[0.3em] text-maroon-soft">
        {eyebrow}
      </p>
      <h2 className="mt-1 text-3xl font-black text-primary sm:text-4xl">{title}</h2>
      <span className="mt-3 block h-1.5 w-16 rounded-full bg-gold" aria-hidden />
    </div>
  );
}

export function LoadError() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xl font-bold text-primary">تعذّر تحميل المحتوى</p>
      <p className="mt-2 text-muted-foreground">حدّث الصفحة وحاول مرة أخرى.</p>
    </div>
  );
}
