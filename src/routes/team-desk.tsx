import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { Session } from "@supabase/supabase-js";
import { Star, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { BuildReview } from "@/components/build-review";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { DAYS, IDEA_STATUS, usernameToEmail } from "@/lib/content";
import { projectsQuery, statsQuery, workshopsQuery } from "@/lib/queries";

export const Route = createFileRoute("/team-desk")({
  head: () => ({
    meta: [
      { title: "مكتب الفريق | مختبر صُنّاع المستقبل" },
      { name: "description", content: "صفحة خاصة بفريق مختبر صُنّاع المستقبل." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "مكتب الفريق" },
      { property: "og:description", content: "صفحة خاصة بفريق المختبر." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TeamDesk,
});

type Gate = "loading" | "out" | "not-admin" | "admin";

function TeamDesk() {
  const [gate, setGate] = useState<Gate>("loading");

  useEffect(() => {
    let alive = true;
    async function check(session: Session | null) {
      if (!session) {
        if (alive) setGate("out");
        return;
      }
      const { data } = await supabase.rpc("has_role", { _user_id: session.user.id, _role: "admin" });
      if (alive) setGate(data ? "admin" : "not-admin");
    }
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => void check(session), 0);
    });
    void supabase.auth.getSession().then(({ data }) => check(data.session));
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (gate === "loading") {
    return <p className="py-32 text-center text-muted-foreground">جارٍ التحميل…</p>;
  }
  if (gate === "out") return <SignIn onClaimed={() => setGate("admin")} />;
  if (gate === "not-admin") {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl text-primary">هذا الحساب ليس من فريق الإدارة</h1>
        <Button className="mt-6" onClick={() => void supabase.auth.signOut()}>
          تسجيل الخروج
        </Button>
      </div>
    );
  }
  return <Dashboard />;
}

function SignIn({ onClaimed }: { onClaimed: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const adminExists = useQuery({
    queryKey: ["admin-exists"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_exists");
      if (error) throw error;
      return Boolean(data);
    },
  });
  const firstSetup = adminExists.data === false;

  const go = useMutation({
    mutationFn: async () => {
      const email = usernameToEmail(username);
      if (!email) throw new Error("اسم المستخدم: حروف إنجليزية وأرقام فقط");
      if (password.length < 6) throw new Error("كلمة المرور 6 خانات على الأقل");
      if (firstSetup) {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error || !data.session) throw new Error("تعذّر إنشاء الحساب، جرّب اسماً أو كلمة مرور أخرى");
        const { data: ok } = await supabase.rpc("claim_first_admin");
        if (!ok) throw new Error("يوجد مسؤول مسبقاً");
        return "claimed" as const;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error("اسم المستخدم أو كلمة المرور غير صحيحة");
      return "in" as const;
    },
    onSuccess: (r) => {
      if (r === "claimed") onClaimed();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "حدث خطأ"),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    go.mutate();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <form onSubmit={submit} className="space-y-5 rounded-3xl border border-border bg-card p-8 shadow-paper">
        <div>
          <h1 className="text-3xl font-black text-primary">
            {firstSetup ? "إعداد حساب المسؤول" : "مكتب الفريق"}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {firstSetup
              ? "أول مرة: اختر اسم المستخدم وكلمة المرور للوحة الإدارة."
              : "الدخول لفريق المختبر فقط."}
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="team-user">اسم المستخدم</Label>
          <Input id="team-user" dir="ltr" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="team-pass">كلمة المرور</Label>
          <Input
            id="team-pass"
            dir="ltr"
            type="password"
            autoComplete={firstSetup ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button type="submit" size="xl" className="w-full" disabled={go.isPending || adminExists.isPending}>
          {firstSetup ? "إنشاء الحساب والدخول" : "دخول"}
        </Button>
      </form>
    </div>
  );
}

function fmt(d: string) {
  return new Date(d).toLocaleString("ar-AE", { dateStyle: "medium", timeStyle: "short" });
}

function Dashboard() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-latin text-xs font-light uppercase tracking-[0.3em] text-maroon-soft">Admin dashboard</p>
          <h1 className="text-4xl font-black text-primary">لوحة إدارة المختبر</h1>
        </div>
        <Button variant="outline" onClick={() => void supabase.auth.signOut()}>
          تسجيل الخروج
        </Button>
      </div>
      <Tabs defaultValue="overview" dir="rtl" className="mt-8">
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="visits">الزوار</TabsTrigger>
          <TabsTrigger value="ratings">التقييمات</TabsTrigger>
          <TabsTrigger value="ideas">الأفكار</TabsTrigger>
          <TabsTrigger value="workshops">الورش والبرنامج</TabsTrigger>
          <TabsTrigger value="projects">المعرض وLEGO</TabsTrigger>
          <TabsTrigger value="visitor-builds">صور الزوار</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><Overview /></TabsContent>
        <TabsContent value="visits"><Visits /></TabsContent>
        <TabsContent value="ratings"><Ratings /></TabsContent>
        <TabsContent value="ideas"><Ideas /></TabsContent>
        <TabsContent value="workshops"><Workshops /></TabsContent>
        <TabsContent value="projects"><Projects /></TabsContent>
        <TabsContent value="visitor-builds"><BuildReview /></TabsContent>
      </Tabs>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-paper">
      <h2 className="text-xl text-primary">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">{children}</p>;
}

function Overview() {
  const stats = useQuery(statsQuery);
  const breakdown = useQuery({
    queryKey: ["admin", "breakdown"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_admin_breakdown");
      if (error) throw error;
      return data;
    },
  });
  const s = stats.data;
  const cards = [
    { n: s?.visitors ?? 0, label: "زائر" },
    { n: s?.ratings ?? 0, label: "تقييم" },
    { n: s?.avgStars ?? 0, label: "متوسط النجوم" },
    { n: s?.ideas ?? 0, label: "فكرة" },
    { n: s?.workshops ?? 0, label: "ورشة ودورة" },
    { n: s?.projects ?? 0, label: "مشروع" },
  ];
  const rows = breakdown.data ?? [];
  const groups = [
    { kind: "reason", title: "أسباب الزيارة" },
    { kind: "stars", title: "توزيع النجوم" },
    { kind: "liked", title: "أكثر ما أعجب الزوار" },
  ];
  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl bg-primary p-5 text-primary-foreground">
            <p className="font-latin text-4xl font-semibold tabular-nums text-gold">{c.n}</p>
            <p className="mt-1 font-bold">{c.label}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {groups.map((g) => {
          const items = rows
            .filter((r) => r.kind === g.kind)
            .map((r) => ({ label: r.label, total: Number(r.total) }))
            .sort((a, b) => (g.kind === "stars" ? Number(b.label) - Number(a.label) : b.total - a.total));
          const max = Math.max(1, ...items.map((i) => i.total));
          return (
            <Panel key={g.kind} title={g.title}>
              {items.length === 0 ? (
                <Empty>لا توجد بيانات بعد</Empty>
              ) : (
                <ul className="space-y-3">
                  {items.map((i) => (
                    <li key={i.label}>
                      <div className="flex justify-between text-sm font-bold">
                        <span>{g.kind === "stars" ? `${i.label} نجوم` : i.label}</span>
                        <span className="font-latin tabular-nums">{i.total}</span>
                      </div>
                      <div className="mt-1 h-2.5 rounded-full bg-muted">
                        <div className="h-full rounded-full bg-gold" style={{ width: `${(i.total / max) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          );
        })}
      </div>
    </>
  );
}

function Visits() {
  const q = useQuery({
    queryKey: ["admin", "visits"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("visits")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(200);
      if (error) throw error;
      return data;
    },
  });
  return (
    <Panel title="آخر 200 زيارة">
      {(q.data ?? []).length === 0 ? (
        <Empty>لا توجد زيارات مسجّلة بعد</Empty>
      ) : (
        <ul className="divide-y divide-border">
          {(q.data ?? []).map((v) => (
            <li key={v.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-extrabold">{v.name}</p>
                <p className="text-sm text-muted-foreground">{v.reason}</p>
              </div>
              <p className="shrink-0 text-sm text-muted-foreground">{fmt(v.created_at)}</p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Ratings() {
  const q = useQuery({
    queryKey: ["admin", "ratings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ratings")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(200);
      if (error) throw error;
      return data;
    },
  });
  return (
    <Panel title="آخر 200 تقييم">
      {(q.data ?? []).length === 0 ? (
        <Empty>لا توجد تقييمات بعد</Empty>
      ) : (
        <ul className="divide-y divide-border">
          {(q.data ?? []).map((r) => (
            <li key={r.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-0.5" aria-label={`${r.stars} من 5`}>
                  {Array.from({ length: r.stars }, (_, i) => (
                    <Star key={i} className="size-4 fill-gold text-gold" />
                  ))}
                </span>
                <span className="text-sm text-muted-foreground">{fmt(r.created_at)}</span>
              </div>
              {r.liked.length > 0 ? <p className="mt-1 text-sm font-bold">{r.liked.join(" · ")}</p> : null}
              {r.comment ? <p className="mt-1 text-muted-foreground">{r.comment}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Ideas() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin", "ideas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ideas")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(200);
      if (error) throw error;
      return data;
    },
  });
  const save = useMutation({
    mutationFn: async (p: { id: string; status?: string; team_note?: string | null }) => {
      const { id, ...patch } = p;
      const { error } = await supabase.from("ideas").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("تم الحفظ");
      void qc.invalidateQueries({ queryKey: ["admin", "ideas"] });
    },
    onError: () => toast.error("لم يتم الحفظ"),
  });
  return (
    <Panel title="الأفكار المقدَّمة">
      {(q.data ?? []).length === 0 ? (
        <Empty>لا توجد أفكار بعد</Empty>
      ) : (
        <ul className="space-y-4">
          {(q.data ?? []).map((i) => (
            <li key={i.id} className="rounded-2xl border border-border p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-lg text-primary">{i.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {i.owner_name} · {i.field} · <span className="font-latin">{i.tracking_code}</span> · {fmt(i.created_at)}
                  </p>
                </div>
                <Select dir="rtl" value={i.status} onValueChange={(status) => save.mutate({ id: i.id, status })}>
                  <SelectTrigger className="w-40" aria-label="حالة الفكرة">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(IDEA_STATUS).map(([k, label]) => (
                      <SelectItem key={k} value={k}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <p className="mt-3">{i.summary}</p>
              {i.problem ? <p className="mt-2 text-muted-foreground">المشكلة: {i.problem}</p> : null}
              <Textarea
                className="mt-3"
                rows={2}
                defaultValue={i.team_note ?? ""}
                aria-label="ملاحظة الفريق"
                placeholder="ملاحظة الفريق (تظهر لصاحب الفكرة عند المتابعة)"
                onBlur={(e) => {
                  const v = e.target.value.trim() || null;
                  if (v !== (i.team_note ?? null)) save.mutate({ id: i.id, team_note: v });
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Workshops() {
  const qc = useQueryClient();
  const q = useQuery(workshopsQuery);
  const blank = { title: "", description: "", kind: "ورشة", field: "", level: "مبتدئ", day: "0", time: "10:00", location: "" };
  const [f, setF] = useState(blank);
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: workshopsQuery.queryKey });
    void qc.invalidateQueries({ queryKey: statsQuery.queryKey });
  };
  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("workshops").insert({
        title: f.title.trim(),
        description: f.description.trim(),
        kind: f.kind,
        field: f.field.trim() || "عام",
        level: f.level,
        day_of_week: Number(f.day),
        start_time: f.time,
        location: f.location.trim() || "المختبر",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("أُضيفت");
      setF(blank);
      refresh();
    },
    onError: () => toast.error("لم تتم الإضافة"),
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("workshops").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error("لم يتم الحذف"),
  });
  return (
    <>
      <Panel title="إضافة ورشة أو دورة">
        <form
          className="grid gap-4 md:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (f.title.trim().length < 3) return void toast.error("اكتب العنوان");
            add.mutate();
          }}
        >
          <div className="space-y-1 md:col-span-2">
            <Label htmlFor="w-title">العنوان</Label>
            <Input id="w-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="w-kind">النوع</Label>
            <Select dir="rtl" value={f.kind} onValueChange={(kind) => setF({ ...f, kind })}>
              <SelectTrigger id="w-kind" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["ورشة", "دورة", "جلسة تعريفية", "تحدي"].map((k) => (
                  <SelectItem key={k} value={k}>{k}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="w-level">المستوى</Label>
            <Select dir="rtl" value={f.level} onValueChange={(level) => setF({ ...f, level })}>
              <SelectTrigger id="w-level" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["مبتدئ", "متوسط", "متقدم"].map((k) => (
                  <SelectItem key={k} value={k}>{k}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="w-field">المجال</Label>
            <Input id="w-field" value={f.field} onChange={(e) => setF({ ...f, field: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="w-day">اليوم</Label>
            <Select dir="rtl" value={f.day} onValueChange={(day) => setF({ ...f, day })}>
              <SelectTrigger id="w-day" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {DAYS.map((d, i) => (
                  <SelectItem key={d} value={String(i)}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="w-time">الوقت</Label>
            <Input id="w-time" type="time" dir="ltr" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="w-loc">المكان</Label>
            <Input id="w-loc" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} />
          </div>
          <div className="space-y-1 md:col-span-3">
            <Label htmlFor="w-desc">الوصف</Label>
            <Input id="w-desc" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
          </div>
          <Button type="submit" className="self-end" disabled={add.isPending}>إضافة</Button>
        </form>
      </Panel>
      <Panel title="الورش والدورات الحالية">
        <ul className="divide-y divide-border">
          {(q.data ?? []).map((w) => (
            <li key={w.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-extrabold">{w.title}</p>
                <p className="text-sm text-muted-foreground">
                  {w.kind} · {DAYS[w.day_of_week] ?? ""} {w.start_time} · {w.location}
                </p>
              </div>
              <Button variant="ghost" size="icon" aria-label={`حذف ${w.title}`} onClick={() => del.mutate(w.id)}>
                <Trash2 className="text-destructive" />
              </Button>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

function Projects() {
  const qc = useQueryClient();
  const q = useQuery(projectsQuery);
  const blank = { title: "", description: "", owner: "", category: "", image: "", lego: false };
  const [f, setF] = useState(blank);
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: projectsQuery.queryKey });
    void qc.invalidateQueries({ queryKey: statsQuery.queryKey });
  };
  const add = useMutation({
    mutationFn: async () => {
      const image = f.image.trim();
      const { error } = await supabase.from("projects").insert({
        title: f.title.trim(),
        description: f.description.trim(),
        owner: f.owner.trim(),
        category: f.lego ? "LEGO" : f.category.trim() || "ابتكار",
        is_lego: f.lego,
        image_key: image.startsWith("https://") ? image : null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("أُضيف");
      setF(blank);
      refresh();
    },
    onError: () => toast.error("لم تتم الإضافة"),
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error("لم يتم الحذف"),
  });
  return (
    <>
      <Panel title="إضافة عمل إلى المعرض">
        <form
          className="grid gap-4 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (f.title.trim().length < 3) return void toast.error("اكتب اسم العمل");
            add.mutate();
          }}
        >
          <div className="space-y-1">
            <Label htmlFor="p-title">اسم العمل</Label>
            <Input id="p-title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="p-owner">صاحب المشروع أو الفريق</Label>
            <Input id="p-owner" value={f.owner} onChange={(e) => setF({ ...f, owner: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="p-cat">التصنيف</Label>
            <Input id="p-cat" value={f.category} disabled={f.lego} onChange={(e) => setF({ ...f, category: e.target.value })} />
          </div>
          <div className="space-y-1 md:col-span-2">
            <Label htmlFor="p-desc">وصف الفكرة</Label>
            <Input id="p-desc" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="p-img">رابط الصورة (اختياري)</Label>
            <Input id="p-img" dir="ltr" placeholder="https://" value={f.image} onChange={(e) => setF({ ...f, image: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 font-bold">
            <input type="checkbox" className="size-4 accent-primary" checked={f.lego} onChange={(e) => setF({ ...f, lego: e.target.checked })} />
            من أعمال LEGO
          </label>
          <Button type="submit" className="md:col-start-3" disabled={add.isPending}>إضافة</Button>
        </form>
      </Panel>
      <Panel title="الأعمال الحالية">
        <ul className="divide-y divide-border">
          {(q.data ?? []).map((p) => (
            <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-extrabold">{p.title}</p>
                <p className="text-sm text-muted-foreground">{p.category} · {p.owner}</p>
              </div>
              <Button variant="ghost" size="icon" aria-label={`حذف ${p.title}`} onClick={() => del.mutate(p.id)}>
                <Trash2 className="text-destructive" />
              </Button>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
