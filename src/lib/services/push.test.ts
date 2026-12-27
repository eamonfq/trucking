// @vitest-environment node
import { expect, it, vi } from "vitest";
import type { EmailInput } from "./email-template";
import { operationalEmail } from "./push";

vi.mock("server-only", () => ({}));
const mail = (actionUrl?: string): EmailInput => ({ to: "qa@example.invalid", subject: "s", heading: "h", body: "b", actionUrl });

it("avisa también de los correos que abren el rastreo público", () => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://ejemplo.test");
  for (const path of ["/cliente", "/cliente/cajas", "/rastrear", "/rastrear/BX-260123"]) expect(operationalEmail(mail(`https://ejemplo.test${path}`)), path).toBe(true);
  for (const url of ["https://ejemplo.test/login", "https://ejemplo.test/rastrearotro", "https://otro.test/rastrear/BX-1", undefined]) expect(operationalEmail(mail(url)), url).toBe(false);
});
