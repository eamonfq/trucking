import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { RegisterForm } from "./register-form";

vi.mock("@/lib/auth/user-actions", () => ({ registerAccount: vi.fn() }));
vi.stubGlobal("React", React);
vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
let cleanup = () => {};
afterEach(() => cleanup());

const field = (node: HTMLElement, name: string) => node.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
const button = (node: HTMLElement, text: string) => [...node.querySelectorAll("button")].find((item) => item.textContent?.includes(text))!;
function type(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

it("no arrastra los datos de la cuenta a la dirección, y los conserva al volver", async () => {
  const node = document.createElement("div");
  document.body.append(node);
  const root = createRoot(node);
  cleanup = () => { act(() => root.unmount()); node.remove(); };
  act(() => root.render(<RegisterForm originMode="casillero" warehouseAddress="Bodega" />));
  const account = { firstName: "Carmen", paternalLastName: "Rivas", email: "carmen@example.invalid", phone: "312 555 0142", password: "Carmen2026!", confirmPassword: "Carmen2026!" };
  await act(async () => {
    for (const [name, value] of Object.entries(account)) type(field(node, name), value);
    field(node, "acceptedTerms").click();
  });
  await act(async () => button(node, "Continuar con ubicación").click());
  for (const name of ["street", "exteriorNumber", "interiorNumber", "neighborhood", "postalCode", "municipality", "rfc", "references"]) expect(field(node, name).value, name).toBe("");
  await act(async () => type(field(node, "street"), "Hidalgo"));
  await act(async () => button(node, "Atrás").click());
  for (const [name, value] of Object.entries(account)) expect(field(node, name).value, name).toBe(value);
  await act(async () => button(node, "Continuar con ubicación").click());
  expect(field(node, "street").value).toBe("Hidalgo");
});
