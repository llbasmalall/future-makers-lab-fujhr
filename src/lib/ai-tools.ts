/** What the browser and the server both need to know about the lab's AI tools. */
export const AI_TOOLS = ["app", "chatbot", "image", "content", "data", "prompt"] as const;
export type AiTool = (typeof AI_TOOLS)[number];

export type AiMessage = { role: "user" | "assistant"; content: string };

export const LIMITS = {
  prompt: 4_000,
  context: 20_000,
  messages: 12,
  /** All messages of one request together. */
  total: 60_000,
} as const;

export type AiFailure =
  "visit" | "busy" | "slow-down" | "credits" | "not-ready" | "empty" | "failed";

export type AiReply = { ok: true; text: string; image?: string } | { ok: false; reason: AiFailure };

export const FAILURE_TEXT: Record<AiFailure, string> = {
  visit: "لم نجد تسجيل زيارتك. سجّل زيارتك مرة أخرى لتفتح الأدوات.",
  busy: "الخدمة مشغولة الآن. انتظر دقيقة ثم حاول مرة أخرى.",
  "slow-down": "استخدمت الأدوات كثيراً في وقت قصير. حاول بعد عشر دقائق.",
  credits: "انتهى رصيد الذكاء الاصطناعي لهذا الشهر. أخبر فريق المختبر.",
  "not-ready": "أدوات الذكاء الاصطناعي غير مفعّلة بعد. أخبر فريق المختبر.",
  empty: "لم يصل رد. غيّر صياغة طلبك وحاول مرة أخرى.",
  failed: "تعذّر الوصول إلى الخدمة. حاول مرة أخرى.",
};

/** Keep the newest messages that fit one request, starting with a visitor message. */
export function trimHistory(messages: AiMessage[]): AiMessage[] {
  const kept: AiMessage[] = [];
  let size = 0;
  for (const m of [...messages].reverse()) {
    size += m.content.length;
    if (kept.length >= LIMITS.messages || (kept.length > 0 && size > LIMITS.total)) break;
    kept.unshift(m);
  }
  while (kept[0]?.role === "assistant") kept.shift();
  return kept;
}

/** The page inside a model reply, or null when the reply holds no page. */
export function extractHtml(text: string): string | null {
  const start = text.search(/<!doctype html|<html[\s>]/i);
  if (start < 0) return null;
  const end = text.toLowerCase().lastIndexOf("</html>");
  return end > start ? text.slice(start, end + 7) : null;
}

const CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; form-action 'none'";

/** Generated pages may run their own code but not reach the network. */
export function lockDownHtml(html: string): string {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${CSP}">`;
  return `<!doctype html>${meta}${html.replace(/^\s*<!doctype html[^>]*>/i, "")}`;
}
