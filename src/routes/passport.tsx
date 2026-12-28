import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Award,
  Bot,
  Check,
  GraduationCap,
  Lightbulb,
  QrCode,
  RectangleGoggles,
  Star,
  ToyBrick,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { images } from "@/lib/content";
import {
  applyStamp,
  nextStation,
  stampCount,
  STATIONS,
  usePassport,
  type Passport,
  type StampResult,
  type Station,
} from "@/lib/passport";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/passport")({
  validateSearch: (search: Record<string, unknown>): { s?: string } => {
    const s = search["s"];
    return typeof s === "string" && s.length <= 12 ? { s } : {};
  },
  head: () => ({
    meta: [
      { title: "جواز المختبر | مختبر صُنّاع المستقبل" },
      { name: "description", content: "امسح رمز كل محطة واجمع الأختام الستة في جوازك الرقمي." },
      { property: "og:title", content: "جواز المختبر | مختبر صُنّاع المستقبل" },
      {
        property: "og:description",
        content: "ست محطات، ستة أختام، ورحلة من التعلّم إلى حماية الفكرة.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PassportPage,
});

const ICONS: Record<Station["id"], LucideIcon> = {
  bidyah: GraduationCap,
  sijji: RectangleGoggles,
  masafi: Lightbulb,
  dibba: Bot,
  marbah: ToyBrick,
  bithnah: Award,
};

function PassportPage() {
  const { s } = Route.useSearch();
  const navigate = useNavigate();
  const passport = usePassport();
  const [result, setResult] = useState<StampResult | null>(null);

  useEffect(() => {
    if (!s) return;
    setResult(applyStamp(s));
    // Drop the code from the address so a refresh or a shared link does not stamp again.
    void navigate({ to: "/passport", search: {}, replace: true });
  }, [s, navigate]);

  return (
    <div>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[0.85fr_1fr] lg:items-start lg:py-14">
        <div className="space-y-5 lg:sticky lg:top-28">
          {result ? <ScanResult result={result} passport={passport ?? null} /> : null}
          <Cover passport={passport} />
        </div>
        <StationMap
          passport={passport ?? null}
          fresh={result?.kind === "stamped" ? result.station.id : null}
        />
      </div>
    </div>
  );
}

function ScanResult({ result, passport }: { result: StampResult; passport: Passport | null }) {
  const next = passport ? nextStation(passport) : undefined;
  let title: string;
  let text: string;
  if (result.kind === "unknown") {
    title = "الرمز غير معروف";
    text = "امسح الرمز الموجود على لوحة المحطة مرة أخرى.";
  } else if (result.kind === "needs-passport" && !passport) {
    title = `وصلت إلى منطقة ${result.station.ar}`;
    text = "ختمك محفوظ. سجّل زيارتك ليصدر جوازك ويظهر الختم فيه.";
  } else if (result.kind === "already") {
    title = `ختم ${result.station.ar} موجود في جوازك`;
    text = next ? `محطتك التالية: منطقة ${next.ar}.` : "جمعت كل الأختام.";
  } else {
    title = `خُتم جوازك في ${result.station.ar}`;
    text = next ? `محطتك التالية: منطقة ${next.ar}.` : "كان هذا ختمك الأخير!";
  }
  return (
    <div role="status" className="rounded-2xl bg-gold p-5 text-gold-foreground">
      <p className="text-2xl font-black">{title}</p>
      <p className="mt-1 font-bold">{text}</p>
    </div>
  );
}

function Cover({ passport }: { passport: Passport | null | undefined }) {
  const count = passport ? stampCount(passport) : 0;
  const complete = count === STATIONS.length;
  return (
    <section className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-paper">
      <div className="absolute inset-0 studs-gold opacity-40" aria-hidden />
      <div className="relative p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <img
            src={images.shield}
            alt="شعار حكومة الفجيرة"
            className="h-16 w-auto shrink-0 rounded-xl bg-background p-1.5"
          />
          <div>
            <h1 className="text-3xl font-black text-gold sm:text-4xl">جواز المختبر</h1>
            <p className="font-latin font-light text-primary-foreground/80">Lab Passport</p>
          </div>
        </div>

        {passport === undefined ? (
          <p className="mt-8 min-h-40 text-primary-foreground/80">جارٍ فتح الجواز…</p>
        ) : passport === null ? (
          <div className="mt-7">
            <p className="text-xl leading-relaxed font-bold">
              ست محطات في المختبر، ولكل محطة ختم. سجّل زيارتك، وامسح رمز كل محطة بكاميرا هاتفك.
            </p>
            <Button asChild variant="gold" size="xl" className="mt-6 w-full">
              <Link to="/visit">أصدر جوازي</Link>
            </Button>
          </div>
        ) : (
          <>
            <dl className="mt-7 grid grid-cols-[1fr_auto] gap-4">
              <div className="min-w-0">
                <dt className="text-sm text-primary-foreground/80">حامل الجواز</dt>
                <dd className="text-3xl font-black break-words">{passport.name}</dd>
              </div>
              <div>
                <dt className="text-sm text-primary-foreground/80">رقم الزائر</dt>
                <dd className="font-latin text-3xl font-semibold text-gold tabular-nums">
                  {passport.number}
                </dd>
              </div>
            </dl>
            <div className="mt-6 flex gap-1.5" aria-hidden>
              {STATIONS.map((st) => (
                <span
                  key={st.id}
                  className={cn(
                    "h-3 flex-1 rounded-full",
                    passport.stamps[st.id] ? "bg-gold" : "bg-primary-foreground/20",
                  )}
                />
              ))}
            </div>
            <p className="mt-3 font-bold">
              {complete ? (
                "أكملت الرحلة كلها، من التعلّم إلى حماية الفكرة."
              ) : (
                <>
                  الأختام: <span className="font-latin tabular-nums">{count}</span> من{" "}
                  <span className="font-latin tabular-nums">{STATIONS.length}</span>
                </>
              )}
            </p>
            {complete ? (
              <Button asChild variant="gold" size="xl" className="mt-5 w-full">
                <Link to="/rate" search={{ v: passport.visitId }}>
                  <Star /> قيّم زيارتك
                </Link>
              </Button>
            ) : (
              <p className="mt-5 flex items-start gap-3 rounded-2xl bg-maroon-deep p-4">
                <QrCode className="size-7 shrink-0 text-gold" />
                <span>افتح كاميرا هاتفك ووجّهها إلى رمز المحطة، ثم اضغط الرابط الذي يظهر.</span>
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">
              <Link to="/wall" className="underline underline-offset-4 hover:text-gold">
                قطعتي على جدار الزوار
              </Link>
              <Link to="/visit" className="underline underline-offset-4 hover:text-gold">
                جواز لزائر آخر
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

const ROW = 144;

function StationMap({ passport, fresh }: { passport: Passport | null; fresh: string | null }) {
  const next = passport ? nextStation(passport) : undefined;
  const x = (i: number) => (i % 2 === 0 ? 35 : 65);
  const y = (i: number) => i * ROW + ROW / 2;
  const path = STATIONS.slice(1).reduce(
    (d, _, i) =>
      `${d} C ${x(i)} ${y(i) + ROW * 0.6}, ${x(i + 1)} ${y(i + 1) - ROW * 0.6}, ${x(i + 1)} ${y(i + 1)}`,
    `M ${x(0)} 0 L ${x(0)} ${y(0)}`,
  );

  return (
    <section aria-labelledby="map-title">
      <h2 id="map-title" className="text-3xl font-black text-primary">
        خريطة المحطات
      </h2>
      <p className="mt-1 text-muted-foreground">من التعلّم إلى حماية الفكرة</p>
      <div className="relative mt-5">
        <svg
          aria-hidden
          viewBox={`0 0 100 ${ROW * STATIONS.length}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          fill="none"
        >
          <path
            d={path}
            className="stroke-chart-4"
            strokeWidth="20"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={path}
            className="stroke-primary"
            strokeWidth="3"
            strokeDasharray="10 9"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <ol className="relative">
          {STATIONS.map((st, i) => {
            const Icon = ICONS[st.id];
            const at = passport?.stamps[st.id];
            const right = i % 2 === 0;
            return (
              <li key={st.id} className="relative" style={{ height: ROW }}>
                <span
                  className={cn(
                    "absolute top-1/2 flex size-22 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 ring-4 ring-background",
                    at
                      ? "border-gold bg-gold text-gold-foreground"
                      : "border-primary bg-primary text-primary-foreground",
                    next?.id === st.id && "outline-3 outline-offset-6 outline-gold outline-dashed",
                  )}
                  style={{ left: `${x(i)}%` }}
                >
                  <Icon className="size-10" strokeWidth={1.6} />
                  <span
                    className="absolute -top-2 -right-2 flex size-8 items-center justify-center rounded-full border-2 border-primary bg-background font-latin font-semibold text-primary"
                    aria-hidden
                  >
                    {at ? <Check className="size-5" strokeWidth={3} /> : i + 1}
                  </span>
                </span>
                <div
                  className={cn(
                    "absolute inset-y-0 flex flex-col justify-center",
                    right
                      ? "right-0 left-[52%] items-start"
                      : "right-[52%] left-0 items-end text-left",
                  )}
                >
                  <h3 className="text-2xl leading-tight font-black text-primary">{st.ar}</h3>
                  <p className="font-latin text-sm text-maroon-soft" dir="ltr">
                    {st.en}
                  </p>
                  <p className="text-sm leading-snug font-bold">{st.topic}</p>
                  {at ? (
                    <span
                      className={cn(
                        "mt-1.5 -rotate-3 rounded-md border-2 border-primary px-2 text-sm font-black text-primary",
                        fresh === st.id && "pop-in",
                      )}
                    >
                      خُتم{" "}
                      <span className="font-latin tabular-nums" dir="ltr">
                        {new Date(at).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "2-digit",
                        })}
                      </span>
                    </span>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
