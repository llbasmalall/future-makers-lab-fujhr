import hero from "@/assets/hero.jpg.asset.json";
import lego from "@/assets/lego.jpg.asset.json";
import falcon from "@/assets/falcon.jpg.asset.json";
import robot from "@/assets/robot.jpg.asset.json";
import plant from "@/assets/plant.jpg.asset.json";
import app from "@/assets/app.jpg.asset.json";
import logo from "@/assets/hrd-logo.jpg.asset.json";
import shield from "@/assets/hrd-shield.png.asset.json";

export const images = {
  hero: hero.url,
  lego: lego.url,
  falcon: falcon.url,
  robot: robot.url,
  plant: plant.url,
  app: app.url,
  logo: logo.url,
  shield: shield.url,
} as const;

const projectImages: Record<string, string> = {
  lego: lego.url,
  falcon: falcon.url,
  robot: robot.url,
  plant: plant.url,
  app: app.url,
};

export function projectImage(key: string | null): string | null {
  if (!key) return null;
  if (key.startsWith("http")) return key;
  return projectImages[key] ?? null;
}

export const VISIT_REASONS = [
  { label: "حضور ورشة", hint: "ورشة أو دورة" },
  { label: "جولة تعريفية", hint: "أتعرّف على المختبر" },
  { label: "ركن LEGO", hint: "أبني وأجرّب" },
  { label: "عندي فكرة", hint: "أشاركها مع الفريق" },
  { label: "تجربة الذكاء الاصطناعي", hint: "أدوات المختبر" },
  { label: "اجتماع", hint: "لقاء أو عصف ذهني" },
  { label: "فضول", hint: "مررت لأرى" },
] as const;

export const LIKED_TAGS = [
  "الأجواء",
  "فريق المختبر",
  "الورشة",
  "ركن LEGO",
  "الأدوات والتقنيات",
  "تعلّمت شيئاً جديداً",
] as const;

export const STAR_LABELS = [
  "اختر عدد النجوم",
  "تحتاج تحسيناً",
  "مقبولة",
  "جيدة",
  "رائعة",
  "تجربة لا تُنسى",
] as const;

export const DAYS = ["الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"] as const;

export const IDEA_FIELDS = [
  "ذكاء اصطناعي",
  "تطوير الخدمات",
  "بيئة العمل",
  "تدريب وتطوير",
  "أتمتة",
  "أخرى",
] as const;

export const IDEA_STATUS: Record<string, string> = {
  new: "جديدة",
  review: "قيد المراجعة",
  accepted: "مقبولة",
  in_progress: "قيد التنفيذ",
  done: "نُفّذت",
  declined: "لم تُعتمد",
};

/** Visitor registration rule: only a name and a visit reason are required. */
export function validateVisit(name: string, reason: string): string | null {
  const n = name.trim();
  if (n.length < 2) return "اكتب اسمك من فضلك";
  if (n.length > 80) return "الاسم طويل جداً";
  if (!reason.trim()) return "اختر سبب الزيارة";
  return null;
}

/** Rating rule: one to five whole stars. */
export function validStars(stars: number): boolean {
  return Number.isInteger(stars) && stars >= 1 && stars <= 5;
}

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function makeTrackingCode(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join("");
}

/** Team usernames map to an internal sign-in address; only letters, digits, dot, dash, underscore. */
export function usernameToEmail(username: string): string | null {
  const u = username.trim().toLowerCase();
  if (!/^[a-z0-9._-]{2,30}$/.test(u)) return null;
  return `${u}@team.futuremakerslab.app`;
}
