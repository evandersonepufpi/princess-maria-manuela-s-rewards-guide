import { describe, it, expect } from "vitest";
import { dayMax, weekStart, weekDays, mergeState, goal } from "@/lib/guia";

describe("regras do guia", () => {
  it("dia útil vale 19, fim de semana 18", () => {
    expect(dayMax("2026-10-12")).toBe(19); // segunda
    expect(dayMax("2026-10-10")).toBe(18); // sábado
  });
  it("sem aula hoje reduz para 18", () => {
    expect(dayMax("2026-10-12", { ns: 1 })).toBe(18);
  });
  it("semana vai de sábado a sexta", () => {
    expect(weekStart("2026-10-16")).toBe("2026-10-10");
    expect(weekDays("2026-10-11")[6]).toBe("2026-10-16");
  });
  it("meta padrão é 70% arredondado para cima", () => {
    expect(goal(128)).toBe(90);
  });
  it("mescla por dia vence maior t", () => {
    const m = mergeState(
      { log: { a: { x: 1, t: 5 } }, wishes: { prog: "a", food: "", act: "", t: 1 } },
      { log: { a: { x: -1, t: 9 } }, wishes: { prog: "b", food: "", act: "", t: 0 } },
    );
    expect(m.log["a"]?.["x"]).toBe(-1);
    expect(m.wishes.prog).toBe("a");
  });
});
