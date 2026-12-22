import { afterEach, describe, expect, it, vi } from "vitest";
import { TOKEN } from "./report.fixture";
import { ageOn, dayLabel, limitsText, momentLabel, openReport, percent, reportToken } from "./shared-report";

afterEach(() => vi.unstubAllGlobals());
const answer = (status: number, body: unknown) => {
  const fetcher = vi.fn().mockResolvedValue(new Response(typeof body === "string" ? body : JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
};

describe("shared report", () => {
  it("reads the secret only from a well-formed fragment", () => {
    expect(reportToken(`#t=${TOKEN}`)).toBe(TOKEN);
    for (const bad of [null, "", "#t=abc", `#t=${TOKEN}X`, `#t=${TOKEN}&t=${TOKEN}`, `#code=${TOKEN}`]) expect(reportToken(bad)).toBeNull();
  });

  it("sends the secrets in the body, never in the address", async () => {
    const fetcher = answer(200, { data: { name: "Rosa" } });
    expect(await openReport(TOKEN, "123456", 30)).toEqual({ report: { name: "Rosa" } });
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe("https://api.daury.cloud/v1/shared-report");
    expect(JSON.parse(init.body)).toEqual({ token: TOKEN, code: "123456", days: 30 });
    expect(init).toMatchObject({ method: "POST", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
  });

  it("tells each refusal apart", async () => {
    const failure = async (status: number, body: unknown) => { answer(status, body); return openReport(TOKEN, "123456", 7); };
    expect(await failure(403, { error: { code: "wrong_code", attempts_left: 3 } })).toEqual({ failure: { kind: "code", left: 3 } });
    expect(await failure(403, { error: { code: "report_locked" } })).toEqual({ failure: { kind: "locked" } });
    expect(await failure(404, { error: { code: "report_unavailable" } })).toEqual({ failure: { kind: "unavailable" } });
    expect(await failure(429, { error: { code: "rate_limited" } })).toEqual({ failure: { kind: "busy" } });
    expect(await failure(502, "<html>")).toEqual({ failure: { kind: "offline" } });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network")));
    expect(await openReport(TOKEN, "123456", 7)).toEqual({ failure: { kind: "offline" } });
  });

  it("writes dates in the patient's day and hour", () => {
    expect(dayLabel("2026-12-01", "es", { day: "numeric", month: "long" })).toBe("1 de diciembre");
    expect(momentLabel("2026-12-02T03:00:00Z", "es", "America/Guatemala", { day: "numeric" })).toBe("1");
    expect(ageOn("1948-12-23", "2026-12-22")).toBe(77);
    expect(ageOn("1948-12-22", "2026-12-22")).toBe(78);
    expect(ageOn("", "2026-12-22")).toBeNull();
  });

  it("does not invent a percentage or a limit", () => {
    expect(percent({ due: 0, done: 0, missed: 0, interrupted: 0, unrecorded: 0 })).toBeNull();
    const words = { to: "a", max: "máx.", min: "mín." };
    expect([limitsText(90, 140, words), limitsText(undefined, 140, words), limitsText(92, undefined, words), limitsText(undefined, undefined, words)]).toEqual(["90 a 140", "máx. 140", "mín. 92", ""]);
  });
});
