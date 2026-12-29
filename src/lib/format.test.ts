import { describe, expect, it } from "vitest";
import {
  formatAge,
  formatCents,
  formatCompetence,
  formatDecimalCents,
} from "./format";

describe("pt-BR formatting", () => {
  it("formats integer cents as BRL", () => {
    expect(formatCents(53000)).toContain("530,00");
    expect(formatCents(0)).toContain("0,00");
    expect(formatCents(123456)).toContain("1.234,56");
  });

  it("formats decimal-string cents (LLM cost)", () => {
    expect(formatDecimalCents("1.2500")).toContain("0,01");
    expect(formatDecimalCents("not-a-number")).toBe("—");
  });

  it("formats competence as month and year", () => {
    expect(formatCompetence("2099-01")).toContain("janeiro");
    expect(formatCompetence("2099-01")).toContain("2099");
  });

  it("formats relative age", () => {
    const now = new Date("2099-01-10T12:00:00Z");
    expect(formatAge("2099-01-10T11:30:00Z", now)).toBe("há 30 min");
    expect(formatAge("2099-01-09T12:00:00Z", now)).toBe("há 1 dia");
  });
});
