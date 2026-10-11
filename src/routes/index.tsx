import { createFileRoute } from "@tanstack/react-router";
import { useHydrated } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  GROUPS, ACTIVITIES, SCHOOL_ID, iso, addDays, parseIso, isWeekday, activeActivities, dayMax, dayStars, dayNeg,
  weekDays, monthDaysUntil, sumStars, sumMax, goal, level, mergeState, remoteRead, remoteSave,
  type Log, type Wishes, type State,
} from "@/lib/guia";
import { StarIcon, XIcon, Chevron, Crown, Castle, Robot, Rocket, Blocks, Genie, type Mood } from "@/components/guia/Art";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Guia de Recompensas - Princesa Maria Manuela" },
      { name: "description", content: "Checklist diário de estrelas, Dia do Filme e Dia do Gênio da Princesa Maria Manuela." },
      { property: "og:title", content: "Guia de Recompensas - Princesa Maria Manuela" },
      { property: "og:description", content: "Estrelas diárias, Dia do Filme toda sexta e Dia do Gênio todo mês." },
    ],
  }),
  component: Page,
});

const LS = "mm-guia-v2";
const EMPTY_W: Wishes = { prog: "", food: "", act: "", t: 0 };
const DAY_COLORS = ["var(--g-manha)", "var(--g-escola)", "var(--g-refeicao)", "var(--g-comport)", "var(--g-brinq)", "var(--g-coracao)", "var(--gold)"];
const WD = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
type Sync = "local" | "sync" | "ok" | "off";
const SYNC_TXT: Record<Sync, string> = { local: "Salvo neste aparelho", sync: "Sincronizando...", ok: "Sincronizado com a nuvem", off: "Sem conexão com a nuvem" };
const gv = (c: string) => ({ "--g": c }) as CSSProperties;
const fmt = (s: string) => parseIso(s).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

function Page() {
  const hydrated = useHydrated();
  if (!hydrated) return <div className="min-h-screen bg-primary" />;
  return <Dashboard />;
}

function Dashboard() {
  const today = useMemo(() => iso(new Date()), []);
  const [loaded, setLoaded] = useState(false);
  const [log, setLog] = useState<Log>({});
  const [wishes, setWishes] = useState<Wishes>(EMPTY_W);
  const [code, setCode] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [genieDate, setGenieDate] = useState("2026-10-31");
  const [sel, setSel] = useState(today);
  const [sync, setSync] = useState<Sync>("local");
  const [celebrate, setCelebrate] = useState<{ k: number; text: string } | null>(null);
  const [jump, setJump] = useState(0);
  const [scared, setScared] = useState(false);
  const stateRef = useRef<State>({ log, wishes });
  stateRef.current = { log, wishes };

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(LS) || "{}");
      setLog(raw.log || {}); setWishes(raw.wishes || EMPTY_W);
      if (raw.code) { setCode(raw.code); setCodeInput(raw.code); }
      if (raw.genieDate) setGenieDate(raw.genieDate);
    } catch { /* ignore */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(LS, JSON.stringify({ log, wishes, code, genieDate }));
  }, [log, wishes, code, genieDate, loaded]);

  const pull = useCallback(async (c: string) => {
    setSync("sync");
    try {
      const remote = await remoteRead(c);
      const merged = mergeState(stateRef.current, remote);
      setLog(merged.log); setWishes(merged.wishes);
      await remoteSave(c, merged);
      setSync("ok");
    } catch { setSync("off"); }
  }, []);

  useEffect(() => { if (loaded && code) pull(code); }, [loaded, code, pull]);

  useEffect(() => {
    if (!loaded || !code) return;
    const t = setTimeout(async () => {
      setSync("sync");
      try { await remoteSave(code, { log, wishes }); setSync("ok"); } catch { setSync("off"); }
    }, 700);
    return () => clearTimeout(t);
  }, [log, wishes, code, loaded]);

  useEffect(() => {
    const h = () => { if (document.visibilityState === "visible" && code) pull(code); };
    document.addEventListener("visibilitychange", h);
    return () => document.removeEventListener("visibilitychange", h);
  }, [code, pull]);

  // derived
  const day = log[sel];
  const week = weekDays(sel);
  const weekStarsN = sumStars(log, week);
  const weekGoal = goal(sumMax(log, week));
  const monthDays = monthDaysUntil(genieDate);
  const monthStars = sumStars(log, monthDays);
  const monthGoal = goal(sumMax(log, monthDays));
  const curMonth = monthDaysUntil(today).filter((d) => d.slice(0, 7) === today.slice(0, 7));

  const mark = (id: string, v: 1 | -1) => {
    if (sel > today) return;
    const cur = log[sel] || {};
    const nextVal = cur[id] === v ? undefined : v;
    const nd = { ...cur, [id]: nextVal, t: Date.now() };
    const nl = { ...log, [sel]: nd };
    setLog(nl);
    if (nextVal === 1) {
      let text = "+1 estrela!";
      const inMonth = monthDays.includes(sel);
      if (inMonth && sumStars(nl, monthDays) === monthGoal) text = "O Gênio ficou forte!";
      else if (sumStars(nl, week) === weekGoal) text = "Sessão de cinema liberada!";
      else if (dayStars(sel, nd) === dayMax(sel, nd)) text = "Dia perfeito!";
      setCelebrate({ k: Date.now(), text }); setJump((j) => j + 1);
    }
    if (nextVal === -1) { setScared(true); setTimeout(() => setScared(false), 1200); }
  };
  const toggleNs = () => setLog({ ...log, [sel]: { ...(log[sel] || {}), ns: day?.ns ? undefined : 1, t: Date.now() } });

  useEffect(() => { if (!celebrate) return; const t = setTimeout(() => setCelebrate(null), 1800); return () => clearTimeout(t); }, [celebrate]);

  const connect = () => { const c = codeInput.trim(); if (c.length >= 8) setCode(c); };
  const newCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const a = new Uint32Array(10); crypto.getRandomValues(a);
    const c = Array.from(a, (n) => chars[n % chars.length]).join(""); setCodeInput(c); setCode(c);
  };
  const disconnect = () => { setCode(""); setCodeInput(""); setSync("local"); };

  const active = activeActivities(sel, day);
  const pct = dayStars(sel, day) / dayMax(sel, day);
  const future = sel > today;

  return (
    <div className="min-h-screen pb-16">
      <Header sync={code ? sync : "local"} />
      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6">
        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Summary label="Estrelas de hoje" value={`${dayStars(today, log[today])}/${dayMax(today, log[today])}`} c="var(--gold)" />
          <Summary label="Estrelas da semana" value={String(sumStars(log, weekDays(today)))} c="var(--g-escola)" />
          <Summary label="Estrelas do mês" value={String(sumStars(log, curMonth))} c="var(--g-brinq)" />
          <Summary label="Negativos de hoje" value={String(dayNeg(today, log[today]))} c="var(--destructive)" />
        </section>

        {/* Day nav + checklist */}
        <section className="rounded-3xl bg-card p-4 shadow-lg md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button className="rounded-full bg-secondary p-3 text-primary" aria-label="Dia anterior" onClick={() => setSel(addDays(sel, -1))}><Chevron dir="l" /></button>
            <div className="text-center">
              <h2 className="text-xl font-bold capitalize text-primary md:text-2xl">{fmt(sel)}</h2>
              {sel !== today && <button className="mt-1 rounded-full bg-accent px-4 py-1 text-sm font-bold" onClick={() => setSel(today)}>Hoje</button>}
            </div>
            <button className="rounded-full bg-secondary p-3 text-primary disabled:opacity-30" aria-label="Próximo dia" disabled={sel >= today} onClick={() => setSel(addDays(sel, 1))}><Chevron dir="r" /></button>
          </div>

          <PowerBar sel={sel} log={log} pct={pct} />

          {future && <p className="mt-4 rounded-xl bg-muted p-3 text-center font-bold text-muted-foreground">Este dia ainda não chegou. Volte quando for a hora!</p>}

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {GROUPS.map((g) => (
              <div key={g.id} style={gv(g.color)} className="group-card g-soft rounded-2xl p-3">
                <h3 className="g-text mb-2 flex items-center gap-2 text-lg font-bold"><span className="g-bg inline-block h-3 w-3 rounded-full" />{g.name}</h3>
                <ul className="space-y-2">
                  {g.items.map((it) => {
                    const isSchool = it.id === SCHOOL_ID;
                    const off = isSchool && !active.some((a) => a.id === SCHOOL_ID);
                    const v = day?.[it.id];
                    return (
                      <li key={it.id} className="flex items-center gap-2 rounded-xl bg-card p-2">
                        <div className="flex-1 font-semibold">
                          {it.label}
                          {isSchool && (
                            <div className="mt-1 text-xs text-muted-foreground">
                              {!isWeekday(sel) ? "Fim de semana: não conta" : (
                                <button disabled={future} onClick={toggleNs} className="g-text rounded-full border-2 px-2 py-0.5 font-bold" style={{ borderColor: "var(--g)" }}>
                                  {day?.ns ? "Tem aula hoje" : "Sem aula hoje"}
                                </button>)}
                            </div>)}
                        </div>
                        <button className="btn-mark star" aria-label={`${it.label}: fez certo`} aria-pressed={v === 1} disabled={future || off} onClick={() => mark(it.id, 1)}><StarIcon /></button>
                        <button className="btn-mark neg" aria-label={`${it.label}: ponto negativo`} aria-pressed={v === -1} disabled={future || off} onClick={() => mark(it.id, -1)}><XIcon /></button>
                      </li>);
                  })}
                </ul>
              </div>))}
          </div>
        </section>

        <FilmStrip week={week} log={log} today={today} sel={sel} onPick={setSel} stars={weekStarsN} goalN={weekGoal} />
        <Movie stars={weekStarsN} goalN={weekGoal} jump={jump} />
        <GenieSection stars={monthStars} goalN={monthGoal} date={genieDate} setDate={setGenieDate} today={today} scared={scared}
          wishes={wishes} setWishes={(w) => setWishes({ ...w, t: Date.now() })} />

        <section className="rounded-3xl bg-card p-5 shadow-lg">
          <h2 className="text-2xl font-bold text-primary">Sincronizar entre aparelhos</h2>
          <p className="mt-1 text-sm text-muted-foreground">Use o mesmo código da família em todos os aparelhos (mínimo 8 caracteres).</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input value={codeInput} onChange={(e) => setCodeInput(e.target.value)} placeholder="Código da família" aria-label="Código da família"
              className="min-w-0 flex-1 rounded-xl border-2 border-input bg-background px-3 py-3 font-bold" />
            <button onClick={connect} disabled={codeInput.trim().length < 8} className="rounded-xl bg-primary px-4 py-3 font-bold text-primary-foreground disabled:opacity-40">Conectar</button>
            <button onClick={newCode} className="rounded-xl bg-accent px-4 py-3 font-bold text-accent-foreground">Gerar código novo</button>
            <button onClick={disconnect} disabled={!code} className="rounded-xl bg-secondary px-4 py-3 font-bold text-secondary-foreground disabled:opacity-40">Desconectar</button>
          </div>
          {code && <p className="mt-2 text-sm font-bold">Conectado com o código: {code}</p>}
        </section>
      </main>
      {celebrate && <Celebration key={celebrate.k} text={celebrate.text} />}
    </div>
  );
}

function Header({ sync }: { sync: Sync }) {
  const dots = ["var(--g-manha)", "var(--gold)", "var(--g-refeicao)", "var(--g-escola)", "var(--g-comport)", "var(--g-coracao)"];
  return (
    <header className="relative overflow-hidden bg-primary text-primary-foreground">
      <Castle />
      {Array.from({ length: 22 }, (_, i) => (
        <span key={i} className="absolute h-2 w-3 rounded-sm opacity-80" style={{ background: dots[i % 6], left: `${(i * 37) % 100}%`, top: `${(i * 53) % 80}%`, transform: `rotate(${i * 29}deg)` }} />))}
      <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-2 px-4 py-6 text-center md:flex-row md:text-left">
        <Crown />
        <div className="flex-1">
          <h1 className="text-3xl font-bold leading-tight md:text-4xl">Guia de Recompensas</h1>
          <p className="font-display text-xl text-accent">Princesa Maria Manuela</p>
        </div>
        <span className={`rounded-full px-4 py-2 text-sm font-bold ${sync === "off" ? "bg-destructive text-destructive-foreground" : "bg-card text-primary"}`}>{SYNC_TXT[sync]}</span>
      </div>
      <div className="rainbow relative h-3" />
    </header>
  );
}

function Summary({ label, value, c }: { label: string; value: string; c: string }) {
  return (
    <div style={gv(c)} className="overflow-hidden rounded-2xl bg-card shadow-md">
      <div className="g-bg h-2" />
      <div className="p-3"><div className="text-sm font-bold text-muted-foreground">{label}</div><div className="g-text font-display text-3xl font-bold">{value}</div></div>
    </div>);
}

function PowerBar({ sel, log, pct }: { sel: string; log: Log; pct: number }) {
  const day = log[sel];
  const acts = activeActivities(sel, day);
  return (
    <div className="mt-4">
      <div className="mb-1 flex justify-between font-bold"><span className="font-display text-primary">Barrinha do poder</span><span className="text-primary">{level(pct)} · {Math.round(pct * 100)}%</span></div>
      <div className="flex h-7 gap-1 rounded-full bg-muted p-1">
        {acts.map((a) => {
          const v = day?.[a.id];
          return <div key={a.id} title={a.label} style={gv(a.color)} className={`flex-1 rounded-full ${v === 1 ? "seg-on" : v === -1 ? "neg-stripes" : "bg-pending"}`} />;
        })}
      </div>
      <div className="mt-1 flex justify-between text-xs font-bold text-muted-foreground">{["Faísca", "Brilho", "Magia", "Super magia", "Poder real"].map((l) => <span key={l}>{l}</span>)}</div>
    </div>);
}

function FilmStrip({ week, log, today, sel, onPick, stars, goalN }: { week: string[]; log: Log; today: string; sel: string; onPick: (d: string) => void; stars: number; goalN: number }) {
  return (
    <section className="rounded-3xl bg-card p-4 shadow-lg">
      <h2 className="mb-3 text-2xl font-bold text-primary">Linha do tempo da semana</h2>
      <div className="overflow-x-auto rounded-xl bg-film py-1">
        <div className="film-holes" />
        <div className="flex min-w-[640px] gap-2 px-2 py-2">
          {week.map((d, i) => {
            const s = dayStars(d, log[d]); const fut = d > today;
            return (
              <button key={d} onClick={() => !fut && onPick(d)} disabled={fut} style={gv(DAY_COLORS[i])}
                className={`relative flex-1 rounded-lg p-2 text-center ${fut ? "bg-muted opacity-50" : "g-bg"} ${d === sel ? "ring-4 ring-accent" : ""}`}>
                {i === 6 && <span className="absolute -top-1 right-1 rounded bg-accent px-1 text-[10px] font-black text-accent-foreground">FILME</span>}
                <div className="font-display font-bold text-primary-foreground">{WD[parseIso(d).getDay()]}</div>
                <div className="text-xs text-primary-foreground">{d.slice(8)}/{d.slice(5, 7)}</div>
                <div className="mt-1 flex items-center justify-center gap-1 font-bold text-primary-foreground"><StarIcon size={16} />{s}/{dayMax(d, log[d])}</div>
              </button>);
          })}
        </div>
        <div className="film-holes" />
      </div>
      <Progress label="Meta do Dia do Filme" n={stars} g={goalN} c="var(--g-comport)" />
    </section>);
}

function Progress({ label, n, g, c }: { label: string; n: number; g: number; c: string }) {
  const p = Math.min(1, g ? n / g : 0);
  return (
    <div className="mt-4" style={gv(c)}>
      <div className="mb-1 flex justify-between text-sm font-bold"><span>{label}</span><span>{n} de {g} estrelas</span></div>
      <div className="h-5 overflow-hidden rounded-full bg-muted"><div className="seg-on h-full rounded-full" style={{ width: `${p * 100}%` }} /></div>
    </div>);
}

function Movie({ stars, goalN, jump }: { stars: number; goalN: number; jump: number }) {
  const p = Math.min(1, goalN ? stars / goalN : 0);
  const open = p >= 1;
  const bulbs = ["var(--g-manha)", "var(--gold)", "var(--g-refeicao)", "var(--g-escola)", "var(--g-comport)", "var(--g-brinq)"];
  return (
    <section className="rounded-3xl bg-film p-4 text-primary-foreground shadow-lg">
      <h2 className="text-2xl font-bold">Dia do Filme</h2>
      <p className="text-sm opacity-80">Toda sexta-feira. Meta: {goalN} estrelas na semana.</p>
      <div className="mt-3 flex justify-between px-2">{Array.from({ length: 14 }, (_, i) => (
        <span key={i} className="bulb inline-block h-3 w-3 rounded-full" style={{ background: bulbs[i % 6], color: bulbs[i % 6], animationDelay: `${(i % 4) * 0.25}s` }} />))}</div>
      <div className="relative mt-2 h-56 overflow-hidden rounded-xl bg-primary">
        <div className="absolute inset-6 grid place-items-center rounded-lg bg-card text-center text-primary">
          <div><div className="font-display text-2xl font-bold">{open ? "Sessão liberada" : "Cortinas fechadas"}</div><div className="font-bold">{open ? "Sexta é dia de filme!" : "Sessão em preparo"}</div></div>
        </div>
        <div className="curtain absolute inset-y-0 left-0 w-1/2 bg-destructive" style={{ transform: `translateX(-${p * 92}%)`, backgroundImage: "repeating-linear-gradient(90deg, transparent 0 18px, rgba(0,0,0,.18) 18px 24px)" }} />
        <div className="curtain absolute inset-y-0 right-0 w-1/2 bg-destructive" style={{ transform: `translateX(${p * 92}%)`, backgroundImage: "repeating-linear-gradient(90deg, transparent 0 18px, rgba(0,0,0,.18) 18px 24px)" }} />
      </div>
      <div className="mt-4 flex items-end justify-around border-b-8 border-accent pb-1">
        <Robot jump={jump} /><Rocket jump={jump} /><Blocks jump={jump} />
      </div>
      <Progress label="Cortinas abrindo" n={stars} g={goalN} c="var(--gold)" />
    </section>);
}

function GenieSection({ stars, goalN, date, setDate, today, scared, wishes, setWishes }: {
  stars: number; goalN: number; date: string; setDate: (d: string) => void; today: string; scared: boolean; wishes: Wishes; setWishes: (w: Wishes) => void;
}) {
  const p = Math.min(1, goalN ? stars / goalN : 0);
  const unlocked = p >= 1;
  const mood: Mood = scared ? "susto" : p >= 1 ? "festa" : p >= 0.6 ? "animado" : p >= 0.3 ? "atento" : "sono";
  const msg = { sono: "Estou com soninho... cada estrela me acorda!", atento: "Estou de olho! Continue brilhando, princesa.", animado: "Uau, estou ficando forte! Falta pouco!", festa: "Desejos liberados! Pode escrever o que quiser!", susto: "Opa! Que susto! Vamos tentar de novo?" }[mood];
  const days = Math.round((parseIso(date).getTime() - parseIso(today).getTime()) / 86400000);
  const fields: [keyof Wishes, string][] = [["prog", "Qual programação eu quero?"], ["food", "O que eu quero comer?"], ["act", "O que eu quero fazer?"]];
  return (
    <section className="rounded-3xl bg-card p-4 shadow-lg md:p-6" style={gv("var(--g-coracao)")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="g-text text-2xl font-bold">Dia do Gênio</h2>
        <label className="text-sm font-bold">Data: <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="rounded-lg border-2 border-input px-2 py-1" /></label>
      </div>
      <div className="mt-3 grid items-center gap-4 md:grid-cols-[auto_1fr]">
        <div className={`mx-auto ${scared ? "shake" : "float"}`}><Genie mood={mood} /></div>
        <div>
          <div className="g-soft relative rounded-2xl p-4 font-bold"><span className="font-display text-lg">{msg}</span></div>
          <p className="mt-3 font-display text-xl font-bold text-primary">
            {days > 0 ? `Faltam ${days} ${days === 1 ? "dia" : "dias"}` : days === 0 ? "É hoje o Dia do Gênio!" : "O Dia do Gênio já passou"}
          </p>
          <Progress label="Força do Gênio" n={stars} g={goalN} c="var(--g-coracao)" />
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {fields.map(([k, l]) => (
          <label key={k} className="block">
            <span className="font-bold">{l}</span>
            <textarea disabled={!unlocked} value={String(wishes[k] ?? "")} onChange={(e) => setWishes({ ...wishes, [k]: e.target.value })}
              placeholder={unlocked ? "Escreva aqui" : "Bloqueado até o Gênio ficar forte"}
              className="mt-1 h-24 w-full rounded-xl border-2 border-input bg-background p-2 disabled:bg-muted" />
          </label>))}
      </div>
    </section>);
}

function Celebration({ text }: { text: string }) {
  const cols = ["var(--g-manha)", "var(--gold)", "var(--g-refeicao)", "var(--g-escola)", "var(--g-comport)", "var(--g-brinq)", "var(--g-coracao)"];
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-live="polite">
      {Array.from({ length: 40 }, (_, i) => (
        <span key={i} className="confetti" style={{ left: `${(i * 41) % 100}%`, background: cols[i % 7], animationDelay: `${(i % 8) * 0.06}s` }} />))}
      <div className="pop absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="mx-auto w-fit text-gold drop-shadow-lg"><StarIcon size={140} smile /></div>
          <div className="rounded-full bg-primary px-6 py-2 font-display text-3xl font-bold text-primary-foreground">{text}</div>
        </div>
      </div>
    </div>);
}

// keep ACTIVITIES import used for type completeness
void ACTIVITIES;
