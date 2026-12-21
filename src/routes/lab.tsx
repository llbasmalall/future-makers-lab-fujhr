import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3, Bot, ImageIcon, PenLine, ShieldCheck, Sparkles, Terminal } from "lucide-react";

import { PageHero } from "@/components/site";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/lab")({
  head: () => ({
    meta: [
      { title: "المختبر الافتراضي | مختبر صُنّاع المستقبل" },
      { name: "description", content: "مختبر افتراضي لتجربة الذكاء الاصطناعي وصناعة أدوات ذكية بدون خبرة برمجية." },
      { property: "og:title", content: "المختبر الافتراضي | مختبر صُنّاع المستقبل" },
      { property: "og:description", content: "ست أدوات ذكية يبني بها الموظف تجربته ويشاركها." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LabPage,
});

const TOOLS = [
  { icon: Sparkles, en: "AI App Builder", ar: "صانع التطبيقات", text: "صف فكرتك بالعربية واحصل على تطبيق ذكي." },
  { icon: Bot, en: "AI Chatbot", ar: "المساعد الذكي", text: "أنشئ مساعداً متخصصاً في موضوع تختاره." },
  { icon: ImageIcon, en: "AI Image Studio", ar: "استوديو الصور", text: "ولّد صوراً وتصاميم من وصف مكتوب." },
  { icon: PenLine, en: "AI Content Creator", ar: "صانع المحتوى", text: "محتوى وعروض وأفكار في دقائق." },
  { icon: BarChart3, en: "AI Data Assistant", ar: "مساعد البيانات", text: "حلّل بياناتك واستخرج النتائج." },
  { icon: Terminal, en: "Prompt Playground", ar: "ملعب الأوامر", text: "مساحة حرّة لتجربة الأوامر الذكية." },
] as const;

function LabPage() {
  return (
    <>
      <PageHero eyebrow="Virtual Future Makers Lab" title="المختبر الافتراضي">
        اصنع أدواتك الذكية بدون سطر برمجة واحد، ثم شاركها واعرضها في معرض الأعمال.
      </PageHero>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t, i) => (
            <article
              key={t.en}
              className="relative rounded-3xl border border-border bg-card p-6 shadow-paper"
              style={{ rotate: `${i % 2 === 0 ? -0.7 : 0.7}deg` }}
            >
              <span className="absolute top-5 left-5 rounded-full bg-gold-soft px-3 py-1 text-xs font-black text-accent-foreground">
                قريباً
              </span>
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary text-gold">
                <t.icon className="size-7" />
              </span>
              <h2 className="mt-5 text-2xl text-primary">{t.ar}</h2>
              <p className="font-latin text-sm font-light text-muted-foreground">{t.en}</p>
              <p className="mt-3 text-muted-foreground">{t.text}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 rounded-3xl bg-ink p-7 text-primary-foreground sm:flex-row sm:items-center">
          <ShieldCheck className="size-12 shrink-0 text-gold" />
          <div className="flex-1">
            <h2 className="text-2xl">الخصوصية أولاً</h2>
            <p className="mt-1 text-primary-foreground/80">
              لا تُدخل بيانات العمل الحساسة في أي أداة ذكاء اصطناعي غير معتمدة من الدائرة.
            </p>
          </div>
          <Button asChild variant="gold" size="xl">
            <Link to="/ideas">اقترح أداة</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
