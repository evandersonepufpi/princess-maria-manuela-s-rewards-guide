export type DayLog = { [id: string]: number | undefined; ns?: number; t?: number };
export type Log = Record<string, DayLog>;
export type Wishes = { prog: string; food: string; act: string; t: number };
export type State = { log: Log; wishes: Wishes };

export const SCHOOL_ID = "escola";
export const GROUPS = [
  { id: "manha", name: "Manhã e rotina", color: "var(--g-manha)", items: [
    ["horario", "Dormir e acordar no horário certo"], ["cama", "Arrumar a cama ao acordar"],
    ["roupa", "Roupa suja no cesto"], ["banho", "Tomar banho sem dar trabalho"]] },
  { id: "escola", name: "Escola e estudos", color: "var(--g-escola)", items: [
    [SCHOOL_ID, "Comportamento na escola"], ["tarefa", "Fazer a tarefa de casa"]] },
  { id: "refeicao", name: "Refeição e cuidados", color: "var(--g-refeicao)", items: [
    ["almoco", "Hora do almoço"], ["dentes", "Escovar os dentes"]] },
  { id: "comport", name: "Bom comportamento", color: "var(--g-comport)", items: [
    ["gritar", "Não gritar"], ["birra", "Não fazer birras"], ["papai", "Obedecer o papai"],
    ["mamae", "Obedecer a mamãe"], ["amavel", "Ser amável"], ["educada", "Ser educada"],
    ["magicas", "Falar as palavras mágicas"]] },
  { id: "brinq", name: "Hora dos brinquedos", color: "var(--g-brinq)", items: [
    ["dividir", "Dividir os brinquedos"], ["cuidar", "Cuidar dos brinquedos"], ["organizar", "Organizar os brinquedos"]] },
  { id: "coracao", name: "Coração tranquilo", color: "var(--g-coracao)", items: [["oracoes", "Fazer orações"]] },
].map((g) => ({ ...g, items: g.items.map(([id, label]) => ({ id, label })) }));

export const ACTIVITIES = GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, color: g.color, group: g.id })));

export const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseIso = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (s: string, n: number) => { const d = parseIso(s); d.setDate(d.getDate() + n); return iso(d); };
export const isWeekday = (s: string) => { const w = parseIso(s).getDay(); return w >= 1 && w <= 5; };
export const schoolCounts = (s: string, day?: DayLog) => isWeekday(s) && !day?.ns;
export const activeActivities = (s: string, day?: DayLog) =>
  ACTIVITIES.filter((a) => a.id !== SCHOOL_ID || schoolCounts(s, day));
export const dayMax = (s: string, day?: DayLog) => activeActivities(s, day).length;
export const dayStars = (s: string, day?: DayLog) => activeActivities(s, day).filter((a) => day?.[a.id] === 1).length;
export const dayNeg = (s: string, day?: DayLog) => activeActivities(s, day).filter((a) => day?.[a.id] === -1).length;

/** Week runs Saturday to Friday. */
export const weekStart = (s: string) => addDays(s, -((parseIso(s).getDay() + 1) % 7));
export const weekDays = (s: string) => { const st = weekStart(s); return Array.from({ length: 7 }, (_, i) => addDays(st, i)); };
export const monthDaysUntil = (until: string) => {
  const out: string[] = []; let d = until.slice(0, 8) + "01";
  while (d <= until) { out.push(d); d = addDays(d, 1); }
  return out;
};
export const sumStars = (log: Log, days: string[]) => days.reduce((a, d) => a + dayStars(d, log[d]), 0);
export const sumMax = (log: Log, days: string[]) => days.reduce((a, d) => a + dayMax(d, log[d]), 0);
export const goal = (max: number, pct = 0.7) => Math.ceil(max * pct);

export const LEVELS = ["Faísca", "Brilho", "Magia", "Super magia", "Poder real"];
export const level = (pct: number) => LEVELS[Math.min(4, Math.floor(pct * 5 - 1e-9) < 0 ? 0 : Math.min(4, Math.floor(pct * 5 - 1e-9)))];

export function mergeState(a: State, b: State | null): State {
  if (!b) return a;
  const log: Log = { ...a.log };
  for (const [d, v] of Object.entries(b.log || {})) {
    if (!log[d] || (v.t ?? 0) > (log[d].t ?? 0)) log[d] = v;
  }
  const wishes = (b.wishes?.t ?? 0) > (a.wishes?.t ?? 0) ? b.wishes : a.wishes;
  return { log, wishes };
}

const URL = "https://yvlbxxprweqfqsvgwpwp.supabase.co/rest/v1/rpc";
const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl2bGJ4eHByd2VxZnFzdmd3cHdwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE3NDAyMTgsImV4cCI6MjEwNzMxNjIxOH0.ubemrZ7GvEycrD0oqYRlrUj7zrPWTqmvU3juE382sqU";
async function rpc(fn: string, body: unknown) {
  const r = await fetch(`${URL}/${fn}`, {
    method: "POST",
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(String(r.status));
  const txt = await r.text();
  return txt ? JSON.parse(txt) : null;
}
export const remoteRead = (code: string): Promise<State | null> => rpc("guia_ler", { p_codigo: code });
export const remoteSave = (code: string, s: State) => rpc("guia_salvar", { p_codigo: code, p_estado: s });
