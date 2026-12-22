import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sampleReport, TOKEN } from "../lib/report.fixture";
import { SharedReportPage } from "./SharedReportPage";

const respond = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const fetcher = vi.fn();
const enter = (code: string) => {
  fireEvent.change(screen.getByLabelText("Código"), { target: { value: code } });
  fireEvent.click(screen.getByRole("button", { name: "Ver reporte" }));
};

beforeEach(() => {
  fetcher.mockReset();
  vi.stubGlobal("fetch", fetcher);
  vi.spyOn(navigator, "language", "get").mockReturnValue("es-GT");
  window.history.replaceState(null, "", `/reporte#t=${TOKEN}`);
});
afterEach(() => {
  window.history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("shared report page", () => {
  it("asks for the code, then shows every shared section", async () => {
    fetcher.mockResolvedValue(respond(200, { data: sampleReport() }));
    render(<SharedReportPage />);
    expect(screen.getByRole("button", { name: "Ver reporte" })).toHaveProperty("disabled", true);
    enter("12 34-56");
    expect(await screen.findByRole("heading", { name: "Reporte de Rosa" })).toBeTruthy();
    for (const title of ["Tomas y rutina", "Signos vitales", "Citas y preguntas", "Ficha médica", "Notas del círculo"]) expect(screen.getByRole("heading", { name: title })).toBeTruthy();
    expect(screen.getByText("24 de 28 hechas")).toBeTruthy();
    expect(screen.getByText("1 de 5 fuera del rango indicado")).toBeTruthy();
    expect(JSON.parse(fetcher.mock.calls[0][1].body).code).toBe("123456");
  });

  it("leaves out what the family does not share", async () => {
    fetcher.mockResolvedValue(respond(200, { data: { ...sampleReport(), profile: null, notes: null, routine: null } }));
    render(<SharedReportPage />);
    enter("123456");
    await screen.findByRole("heading", { name: "Signos vitales" });
    for (const title of ["Tomas y rutina", "Ficha médica", "Notas del círculo"]) expect(screen.queryByRole("heading", { name: title })).toBeNull();
  });

  it("counts wrong codes and stops asking once the link is closed", async () => {
    fetcher.mockResolvedValueOnce(respond(403, { error: { code: "wrong_code", attempts_left: 1 } })).mockResolvedValueOnce(respond(403, { error: { code: "report_locked" } }));
    render(<SharedReportPage />);
    enter("000000");
    expect(await screen.findByText(/Te queda 1 intento/)).toBeTruthy();
    enter("000001");
    expect(await screen.findByText(/Pide a la familia un enlace nuevo/)).toBeTruthy();
    expect(screen.queryByLabelText("Código")).toBeNull();
  });

  it("changes the period, and hides the report when the family stops sharing", async () => {
    fetcher.mockResolvedValueOnce(respond(200, { data: sampleReport() })).mockResolvedValueOnce(respond(200, { data: sampleReport(30) })).mockRejectedValueOnce(new TypeError("network")).mockResolvedValueOnce(respond(404, { error: { code: "report_unavailable" } }));
    render(<SharedReportPage />);
    enter("123456");
    fireEvent.click(await screen.findByRole("button", { name: "30 días" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "30 días" }).getAttribute("aria-pressed")).toBe("true"));
    fireEvent.click(screen.getByRole("button", { name: "7 días" }));
    expect(await screen.findByText(/No pudimos conectar/)).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Reporte de Rosa" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "7 días" }));
    expect(await screen.findByText(/ya no abre ningún reporte/)).toBeTruthy();
    expect(screen.queryByText("Rosa")).toBeNull();
  });

  it("never shows one link's report under another link", async () => {
    fetcher.mockResolvedValue(respond(200, { data: sampleReport() }));
    render(<SharedReportPage />);
    enter("123456");
    await screen.findByRole("heading", { name: "Reporte de Rosa" });
    act(() => {
      window.history.replaceState(null, "", `/reporte#t=${[...TOKEN].reverse().join("")}`);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.queryByRole("heading", { name: "Reporte de Rosa" })).toBeNull();
  });

  it("explains a broken link, in English too", () => {
    vi.spyOn(navigator, "language", "get").mockReturnValue("en-US");
    window.history.replaceState(null, "", "/reporte#t=short");
    render(<SharedReportPage />);
    expect(screen.getByRole("alert").textContent).toContain("This link is incomplete");
    expect(screen.queryByLabelText("Code")).toBeNull();
  });
});
