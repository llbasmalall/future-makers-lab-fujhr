import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BarChart3, Bot, ImageIcon, PenLine, ShieldCheck, Sparkles, Terminal } from "lucide-react";

import { AiWorkspace } from "@/components/ai-workspace";
import { PageHero } from "@/components/site";
import { Button } from "@/components/ui/button";
import { AI_TOOLS, type AiTool } from "@/lib/ai-tools";

export const Route = createFileRoute("/lab")({
  validateSearch: (search: Record<string, unknown>): { tool?: AiTool } => {
    const tool = AI_TOOLS.find((t) => t === search["tool"]);
    return tool ? { tool } : {};
  },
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
  { icon: Sparkles, id: "app", en: "AI App Builder", ar: "صانع التطبيقات", text: "صف فكرتك بالعربية واحصل على تطبيق ذكي." },
  { icon: Bot, id: "chatbot", en: "AI Chatbot", ar: "المساعد الذكي", text: "أنشئ مساعداً متخصصاً في موضوع تختاره." },
  { icon: ImageIcon, id: "image", en: "AI Image Studio", ar: "استوديو الصور", text: "ولّد صوراً وتصاميم من وصف مكتوب." },
  { icon: PenLine, id: "content", en: "AI Content Creator", ar: "صانع المحتوى", text: "محتوى وعروض وأفكار في دقائق." },
  { icon: BarChart3, id: "data", en: "AI Data Assistant", ar: "مساعد البيانات", text: "حلّل بياناتك واستخرج النتائج." },
  { icon: Terminal, id: "prompt", en: "Prompt Playground", ar: "ملعب الأوامر", text: "مساحة حرّة لتجربة الأوامر الذكية." },
] as const;

function LabPage() {
  const { tool } = Route.useSearch();
  const active = TOOLS.find((t) => t.id === tool);
  return (
    <>
      <PageHero eyebrow="Virtual Future Makers Lab" title={active ? active.ar : "المختبر الافتراضي"}>
        {active ? active.text : "ست أدوات ذكاء اصطناعي. اختر واحدة وابدأ بدون سطر برمجة."}
      </PageHero>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        {active ? (
          <div className="mx-auto max-w-4xl">
            <Button asChild variant="outline" className="mb-8 rounded-full">
              <Link to="/lab">
                <ArrowRight /> كل الأدوات
              </Link>
            </Button>
            <AiWorkspace key={active.id} tool={active.id} />
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((t) => (
              <Link
                key={t.en}
                to="/lab"
                search={{ tool: t.id }}
                className="group rounded-3xl border border-border bg-card p-6 shadow-paper transition-transform hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary text-gold">
                  <t.icon className="size-7" />
                </span>
                <h2 className="mt-5 text-2xl text-primary">{t.ar}</h2>
                <p className="font-latin text-sm font-light text-muted-foreground">{t.en}</p>
                <p className="mt-3 text-muted-foreground">{t.text}</p>
                <span className="mt-4 inline-flex items-center gap-2 font-extrabold text-primary">
                  جرّبها <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-col gap-4 rounded-3xl bg-ink p-7 text-primary-foreground sm:flex-row sm:items-center">
          <ShieldCheck className="size-12 shrink-0 text-gold" />
          <div className="flex-1">
            <h2 className="text-2xl">الخصوصية أولاً</h2>
            <p className="mt-1 text-primary-foreground/80">
              ما تكتبه هنا يُرسل إلى خدمة ذكاء اصطناعي خارجية. لا تُدخل بيانات موظفين أو معلومات عمل حساسة، وراجع النتائج قبل استخدامها.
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
