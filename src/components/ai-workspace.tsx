import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Copy, Download, FileUp, LoaderCircle, RotateCcw, Send } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  extractHtml,
  FAILURE_TEXT,
  LIMITS,
  lockDownHtml,
  trimHistory,
  type AiMessage,
  type AiTool,
} from "@/lib/ai-tools";
import { askAi } from "@/lib/ai.functions";
import { usePassport } from "@/lib/passport";
import { cn } from "@/lib/utils";

type Setup = {
  ask: string;
  placeholder: string;
  examples: readonly string[];
  send: string;
  waiting: string;
  context?: { label: string; placeholder: string; required: string };
};

const SETUP: Record<AiTool, Setup> = {
  app: {
    ask: "ما التطبيق الذي تريده؟",
    placeholder: "مثال: تطبيق يختار اسماً عشوائياً من قائمة الحاضرين",
    examples: [
      "عجلة أسماء لاختيار فائز من الحضور",
      "مؤقّت لجلسة عصف ذهني من ثلاث مراحل",
      "قائمة مهام لاستقبال موظف جديد",
    ],
    send: "ابنِ التطبيق",
    waiting: "نبني تطبيقك، وقد يستغرق ذلك دقيقة…",
  },
  chatbot: {
    ask: "اسأل مساعدك",
    placeholder: "اكتب سؤالك هنا",
    examples: ["عرّفني بنفسك وبما تستطيع أن تساعدني فيه", "ما أول خطوة تنصحني بها؟"],
    send: "أرسل",
    waiting: "المساعد يكتب…",
    context: {
      label: "من هو مساعدك؟",
      placeholder:
        "مثال: مدرّب يساعد الموظفين على تحضير عرض تقديمي قصير، أسلوبه ودود ويسأل قبل أن يقترح",
      required: "صف مساعدك أولاً",
    },
  },
  image: {
    ask: "صف الصورة التي تتخيّلها",
    placeholder: "مثال: قلعة من قطع البناء بين الجبال وقت الغروب",
    examples: [
      "قلعة من قطع البناء بين الجبال وقت الغروب",
      "مختبر ابتكار مستقبلي بألوان عنابية وذهبية",
      "ملصق بلا كلمات عن العمل الجماعي بأسلوب الورق المقصوص",
    ],
    send: "ارسم الصورة",
    waiting: "نرسم صورتك…",
  },
  content: {
    ask: "ماذا تريد أن تكتب؟",
    placeholder: "اذكر النوع والجمهور والنقاط المهمة",
    examples: [
      "دعوة قصيرة للموظفين لحضور ورشة عن الذكاء الاصطناعي",
      "مخطط عرض من ست شرائح عن بيئة العمل الإيجابية",
      "عشر أفكار لأنشطة يوم الابتكار",
    ],
    send: "اكتب المحتوى",
    waiting: "نكتب المحتوى…",
  },
  data: {
    ask: "ماذا تريد أن تعرف من البيانات؟",
    placeholder: "مثال: ما أكثر ورشة حضوراً؟ وما الاتجاه العام؟",
    examples: ["لخّص أهم ثلاث نتائج", "ما القيم الناقصة أو الغريبة؟"],
    send: "حلّل",
    waiting: "نقرأ بياناتك…",
    context: {
      label: "البيانات",
      placeholder: "الصق جدولاً من Excel هنا، أو ارفع ملف CSV",
      required: "أضف البيانات أولاً",
    },
  },
  prompt: {
    ask: "اكتب أمرك",
    placeholder: "جرّب، ثم غيّر كلمة واحدة وقارن النتيجة",
    examples: [
      "اشرح الذكاء الاصطناعي لطفل في السابعة",
      "اشرح الذكاء الاصطناعي لمدير لديه دقيقة واحدة",
    ],
    send: "أرسل",
    waiting: "ننتظر الرد…",
  },
};

type Turn = AiMessage & { image?: string | undefined };

function save(name: string, href: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
}

export function AiWorkspace({ tool }: { tool: AiTool }) {
  const setup = SETUP[tool];
  const passport = usePassport();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [context, setContext] = useState("");
  const end = useRef<HTMLDivElement>(null);

  const ask = useMutation({
    mutationFn: async (content: string) => {
      const history = trimHistory([
        ...turns.map(({ role, content: c }) => ({ role, content: c })),
        { role: "user", content },
      ]);
      const reply = await askAi({
        data: {
          tool,
          visitId: passport?.visitId ?? "",
          context: context.trim(),
          messages: history,
        },
      });
      if (!reply.ok) throw new Error(FAILURE_TEXT[reply.reason]);
      return reply;
    },
    onSuccess: (reply, content) => {
      setTurns((t) => [
        ...t,
        { role: "user", content },
        { role: "assistant", content: reply.text, image: reply.image },
      ]);
      setDraft("");
    },
  });

  useEffect(() => {
    if (turns.length || ask.isPending)
      end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [turns.length, ask.isPending]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (ask.isPending) return;
    if (setup.context && !context.trim()) return void toast.error(setup.context.required);
    if (!draft.trim()) return void toast.error("اكتب طلبك أولاً");
    ask.mutate(draft.trim());
  }

  async function loadFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const text = await file.text();
    if (text.length > LIMITS.context) toast.warning("الملف كبير، فأخذنا الجزء الأول منه فقط");
    setContext(text.slice(0, LIMITS.context));
  }

  if (passport === undefined)
    return <p className="py-10 text-center text-muted-foreground">جارٍ فتح الأداة…</p>;
  if (passport === null) {
    return (
      <div className="rounded-3xl bg-gold p-8 text-gold-foreground">
        <h2 className="text-3xl font-black">سجّل زيارتك لتفتح الأدوات</h2>
        <p className="mt-2 text-lg font-bold">اسمك وسبب زيارتك فقط، ثم عد إلى هنا وابدأ التجربة.</p>
        <Button asChild size="xl" className="mt-6">
          <Link to="/visit">سجّل زيارتي</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {setup.context ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor="ai-context" className="text-lg font-extrabold text-primary">
              {setup.context.label}
            </Label>
            {tool === "data" ? (
              <Button asChild variant="outline" className="rounded-full">
                <label className="cursor-pointer focus-within:ring-3 focus-within:ring-ring">
                  <FileUp /> ارفع ملف CSV
                  <input
                    type="file"
                    accept=".csv,.tsv,.txt,text/csv,text/plain"
                    className="sr-only"
                    onChange={loadFile}
                  />
                </label>
              </Button>
            ) : null}
          </div>
          <Textarea
            id="ai-context"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            maxLength={LIMITS.context}
            rows={tool === "data" ? 7 : 3}
            dir="auto"
            placeholder={setup.context.placeholder}
            className={cn("rounded-2xl bg-card", tool === "data" && "max-h-72")}
          />
        </div>
      ) : null}

      {turns.length || ask.isPending ? (
        <div className="space-y-4" aria-live="polite">
          {turns.map((t, i) =>
            t.role === "user" ? (
              <p
                key={i}
                dir="auto"
                className="ms-auto w-fit max-w-[85%] rounded-2xl bg-primary px-5 py-3 whitespace-pre-wrap text-primary-foreground"
              >
                {t.content}
              </p>
            ) : (
              <Reply key={i} tool={tool} turn={t} />
            ),
          )}
          {ask.isPending ? (
            <>
              <p
                dir="auto"
                className="ms-auto w-fit max-w-[85%] rounded-2xl bg-primary px-5 py-3 whitespace-pre-wrap text-primary-foreground"
              >
                {ask.variables}
              </p>
              <p className="flex items-center gap-3 font-bold text-primary">
                <LoaderCircle className="size-6 animate-spin" /> {setup.waiting}
              </p>
            </>
          ) : null}
          <div ref={end} />
        </div>
      ) : null}

      <form onSubmit={submit} className="space-y-3">
        <Label htmlFor="ai-prompt" className="text-lg font-extrabold text-primary">
          {turns.length && tool === "app" ? "ماذا تريد أن تغيّر؟" : setup.ask}
        </Label>
        <Textarea
          id="ai-prompt"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={LIMITS.prompt}
          rows={3}
          dir="auto"
          placeholder={setup.placeholder}
          className="rounded-2xl bg-card text-lg md:text-lg"
        />
        {turns.length === 0 ? (
          <div className="flex flex-wrap gap-2">
            {setup.examples.map((x) => (
              <button
                key={x}
                type="button"
                onClick={() => setDraft(x)}
                className="rounded-2xl border-2 border-border bg-background px-4 py-2 text-start text-sm font-bold transition-colors hover:border-gold focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                {x}
              </button>
            ))}
          </div>
        ) : null}
        {ask.isError ? (
          <p
            role="alert"
            className="rounded-2xl border-2 border-destructive bg-card p-4 font-bold text-destructive"
          >
            {ask.error.message || FAILURE_TEXT.failed}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="xl" disabled={ask.isPending}>
            <Send className="-scale-x-100" /> {setup.send}
          </Button>
          {turns.length && !ask.isPending ? (
            <Button
              type="button"
              variant="outline"
              size="xl"
              onClick={() => {
                setTurns([]);
                ask.reset();
              }}
            >
              <RotateCcw /> ابدأ من جديد
            </Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}

function Reply({ tool, turn }: { tool: AiTool; turn: Turn }) {
  if (turn.image) {
    return (
      <figure className="max-w-xl">
        <img src={turn.image} alt={turn.content} className="w-full rounded-3xl shadow-paper" />
        <Button
          variant="outline"
          className="mt-3 rounded-full"
          onClick={() =>
            save(
              turn.image!.startsWith("data:image/jpeg")
                ? "future-makers-image.jpg"
                : "future-makers-image.png",
              turn.image!,
            )
          }
        >
          <Download /> احفظ الصورة
        </Button>
      </figure>
    );
  }

  const html = tool === "app" ? extractHtml(turn.content) : null;
  if (html) {
    const page = lockDownHtml(html);
    return (
      <div>
        <iframe
          title="تطبيقك"
          srcDoc={page}
          sandbox="allow-scripts"
          className="h-[70vh] w-full rounded-3xl border-4 border-gold bg-background"
        />
        <Button
          variant="outline"
          className="mt-3 rounded-full"
          onClick={() =>
            save(
              "future-makers-app.html",
              `data:text/html;charset=utf-8,${encodeURIComponent(page)}`,
            )
          }
        >
          <Download /> احفظ التطبيق
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-paper">
      <p dir="auto" className="leading-loose whitespace-pre-wrap">
        {tool === "app"
          ? "لم يكتمل بناء التطبيق. اطلب نسخة أبسط، أو صفه بخطوات أقل."
          : turn.content}
      </p>
      {tool === "app" ? null : (
        <Button
          variant="outline"
          className="mt-4 rounded-full"
          onClick={() =>
            void navigator.clipboard.writeText(turn.content).then(
              () => toast.success("نُسخ النص"),
              () => toast.error("تعذّر النسخ"),
            )
          }
        >
          <Copy /> انسخ
        </Button>
      )}
    </div>
  );
}
