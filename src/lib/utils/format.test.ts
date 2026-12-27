import { describe, expect, it } from "vitest";
import { businessDay, formatDate, formatDateTime } from "./format";

describe("fechas en la hora de A&L", () => {
  it("muestra el día y la hora de Chicago, no los de UTC", () => {
    // 26 de diciembre, 9:17 p. m. en Chicago.
    expect(formatDate("2026-12-27T03:17:51.547Z", "en")).toBe("Dec 26, 2026");
    expect(formatDateTime("2026-12-27T03:17:51.547Z", "en")).toMatch(/Dec 26, 2026.*09:17\sPM/);
    expect(businessDay("2026-12-27T03:17:51.547Z")).toBe("2026-12-26");
  });
  it("respeta el horario de verano", () => {
    expect(businessDay("2026-07-02T04:30:00Z")).toBe("2026-07-01");
    expect(businessDay("2026-07-02T05:30:00Z")).toBe("2026-07-02");
  });
  it("no desplaza los días guardados sin hora", () => {
    for (const day of ["2026-12-28", "2026-12-28T00:00:00.000Z"]) {
      expect(formatDate(day, "en")).toBe("Dec 28, 2026");
      expect(businessDay(day)).toBe("2026-12-28");
    }
    expect(businessDay("2026-12-28T23:59:59.000Z")).toBe("2026-12-28");
  });
  it("deja vacía una fecha que falta", () => expect(businessDay("")).toBe(""));
});
